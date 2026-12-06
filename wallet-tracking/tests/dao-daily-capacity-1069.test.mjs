import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const src=readFileSync(new URL('supabase/functions/dao-reward-refresh/index.ts',root),'utf8');
const route=stripTypeScriptTypes('(async()=>{'+src.slice(src.indexOf(" if(body.mode==='cron-daily-step-899'||body.mode==='cron-daily-step-1063')"),src.indexOf(' // 8.19: manual bounded batch'))+'})()');
const migrationDir=new URL('supabase/migrations/',root);
const sql=readFileSync(new URL(readdirSync(migrationDir).find(n=>n.endsWith('_dao_daily_capacity_1069.sql')),migrationDir),'utf8');
const step=(i,over={})=>({statusCode:200,walletId:i%2?'Reto':'other',body:{ok:true,status:'staged',queueStep:i,claimsCreated:1,existingClaimsSynchronized:0,claimTxHash:'tx'+i,readiness:{unresolved:250-i,unrecognizedExceptions:0},referralCoverage:true,...over}});
const empty={statusCode:200,walletId:null,body:{ok:true,status:'no_staged_wallet',claimsCreated:0}};
function harness(results,{mode='cron-daily-step-1063',tick=0,changeDayAfter=Infinity}={}){
 let calls=0,ms=0;const caps=[];
 const ctx={body:{mode},Response,Date:{now:()=>ms},Deno:{env:{get:k=>k==='DAO_REWARD_ENABLE_DAILY_WORKER_1063'?(mode==='cron-daily-step-1063'?'true':'false'):k==='DAO_REWARD_ENABLE_MULTI_WALLET_TEST'?(mode==='cron-daily-step-899'?'true':'false'):'false'}},localDay:()=>calls>=changeDayAfter?'2026-12-07':'2026-12-06',PROJECT:'dao1',daoErrorSummary:e=>String(e?.message||e),sb:{rpc:async()=>({data:[]}),from:()=>({select(){return this},eq(){return this},neq(){return this},limit:async()=>({data:[]})})},runOneStagedReward:async(cap)=>{caps.push(cap);ms+=tick;return results[calls++]??empty;}};
 return {caps,run:async()=>{const response=await vm.runInNewContext(route,ctx);return {status:response.status,data:await response.json()};}};
}
test('batch executes at most ten individually guarded steps and counts all confirmed claims',async()=>{
 const h=harness(Array.from({length:12},(_,i)=>step(i+1)));const r=await h.run();assert.equal(r.status,200);assert.equal(r.data.batch.stepsExecuted,10);assert.equal(r.data.batch.claimsCreated,10);assert.equal(r.data.batch.stopped,'step_limit');assert.equal(r.data.claimsCreated,1);assert.equal(r.data.claimTxHash,'tx10');assert.ok(h.caps.every(c=>c===256));assert.equal(h.caps.length,10);assert.equal(new Set(r.data.batch.steps.map(s=>s.walletId)).size,2);
});
test('stop on completed wallet; preserve prior progress and final readiness',async()=>{const h=harness([step(1),step(2,{status:'completed',claimsCreated:0,readiness:{unresolved:0,unrecognizedExceptions:0}}),step(3)]);const r=await h.run();assert.equal(r.data.status,'completed');assert.equal(r.data.batch.claimsCreated,1);assert.equal(r.data.batch.stepsExecuted,2);assert.equal(r.data.batch.stopped,'wallet_completed');assert.equal(h.caps.length,2);});
test('40s budget limits starting additional steps, not existing work',async()=>{const h=harness([step(1),step(2),step(3)],{tick:21000});const r=await h.run();assert.equal(r.data.batch.stepsExecuted,2);assert.equal(r.data.batch.stopped,'time_budget');assert.equal(r.data.batch.elapsedMs,42000);});
test('stop when no confirmed progress, including a staged blocked candidate',async()=>{const h=harness([step(1,{claimsCreated:0}),step(2)]);const r=await h.run();assert.equal(r.data.batch.stopped,'no_confirmed_progress');assert.equal(h.caps.length,1);});
test('bounded reconciliation of existing claims counts as progress',async()=>{const h=harness([step(1,{claimsCreated:0,existingClaimsSynchronized:500}),step(2,{status:'completed',claimsCreated:0})]);const r=await h.run();assert.equal(r.data.batch.stepsExecuted,2);assert.equal(r.data.batch.existingClaimsSynchronized,500);});
test('error stops batch and preserves earlier successful step telemetry',async()=>{const h=harness([step(1),{statusCode:500,walletId:'other',body:{ok:false,error:'provider error'}},step(3)]);const r=await h.run();assert.equal(r.status,500);assert.equal(r.data.batch.stepsExecuted,2);assert.equal(r.data.batch.claimsCreated,1);assert.equal(r.data.batch.stopped,'step_failed');assert.equal(h.caps.length,2);});
test('no reservation after successful step does not erase previous response',async()=>{const h=harness([step(1),empty]);const r=await h.run();assert.equal(r.data.status,'staged');assert.equal(r.data.batch.stopped,'no_staged_wallet');assert.equal(r.data.batch.stepsExecuted,1);assert.equal(r.data.batch.claimsCreated,1);});
test('day change prevents starting another step',async()=>{const h=harness([step(1),step(2)],{changeDayAfter:1});const r=await h.run();assert.equal(r.data.batch.stopped,'day_changed');assert.equal(h.caps.length,1);});
test('legacy route remains one step and 32-step guard',async()=>{const h=harness([step(1),step(2)],{mode:'cron-daily-step-899'});const r=await h.run();assert.equal(r.data.batch.stepsExecuted,1);assert.deepEqual(h.caps,[32]);});
test('migration preserves shared lock, 3-failure limit, existing queue rows and inactive schedulers',()=>{assert.equal((sql.match(/pg_try_advisory_xact_lock\(1063, 899\)/g)||[]).length,2);assert.equal((sql.match(/a\.step_count\s*>=\s*256/g)||[]).length,2);assert.equal((sql.match(/a\.step_count\s*<\s*256/g)||[]).length,2);assert.match(sql,/failure_count\s*<\s*3/);assert.match(sql,/Pause DAO schedulers before 10.69 migration/);assert.match(sql,/DAO lease still active/);assert.doesNotMatch(sql,/cron\.(schedule|alter_job|unschedule)\(/);assert.match(src,/if\(job\.step_count>=maxQueueSteps\)/);});
