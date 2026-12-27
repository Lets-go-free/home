import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyInitialRawPrefix} from '../supabase/functions/tln-vow-reward-refresh/claim-prefix-1085.mjs';
import {scanOneHistoricalRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs';
import {runClaimDailyStep} from '../supabase/functions/tln-vow-reward-refresh/claim-daily-1085.mjs';
const W='0x'+'1'.repeat(40),C='0x'+'2'.repeat(40),T='0x'+'3'.repeat(40),H='0x'+'4'.repeat(64),ANCHOR='0x'+'5'.repeat(64);
const HEAD=2000000,FIRST=1500000,hex=n=>'0x'+n.toString(16);
const AL='https://alchemy.mock/',NR='https://node.mock/';
const arow=(block=FIRST)=>({category:'erc20',blockNum:hex(block),hash:H,from:C,to:W,rawContract:{address:T,value:'0x0'},uniqueId:H+':log:1',_direction:'in'});
const nrow=(block=FIRST)=>({category:'20',blockNum:hex(block),hash:H,from:C,to:W,contractAddress:T,value:'0x0'});
function setup({cursor=null,alter,rows=[arow()]}={}){
 const requests=[];
 const fetchFn=async(url,options)=>{
   const req=JSON.parse(options.body),node=url===NR;requests.push({url,...req});
   let result;
   if(req.method==='eth_chainId')result='0x38';
   else if(req.method==='eth_getBlockByNumber')result={number:hex(HEAD),hash:ANCHOR};
   else{
     const q=req.params[0];assert.equal(q.order,'asc');assert.equal(q.excludeZeroValue,false);assert.equal(q.maxCount,'0x1');
     assert.equal(q.contractAddresses,undefined);assert.ok(q.fromAddress===W||q.toAddress===W);
     if(node){assert.equal(q.fromBlock,undefined);assert.equal(q.toBlock,undefined);assert.deepEqual(q.category,['20']);}
     else{assert.equal(q.fromBlock,'0x0');assert.deepEqual(q.category,['erc20']);}
     result={transfers:q.toAddress&&(node||q.toBlock===hex(HEAD))?[node?nrow():arow()]:[]};
   }
   let body={jsonrpc:'2.0',id:req.id,result};
   if(alter)body=alter(body,{node,req})??body;
   return Response.json(body);
 };
 const x={wallet:W,head:HEAD,cursor,deadline:14000,alchemyUrl:AL,nodeUrl:NR,fetchFn,now:()=>0,
  inspectBoundary:async(w,b,d)=>{assert.equal(w,W);assert.equal(b,FIRST);assert.equal(d,14000);return rows;}};
 return {x,requests,run:()=>verifyInitialRawPrefix(x)};
}
test('two independent ascending indexes, exact empty prefix, zero transfer boundary and matching anchor',async()=>{
 const m=setup(),r=await m.run();assert.deepEqual(r,{head:HEAD,firstBlock:FIRST,headHash:ANCHOR,alchemyIn:FIRST,alchemyOut:null,nodeIn:FIRST,nodeOut:null,rpcCalls:9});
 assert.equal(m.requests.filter(q=>q.method==='nr_getAssetTransfers').length,2);
 assert.equal(m.requests.filter(q=>q.method==='alchemy_getAssetTransfers').length,4);
 assert.ok(m.requests.some(q=>q.params[0]?.toBlock===hex(FIRST-1)));
});
test('node first event after fixed head in second direction does not become a historical event',async()=>{
 const m=setup({alter:(b,{node,req})=>{
   if(node&&req.method==='nr_getAssetTransfers'&&req.params[0].fromAddress)b.result.transfers=[{...nrow(HEAD+1),from:W,to:C}];
   return b;}});
 const r=await m.run();assert.equal(r.alchemyOut,null);assert.equal(r.nodeOut,HEAD+1);
});
test('no positive boundary, no gain or no archive configuration: no jump',async()=>{
 const m=setup({alter:(b,{req})=>{if(req.method==='alchemy_getAssetTransfers')b.result.transfers=[];return b}});
 assert.equal(await m.run(),null);assert.equal(m.requests.length,2);
 const n=setup({cursor:FIRST-1});assert.equal(await n.run(),null);assert.equal(n.requests.length,2);
 const z=setup();z.x.nodeUrl='';assert.equal(await z.run(),null);assert.equal(z.requests.length,0);
});
test('different first block, wrong chain or missing boundary invalidates prefix',async()=>{
 for(const alter of [
   (b,{node,req})=>{if(node&&req.method==='nr_getAssetTransfers'&&req.params[0].toAddress)b.result.transfers=[nrow(FIRST-1)];return b},
   (b,{req})=>{if(req.method==='eth_chainId')b.result='0x1';return b},
   (b,{node,req})=>{if(node&&req.method==='eth_getBlockByNumber')b.result.hash=H;return b},
   (b,{node,req})=>{if(node&&req.method==='eth_getBlockByNumber')b.result.number=hex(HEAD-1);return b}])assert.equal(await setup({alter}).run(),null);
 assert.equal(await setup({rows:[]}).run(),null);
 assert.equal(await setup({rows:[{...arow(),rawContract:{address:T,value:'0x1'}}]}).run(),null);
});
test('nonempty prefix, pagination on empty page, invalid transfer scope, malformed response/ID and RPC error never jump',async()=>{
 const mutations=[
  (b)=>{b.result.transfers=[arow(FIRST-1)];},
  (b)=>{b.result.pageKey='continuation';},
  (b)=>{b.result.PageKey='continuation';},
  (b)=>{b.result.transfers=[{...arow(FIRST-1),to:C}];},
  (b)=>{delete b.result.transfers;},
  (b)=>{b.id=9999;},
  (b)=>{b.error={code:-32000};},
  (b)=>{b.result.transfers=[arow(FIRST-1),arow(FIRST-2)];}
 ];
 for(const mutate of mutations){
  const m=setup({alter:(b,{req})=>{if(req.method==='alchemy_getAssetTransfers'&&req.params[0].toBlock===hex(FIRST-1))mutate(b);return b;}});
  assert.equal(await m.run(),null);
 }
});
test('existing empty cursor contradicted by observed earlier transfer blocks continuation',async()=>{
 await assert.rejects(setup({cursor:FIRST}).run(),/raw_empty_cache_contradiction/);
 const m=setup({cursor:500000,alter:(b,{node,req})=>{if(node&&req.method==='nr_getAssetTransfers'&&req.params[0].toAddress)b.result.transfers=[nrow(400000)];return b;}});
 await assert.rejects(m.run(),/raw_empty_cache_contradiction/);
});
test('deadline and provider failures cannot yield a proof',async()=>{
 const m=setup();m.x.now=()=>14000;assert.equal(await m.run(),null);assert.equal(m.requests.length,0);
 const n=setup();n.x.fetchFn=async()=>{throw Error('transport')};assert.equal(await n.run(),null);
});
const UID='10850000-0000-4000-8000-000000000010',WID='10850000-0000-4000-8000-000000000011',LID='10850000-0000-4000-8000-000000000012';
const target={user_id:UID,wallet_id:WID,ciphertext:'cipher',raw_cursor:null,updated_at:null,raw_empty:true,prefix_allowed:true};
const complete=items=>({complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],rawDiscardedMissingContract:0,cacheRows:items});
function worker({proof=true,t=target,save=true,commit=true}={}){
 const calls=[],ranges=[],m=setup();
 const x={sb:{rpc:async(name,params)=>{calls.push({name,params});return {data:save}}},selectedTarget:t,leaseId:LID,head:HEAD,commit,
  resolveWallet:async()=>W,now:()=>0,inspect:async(w,f,to)=>{ranges.push([f,to]);return complete(f===FIRST?[arow()]:[])},
  probePrefix:async opts=>proof?verifyInitialRawPrefix({...m.x,...opts}):null};
 return {x,calls,ranges,run:()=>scanOneHistoricalRawWindow(x)};
}
test('raw worker uses atomic audit/CAS, does not save the boundary itself, resumes at overlap',async()=>{
 const m=worker(),r=await m.run();assert.equal(r.status,'raw_prefix_saved');assert.equal(r.toBlock,FIRST-1);
 assert.deepEqual(m.ranges,[[FIRST,FIRST]]);assert.equal(m.calls.length,1);
 const {name,params}=m.calls[0];assert.equal(name,'wallettracking_tln_claim_daily_raw_prefix_save_1085');assert.equal(params.p_lease_id,LID);assert.equal(params.p_cursor,null);assert.equal(params.p_first,FIRST);
 const n=worker({t:{...target,raw_cursor:FIRST-1,updated_at:'2026-12-17T00:00:00Z'}});n.x.probePrefix=async()=>null;
 const r2=await n.run();assert.equal(r2.fromBlock,FIRST-24);assert.equal(r2.status,'raw_window_saved');
});
test('nonempty/unreserved cache, preview or failed independent proof uses normal bounded scan',async()=>{
 for(const m of [worker({proof:false}),worker({t:{...target,raw_empty:false}}),worker({t:{...target,prefix_allowed:false}}),worker({commit:false})]){
  const r=await m.run();assert.equal(r.toBlock,99999);assert.deepEqual(m.ranges,[[0,99999]]);
  assert.ok(!m.calls.some(c=>c.name.includes('prefix')));
 }
});
test('prefix CAS conflict never falls back to stale raw write or marks saved',async()=>{
 const m=worker({save:false});await assert.rejects(m.run(),/raw_prefix_save_conflict/);assert.equal(m.calls.length,1);
});
test('daily coordinator recognizes atomic prefix save as successful raw work',async()=>{
 const calls=[];const r=await runClaimDailyStep({leaseId:LID,sb:{rpc:async(name,p)=>{calls.push([name,p]);return {data:name.includes('_lease_')?[{phase:'raw',target_head:HEAD}]:name.includes('raw_target')?[target]:true}}},
   scanRaw:async(h,t,l)=>{assert.equal(h,HEAD);assert.equal(t,target);assert.equal(l,LID);return {ok:true,persisted:true,status:'raw_prefix_saved'};}});
 assert.equal(r.status,'daily_work');assert.equal(calls.at(-1)[1].p_outcome,'work');
});
test('migration requires active scope and CAS, positive matching boundary, atomic audit, once per wallet/day probe',()=>{
 const read=n=>fs.readFileSync(new URL('../supabase/migrations/'+n,import.meta.url),'utf8');
 const s=read('20261217225000_tln_claim_raw_prefix_1085.sql'),d=read('20261217224000_tln_claim_daily_1085.sql');
 for(const direction of ['in','out'])assert.ok(s.includes(`p_alchemy_${direction} is distinct from (case when p_node_${direction}<=p_head then p_node_${direction} else null end)`));
 for(const x of ['d.lease_id is distinct from p_lease_id','d.raw_user is distinct from p_user','d.raw_wallet is distinct from p_wallet','d.target_head is distinct from p_head','p_first is distinct from least(p_alchemy_in,p_alchemy_out)','c.payload=\'[]\'::jsonb','c.last_scanned_block=p_cursor and c.updated_at=p_updated','w.evm_address_ciphertext=p_ciphertext','w.is_own_wallet is distinct from false','on conflict do nothing','insert into public.tln_vow_claim_raw_prefix_audit_1085','enable row level security'])assert.ok(s.includes(x),x);
 assert.match(d,/q.prefix_attempt_day is distinct from d.scan_day or q.prefix_pending/);
 assert.match(d,/prefix_attempt_day=coalesce\(excluded.prefix_attempt_day,q.prefix_attempt_day\)/);
 assert.doesNotMatch(s,/cron\.|reward_classification_verified|historical_completeness_verified/);
});

test('contradicted empty cache records persistent review blocker, never scans past the old cursor',async()=>{
 const m=worker({t:{...target,raw_cursor:FIRST,updated_at:'2026-12-17T00:00:00Z'}});
 m.x.probePrefix=async()=>{const e=Error('contradiction');e.code='raw_empty_cache_contradiction';e.observedBlock=FIRST-1;throw e};
 await assert.rejects(m.run(),/raw_empty_cache_requires_review/);
 assert.deepEqual(m.ranges,[]);assert.equal(m.calls.length,1);assert.equal(m.calls[0].name,'wallettracking_tln_claim_daily_raw_prefix_conflict_1085');
 assert.equal(m.calls[0].params.p_observed,FIRST-1);
 const d=fs.readFileSync(new URL('../supabase/migrations/20261217224000_tln_claim_daily_1085.sql',import.meta.url),'utf8');
 assert.match(d,/and q.prefix_conflict_block is null/);assert.match(d,/prefix_pending=excluded.prefix_pending or q.prefix_pending/);
 assert.match(d,/failures=0,next_due=stamp,prefix_pending=false/);
});
