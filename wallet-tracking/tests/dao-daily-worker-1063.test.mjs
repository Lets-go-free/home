import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const src=readFileSync(new URL('supabase/functions/dao-reward-refresh/index.ts',root),'utf8');
const dir=new URL('supabase/migrations/',root);
const migration=readFileSync(new URL(readdirSync(dir).find(n=>n.endsWith('_dao_daily_worker_1063.sql')),dir),'utf8');
const route=stripTypeScriptTypes('(async()=>{'+src.slice(src.indexOf(" if(body.mode==='cron-daily-step-899'||body.mode==='cron-daily-step-1063')"),src.indexOf(' // 8.19: manual bounded batch'))+'})()');
const job={user_id:'user',wallet_id:'wallet',lease_token:'lease',step_count:1};
const proof={complete:true,coverageVerified:true,block:123};
function harness({body={mode:'cron-daily-step-1063'},flags={},picked=[job],imported={transactionScan:proof,flowScan:proof,referralScan:proof},reward={statusCode:200,walletId:'wallet',body:{ok:true,status:'completed',claimsCreated:0,readiness:{unresolved:0,unrecognizedExceptions:0},referralCoverage:true}},failure=null,rows=[]}={}){
 const calls=[];
 const env={DAO_REWARD_ENABLE_DAILY_WORKER_1063:'true',...flags};
 const context={body,Response,Deno:{env:{get:k=>env[k]}},localDay:()=> '2026-12-06',PROJECT:'dao1',daoErrorSummary:e=>String(e?.message||e),sb:{rpc:async(name,p)=>{calls.push({name,p});return name.endsWith('claim_v2')?{data:picked}:{data:null};},from:()=>({select(){return this},eq(){return this},neq(){return this},limit:async()=>({data:rows})})},process:async(j,stageOnly)=>{calls.push({name:'process',j,stageOnly});if(failure)throw Error(failure);return imported;},runOneStagedReward:async()=>{calls.push({name:'reward'});return reward;}};
 return {calls,run:async()=>{const response=await vm.runInNewContext(route,context);return {status:response.status,data:await response.json()};}};
}
test('production gate off by default; legacy live or rehearsal flags conflict; no wallet parameter',async()=>{
 for(const [opts,code] of [[{flags:{DAO_REWARD_ENABLE_DAILY_WORKER_1063:'false'}},403],[{flags:{DAO_REWARD_ENABLE_LIVE_WORKER:'true'}},409],[{flags:{DAO_REWARD_ENABLE_MULTI_WALLET_TEST:'true'}},409],[{body:{mode:'cron-daily-step-1063',walletId:'injected'}},400]]){
  const h=harness(opts);assert.equal((await h.run()).status,code);assert.equal(h.calls.length,0);
 }
 assert.match(src,/if\(!await authorizedDaoCron\(request\)\)return Response\.json/);
 assert.match(src,/dailyWorker1063Enabled:Deno\.env\.get\('DAO_REWARD_ENABLE_DAILY_WORKER_1063'\)==='true'/);
 assert.match(src,/Disable production worker before legacy cron or rehearsal writes/);
});
test('one staging step: scope, lease, coverage, no reward phase in same call',async()=>{
 const h=harness();const r=await h.run();assert.equal(r.status,200);assert.equal(r.data.mode,'cron-daily-step-1063');assert.equal(r.data.status,'staged');assert.equal(r.data.claimsCreated,0);assert.deepEqual(h.calls.map(c=>c.name),['wallettracking_dao_reward_claim_v2','process','wallettracking_dao_reward_transition_v2']);
 assert.equal(h.calls[1].stageOnly,true);assert.equal(h.calls[2].p.p_lease,'lease');assert.equal(h.calls[2].p.p_user,'user');assert.equal(h.calls[2].p.p_wallet,'wallet');
});
test('incomplete coverage never stages; failed import records error through existing lease transition',async()=>{
 const h=harness({imported:{transactionScan:{...proof,coverageVerified:false},flowScan:proof,referralScan:proof}});assert.equal((await h.run()).data.status,'partial');
 const f=harness({failure:'explorer unavailable'});assert.equal((await f.run()).status,500);assert.equal(f.calls.at(-1).p.p_state,'failed');assert.equal(f.calls.at(-1).p.p_lease,'lease');assert.equal(f.calls.at(-1).p.p_error,'explorer unavailable');
});
test('reward only after no staging lease; readiness and referral data preserved',async()=>{
 const h=harness({picked:[]});const r=await h.run();assert.equal(r.data.phase,'reward');assert.equal(r.data.status,'completed');assert.equal(r.data.readiness.unresolved,0);assert.equal(r.data.referralCoverage,true);assert.deepEqual(h.calls.map(c=>c.name),['wallettracking_dao_reward_claim_v2','reward']);
 assert.match(src,/one\.status==='no_eligible_claim'&&unresolved===0\s*&&exceptionCount===0&&referralCoverage/);
 assert.match(src,/const one=await processSingleNativeClaim\([^\n]+skipImport:true,resolveMissingPrice:true/);
});
test('idle blocked wallet is reported as incomplete, not success',async()=>{
 const h=harness({picked:[],reward:{statusCode:200,walletId:null,body:{ok:true,status:'no_staged_wallet'}},rows:[{state:'blocked'}]});const r=await h.run();assert.equal(r.data.status,'incomplete_queue');assert.equal(r.data.incompleteByState.blocked,1);
});
test('SQL static: both phases same global reservation lock, current-day budgets, expire once, historical rows preserved',()=>{
 assert.equal((migration.match(/pg_try_advisory_xact_lock\(1063, 899\)/g)||[]).length,2);
 assert.equal((migration.match(/a\.project_key='dao1' AND a\.lease_until>clock_timestamp\(\)/g)||[]).length,3);
 assert.equal((migration.match(/a\.scan_day=p_day\s+AND a\.state IN \('running','reward_running'\)/g)||[]).length,2);
 assert.equal((migration.match(/failure_count=a\.failure_count\+1/g)||[]).length,2);
 assert.equal((migration.match(/state='failed',lease_until=NULL,lease_token=NULL/g)||[]).length,2);
 assert.equal((migration.match(/FOR UPDATE OF a SKIP LOCKED LIMIT 1/g)||[]).length,2);
 assert.match(migration,/SELECT w\.user_id,w\.id,'dao1',p_day FROM public\.wallets w/);assert.match(migration,/ON CONFLICT DO NOTHING/);
 assert.match(migration,/a\.step_count>=32 AND a\.failure_count<3/);assert.match(migration,/REVOKE ALL ON FUNCTION/);assert.match(migration,/TO service_role/);
 assert.doesNotMatch(migration,/8a3c5dc6|project_nft_claims|alchemy/i);
});
test('SQL static: new schedule disabled transactionally, local window, existing vault names, no fixed wallet or old job changes',()=>{
 assert.match(migration,/BEGIN;[\s\S]+cron\.schedule\('dao-reward-daily-1m','\* \* \* \* \*'/);
 assert.match(migration,/cron\.alter_job\(v_job,active := false\);[\s\S]+COMMIT;/);
 assert.match(migration,/Europe\/Zurich'\)::time >= TIME '01:00:00'/);assert.match(migration,/Europe\/Zurich'\)::time < TIME '04:00:00'/);
 assert.match(migration,/dao_reward_refresh_auth/);assert.match(migration,/wallet_daily_refresh_url/);assert.match(migration,/"mode":"cron-daily-step-1063"/);
 assert.doesNotMatch(migration,/cron\.unschedule|cron\.alter_job\(13|cron\.alter_job\(6/);
});
const stagedWorker=stripTypeScriptTypes(src.slice(src.indexOf('async function runOneStagedReward(maxQueueSteps=32){'),src.indexOf('Deno.serve(async request=>{')));
test('Reto-shaped readiness now completes, old unresolved case remains blocked; missing referral proof blocks',async()=>{
 const run=async({unresolved=0,exceptions=0,referralResult='complete'}={})=>{
  const transitions=[];const rpcs=[];
  const sb={rpc:async(name,p)=>{rpcs.push(name);if(name.endsWith('claim_staged_v3'))return {data:[{...job,step_count:2}]};if(name.endsWith('readiness_v3'))return {data:{candidates:581,unresolved,unrecognizedExceptions:exceptions}};transitions.push(p);return {data:null}},from(table){return {select(){return this},eq(){if(table==='project_transaction_asset_flows'&&arguments[0]==='token_address')return Promise.resolve({count:0,error:null});return this},maybeSingle:async()=>({data:{last_scan_result:referralResult}})}}};
  const ctx={sb,localDay:()=> '2026-12-06',loadAddress:async()=> 'address',processSingleNativeClaim:async()=>({status:'no_eligible_claim',claimsCreated:0,existingClaimsSynchronized:0}),PROJECT:'dao1',CHAIN:'apertum',REFERRAL_WUSDT_TOKEN:'token',REFERRAL_FLOW_SCAN:'referral',verifiedReferralSummary:async()=>({verifiedFlows:0,unverifiedIncomingWusdt:0}),daoErrorSummary:e=>String(e?.message||e)};
  const result=await vm.runInNewContext(stagedWorker+'\nrunOneStagedReward()',ctx);assert.equal(result.statusCode,200);assert.equal(transitions.length,1);assert.equal(transitions[0].p_lease,'lease');assert.equal(transitions[0].p_day,'2026-12-06');return {result,transition:transitions[0]};
 };
 const fixed=await run();assert.equal(fixed.result.body.status,'completed');assert.equal(fixed.transition.p_error,null);
 const old=await run({unresolved:5});assert.equal(old.result.body.status,'blocked');assert.equal(JSON.parse(old.transition.p_error).unresolved,5);
 const missing=await run({referralResult:'partial'});assert.equal(missing.result.body.status,'blocked');assert.equal(JSON.parse(missing.transition.p_error).referralCoverage,false);
 const invalid=await run({exceptions:1});assert.equal(invalid.result.body.status,'blocked');
});
