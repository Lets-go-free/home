import test from 'node:test';
import assert from 'node:assert/strict';
import {previewExactPriceAtBlock873, processClaimExactPrice1003} from '../supabase/functions/dao-reward-refresh/price-target-worker.ts';
const pair='0x38acbfa5108d3c76d6cea4d380182e832a289b57';
const aptm='0x110ac02ba3384bc055c13a87766049a74517beda';
const usdt='0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f';
const sync='0x1c411e9a96e071241c2f21f7726b17ae89e3cab4c78be50e062b03a9fffbbad1';
const block=16000000, tx='0x'+'a'.repeat(64), job={user_id:'u',wallet_id:'w'};
const word=n=>BigInt(n).toString(16).padStart(64,'0');
const hx=n=>'0x'+n.toString(16);
const reserves=(a=4n*10n**18n,b=2n*10n**6n)=>'0x'+word(a)+word(b);
const log=(b,i,data=reserves(),hash=tx)=>({address:pair,topics:[sync],transactionHash:hash,blockNumber:hx(b),logIndex:hx(i),data});
function setup(t,{archive=true,chain=2786,wrongPool=false,reverse=false,logs=()=>[],cache=null,saveError=false}={}){
 const calls=[],writes=[],applied=[],scopes=[];
 const sb={from(table){
  if(table==='chains'){const q={select(){return q},eq(k,v){assert.equal(k,'chain_key');assert.equal(v,'apertum');return q},single:async()=>({data:{rpc_url:'https://rpc.apertum.io/',archive_rpc_url:'https://rpc.apertum.io/',evm_chain_id:2786}})};return q;}
  assert.equal(table,'aptm_price_anchors');const q={select(){return q},eq(k,v){scopes.push([k,v]);return q},maybeSingle:async()=>({data:cache}),upsert:async(row,opts)=>{writes.push({row,opts});return {error:saveError?{message:'simulated write failure'}:null}}};return q;
 },async rpc(name,p){if(name==='wallettracking_dao_reserve_exact_price_target_1003'){assert.deepEqual(p,{p_user:'u',p_wallet:'w',p_tx:tx});return {data:[{...job,tx_hash:tx,claim_block:block}]};}assert.equal(name,'wallettracking_dao_apply_exact_target_anchors_scoped');applied.push(p);return {data:1};}};
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original});
 globalThis.fetch=async(url,opts)=>{
  assert.equal(new URL(url).origin,'https://rpc.apertum.io');const r=JSON.parse(opts.body);calls.push(r);
  let result;const error=()=>Response.json({jsonrpc:'2.0',id:r.id,error:{message:'simulated RPC failure'}});
  if(r.method==='eth_chainId')result=hx(chain);
  else if(r.method==='eth_call'){
   const [{to,data},tag]=r.params;
   if(data==='0x0dfe1681')result='0x'+(reverse?usdt:aptm).slice(2).padStart(64,'0');
   else if(data==='0xd21220a7')result='0x'+(wrongPool?'0'.repeat(40):(reverse?aptm:usdt).slice(2)).padStart(64,'0');
   else if(data==='0x313ce567')result='0x'+word(to===aptm?18:6);
   else if(data==='0x0902f1ac'){assert.equal(to,pair);assert.equal(tag,hx(block));if(!archive)return error();result=reverse?reserves(2n*10n**6n,4n*10n**18n):reserves();}
   else throw Error('Unexpected call '+data);
  }else if(r.method==='eth_getLogs'){
   const f=r.params[0];assert.equal(f.address,pair);assert.deepEqual(f.topics,[sync]);const lo=Number(BigInt(f.fromBlock)),hi=Number(BigInt(f.toBlock));assert.ok(hi<=block);result=logs(lo,hi);if(result===null)return error();
  }else throw Error('Unexpected RPC '+r.method);
  return Response.json({jsonrpc:'2.0',id:r.id,result});
 };
 return {sb,calls,writes,applied,scopes};
}
test('historical reserve state at exact target, no writes or Sync scan in preview',async t=>{const s=setup(t);const r=await previewExactPriceAtBlock873(s.sb,block);assert.equal(r.priceUsd,.5);assert.equal(r.proofBlock,block);assert.equal(r.source,'historical-pool-state');assert.equal(s.calls.filter(c=>c.method==='eth_getLogs').length,0);assert.equal(s.writes.length,0);assert.equal(s.applied.length,0);});
test('reversed pool token order and different decimals',async t=>{const s=setup(t,{reverse:true});assert.equal((await previewExactPriceAtBlock873(s.sb,block)).priceUsd,.5);});
test('archive failure: latest predecessor Sync selected by block and log index',async t=>{const s=setup(t,{archive:false,logs:()=>[log(block-8,9,reserves(4n*10n**18n,8n*10n**6n)),log(block-3,0,reserves(4n*10n**18n,4n*10n**6n)),log(block-3,2)]});const r=await previewExactPriceAtBlock873(s.sb,block);assert.equal(r.priceUsd,.5);assert.equal(r.proofBlock,block-3);assert.equal(r.proofLogIndex,2);assert.equal(r.source,'verified-predecessor-sync');assert.equal(s.writes.length,0);});
test('RPC range limit splits the interval and preserves latest event',async t=>{const s=setup(t,{archive:false,logs:(lo,hi)=>hi-lo+1>500?null:lo<=block-2&&hi>=block-2?[log(block-2,0)]:[]});const r=await previewExactPriceAtBlock873(s.sb,block);assert.equal(r.proofBlock,block-2);const intervals=s.calls.filter(c=>c.method==='eth_getLogs').map(c=>c.params[0]).map(f=>[Number(BigInt(f.fromBlock)),Number(BigInt(f.toBlock))]);assert.deepEqual(intervals,[[block-511,block],[block-511,block-256],[block-255,block]]);});
test('scoped uncached target writes exact anchor then prices only reserved transaction',async t=>{const s=setup(t);const r=await processClaimExactPrice1003(s.sb,job,tx);assert.equal(r.pricedFlows,1);assert.equal(r.anchorsInserted,1);assert.equal(s.writes.length,1);const {row,opts}=s.writes[0];assert.equal(row.target_block,block);assert.equal(row.sync_block,block);assert.equal(row.aptm_usd,.5);assert.equal(row.pool_address,pair);assert.equal(row.parser_version,1);assert.equal(opts.ignoreDuplicates,true);assert.deepEqual(s.applied,[{p_user:'u',p_wallet:'w',p_limit:10,p_tx:tx}]);assert.ok(s.scopes.some(([k,v])=>k==='target_block'&&v===block));});
test('unavailable reserve and incomplete Sync coverage: blocked without price writes',async t=>{const s=setup(t,{archive:false,logs:()=>null});const r=await processClaimExactPrice1003(s.sb,job,tx);assert.equal(r.stopped,'proof_or_save_failure');assert.equal(r.pricedFlows,0);assert.equal(s.writes.length,0);assert.equal(s.applied.length,0);assert.ok(s.calls.some(c=>c.method==='eth_getLogs'));});
test('wrong remote chain and wrong pool contracts refused',async t=>{await t.test('chain',async t=>{const s=setup(t,{chain:1});const r=await processClaimExactPrice1003(s.sb,job,tx);assert.equal(r.pricedFlows,0);assert.match(r.results[0].reason,/chain ID mismatch/);assert.equal(s.writes.length,0);assert.equal(s.applied.length,0);});await t.test('pool',async t=>{const s=setup(t,{wrongPool:true});const r=await processClaimExactPrice1003(s.sb,job,tx);assert.equal(r.pricedFlows,0);assert.match(r.results[0].reason,/unexpected token contracts/);assert.equal(s.writes.length,0);assert.equal(s.applied.length,0);});});
test('failed anchor save never applies price to a flow',async t=>{const s=setup(t,{saveError:true});const r=await processClaimExactPrice1003(s.sb,job,tx);assert.equal(r.stopped,'proof_or_save_failure');assert.equal(s.writes.length,1);assert.equal(s.applied.length,0);});
test('prelaunch preview does not request RPC or write',async t=>{const s=setup(t);const r=await previewExactPriceAtBlock873(s.sb,88355);assert.equal(r.status,'unpriced_before_exact_anchor');assert.equal(r.priceUsd,null);assert.equal(s.calls.length,0);assert.equal(s.writes.length,0);assert.equal(s.applied.length,0);});
