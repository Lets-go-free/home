import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runPartnerVusdCheck} from '../supabase/functions/tln-vow-reward-refresh/partner-vusd-1085.mjs';
const get=p=>readFileSync(new URL(p,import.meta.url),'utf8').toLowerCase();
const sql=get('../supabase/migrations/20261217223000_tln_partner_vusd_scope_replan_1085.sql');
const delta=get('../supabase/migrations/20261217222000_tln_team_graph_delta_1085.sql');
const cron=get('../docs/diagnostics/tln-partner-vusd-cron-disabled-1085.sql');
const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40),day='2026-12-17';
const mock=({planned=false,deferred=false,leased=[]}={})=>{
 const calls=[];
 const sb={rpc:async(name,args)=>{
   const key=name.replace('wallettracking_tln_partner_vusd_','').replace('_1085','');
   calls.push([key,args]);
   return {data:{state:{planned,day},plan:deferred?{planned:false,deferred:true,day}:{planned:true,new_plan:true,partners:2,day},
     lease:leased,finish:leased.length}[key]};
 }};
 return {sb,calls};
};
test('actual graph additions increment monotonic scope revision, not empty windows or migration signals',()=>{
 assert.match(delta,/scope_revision=scope_revision\+case when v_inserted>0 or v_ids>0 then 1 else 0 end/);
 assert.match(sql,/count\(\*\)\+coalesce\(sum\(scope_revision\),0\)/);
 assert.match(sql,/scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085\(\)/);
 assert.ok(sql.indexOf('v_revision:=public.wallettracking_tln_partner_vusd_scope_revision_1085()')<sql.indexOf('into v_scope from public.wallettracking_tln_partner_vusd_scope_1085'));
});
test('same-day replan deactivates removed addresses and preserves attempts and confirmed balances',()=>{
 assert.match(sql,/in_scope=true,scan_day=excluded.scan_day/);
 assert.match(sql,/attempts=case when q.scan_day<>d then 0 else q.attempts end/);
 assert.match(sql,/next_attempt_at=case when q.scan_day<>d then now\(\) else q.next_attempt_at end/);
 assert.match(sql,/where q.scan_day<>excluded.scan_day or not q.in_scope/);
 assert.match(sql,/set in_scope=false\s+where q.in_scope and not\(q.wallet_address=any\(v_scope\)\)/);
 assert.doesNotMatch(sql,/set last_success_day\s*=/);
 assert.match(sql,/n:=cardinality\(v_scope\)/);
 assert.match(sql,/q.in_scope and q.chain_key=c and q.last_success_day is distinct from d and q.attempts<3/);
 const fixture=get('../docs/diagnostics/tln-partner-vusd-scope-replan-dev-test-1085.sql');
 assert.match(fixture,/re-entry reset same-day attempts or success/);
 assert.match(fixture,/stale plan leased wallets/);assert.match(fixture,/rollback;/);
});
test('state invalidates plan before any new lease; cron wakes after change even if entire old queue completed',()=>{
 assert.match(sql,/if not exists\(select 1 from public.tln_partner_vusd_plan_1085 p\s+where p\.id and p\.scan_day=d and p\.scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085\(\)\) then return/);
 assert.doesNotMatch(sql.slice(sql.indexOf('create or replace function public.wallettracking_tln_partner_vusd_lease_1085'),sql.indexOf('create or replace function public.wallettracking_tln_partner_vusd_read_1085')),/\bwhere\s+id\b|(?<!\.)\bscan_day\s*=\s*d\b/);
 assert.match(sql,/planned',false,'deferred',true/);
 assert.match(cron,/scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085\(\)/);
 assert.match(cron,/q.in_scope and q.last_success_day is distinct from q.scan_day/);
 assert.match(cron,/active:=false/);
});
test('scope replan collects server roots and checks only the newly leased batch',async()=>{
 const m=mock({leased:[{wallet_address:B,chain_key:'eth',scan_day:day}]});
 const r=await runPartnerVusdCheck({sb:m.sb,loadRoots:async()=>[A,A],leaseId:()=> 'lease',
   readBatch:async({wallets})=>{assert.deepEqual(wallets,[B]);return {block:100,rows:[{wallet_address:B,balance_raw:'0'}]}}});
 assert.deepEqual(m.calls.map(c=>c[0]),['state','plan','lease','finish']);
 assert.deepEqual(m.calls[1][1].p_roots,[A]);assert.equal(r.succeeded,1);
});
test('replan deferral and concurrent plan revision race never call provider',async()=>{
 let m=mock({deferred:true});
 let r=await runPartnerVusdCheck({sb:m.sb,loadRoots:async()=>[A],readBatch:async()=>assert.fail('provider')});
 assert.equal(r.status,'scope_replan_deferred');assert.deepEqual(m.calls.map(c=>c[0]),['state','plan']);
 m=mock({planned:true,leased:[]});
 r=await runPartnerVusdCheck({sb:m.sb,loadRoots:async()=>assert.fail('root decode'),readBatch:async()=>assert.fail('provider'),leaseId:()=> 'lease'});
 assert.equal(r.attempted,0);assert.deepEqual(m.calls.map(c=>c[0]),['state','lease']);
});
test('read separates user-specific queue coverage from event freshness and unknown full graph coverage',()=>{
 assert.match(sql,/count\(\*\)=2 and coalesce\(bool_and\(coverage_complete\),false\) as coverage_complete/);
 assert.match(sql,/'graph_event_pending',\(select has_root and not events_current/);
 assert.match(sql,/'graph_coverage_incomplete',\(select has_root and not coverage_complete/);
 assert.match(sql,/'scope_plan_pending',exists\(\s+select 1 from scope s/);
 assert.match(sql,/max\(last_caught_up_day\)/);
 assert.match(sql,/grant execute on function public.wallettracking_tln_partner_vusd_read_1085\(text\[\],text\[\]\) to service_role/);
});
