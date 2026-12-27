import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const old=read('supabase/migrations/20261217224000_tln_claim_daily_1085.sql');
const original=old.slice(old.indexOf('create function public.wallettracking_tln_claim_daily_lease_1085('),old.indexOf('create function public.wallettracking_tln_claim_daily_head_1085('));
const migrationDir=new URL('../supabase/migrations/',import.meta.url);
const matches=fs.readdirSync(migrationDir).filter(s=>s.endsWith('_tln_claim_daily_safeupdate_1091.sql'));
assert.equal(matches.length,1);
const migration=read('supabase/migrations/'+matches[0]);
const fixture=read('docs/diagnostics/tln-claim-daily-safeupdate-dev-test-1091.sql');
test('replacement keeps existing service-only signature and changes only targeted rollover UPDATE',()=>{
 const expected=original.replace('create function public.','create or replace function public.')
  .replace('update public.tln_vow_claim_daily_phase_1085 p set failures=0,next_due=stamp;',
  "update public.tln_vow_claim_daily_phase_1085 p set failures=0,next_due=stamp\n   where p.phase in ('raw','replay','facts','cost');");
 assert.notEqual(expected,original);
 assert.ok(migration.includes(expected));
 assert.doesNotMatch(migration,/\b(?:grant|revoke|drop|alter|load)\b|cron\.|net\.http_post/i);
});
test('isolated test activates safeupdate, proves unqualified updates are rejected, then runs actual rollover with ACL checks',()=>{
 for(const text of ["load 'safeupdate';","set local role service_role","exception when cardinality_violation","UPDATE requires a WHERE clause","safeupdate not active","scan_day=day_ch-1","Other phases not reset","New day state incorrect","Daily lease ACL changed","Daily cap ignored","rollback;"])assert.ok(fixture.includes(text),text);
 assert.doesNotMatch(fixture,/reset\s+safeupdate|safeupdate\.enabled\s*=\s*(?:off|false)/i);
});
