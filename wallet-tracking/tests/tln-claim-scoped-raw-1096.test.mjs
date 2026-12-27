import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {REWARD_CONTRACTS,verifyScopedRawWindow,scanOneScopedRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-scoped-raw-1096.mjs';
import {historicalCandidateEvent} from '../supabase/functions/tln-vow-reward-refresh/claim-history-replay.mjs';
import {runClaimDailyStep} from '../supabase/functions/tln-vow-reward-refresh/claim-daily-1085.mjs';
const W='0x'+'1'.repeat(40),NEW='0x'+'2'.repeat(40),SIS='0x615ca6429a48405faca36bb6f5c7377d6e486754',H='0x'+'5'.repeat(64),head=140807230;
const hx=n=>'0x'+n.toString(16);
function row(n,i,token=REWARD_CONTRACTS[1],dir='in'){
 const hash='0x'+i.toString(16).padStart(64,'0');
 return {hash,uniqueId:hash+':log:1',blockNum:hx(n),from:dir==='in'?NEW:W,to:dir==='in'?W:NEW,
  category:'erc20',rawContract:{address:token,value:'0x1',decimal:'0x12'}};
}
const asNode=r=>({hash:r.hash,blockNum:r.blockNum,from:r.from,to:r.to,category:'20',contractAddress:r.rawContract.address,value:r.rawContract.value});
function mock({ins=[],outs=[],nodeIn=ins,nodeOut=outs,ignoreAlchemy=false,ignoreNode=false,changed=false,noKey=false,nodeNoKey=false}={}){
 const calls=[];
 const fetchFn=async(url,{body})=>{
  const {id,method,params}=JSON.parse(body);calls.push({method,q:params[0]});
  let result;
  if(method==='eth_getBlockByNumber')result={number:hx(head),hash:changed&&calls.length>8?'0x'+'6'.repeat(64):H};
  else {
   const q=params[0],incoming=!!q.toAddress,a=method==='alchemy_getAssetTransfers';
   assert.deepEqual(q.contractAddresses,REWARD_CONTRACTS);
   assert.equal(q.fromAddress||q.toAddress,W);
   assert.equal(q.maxCount,a?'0x7d':'0x3e8');
   let rows=(a?(incoming?ins:outs):(incoming?nodeIn:nodeOut)).filter(r=>((a?ignoreAlchemy:ignoreNode)||q.contractAddresses.includes(r.rawContract.address))
     &&(!q.fromBlock||BigInt(r.blockNum)>=BigInt(q.fromBlock))&&(!q.toBlock||BigInt(r.blockNum)<=BigInt(q.toBlock)));
   const off=Number(q.pageKey||0),max=a?125:1000;
   result={transfers:rows.slice(off,off+max).map(r=>a?r:asNode(r)),
     ...(rows.length>off+max&&!(a?noKey:nodeNoKey)?{pageKey:String(off+max)}:{})};
  }
  return Response.json({jsonrpc:'2.0',id,result});
 };
 return {calls,fetchFn};
}
const run=(m,opts={})=>verifyScopedRawWindow({wallet:W,cursor:null,head,deadline:20000,now:()=>0,alchemyUrl:'alchemy',nodeUrl:'node',fetchFn:m.fetchFn,...opts});
test('genesis scope excludes thousands of SIS rows while finding reward from unknown sender',async()=>{
 const irrelevant=Array.from({length:3000},(_,i)=>row(100+i,i+10,SIS));
 const reward=row(43000000,4000),v=row(120000000,4001,REWARD_CONTRACTS.at(-1));
 const m=mock({ins:[...irrelevant,reward,v]});const p=await run(m);
 assert.equal(p.from,0);assert.equal(p.to,head);assert.equal(p.rows.length,2);assert.equal(p.rows[0].from,NEW);
 assert.equal(p.inCount,2);assert.equal(p.nodeInCount,2);assert.equal(p.rpcCalls,10);
 assert.equal(historicalCandidateEvent({event:p.rows[0],tx_hash:reward.hash},W).token,REWARD_CONTRACTS[1]);
 assert.equal(historicalCandidateEvent({event:p.rows[1],tx_hash:v.hash},W).token,REWARD_CONTRACTS.at(-1));
});
test('ignoring provider filter, count mismatch or changed anchor cannot produce proof',async()=>{
 const ins=[row(100,1,SIS),row(200,2)];
 for(const m of [mock({ins,ignoreAlchemy:true}),mock({ins,ignoreNode:true}),mock({ins,nodeIn:[]}),mock({ins,changed:true})]) assert.equal(await run(m),null);
});
test('genesis empty and near-head bounded window remain valid only with both proofs',async()=>{
 const p=await run(mock());assert.equal(p.to,head);assert.equal(p.rows.length,0);
 const cursor=head-3,ins=[row(cursor+1,1)],m=mock({ins});
 const q=await run(m,{cursor,rawEmpty:true});assert.equal(q.from,cursor-23);assert.equal(q.to,head);
 assert.ok(m.calls.filter(c=>c.method==='nr_getAssetTransfers').every(c=>c.q.fromBlock===hx(cursor-23)&&c.q.toBlock===hx(head)));
 assert.equal(await run(mock({ins:[row(cursor,2)]}),{cursor,rawEmpty:true}),null);
});
test('bounded retry still verifies full contiguous next range, capped at 100000 blocks',async()=>{
 const cursor=7000000,m=mock({ins:[row(cursor+1,1),row(cursor+200000,2)]});
 const p=await run(m,{cursor,bounded:true});assert.equal(p.to,cursor-23+99999);assert.equal(p.rows.length,1);
 assert.ok(m.calls.filter(c=>c.method==='nr_getAssetTransfers').every(c=>c.q.fromBlock===hx(cursor-23)&&c.q.toBlock===hx(p.to)));
});
test('full page without continuation cuts before final block; no truncation or zero gain',async()=>{
 const ins=Array.from({length:130},(_,i)=>row(1000000+i,i+1));
 const p=await run(mock({ins,noKey:true}));assert.equal(p.to,1000123);assert.equal(p.inCount,124);
 const dense=Array.from({length:126},(_,i)=>row(1,i+1));assert.equal(await run(mock({ins:dense}),{cursor:0}),null);
 const prior=Array.from({length:1000},(_,i)=>row(i+1,i+1));assert.equal(await run(mock({nodeIn:prior,nodeNoKey:true}),{cursor:2000000}),null);
});
test('only new scoped lease CAS is called, no generic fallback even when proof/save fails',async()=>{
 const target={user_id:'u',wallet_id:'w',ciphertext:'opaque',raw_cursor:null,updated_at:null};
 const proof=await run(mock());const calls=[];
 const args={sb:{rpc:async(name,p)=>{calls.push({name,p});return {data:true}}},head,target,leaseId:'lease',resolveWallet:async()=>W,probe:async()=>proof};
 const ok=await scanOneScopedRawWindow(args);assert.equal(ok.persisted,true);assert.equal(calls[0].name,'wallettracking_tln_claim_scoped_raw_save_1096');assert.equal(calls[0].p.p_cursor,null);
 assert.equal((await scanOneScopedRawWindow({...args,probe:async()=>null})).persisted,false);assert.equal(calls.length,1);
 assert.equal((await scanOneScopedRawWindow({...args,sb:{rpc:async()=>({data:false})}})).persisted,false);
});
test('daily selects only versioned scoped target when configured, finishes unchanged global lease',async()=>{
 const calls=[];const result=await runClaimDailyStep({sb:{rpc:async(name)=>{
  calls.push(name);return {data:name.endsWith('lease_1085')?[{phase:'raw',target_head:head}]:name.endsWith('target_1096')?[{}]:true};
 }},leaseId:'lease',rawTargetRpc:'wallettracking_tln_claim_daily_raw_target_1096',scanRaw:async()=>({ok:true,persisted:true,status:'raw_window_saved'})});
 assert.equal(result.status,'daily_work');assert.deepEqual(calls,['wallettracking_tln_claim_daily_lease_1085','wallettracking_tln_claim_daily_raw_target_1096','wallettracking_tln_claim_daily_finish_1085']);
});
test('SQL and JS scopes consistent; old generic source only read, new tables service-only',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261222114500_tln_claim_reward_token_scope_1096.sql',import.meta.url),'utf8');
 const first=sql.match(/not in \(([^)]+)\)/)[1].match(/0x[0-9a-f]{40}/g);
 assert.deepEqual(first,REWARD_CONTRACTS);
 assert.doesNotMatch(sql,/update public\.tln_vow_staking_scan_cache|insert into public\.tln_vow_staking_scan_cache|delete from|cron\./i);
 assert.match(sql,/union all\s+select user_id,wallet_id,payload from public\.tln_vow_claim_scoped_raw_1096/);
 assert.match(sql,/c.scope_key='reward-bsc-1096-v1'/);assert.match(sql,/enable row level security/);
 assert.match(sql,/w.is_own_wallet is distinct from false/);
});
