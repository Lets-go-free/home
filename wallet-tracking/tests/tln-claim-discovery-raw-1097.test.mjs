import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {REWARD_CONTRACTS} from '../supabase/functions/tln-vow-reward-refresh/claim-scoped-raw-1096.mjs';
import {discoverRewardWindow1097,scanOneDiscoveryRawWindow1097} from '../supabase/functions/tln-vow-reward-refresh/claim-discovery-raw-1097.mjs';
import {fetchIndependentReceipt1097} from '../supabase/functions/tln-vow-reward-refresh/claim-independent-receipt-1097.mjs';
import {replayOneHistoricalCandidate} from '../supabase/functions/tln-vow-reward-refresh/claim-history-replay.mjs';
const W='0x'+'1'.repeat(40),C='0x'+'2'.repeat(40),H='0x'+'3'.repeat(64),TX='0x'+'4'.repeat(64),SIS='0x615ca6429a48405faca36bb6f5c7377d6e486754',head=140807230;
const hx=n=>'0x'+n.toString(16);
const row=(n,i,token=REWARD_CONTRACTS[1])=>({hash:'0x'+i.toString(16).padStart(64,'0'),uniqueId:'log:'+i,blockNum:hx(n),from:C,to:W,category:'erc20',rawContract:{address:token,value:'0x1'}});
function mock({ins=[],foreign=false,changed=false,rangeChanged=false,fullNoKey=false}={}){
 const calls=[];let pages=0;
 const fetchFn=async(url,{body})=>{
  assert.equal(url,'alchemy');const {id,method,params}=JSON.parse(body);calls.push({method,params});
  let result;
  if(method==='eth_getBlockByNumber')result={number:hx(head),hash:changed&&calls.length===6?TX:H};
  else {
   assert.equal(method,'alchemy_getAssetTransfers');const q=params[0];pages++;
   assert.deepEqual(q.contractAddresses,REWARD_CONTRACTS);
   let rows=q.toAddress?ins.filter(r=>(foreign||REWARD_CONTRACTS.includes(r.rawContract.address))&&BigInt(r.blockNum)>=BigInt(q.fromBlock)&&BigInt(r.blockNum)<=BigInt(q.toBlock)):[];
   if(rangeChanged&&pages===3)rows=[];
   result={transfers:rows.slice(0,125),...(rows.length>125&&!fullNoKey?{pageKey:'next'}:{})};
  }
  return Response.json({jsonrpc:'2.0',id,result});
 };
 return {calls,fetchFn};
}
const discover=(m,o={})=>discoverRewardWindow1097({wallet:W,cursor:null,head,deadline:20000,now:()=>0,alchemyUrl:'alchemy',fetchFn:m.fetchFn,...o});
test('genesis scan ignores unrelated dense token history, accepts reward from unknown sender; no NodeReal transfer list',async()=>{
 const ins=Array.from({length:6000},(_,i)=>row(i+1,i+1,SIS));ins.push(row(43914121,9000));
 const m=mock({ins}),p=await discover(m);
 assert.equal(p.from,0);assert.equal(p.to,head);assert.equal(p.rows.length,1);assert.equal(p.rows[0].from,C);
 assert.equal(p.source,'alchemy-index-only-v1');assert.equal(p.historicalCoverageVerified,false);
 assert.equal(p.rpcCalls,6);assert.equal(m.calls.filter(c=>c.method==='alchemy_getAssetTransfers').length,4);
});
test('empty transfer discovery is not independent absence proof',async()=>{
 const m=mock(),p=await discover(m);assert.equal(p.to,head);assert.equal(p.rows.length,0);assert.equal(p.historicalCoverageVerified,false);
});
test('foreign token, unstable head, divergent repeat, contradicted empty overlap all fail closed',async()=>{
 for(const m of [mock({ins:[row(100,1,SIS)],foreign:true}),mock({changed:true}),mock({ins:[row(100,1)],rangeChanged:true})])assert.equal(await discover(m),null);
 assert.equal(await discover(mock({ins:[row(100,1)]}),{cursor:100,rawEmpty:true}),null);
});
test('full page without key is truncated only before final block; dense block cannot skip',async()=>{
 let p=await discover(mock({ins:Array.from({length:130},(_,i)=>row(i+1000,i+1)),fullNoKey:true}));
 assert.equal(p.to,1123);assert.equal(p.inCount,124);
 assert.equal(await discover(mock({ins:Array.from({length:126},(_,i)=>row(1,i+1))}),{cursor:0}),null);
});
test('only discovery save, exact lease and audit calls; no save on untrusted result or CAS conflict',async()=>{
 const result=await discover(mock()),calls=[],target={user_id:'u',wallet_id:'w',ciphertext:'opaque',raw_cursor:null,updated_at:null};
 const args={sb:{rpc:async(name,p)=>{calls.push({name,p});return{data:true}}},head,target,leaseId:'lease',resolveWallet:async()=>W,probe:async()=>result};
 const r=await scanOneDiscoveryRawWindow1097(args);assert.equal(r.status,'raw_discovery_saved');assert.equal(r.historicalCoverageVerified,false);
 assert.equal(calls[0].name,'wallettracking_tln_claim_discovery_raw_save_1097');assert.equal(calls[0].p.p_rpc_calls,6);assert.equal(calls[0].p.p_node_in,undefined);
 assert.equal((await scanOneDiscoveryRawWindow1097({...args,probe:async()=>({...result,historicalCoverageVerified:true})})).persisted,false);
 assert.equal(calls.length,1);
 assert.equal((await scanOneDiscoveryRawWindow1097({...args,sb:{rpc:async()=>({data:false})}})).persisted,false);
});
const BLOCK=43914121;
const fixture=()=>({eth_getTransactionByHash:{hash:TX,blockNumber:hx(BLOCK),blockHash:H},eth_getTransactionReceipt:{transactionHash:TX,blockNumber:hx(BLOCK),blockHash:H,status:'0x1',logs:[{transactionHash:TX,blockNumber:hx(BLOCK),blockHash:H,logIndex:'0x1',removed:false}]},eth_getBlockByNumber:{hash:H,number:hx(BLOCK),transactions:[TX]}});
function receiptMock(mutate=()=>{}){
 const responses=fixture();mutate(responses);const calls=[];
 return {calls,fetchFn:async(url,{body})=>{assert.equal(url,'node');const {id,method,params}=JSON.parse(body);calls.push({method,params});return Response.json({jsonrpc:'2.0',id,result:responses[method]})}};
}
const proof=m=>fetchIndependentReceipt1097({txHash:TX,block:BLOCK,rpcUrl:'node',fetchFn:m.fetchFn,now:()=>0});
test('independent receipt, tx and block agree; three NodeReal calls, no asset index',async()=>{
 const m=receiptMock(),p=await proof(m);assert.equal(p.source,'nodereal-bsc-canonical-block');assert.equal(p.blockHash,H);assert.equal(m.calls.length,3);
 assert.deepEqual(m.calls.map(c=>c.method).sort(),['eth_getBlockByNumber','eth_getTransactionByHash','eth_getTransactionReceipt'].sort());
});
test('reject lost or reverted receipt, false canonical block, conflicting log, duplicate log and missing inclusion',async()=>{
 for(const mutate of [
  r=>r.eth_getTransactionReceipt=null,r=>r.eth_getTransactionReceipt.status='0x0',
  r=>r.eth_getBlockByNumber.hash=TX,r=>r.eth_getTransactionReceipt.logs[0].removed=true,
  r=>r.eth_getTransactionReceipt.logs[0].transactionHash=H,r=>r.eth_getTransactionReceipt.logs.push(r.eth_getTransactionReceipt.logs[0]),
  r=>r.eth_getBlockByNumber.transactions=[],r=>r.eth_getTransactionByHash.blockNumber='0x1'
 ])await assert.rejects(proof(receiptMock(mutate)),/independent_receipt_unavailable/);
});
test('discovery candidate cannot be written without independent proof; replay never asserts history coverage',async()=>{
 const UID='00000000-0000-4000-8000-000000000001',WID='00000000-0000-4000-8000-000000000002',leaseId='00000000-0000-4000-8000-000000000003';
 const event={...row(BLOCK,1),hash:TX,_direction:'in'};
 for(const marker of [false,true]){
  const calls=[],sb={rpc:async(name,p)=>{calls.push({name,p});return{data:name.endsWith('lease_1085')?[{user_id:UID,wallet_id:WID,tx_hash:TX,event}]:true}}};
  const result=await replayOneHistoricalCandidate({sb,leaseId,requireIndependentReceipt:true,resolveWallet:async()=>({userId:UID,walletId:WID,wallet:W,ciphertext:'opaque'}),verifyReceipt:async()=>({receiptVerified:true,transferLogsMatched:1,classificationVerified:false,claimProof1085:{status:'proven'},...(marker?{claimReceiptSource1097:'nodereal-bsc-canonical-block',claimReceiptBlockHash1097:H}:{})})});
  assert.equal(calls[1].name,'wallettracking_tln_claim_history_finish_1097');assert.equal(!!calls[1].p.p_evidence,marker);assert.equal(result.proven,marker?1:0);assert.equal(result.historicalCoverageVerified,false);
 }
});
test('migration distinguishes discovery and old proof, guarded RPCs, and production replay requires independent receipt',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261222160000_tln_claim_discovery_receipt_1097.sql',import.meta.url),'utf8');
 assert.deepEqual(sql.match(/not in \(([^)]+)\)/)[1].match(/0x[0-9a-f]{40}/g),REWARD_CONTRACTS);
 assert.match(sql,/coverage_verified boolean not null default false check\(not coverage_verified\)/);
 assert.match(sql,/source text not null default 'alchemy-index-only-v1'/);
 assert.match(sql,/union all\s+select user_id,wallet_id,payload from public\.tln_vow_claim_discovery_raw_1097/);
 assert.match(sql,/d\.discovery_lease_1097 is distinct from p_lease_id/);
 assert.match(sql,/d\.discovery_lease_1097 is not distinct from p_lease_id/);
 const edge=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
 assert.match(edge,/requireIndependentReceipt:true/);assert.match(edge,/fetchIndependentReceipt1097\(\{txHash:event.hash,block:event.block,rpcUrl:NODEREAL_BSC_RPC_URL/);
 assert.match(edge,/stakingContracts,pair\)/);assert.match(edge,/independentPair\?\?await memo\.get/);
});
