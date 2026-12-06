import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const src=fs.readFileSync(new URL('../projects/dao1/dao1.js',import.meta.url),'utf8');
const start=src.indexOf('  const transactionPriceLastAttemptByWallet=');
const end=src.indexOf('  async function repriceCachedTransactionHistory(',start);
const code=src.slice(start,end);

test('first refresh prices a fresh and an older regular transfer; second run only retries unresolved blocks',async()=>{
  const rows=[
    {block_number:120000,selector:'0x19da4078',status:'ok',aptm_usd:null,gas_usd:null,gas_aptm:0.1},
    {block_number:110000,selector:'0xa9059cbb',status:'success',aptm_usd:null,gas_usd:null,gas_aptm:0.2},
    {block_number:100000,selector:'0x19da4078',status:'ok',aptm_usd:null,gas_usd:null,gas_aptm:0.1},
    {block_number:88000,selector:'0x86bb8f37',status:'ok',aptm_usd:null},
    {block_number:130000,selector:'0x19da4078',status:'error',aptm_usd:null},
    {block_number:140000,selector:'0x19da4078',status:'ok',aptm_usd:null,price_is_manual:true},
    {block_number:150000,selector:'0x19da4078',status:'ok',aptm_usd:1,gas_aptm:0.1}
  ];
  const network=[];
  const deps={
    isKnownClaimSelector:s=>['0x86bb8f37','0x19da4078'].includes(s),lower:s=>s.toLowerCase(),
    isPrelaunchTransaction:r=>r.block_number<88356,PRICE_PRELAUNCH_TAG:'prelaunch-no-market-v13',
    walletIdForAddress:()=>'wallet',transactionJobToken:1,loadTransactionRows:async()=>rows,
    APTM_MARKET_START_BLOCK:88356,daoHistoryTxCache:new Map(),setTransactionStatus:()=>{},
    document:{getElementById:()=>null},
    sb:{rpc:async(name,{p_prices})=>{
      assert.equal(name,'wallettracking_dao_fill_transaction_prices_1056');
      let data=0;
      const gas=rows.at(-1);
      if(gas.gas_usd==null){gas.gas_usd=0.1;data++;}
      for(const p of p_prices){
        const row=rows.find(r=>r.block_number===p.block);
        if(row.aptm_usd!=null)continue;
        row.aptm_usd=p.price;
        row.gas_usd=row.gas_aptm*p.price;
        data++;
      }
      return {data};
    }},
    ensurePricesForClaimBlocks:async blocks=>{
      network.push(blocks);
      return {_anchorByTarget:new Map(blocks.filter(b=>b!==100000||network.length>1)
        .map(b=>[b,{sync_block:b,aptm_usd:0.5}]))};
    }
  };
  const fill=new Function(...Object.keys(deps),code+'\nreturn fillHistoricalTransactionPrices;')(...Object.values(deps));
  assert.deepEqual(await fill('address'),{updated:4,missing:1});
  assert.deepEqual(await fill('address'),{updated:1,missing:0});
  assert.deepEqual(await fill('address'),{updated:0,missing:0});
  assert.deepEqual(network,[[130000,120000,110000,100000],[100000]]);
  assert.equal(rows[3].aptm_usd,null);
  assert.equal(rows[4].aptm_usd,0.5);
  assert.equal(rows[5].aptm_usd,null);
});

test('wallet creation, normal refresh and staged completion run the price path',()=>{
  const worker=fs.readFileSync(new URL('../supabase/functions/dao-reward-refresh/index.ts',import.meta.url),'utf8');
  const dir=new URL('../supabase/migrations/',import.meta.url);
  const sql=fs.readFileSync(new URL(fs.readdirSync(dir).find(name=>name.endsWith('_dao_transaction_prices_1056.sql')),dir),'utf8');
  assert.match(src,/await fillHistoricalTransactionPrices\(address,job\)/);
  assert.match(src,/"transactionPrices",\(\)=>fillHistoricalTransactionPrices\(address\)/);
  assert.match(worker,/finalized\?\.status==='completed' \? await fillFinalizedMinerTransactionPrice/);
  assert.match(sql,/SECURITY INVOKER/);
  assert.match(sql,/FOR UPDATE OF t/);
  assert.doesNotMatch(sql,/t\.selector|t\.status/);
  assert.doesNotMatch(sql,/UPDATE public\.project_nft_claims|SET claim_reward_usd/);
});

test('one import fills 850 stored anchors before requesting the five missing blocks',async()=>{
  const rows=Array.from({length:855},(_,i)=>({
    block_number:100000+i, selector:'0x86bb8f37',status:'ok',
    aptm_usd:null,gas_usd:null,gas_aptm:0.1
  }));
  const batches=[];
  const deps={
    isKnownClaimSelector:()=>true,lower:s=>s.toLowerCase(),
    isPrelaunchTransaction:r=>r.block_number<88356,PRICE_PRELAUNCH_TAG:'prelaunch-no-market-v13',
    walletIdForAddress:()=>'wallet',transactionJobToken:1,loadTransactionRows:async()=>rows,
    APTM_MARKET_START_BLOCK:88356,daoHistoryTxCache:new Map(),setTransactionStatus:()=>{},
    document:{getElementById:()=>null},
    sb:{rpc:async(_,{p_prices})=>{
      const supplied=new Set(p_prices.map(p=>p.block));
      const eligible=rows.filter(r=>r.aptm_usd==null &&
        (r.block_number<100850||supplied.has(r.block_number))).slice(0,500);
      batches.push(eligible.length);
      for(const row of eligible){
        row.aptm_usd=0.5;
        row.gas_usd=0.05;
      }
      return {data:eligible.length};
    }},
    ensurePricesForClaimBlocks:async blocks=>{
      assert.deepEqual(batches,[500,350]);
      assert.deepEqual(blocks,[100854,100853,100852,100851,100850]);
      return {_anchorByTarget:new Map(blocks.map(b=>[b,{sync_block:b,aptm_usd:0.5}]))};
    }
  };
  const fill=new Function(...Object.keys(deps),code+'\nreturn fillHistoricalTransactionPrices;')(...Object.values(deps));
  assert.deepEqual(await fill('address'),{updated:855,missing:0});
  assert.deepEqual(batches,[500,350,5]);
  assert.deepEqual(await fill('address'),{updated:0,missing:0});
});

test('full backfill visits every batch once and preserves existing prices when proof is missing',async()=>{
  const rows=Array.from({length:65},(_,i)=>({block_number:200000+i,aptm_usd:null}));
  rows.push({block_number:300000,aptm_usd:0.9,value_usd:4});
  const batches=[];
  const deps={
    isPrelaunchTransaction:()=>false,PRICE_PRELAUNCH_TAG:'prelaunch-no-market-v13',
    walletIdForAddress:()=>'wallet',transactionJobToken:1,loadTransactionRows:async()=>rows,
    APTM_MARKET_START_BLOCK:88356,daoHistoryTxCache:new Map(),setTransactionStatus:()=>{},
    document:{getElementById:()=>null},
    sb:{rpc:async(_,{p_prices})=>{
      for(const proof of p_prices)rows.find(row=>row.block_number===proof.block).aptm_usd=proof.price;
      return {data:p_prices.length};
    }},
    ensurePricesForClaimBlocks:async blocks=>{
      batches.push(blocks);
      return {_anchorByTarget:new Map(blocks.filter(b=>b!==200032)
        .map(b=>[b,{sync_block:b,aptm_usd:0.5}]))};
    }
  };
  const fill=new Function(...Object.keys(deps),code+'\nreturn fillHistoricalTransactionPrices;')(...Object.values(deps));
  assert.deepEqual(await fill('address',1,{allBlocks:true}),{updated:64,missing:1});
  assert.deepEqual(batches.map(batch=>batch.length),[32,32,1]);
  assert.equal(new Set(batches.flat()).size,65);
  assert.deepEqual(rows.at(-1),{block_number:300000,aptm_usd:0.9,value_usd:4});
  const action=src.slice(end,src.indexOf('  async function refreshTransactionHistory(',end));
  assert.match(action,/allBlocks:true/);
  assert.doesNotMatch(action,/saveTransactionPricePatches|saveClaimRows/);
});
