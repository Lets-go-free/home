import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const edge=readFileSync(new URL('supabase/functions/dao-reward-refresh/index.ts',root),'utf8');
const browser=readFileSync(new URL('projects/dao1/dao1.js',root),'utf8');
const dir=new URL('supabase/migrations/',root);
const sql=readFileSync(new URL(readdirSync(dir).find(x=>x.endsWith('_dao_existing_claim_sync_1062.sql')),dir),'utf8');
const job={user_id:'user',wallet_id:'wallet'};
const worker=stripTypeScriptTypes(edge.slice(edge.indexOf('async function classifyExistingClaims('),edge.indexOf('async function process(job:'))+edge.slice(edge.indexOf('async function processSingleNativeClaim('),edge.indexOf('// Read-only, manually enabled single-address readiness check.')));
test('staged reward worker reconciles before selecting; repeats create no claim; partial import does not reconcile',async()=>{
 const calls=[];let marked=37;let partial=false;
 const ctx={job,process:async()=>({transactionScan:{complete:!partial},flowScan:{complete:true},referralScan:null}),sb:{rpc:async(name,p)=>{calls.push(name);assert.equal(p.p_user,job.user_id);assert.equal(p.p_wallet,job.wallet_id);if(name.endsWith('mark_existing_paid_claims')){let n=marked;marked=0;return {data:n};}assert.match(name,/next_native_claim_candidate/);return {data:null};}}};
 const run=()=>vm.runInNewContext(worker+'\nprocessSingleNativeClaim(job,false,true)',ctx);
 let result=await run();assert.equal(result.existingClaimsSynchronized,37);assert.equal(result.claimsCreated,0);assert.equal(result.status,'no_eligible_claim');
 result=await run();assert.equal(result.existingClaimsSynchronized,0);assert.equal(result.claimsCreated,0);
 assert.deepEqual(calls,['wallettracking_dao_mark_existing_paid_claims','wallettracking_dao_next_native_claim_candidate','wallettracking_dao_mark_existing_paid_claims','wallettracking_dao_next_native_claim_candidate']);
 partial=true;result=await run();assert.equal(result.status,'import_partial');assert.equal(calls.length,4);
});
test('browser calls scoped RPC; repeat returns zero; errors propagate',async()=>{
 const helper=browser.slice(browser.indexOf('  async function synchronizeExistingNativeClaimCandidates('),browser.indexOf('  async function enrichTransactionsWithClaims('));
 let pending=37,error=null;
 const ctx={getContext:()=>({currentUser:{id:'user'}}),walletIdForAddress:()=> 'wallet',console:{info(){}},sb:{rpc:async(name,p)=>{assert.equal(name,'wallettracking_dao_sync_existing_paid_1062');assert.equal(p.p_user,'user');assert.equal(p.p_wallet,'wallet');assert.equal(p.p_limit,500);const n=pending;pending=0;return {data:n,error};}}};
 const run=()=>vm.runInNewContext(helper+'\nsynchronizeExistingNativeClaimCandidates("address")',ctx);
 assert.equal(await run(),37);assert.equal(await run(),0);error={message:'offline'};await assert.rejects(run,/offline/);
 assert.match(browser,/await synchronizeExistingNativeClaimCandidates\(address\)/);assert.match(browser,/"claimCandidateSync",\(\)=>synchronizeExistingNativeClaimCandidates\(address\)/);
 assert.match(browser,/txResult=await refreshTransactionHistory\(true/);
 assert.match(edge,/const existingClaimsSynchronized=await classifyExistingClaims\(job\);\s*const referrals/);
 assert.match(edge,/const existingClaimsSynchronizedAfter=await classifyExistingClaims\(job\)/);
});
test('SQL static guards: exact native integer, identity, wallet scope, exceptions, common predicate and restricted writes',()=>{
 for(const text of ['f.amount::numeric * 1000000000000000000::numeric = f.amount_raw::numeric','n.nft_id=c.nft_id','t.claim_nft_id=c.nft_id','n.block_number=c.claim_block','f.block_number=c.claim_block','c.audit_classification IS NULL','n.price_is_manual=false','auth.uid() IS DISTINCT FROM p_user','FOR UPDATE OF c FOR SHARE OF t,n,f','p_user,p_wallet,501',"c.payout_status IN ('pending','verified')"])assert.ok(sql.includes(text),text);
 assert.equal((sql.match(/UPDATE public\.dao_reward_claim_candidates/g)||[]).length,1);
 assert.doesNotMatch(sql,/UPDATE public\.project_(nft_claims|transactions|transaction_asset_flows)|INSERT INTO public\.project_|cron\.schedule|cron\.alter_job/);
 assert.match(sql,/FROM PUBLIC,anon,authenticated,service_role/);
 assert.match(sql,/IF v_updated <> v_eligible THEN/);
});
