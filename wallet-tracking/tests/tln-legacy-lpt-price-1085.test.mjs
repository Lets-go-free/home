import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fetchLegacyLptPoint,validateLegacyLptPoint,LEGACY_LPT,LPT_SOURCE} from '../supabase/functions/tln-vow-reward-refresh/claim-legacy-lpt-price.mjs';
import {resolveHistoricalClaimTokenPrice,evaluateStagedClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs';
import {historicalTokenValue,enrichOneHistoricalClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-historical-facts.mjs';
import {PRICE_POLICY} from '../supabase/functions/tln-vow-reward-refresh/claim-price-store.mjs';
const LP='0x97be09f2523b39b835da9ea3857cfa1d3c660cbb',PX='0x1e49768714e438e789047f48fd386686a5707db2';
const VOW='0x1bbf25e71ec48b84d773809b4ba55b6f4be946fb',VUSD='0x0fc6c0465c9739d4a42daca22eb3b2cb0eb9937a',USDT='0xdac17f958d2ee523a2206206994597c13d831ec7';
const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2',BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const block=30000000,ethBlock=19000000,latest=24000000,epoch=1438269988,ts=n=>epoch+n*12,now=()=>Date.parse('2026-12-17T12:00:00Z');
const hash=n=>'0x'+BigInt(n).toString(16).padStart(64,'0'),hex=n=>'0x'+n.toString(16),word=n=>BigInt(n).toString(16).padStart(64,'0');
const time={block,blockHash:hash(123456),timestamp:new Date((ts(ethBlock)+5)*1000).toISOString(),proofKind:'archive_block_tx_membership_v1'};
const url='https://eth.mock.test/archive',tx=hash(500),leaseId='00000000-0000-4000-8000-000000000003';
function ethMock(mutate=()=>{}){
 const seen=[];
 const header=n=>({number:hex(n),timestamp:hex(ts(n)),hash:hash(n),parentHash:hash(n-1)});
 return {seen,fetchFn:async(u,opts)=>{
  assert.equal(u,url);
  const request=JSON.parse(opts.body),{method,params,id}=request;seen.push(request);
  let result;
  if(method==='eth_chainId')result='0x1';
  else if(method==='eth_blockNumber')result=hex(latest);
  else if(method==='eth_getBlockByNumber')result=header(Number(BigInt(params[0])));
  else if(method==='eth_call'){
   assert.equal(params[1],hex(ethBlock),'all price calls use the historical origin block');
   const {to,data}=params[0];assert.ok([LP,PX].includes(to));
   // LP: VOW/vUSD, stable quote pool: USDT/VOW (reversed order).
   const amounts=to===LP?[1000n*10n**18n,2000n*10n**18n]:[500n*10n**6n,1000n*10n**18n];
   if(data==='0x0dfe1681')result=hash(to===LP?VOW:USDT);
   if(data==='0xd21220a7')result=hash(to===LP?VUSD:VOW);
   if(data==='0x0902f1ac')result='0x'+word(amounts[0])+word(amounts[1])+word(ts(ethBlock));
   if(data==='0x18160ddd'){assert.equal(to,LP);result=hash(100n*10n**18n);}
  }
  assert.notEqual(result,undefined);
  const response={jsonrpc:'2.0',id,result};mutate(request,response,seen);
  return Response.json(response);
 }};
}
const unreachable=()=>{throw Error('unexpected network')};
function db(points=[],jobs=[]){
 const records=[...points],calls=[];
 const timeRow={chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:time.blockHash,block_timestamp:time.timestamp,proof_kind:time.proofKind};
 const sb={from(name){
  const criteria={};
  const q={select:()=>q,eq:(k,v)=>{criteria[k]=v;return q},maybeSingle:async()=>{
   const data=(name==='tln_vow_claim_tx_time_1085'?[timeRow]:records).find(v=>Object.entries(criteria).every(([k,x])=>v[k]===x));return {data:data??null,error:null};
  },upsert:async(row)=>{records.push(row);return {error:null}}};return q;
 },rpc:async(n,p)=>{calls.push({n,p});return {data:n.endsWith('lease_1085')?jobs:[{completed:true}],error:null}}};
 return {sb,records,calls,timeRow};
}
const row=(token,price,source='generic',route='generic')=>({chain_key:'bsc',token_address:token,block_number:block,price_policy:PRICE_POLICY,price_usd:String(price),price_source:source,price_route:route});
const good=async()=>fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:ethMock().fetchFn});
test('legacy LPT mirror route finds adjacent ETH blocks and values both reserves at exact historical block',async()=>{
 const mock=ethMock(),r=await fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:mock.fetchFn});
 assert.equal(r.point.price,10);assert.equal(r.point.source,LPT_SOURCE);assert.equal(r.point.block,block);assert.ok(r.calls<=40);assert.equal(r.calls,mock.seen.length);assert.ok(validateLegacyLptPoint(r.point,block,time));
 const proof=JSON.parse(r.point.route);assert.equal(proof.ethBlock,ethBlock);assert.equal(proof.ethNextBlock,ethBlock+1);assert.equal(proof.bscHash,time.blockHash);
 assert.equal(mock.seen.filter(x=>x.method==='eth_call').length,7);
});
for(const [name,mutate] of [
 ['wrong Ethereum chain',(q,r)=>{if(q.method==='eth_chainId')r.result='0x38'}],
 ['wrong returned header number',(q,r)=>{if(q.method==='eth_getBlockByNumber')r.result.number='0x1'}],
 ['broken adjacent parent',(q,r)=>{if(q.method==='eth_getBlockByNumber'&&Number(BigInt(q.params[0]))===ethBlock+1)r.result.parentHash=hash(77)}],
 ['wrong pair identity',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0xd21220a7')r.result=hash(5)}],
 ['empty LP reserve',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x0902f1ac')r.result='0x'+'0'.repeat(192)}],
 ['zero supply',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x18160ddd')r.result=hash(0)}],
 ['RPC error',(q,r)=>{if(q.method==='eth_call')r.error={code:-32000}}],
 ['wrong response ID',(q,r)=>{r.id=0}],
 ['origin block reorg',(q,r,seen)=>{if(q.method==='eth_getBlockByNumber'&&Number(BigInt(q.params[0]))===ethBlock&&seen.filter(x=>x.method==='eth_call').length===7)r.result.hash=hash(999)}],
]){
 test(name+' produces no LPT price',async()=>{const mock=ethMock(mutate);await assert.rejects(fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:mock.fetchFn}));assert.ok(mock.seen.length<=40)});
}
test('no timestamp/endpoint and exceeded call budget fail closed without fallback',async()=>{
 await assert.rejects(fetchLegacyLptPoint({block,time:null,ethRpcUrl:url,fetchFn:unreachable,now}),/time_required/);
 await assert.rejects(fetchLegacyLptPoint({block,time,ethRpcUrl:'',fetchFn:unreachable,now}),/not_configured/);
 const mock=ethMock();await assert.rejects(fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:mock.fetchFn,maxCalls:4}),/budget/);assert.equal(mock.seen.length,4);
});
test('dust USDT quote reserve cannot produce an extreme LPT price',async()=>{
 const mock=ethMock((q,r)=>{if(q.method==='eth_call'&&q.params[0].to===PX&&q.params[0].data==='0x0902f1ac'){
  // 0.002745 USDT and only a tiny positive VOW reserve: both nonzero,
  // yet the price ratio would be absurd and total liquidity is $0.00549.
  r.result='0x'+word(2745)+word(12757509)+word(ts(ethBlock));
 }});
 await assert.rejects(fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:mock.fetchFn}),/lpt_insufficient_path_liquidity/);
});
test('thin underlying VOW/vUSD LP also fails the minimum historical path liquidity',async()=>{
 const mock=ethMock((q,r)=>{if(q.method==='eth_call'&&q.params[0].to===LP&&q.params[0].data==='0x0902f1ac')r.result='0x'+word(10n**18n)+word(2n*10n**18n)+word(ts(ethBlock))});
 await assert.rejects(fetchLegacyLptPoint({block,time,ethRpcUrl:url,now,fetchFn:mock.fetchFn}),/lpt_insufficient_path_liquidity/);
});
test('historical LPT price is shared and reused; generic cached price is refused',async()=>{
 const m=db(),mock=ethMock();
 const r=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:LEGACY_LPT,block,time,ethRpcUrl:url,fetchFn:mock.fetchFn});
 assert.equal(r.point.price,10);assert.equal(m.records.length,1);assert.equal(r.rpc.calls,mock.seen.length);
 const reuse=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:LEGACY_LPT,block,time,fetchFn:unreachable});
 assert.equal(reuse.point.price,10);assert.equal(reuse.rpc.calls,0);
 const bad=await resolveHistoricalClaimTokenPrice({sb:db([row(LEGACY_LPT,4)]).sb,token:LEGACY_LPT,block,time,fetchFn:unreachable});
 assert.equal(bad.point,null);assert.equal(bad.rpc.calls,0);
 const wrongTime=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:LEGACY_LPT,block,time:{...time,blockHash:hash(5)},fetchFn:unreachable});assert.equal(wrongTime.point,null);
});
test('historical facts worker uses cached BSC membership and historical ETH RPC, deferred TLN gets time only',async()=>{
 const m=db([],[{tx_hash:tx,block_number:block,token_address:LEGACY_LPT,attempt_number:1,time_only:false}]),mock=ethMock();
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl:'https://bsc.mock.test',ethRpcUrl:url,fetchFn:mock.fetchFn,now});
 assert.equal(r.status,'historical_fact_ready');assert.equal(r.rpcCalls,mock.seen.length);assert.equal(m.records[0].price_usd,'10');assert.equal(r.tokenPriceReady,true);
 const d=db([],[{tx_hash:tx,block_number:block,token_address:TLN,attempt_number:1,time_only:true}]);
 const deferred=await enrichOneHistoricalClaim({sb:d.sb,leaseId,fetchFn:unreachable,resolvePrice:unreachable,now});
 assert.equal(deferred.tokenPriceReady,null);assert.equal(deferred.rpcCalls,0);assert.equal(d.records.length,0);
});
test('244 LPT is priced from exact point with cached BNB fee; ledger token price requires BSC time anchor',async()=>{
 const {point}=await good(),lp=row(LEGACY_LPT,point.price,point.source,point.route),m=db([lp,row(BNB,500)]);
 const claim={status:'proven',kind:'tln_lpt_redemption',chain:'bsc',hash:tx,block,reward:{token:LEGACY_LPT,raw:'244000000000000000000',decimals:18,logIndex:3},redeemed:{token:TLN,raw:'244000000000000000000',decimals:18,logIndex:1},fees:[],gas:{raw:'601728000000000',decimals:18,payer:'0x'+'11'.repeat(20)}};
 const v=await evaluateStagedClaim({claim,sb:m.sb,loadEthers:unreachable,fetchFn:unreachable});
 assert.equal(v.reward.valueUsd,2440);assert.equal(v.rpc.calls,0);assert.equal(v.netUsd,2440-0.300864);
 const entry={tx,token:LEGACY_LPT,block,grossRaw:claim.reward.raw,walletNetRaw:claim.reward.raw,blockTimestamp:null};
 const hist={tx_hash:tx,token_address:LEGACY_LPT,block_number:block,time_proof:m.timeRow,price_point:lp};
 assert.equal(historicalTokenValue(entry,hist,now).historicalTokenValue.grossUsd,2440);
 assert.equal(historicalTokenValue(entry,{...hist,time_proof:null},now).historicalTokenValue,null);
 assert.throws(()=>historicalTokenValue(entry,{...hist,time_proof:{...m.timeRow,block_hash:hash(5)}},now),/historical_price_conflict/);
});
test('SQL routing: LPT stage only, deferred TLN timestamp only and LP pricing waits for stored mirror point',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261217103000_tln_claim_historical_facts_1085.sql',import.meta.url),'utf8');
 assert.match(sql,/bool_or\(q.time_only\)/);assert.match(sql,/r.time_only or exists/);assert.match(sql,/kind'='tln_lpt_redemption'/);assert.match(sql,/p.price_source='legacy_lpt_eth_mirror_v1'/);
 const price=fs.readFileSync(new URL('../supabase/migrations/20261216130000_tln_claim_price_points_1085.sql',import.meta.url),'utf8');
 assert.match(price,/p.price_source='legacy_lpt_eth_mirror_v1'/);assert.match(price,/not in \('tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint'\)/);
});
