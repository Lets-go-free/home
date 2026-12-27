import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GRAPH_REGISTRIES,JOIN_TOPIC,REVIEW_TOPICS,parseGraphLog,scanGraphWindow,runGraphDelta,createGraphRpc} from '../supabase/functions/tln-vow-reward-refresh/team-graph-delta-1085.mjs';
const registry=GRAPH_REGISTRIES[1],child='0x'+'1'.repeat(40),parent='0x'+'2'.repeat(40),tx='0x'+'3'.repeat(64);
const h=n=>'0x'+BigInt(n).toString(16).padStart(64,'0'),x=n=>'0x'+n.toString(16);
const w=a=>a.slice(2).padStart(64,'0');
const cursor={registry_contract:registry,last_scanned_block:100,last_block_hash:h(100),lease_id:'lease'};
const join={address:registry,topics:[JOIN_TOPIC],data:'0x'+w(child)+w(parent)+w(h(7)),removed:false,
 blockNumber:x(102),blockHash:h(102),transactionHash:tx,logIndex:'0x0'};
const review={...join,topics:[REVIEW_TOPICS[1]],transactionHash:h(77),data:'0x1234'};
function mock({logs=[join],head=120,chain='0x38',badBlock=null,parentResult=parent,failGetter=false,reorg=false,dense=false}={}){
 const calls=[],encoded=[],seen=new Map();
 const rpc=async(method,params)=>{
  calls.push([method,params]);
  if(method==='eth_chainId')return chain;
  if(method==='eth_blockNumber')return x(head);
  if(method==='eth_getBlockByNumber'){
   const n=Number(BigInt(params[0])),count=(seen.get(n)||0)+1;seen.set(n,count);
   return {number:x(n),hash:h(n===badBlock||(reorg&&n===108&&count>1)?n+1000:n)};
  }
  if(method==='eth_getLogs'){
   const {fromBlock,toBlock}=params[0];
   if(dense&&Number(BigInt(toBlock))-Number(BigInt(fromBlock))>3)return Array(41).fill(join);
   return logs.filter(l=>BigInt(l.blockNumber)>=BigInt(fromBlock)&&BigInt(l.blockNumber)<=BigInt(toBlock));
  }
  if(method==='eth_call')return '0x1234';
  throw Error('unexpected_method');
 };
 const loadEthers=async()=>({Interface:class{
  encodeFunctionData(name,[rows]){assert.equal(name,'aggregate3');encoded.push(...rows);return '0x9876'}
  decodeFunctionResult(name,raw){assert.equal(name,'aggregate3');assert.equal(raw,'0x1234');return [[
   {success:!failGetter,returnData:h(7)},{success:true,returnData:'0x'+w(child)},
   {success:true,returnData:'0x'+w(parentResult)},{success:true,returnData:'0x'+w(child)+w(parent)}
  ]]}
 }});
 return {rpc,loadEthers,calls,encoded};
}
test('confirmed delta starts at cursor+1; join uses all four getters at end block',async()=>{
 const m=mock(),r=await scanGraphWindow({cursor,...m});
 assert.equal(r.previous,100);assert.equal(r.to,108);assert.equal(r.toHash,h(108));assert.equal(r.caughtUp,true);
 assert.equal(r.events[0].child,child);assert.equal(r.events[0].node_id,'7');
 const [q]=m.calls.find(([method])=>method==='eth_getLogs').slice(1)[0];
 assert.equal(q.fromBlock,x(101));assert.equal(q.toBlock,x(108));assert.equal(q.address,registry);
 assert.deepEqual(q.topics,[[JOIN_TOPIC,...REVIEW_TOPICS]]);
 assert.deepEqual(m.encoded.map(e=>e.callData.slice(0,10)),['0x380940fb','0x60410fbb','0x1972ba3a','0xd1af1fe5']);
 assert.equal(m.calls.find(([method])=>method==='eth_call')[1][1],x(108));
});
test('known migration is review-only; no identity or parent inferred',async()=>{
 const m=mock({logs:[review]}),r=await scanGraphWindow({cursor,...m});
 assert.equal(r.events[0].kind,'review');assert.equal(r.events[0].child,undefined);assert.equal(m.encoded.length,0);
});
test('wrong chain, stale anchor, wrong block, getter error, parent conflict and reorg fail closed',async()=>{
 for(const options of [{chain:'0x1'},{badBlock:100},{badBlock:102},{failGetter:true},{parentResult:child},{reorg:true},{head:110}]){
  await assert.rejects(scanGraphWindow({cursor,...mock(options)}));
 }
});
test('malformed log, foreign registry, removed, bad hash and self parent rejected',()=>{
 for(const bad of [{...join,topics:[]},{...join,address:GRAPH_REGISTRIES[0]},{...join,removed:true},
  {...join,blockHash:'0x0'},{...join,data:'0x'+w(child)+w(child)+w(h(7))}]){
   assert.throws(()=>parseGraphLog(bad,registry,101,108));
 }
});
test('dense window bisected without skipping; maximum normal span 50000 blocks',async()=>{
 const m=mock({dense:true}),r=await scanGraphWindow({cursor,...m});
 assert.equal(r.to,104);assert.equal(r.caughtUp,false);assert.equal(r.events.length,1);
 assert.equal(m.calls.filter(([method])=>method==='eth_getLogs').length,2);
 const big=await scanGraphWindow({cursor,...mock({head:100000,logs:[]})});
 assert.equal(big.to,50100);assert.equal(big.caughtUp,false);
});
test('no new confirmed blocks yields only a caught-up check; no log or getter RPC',async()=>{
 const m=mock({head:112}),r=await scanGraphWindow({cursor,...m});
 assert.equal(r.to,100);assert.equal(r.caughtUp,true);assert.deepEqual(r.events,[]);
 assert.equal(m.calls.some(([method])=>['eth_getLogs','eth_call'].includes(method)),false);
});
test('RPC transport rejects wrong id, non HTTPS and deadline exhaustion',async()=>{
 const bad=createGraphRpc({rpcUrl:'https://example.test/key',fetchFn:async()=>Response.json({jsonrpc:'2.0',id:999,result:'0x38'})});
 await assert.rejects(bad('eth_chainId',[]));
 assert.throws(()=>createGraphRpc({rpcUrl:'http://example.test/key'}));
 const expired=createGraphRpc({rpcUrl:'https://example.test/key',now:()=>100,deadline:99,fetchFn:()=>{throw Error('not_called')}});
 await assert.rejects(expired('eth_chainId',[]),/rpc_budget/);
});
test('worker finishes only complete windows and releases failing leases without a finish',async()=>{
 for(const fail of [false,true]){
  const calls=[],sb={rpc:async(name,args)=>{calls.push([name,args]);if(name.includes('_lease_'))return {data:[cursor]};return {data:name.includes('_finish_')?{committed:true,inserted_joins:1,review_events:0}:true}}};
  const r=await runGraphDelta({sb,leaseId:'lease',rpcUrl:'https://example.test/key',scan:async()=>{
   if(fail)throw Error('provider secret must never escape');return {previous:100,previousHash:h(100),to:108,toHash:h(108),events:[],caughtUp:true};
  }});
  assert.equal(r.ok,!fail);assert.equal(r.coverageComplete,false);
  assert.equal(calls.length,2);assert.match(calls[1][0],fail?/_fail_/:/_finish_/);
  assert.doesNotMatch(JSON.stringify(r),/secret/);
 }
});
test('SQL leases, atomic cursor compare-and-set, immutable event evidence, no false graph completion',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261217222000_tln_team_graph_delta_1085.sql',import.meta.url),'utf8').toLowerCase();
 assert.match(sql,/failure_count=case when c.attempt_day is distinct from d then 1/);
 assert.match(sql,/last_scanned_block<>p_previous/);
 assert.match(sql,/last_block_hash<>p_previous_hash/);
 assert.match(sql,/p_to-p_previous>50000/);
 assert.match(sql,/jsonb_array_length\(p_events\)>40/);
 assert.match(sql,/on conflict\(chain_key,contract_address,child_wallet\) do nothing/);
 assert.doesNotMatch(sql,/update public\.tln_vow_(smartnode_graph_cache|identity_global_cache)/);
 assert.ok(sql.indexOf('insert into public.tln_team_graph_event_delta_1085')<sql.indexOf('last_scanned_block=p_to'));
 assert.match(sql,/'coverage_complete',false/);
 assert.match(sql,/revoke all on function public.wallettracking_tln_graph_delta_finish_1085/);
 const cron=readFileSync(new URL('../docs/diagnostics/tln-team-graph-delta-cron-disabled-1085.sql',import.meta.url),'utf8');
 assert.match(cron,/active:=false/);assert.match(cron,/time '03:30'/);
});
