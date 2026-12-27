import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyIndexedRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-indexed-raw-1090.mjs';
import {scanOneHistoricalRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs';
const W='0x'+'1'.repeat(40),C='0x'+'2'.repeat(40),T='0x'+'3'.repeat(40),H='0x'+'5'.repeat(64);
const cursor=150000,head=10000000,from=cursor-23;
const hx=n=>'0x'+n.toString(16);
function row(n,i,dir='in'){
 const hash='0x'+i.toString(16).padStart(64,'0');
 return {hash,uniqueId:hash+':log:1',blockNum:hx(n),from:dir==='in'?C:W,to:dir==='in'?W:C,
 category:'erc20',rawContract:{address:T,value:'0x1',decimal:'0x12'},metadata:{blockTimestamp:'2026-12-01T00:00:00Z'},_direction:dir};
}
const asNode=r=>({hash:r.hash,blockNum:r.blockNum,from:r.from,to:r.to,category:'20',contractAddress:r.rawContract.address,value:r.rawContract.value});
function mock({ins=[],outs=[],nodesIn=ins,nodesOut=outs,keyMode='',changed=false}={}){
 let calls=0,anchors=0;
 const fetchFn=async(url,{body})=>{
  const {id,method,params}=JSON.parse(body);calls++;
  let result;
  if(method==='eth_getBlockByNumber'){anchors++;result={number:hx(head),hash:changed&&anchors>2?'0x'+'6'.repeat(64):H}}
  else{
   const q=params[0],incoming=!!q.toAddress; assert.equal(q.toAddress||q.fromAddress,W);
   if(method==='alchemy_getAssetTransfers'){
    assert.equal(q.maxCount,'0x7d');
    const all=(incoming?ins:outs).filter(r=>Number(BigInt(r.blockNum))>=Number(BigInt(q.fromBlock))&&Number(BigInt(r.blockNum))<=Number(BigInt(q.toBlock)));
    result={transfers:all.slice(0,125),...(all.length>125?{pageKey:'next'}:{})};
   }else{
    assert.equal(method,'nr_getAssetTransfers');assert.equal(q.maxCount,'0x3e8');assert.equal(q.fromBlock,undefined);assert.equal(q.toBlock,undefined);
    const all=incoming?nodesIn:nodesOut;
    const offset=q.pageKey?(keyMode==='repeat'?0:Number(q.pageKey)):0;
    result={transfers:all.slice(offset,offset+1000).map(asNode),pageKey:all.length>offset+1000?(keyMode==='missing'?'':String(offset+1000)):'',PageKey:''};
   }
  }
  return Response.json({jsonrpc:'2.0',id,result});
 };
 return {fetchFn,get calls(){return calls}};
}
const run=(m,overrides={})=>verifyIndexedRawWindow({wallet:W,cursor,head,deadline:20000,now:()=>0,alchemyUrl:'alchemy',nodeUrl:'node',fetchFn:m.fetchFn,...overrides});
test('two providers agree on complete large window, preserves raw values; empty NodeReal key accepted',async()=>{
 const m=mock({ins:[row(200000,1),row(400000,2)],outs:[row(8000000,3,'out')]});
 const r=await run(m);assert.equal(r.to,head);assert.equal(r.from,from);assert.equal(r.rows.length,3);assert.equal(r.nodeInCount,2);assert.equal(r.nodeOutCount,1);assert.equal(r.rpcCalls,10);assert.equal(r.headHash,H);
});
test('cutoff removes whole final partially returned block',async()=>{
 const ins=Array.from({length:130},(_,i)=>row(300000+i*1000,i+1));
 ins[123].blockNum=ins[124].blockNum;
 const r=await run(mock({ins}));assert.equal(r.to,424000-1);assert.equal(r.inCount,123);
});
test('mismatches, missing independent pagination, anchor changes and bounded deadline cannot prove window',async()=>{
 const ins=[row(300000,1),row(400000,2)];
 assert.equal(await run(mock({ins,nodesIn:ins.slice(0,1)})),null);
 assert.equal(await run(mock({ins,changed:true})),null);
 assert.equal(await run(mock({ins}),{deadline:0}),null);
 const old=Array.from({length:1000},(_,i)=>row(i+10,i+10));
 assert.equal(await run(mock({ins,nodesIn:[...old,...ins],keyMode:'missing'})),null);
 assert.equal(await run(mock({ins,nodesIn:[...old,...ins],keyMode:'repeat'})),null);
});
test('complete independent continuation traverses earlier history, but empty cache contradiction is blocked',async()=>{
 const ins=[row(300000,2000)];
 const old=Array.from({length:1000},(_,i)=>row(i+10,i+10));
 const m=mock({ins,nodesIn:[...old,...ins]});
 const r=await run(m);assert.equal(r.nodePages,3);assert.equal(r.to,head);
 const c=await run(m,{rawEmpty:true});assert.deepEqual(c,{contradictionBlock:10});
});
const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002',lease='00000000-0000-4000-8000-000000000003';
const target={user_id:uid,wallet_id:wid,ciphertext:'opaque',raw_cursor:cursor,updated_at:'2026-12-18T00:00:00Z',raw_empty:true,prefix_allowed:false};
const complete={complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],rawDiscardedMissingContract:0,cacheRows:[]};
function worker(proof,ok=true){
 const calls=[];return {calls,args:{sb:{rpc:async(name,params)=>{calls.push({name,params});return {data:ok,error:null}}},head,resolveWallet:async()=>W,inspect:async()=>complete,commit:true,selectedTarget:target,leaseId:lease,now:()=>0,probeIndexed:async()=>proof}};
}
test('worker uses only dedicated lease-bound CAS for wide commit; rejected CAS does not save narrow',async()=>{
 const proof=await run(mock({ins:[row(300000,1)]}));
 const m=worker(proof);const r=await scanOneHistoricalRawWindow({...m.args,inspect:async()=>{throw Error('unexpected narrow')}});
 assert.equal(r.indexedWindowVerified,true);assert.equal(r.historicalCoverageVerified,false);assert.equal(m.calls.length,1);assert.equal(m.calls[0].name,'wallettracking_tln_claim_indexed_raw_save_1090');assert.equal(m.calls[0].params.p_cursor,cursor);assert.equal(m.calls[0].params.p_lease_id,lease);
 const bad=worker(proof,false);await assert.rejects(scanOneHistoricalRawWindow(bad.args),/indexed_raw_save_conflict/);assert.equal(bad.calls.length,1);
});
test('no proof falls back only to regular 100k range; manual/near-head cannot use indexed save',async()=>{
 const m=worker(null);const r=await scanOneHistoricalRawWindow(m.args);assert.equal(r.toBlock,from+99999);assert.equal(m.calls[0].name,'wallettracking_tln_claim_raw_save_1085');
 const near=worker(null);await scanOneHistoricalRawWindow({...near.args,head:cursor+50,probeIndexed:async()=>{throw Error('unexpected')}});assert.equal(near.calls[0].name,'wallettracking_tln_claim_raw_save_1085');
 const dry=worker(null);const v=await scanOneHistoricalRawWindow({...dry.args,commit:false,probeIndexed:async()=>{throw Error('unexpected')}});assert.equal(v.persisted,false);assert.equal(dry.calls.length,0);
});
test('contradicted empty prefix records blocker and does not advance cursor',async()=>{
 const m=worker({contradictionBlock:3});await assert.rejects(scanOneHistoricalRawWindow(m.args),/raw_empty_cache_requires_review/);assert.equal(m.calls[0].name,'wallettracking_tln_claim_daily_raw_prefix_conflict_1085');assert.equal(m.calls.length,1);
});

test('10.94 dense window below 100k is dual-index verified and uses the same atomic audit save',async()=>{
 const ins=Array.from({length:130},(_,i)=>row(cursor+i*3,i+1));
 const m=mock({ins}),p=await run(m);
 assert.equal(p.to,cursor+124*3-1);
 assert.equal(p.inCount,124);assert.equal(p.nodeInCount,124);assert.equal(p.rpcCalls,10);
 const w=worker(p);w.args.selectedTarget={...target,raw_empty:false};
 const result=await scanOneHistoricalRawWindow({...w.args,inspect:async()=>assert.fail('unnecessary regular scan')});
 assert.equal(result.indexedWindowVerified,true);assert.equal(result.toBlock,p.to);assert.equal(w.calls.length,1);
 assert.equal(w.calls[0].name,'wallettracking_tln_claim_indexed_raw_save_1090');
});
test('10.94 one new whole block accepted, never truncate a block or accept zero gain',async()=>{
 const one=Array.from({length:126},(_,i)=>row(i<124?cursor+1:cursor+2,i+1));
 const proof=await run(mock({ins:one}));assert.equal(proof.to,cursor+1);assert.equal(proof.inCount,124);
 const dense=Array.from({length:126},(_,i)=>row(cursor+1,i+1));
 assert.equal(await run(mock({ins:dense})),null);
 const w=worker({...proof,to:cursor});
 await assert.rejects(scanOneHistoricalRawWindow(w.args),/invalid_indexed_raw_proof/);
 assert.equal(w.calls.length,0);
});
test('10.94 small windows still require exact independent match and complete pagination',async()=>{
 const ins=Array.from({length:130},(_,i)=>row(cursor+i*3,i+1));
 assert.equal(await run(mock({ins,nodesIn:ins.slice(1)})),null);
 assert.equal(await run(mock({ins,changed:true})),null);
 const m=mock({ins});
 assert.equal(await run(m,{head:cursor+100000}),null);assert.equal(m.calls,0);
});

test('10.95 larger NodeReal pages verify dense prior history within unchanged caps',async()=>{
 const old=Array.from({length:1811},(_,i)=>row(i+10,i+10));
 const ins=[row(300000,3000),row(400000,3001)];
 const m=mock({ins,nodesIn:[...old,...ins]});
 const r=await run(m);
 assert.equal(r.to,head);assert.equal(r.nodePages,3);assert.equal(r.rpcCalls,11);
 assert.equal(r.nodeInCount,2);assert.equal(r.rows.length,2);
 assert.equal(await run(mock({ins,nodesIn:[...old,ins[0]]})),null);
});
test('10.95 full page without key, repeated key and six-page cap still fail closed',async()=>{
 const ins=[row(300000,9000)];
 const old=Array.from({length:6000},(_,i)=>row(i+10,i+10));
 for(const keyMode of ['missing','repeat','']){
  const m=mock({ins,nodesIn:[...old,...ins],keyMode});
  assert.equal(await run(m),null);
  assert.ok(m.calls<=12);
 }
 const exact=mock({nodesIn:old.slice(0,1000)});
 assert.equal(await run(exact),null);
});
test('10.95 oversized NodeReal response rejected',async()=>{
 const m=mock();
 const r=await run(m,{fetchFn:async(url,options)=>{
  const {id,method}=JSON.parse(options.body);
  if(method==='nr_getAssetTransfers')return Response.json({jsonrpc:'2.0',id,result:{transfers:Array.from({length:1001},(_,i)=>asNode(row(i+10,i+10)))}});
  return m.fetchFn(url,options);
 }});
 assert.equal(r,null);
});
