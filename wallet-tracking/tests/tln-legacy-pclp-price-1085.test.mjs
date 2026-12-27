import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fetchLegacyPclpPoint,validateLegacyPclpPoint,LEGACY_PCLP,PCLP_SOURCE} from '../supabase/functions/tln-vow-reward-refresh/claim-legacy-pclp-price.mjs';
import {resolveHistoricalClaimTokenPrice,evaluateStagedClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs';
import {historicalTokenValue,enrichOneHistoricalClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-historical-facts.mjs';
import {projectClaimLedger} from '../supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs';
import {classifyAdditionalClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
import {PRICE_POLICY} from '../supabase/functions/tln-vow-reward-refresh/claim-price-store.mjs';
const VOW='0xf585b5b4f22816baf7629aea55b701662630397b',VUSD='0xc0d8daa6516bab4efce440860987e735bab44160',USDT='0x55d398326f99059ff775485246999027b3197955',QUOTE='0xc6585bc17b53792f281a9739579dd60535c1f9fb',BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const unit=10n**18n,word=x=>BigInt(x).toString(16).padStart(64,'0'),hash=x=>'0x'+word(x),block=43551544,blockHex='0x2988b38',seconds=1730234601;
const timestamp=new Date(seconds*1000).toISOString(),time={block,blockHash:hash(99),timestamp,proofKind:'archive_block_tx_membership_v1'},now=()=>Date.parse('2026-12-17T12:00:00Z');
const url='https://bsc.mock.test',leaseId='00000000-0000-4000-8000-000000000003';
const {pclp_redemption:f}=JSON.parse(fs.readFileSync(new URL('./fixtures/tln-legacy-lp-reference-receipts-20261217.json',import.meta.url)));
const claim=()=>classifyAdditionalClaim({...f,wallet:f.tx.from,receiptEvidence:{receiptVerified:true,knownBridge:false,lifecycleLotMatches:0,transactionSender:f.tx.from,calledContract:f.tx.to,selector:f.tx.input.slice(0,10)}});
const tx=f.tx.hash;
function mock(mutate=()=>{}){
 const seen=[];
 return {seen,fetchFn:async(u,opt)=>{
  assert.equal(u,url);const req=JSON.parse(opt.body),{method,params,id}=req;seen.push(req);let result;
  if(method==='eth_chainId')result='0x38';
  else if(method==='eth_getBlockByNumber'){assert.deepEqual(params,[blockHex,false]);result={number:blockHex,hash:time.blockHash,timestamp:'0x'+seconds.toString(16)};}
  else if(method==='eth_call'){
   assert.equal(params[1],blockHex);const {to,data}=params[0];
   if(data==='0x313ce567'){assert.ok([VOW,VUSD,USDT,LEGACY_PCLP].includes(to));result=hash(18);}
   else{
    assert.ok([LEGACY_PCLP,QUOTE].includes(to));
    const lp=to===LEGACY_PCLP;
    if(data==='0x0dfe1681')result=hash(lp?VUSD:VOW);
    if(data==='0xd21220a7')result=hash(lp?VOW:USDT);
    if(data==='0x0902f1ac')result='0x'+word((lp?2000n:1000n)*unit)+word((lp?1000n:500n)*unit)+word(seconds);
    if(data==='0x18160ddd'){assert.ok(lp);result=hash(100n*unit);}
   }
  }
  assert.notEqual(result,undefined);const body={jsonrpc:'2.0',id,result};mutate(req,body,seen);return Response.json(body);
 }};
}
const row=(token,price,source='generic',route='generic')=>({chain_key:'bsc',token_address:token,block_number:block,price_policy:PRICE_POLICY,price_usd:String(price),price_source:source,price_route:route});
const timeRow={chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:time.blockHash,block_timestamp:timestamp,proof_kind:time.proofKind};
function db(rows=[],jobs=[]){
 const records=[...rows],calls=[];
 const sb={from(name){const filters={};const q={select:()=>q,eq:(k,v)=>{filters[k]=v;return q},maybeSingle:async()=>({data:(name==='tln_vow_claim_tx_time_1085'?[timeRow]:records).find(r=>Object.entries(filters).every(([k,v])=>r[k]===v))??null,error:null}),upsert:async p=>{records.push(p);return {error:null}}};return q},
 rpc:async(n,p)=>{calls.push({n,p});return {data:n.endsWith('lease_1085')?jobs:[{completed:true}],error:null}}};
 return {sb,records,calls};
}
const unreachable=()=>{throw Error('unexpected RPC')};
const good=async()=>fetchLegacyPclpPoint({block,time,rpcUrl:url,fetchFn:mock().fetchFn,now});
test('PCLP price uses exact BSC pool plus VOW/USDT, verified decimals and same block',async()=>{
 const m=mock(),r=await fetchLegacyPclpPoint({block,time,rpcUrl:url,fetchFn:m.fetchFn,now});
 assert.equal(r.calls,14);assert.equal(r.point.price,10);assert.equal(r.point.source,PCLP_SOURCE);assert.ok(validateLegacyPclpPoint(r.point,block,time));
 const p=JSON.parse(r.point.route);assert.equal(p.lp,LEGACY_PCLP);assert.equal(p.quote,QUOTE);assert.equal(p.bscHash,time.blockHash);
 assert.equal(p.lv,(1000n*unit).toString());assert.equal(p.ld,(2000n*unit).toString());
 assert.equal(validateLegacyPclpPoint({...r.point,price:11},block,time),false);
});
for(const [name,mutate] of [
 ['wrong chain',(q,r)=>{if(q.method==='eth_chainId')r.result='0x1'}],
 ['wrong block hash',(q,r)=>{if(q.method==='eth_getBlockByNumber')r.result.hash=hash(1)}],
 ['wrong block timestamp',(q,r)=>{if(q.method==='eth_getBlockByNumber')r.result.timestamp='0x1'}],
 ['wrong token',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x0dfe1681')r.result=hash(1)}],
 ['wrong token decimals',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x313ce567')r.result=hash(6)}],
 ['empty LP reserve',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x0902f1ac')r.result='0x'+'0'.repeat(192)}],
 ['low pool liquidity',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x0902f1ac')r.result='0x'+word(unit)+word(unit)+word(seconds)}],
 ['zero supply',(q,r)=>{if(q.method==='eth_call'&&q.params[0].data==='0x18160ddd')r.result=hash(0)}],
 ['RPC error',(q,r)=>{if(q.method==='eth_call')r.error={code:-32000}}],
 ['wrong response ID',(q,r)=>{r.id=0}],
 ['reorg during price',(q,r,seen)=>{if(q.method==='eth_getBlockByNumber'&&seen.filter(c=>c.method==='eth_getBlockByNumber').length===2)r.result.hash=hash(5)}],
]){
 test('PCLP price rejects '+name,async()=>{const m=mock(mutate);await assert.rejects(fetchLegacyPclpPoint({block,time,rpcUrl:url,fetchFn:m.fetchFn,now}));assert.ok(m.seen.length<=14)});
}
test('PCLP price missing date or exceeded budget: no fallback',async()=>{
 await assert.rejects(fetchLegacyPclpPoint({block,time:null,rpcUrl:url,fetchFn:unreachable,now}),/time_required/);
 const m=mock();await assert.rejects(fetchLegacyPclpPoint({block,time,rpcUrl:url,fetchFn:m.fetchFn,now,maxCalls:3}),/budget/);assert.equal(m.seen.length,3);
});
test('PCLP historical worker stores point and reuses it without RPC; generic points rejected',async()=>{
 const m=db([],[{tx_hash:tx,token_address:LEGACY_PCLP,block_number:block,attempt_number:1,time_only:false}]),rpc=mock();
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl:url,fetchFn:rpc.fetchFn,now});assert.equal(r.status,'historical_fact_ready');assert.equal(r.rpcCalls,14);assert.equal(m.records[0].price_usd,'10');
 const cached=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:LEGACY_PCLP,block,time,fetchFn:unreachable});assert.equal(cached.point.price,10);assert.equal(cached.rpc.calls,0);
 const bad=await resolveHistoricalClaimTokenPrice({sb:db([row(LEGACY_PCLP,9)]).sb,token:LEGACY_PCLP,block,time,fetchFn:unreachable});assert.equal(bad.point,null);
});
test('PCLP staged valuation exact historical token price and both gas legs use cached points',async()=>{
 const p=(await good()).point,m=db([row(LEGACY_PCLP,p.price,p.source,p.route),row(BNB,500)]),proof=claim();
 const v=await evaluateStagedClaim({claim:proof,sb:m.sb,fetchFn:unreachable,loadEthers:unreachable});assert.equal(v.status,'valued');assert.equal(v.rpc.calls,0);
 assert.ok(Math.abs(v.reward.valueUsd-16125.29067)<1e-9);assert.equal(v.gasTotalRaw,'1152172862048602');assert.ok(Math.abs(v.gasTotalUsd-0.576086431024301)<1e-12);
 const pending=await evaluateStagedClaim({claim:proof,sb:db([row(LEGACY_PCLP,123)]).sb,fetchFn:unreachable});assert.equal(pending.status,'pending');assert.equal(pending.rpc.calls,0);
});
test('PCLP ledger proof and exact time/price facts, no unsupported generic quote or raw LP-only claims',async()=>{
 const p=(await good()).point,price_point=row(LEGACY_PCLP,p.price,p.source,p.route),proof=claim(),v=await evaluateStagedClaim({claim:proof,sb:db([price_point,row(BNB,500)]).sb,fetchFn:unreachable});
 const scope={user_id:'u',wallet_id:'w',chain_key:'bsc',tx_hash:tx,block_number:block};
 const input={user_id:'u',wallet_id:'w',wallet:f.tx.from,direct:[],indirect:[],bonus:[],referral:[],manual:[],staged:[{...scope,claim_proof:proof,receipt_verified:true,reward_classification_verified:false,initial_valuation:v}],history:[{tx_hash:tx,token_address:LEGACY_PCLP,block_number:block,time_proof:timeRow,price_point}]};
 const r=await projectClaimLedger(input);assert.equal(r.status,'projected');assert.equal(r.entries.length,1);const e=r.entries[0];assert.equal(e.status,'canonical');assert.equal(e.token,LEGACY_PCLP);assert.equal(e.valuation.gasTotalRaw,'1152172862048602');assert.ok(Math.abs(e.historicalTokenValue.grossUsd-16125.29067)<1e-9);
 const pending=await projectClaimLedger({...input,history:[]});assert.equal(pending.entries[0].valuation,null);
 const bad=await projectClaimLedger({...input,staged:[{...input.staged[0],claim_proof:{...proof,proof:{...proof.proof,burnLogIndex:59}}}]});assert.equal(bad.status,'invalid_proven_stage');
 const legacy=await projectClaimLedger({...input,staged:[],direct:[{...scope,token_address:LEGACY_PCLP,log_index:60,amount_raw:proof.reward.raw,lot_stake_tx:hash(3)}]});assert.equal(legacy.entries[0].status,'manual_only_needs_proof');
 assert.throws(()=>historicalTokenValue(e,{...input.history[0],price_point:row(LEGACY_PCLP,1)},now),/historical_price_conflict/);
});
test('SQL gates PCLP work by proven redemption and specific historical point source',()=>{
 const h=fs.readFileSync(new URL('../supabase/migrations/20261217103000_tln_claim_historical_facts_1085.sql',import.meta.url),'utf8');
 const p=fs.readFileSync(new URL('../supabase/migrations/20261216130000_tln_claim_price_points_1085.sql',import.meta.url),'utf8');
 for(const s of [h,p]){assert.match(s,/tln_pclp_redemption/);assert.match(s,/legacy_pclp_bsc_pool_v1/);}
});
