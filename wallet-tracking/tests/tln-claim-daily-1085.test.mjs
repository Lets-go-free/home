import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runClaimDailyStep} from '../supabase/functions/tln-vow-reward-refresh/claim-daily-1085.mjs';
import {scanOneHistoricalRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs';
const leaseId='10850000-0000-4000-8000-000000000001';
const target={user_id:leaseId,wallet_id:'10850000-0000-4000-8000-000000000002',ciphertext:'secret-cipher',raw_cursor:null,updated_at:null};
const sql=fs.readFileSync(new URL('../supabase/migrations/20261217224000_tln_claim_daily_1085.sql',import.meta.url),'utf8');
const edge=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
const draft=fs.readFileSync(new URL('../docs/diagnostics/tln-claim-daily-cron-disabled-1085.sql',import.meta.url),'utf8');
const prefix='wallettracking_tln_claim_daily_';
function setup(phase='raw',head=null,targets=[target]){
 const calls=[],workers=[];
 const sb={rpc:async(name,params)=>{
   assert.equal(params.p_lease_id,leaseId);
   const k=name.slice(prefix.length,-5);calls.push([k,params]);
   return {data:{lease:phase?[{phase,target_head:head}]:[],head:true,raw_target:targets,finish:true}[k]};
 }};
 const x={sb,leaseId,headFn:async()=>{workers.push('head');return 200012},
   scanRaw:async(h,t)=>{workers.push('raw');assert.equal(h,200000);assert.equal(t,target);return {ok:true,persisted:true,status:'raw_window_saved',ciphertext:t.ciphertext}},
   runReplay:async()=>{workers.push('replay');return {ok:true,status:'cached_candidate_replayed',attempted:1}},
   runFacts:async()=>{workers.push('facts');return {ok:true,status:'historical_fact_ready',attempted:1}},
   runCost:async()=>{workers.push('cost');return {ok:true,status:'pending',attempted:1}}};
 return {x,calls,workers,run:()=>runClaimDailyStep(x)};
}
test('idle/busy/exhausted lease has no provider or finish call',async()=>{
 const m=setup(null);assert.equal((await m.run()).status,'no_due_daily_phase');
 assert.deepEqual(m.workers,[]);assert.deepEqual(m.calls.map(c=>c[0]),['lease']);
});
test('first raw gets tip minus 12, stores once, then selects a single encrypted wallet',async()=>{
 const m=setup();const r=await m.run();assert.equal(r.status,'daily_work');
 assert.deepEqual(m.workers,['head','raw']);assert.deepEqual(m.calls.map(c=>c[0]),['lease','head','raw_target','finish']);
 assert.equal(m.calls[1][1].p_head,200000);assert.equal(r.historyComplete,false);assert.ok(!JSON.stringify(r).includes(target.ciphertext));
});
test('fixed head reused, no head call or new query when caught up',async()=>{
 const m=setup('raw',200000,[]);assert.equal((await m.run()).status,'daily_idle');
 assert.deepEqual(m.workers,[]);assert.deepEqual(m.calls.map(c=>c[0]),['lease','raw_target','finish']);
});
test('failed raw wallet gets retry outcome, scheduler can move on',async()=>{
 const m=setup('raw',200000);m.x.scanRaw=async()=>{throw Error('private URL')};
 const r=await m.run();assert.equal(r.status,'daily_retry_pending');assert.equal(m.calls.at(-1)[1].p_outcome,'retry');assert.ok(!JSON.stringify(r).includes('private'));
});
test('a raw preview or false CAS cannot count as successful work',async()=>{
 const m=setup('raw',200000);m.x.scanRaw=async()=>({ok:true,persisted:false,status:'raw_window_preview'});
 assert.equal((await m.run()).status,'daily_retry_pending');
});
test('invalid or broken head fails before selecting a wallet, applies phase backoff',async()=>{
 const m=setup();m.x.headFn=async()=>12;
 assert.equal((await m.run()).status,'daily_failed');assert.deepEqual(m.calls.map(c=>c[0]),['lease','finish']);
 assert.equal(m.calls.at(-1)[1].p_outcome,'failed');
});
test('only one of replay, facts, cost called in a lease; no raw or head',async()=>{
 for(const [phase,status] of [['replay','daily_work'],['facts','daily_work'],['cost','daily_retry_pending']]){
   const m=setup(phase);assert.equal((await m.run()).status,status);assert.deepEqual(m.workers,[phase]);
   assert.deepEqual(m.calls.map(c=>c[0]),['lease','finish']);
 }
});
test('fact validation conflict stays pending and empty stage is idle',async()=>{
 const m=setup('facts');m.x.runFacts=async()=>({ok:false,status:'historical_fact_validation_conflict',attempted:1});
 assert.equal((await m.run()).status,'daily_retry_pending');
 const n=setup('replay');n.x.runReplay=async()=>({ok:true,status:'no_due_cached_candidate',attempted:0});
 assert.equal((await n.run()).status,'daily_idle');
});
test('finish conflict is not reported as saved or complete',async()=>{
 const m=setup('cost');const call=m.x.sb.rpc;
 m.x.sb.rpc=async(name,p)=>name.endsWith('finish_1085')?{data:false}:call(name,p);
 await assert.rejects(m.run(),/daily_finish_conflict/);
});
test('selected raw target uses existing CAS and does not reselect another wallet',async()=>{
 const calls=[];const result=await scanOneHistoricalRawWindow({sb:{rpc:async(name,p)=>{calls.push([name,p]);return {data:true}}},
   head:200000,selectedTarget:target,commit:true,
   resolveWallet:async row=>{assert.equal(row,target);return '0x'+'1'.repeat(40)},
   inspect:async()=>({complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],rawDiscardedMissingContract:0,cacheRows:[]})});
 assert.equal(result.persisted,true);assert.equal(calls.length,1);
 assert.equal(calls[0][0],'wallettracking_tln_claim_raw_save_1085');assert.equal(calls[0][1].p_wallet,target.wallet_id);
});
test('SQL: singleton lock, daily head, fair phases, budget reservation, wallet backoff and own scope',()=>{
 for(const x of ['for update','d.runs>=240','runs=x.runs+1','target_head is null','d.lease_until>stamp','p.last_started nulls first','failures=p.failures+1','q.failures<3','q.next_due<=stamp','w.is_own_wallet is distinct from false','d.target_head-500000','p_outcome=\'failed\'','lease_until=stamp+interval \'3 minutes\'','enable row level security','from public,anon,authenticated'])assert.ok(sql.includes(x),x);
 assert.doesNotMatch(sql,/cron\.|net\.http_post/);
 assert.match(draft,/wallettracking_tln_claim_daily_due_1085\(\)/);
 assert.match(draft,/cron\.alter_job\(job,active:=false\)/);
 assert.ok(edge.indexOf("if(body?.mode==='claim-daily-1085')")>edge.indexOf("if(diff!==0) return reply({ok:false,error:'Unauthorized'},401)"));
 assert.match(edge,/runClaimDiscovery1097\(sb,head,target,leaseId\)/);
 assert.match(edge,/rawTargetRpc:'wallettracking_tln_claim_daily_discovery_target_1097'/);
});
