import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const browser=read('projects/dao1/dao1.js');
const code=browser.slice(browser.indexOf('  function dedupeOwnershipPeriods1074('),browser.indexOf('  async function discoverOwnershipForNft('));
const {dedupe,validate}=vm.runInNewContext(code+'\n({dedupe:dedupeOwnershipPeriods1074,validate:validateOwnershipPeriods1074})');
const row=(from,to,extra={})=>({wallet_id:'wallet-a',owned_from_block:from,owned_to_block:to,is_current:false,entry_tx_hash:'0x1',...extra});
const sql=read('supabase/migrations/'+fs.readdirSync(new URL('supabase/migrations/',root)).find(p=>p.endsWith('_nft_wallet_integrity_1074.sql')));
const source1073=read('supabase/migrations/20261207080932_dao_ownership_recovery_1073.sql');
test('exact duplicate reconstructions removed regardless of key order, without mutating inputs',()=>{
 const a=row(10,20),b=Object.fromEntries(Object.entries(a).reverse()); const rows=[a,b,row(20,30)];
 assert.equal(dedupe(rows).length,2);assert.equal(rows.length,3);assert.doesNotThrow(()=>validate(dedupe(rows)));
});
test('different evidence is not silently deduplicated; duplicate intervals fail',()=>{
 const rows=[row(10,20),row(10,20,{entry_tx_hash:'0x2'})];assert.equal(dedupe(rows).length,2);assert.throws(()=>validate(dedupe(rows)),/doppelter/);
});
test('same-block transitions, distinct same-block entry transactions and unknown evidence remain legal',()=>{
 const rows=[row(null,10),row(10,20),row(20,20),row(20,20,{entry_tx_hash:'0x2'}),row(20,30,{wallet_id:'wallet-b'}),row(30,null,{is_current:true})];
 assert.doesNotThrow(()=>validate(rows));assert.equal(dedupe(rows).length,6);assert.doesNotThrow(()=>validate([row(null,null,{is_current:true})]));
});
test('ambiguous identical zero-width periods are not collapsed and are rejected',()=>{
 const rows=[row(20,20),row(20,20)];assert.equal(dedupe(rows).length,2);assert.throws(()=>validate(rows),/doppelter/);
});
test('overlap across wallets and open intervals rejected, adjacent periods accepted',()=>{
 assert.throws(()=>validate([row(10,30),row(20,40,{wallet_id:'wallet-b'})]),/Überschneidende/);
 assert.throws(()=>validate([row(10,null,{is_current:true}),row(20,30)]),/Überschneidende/);
 assert.doesNotThrow(()=>validate([row(20,30),row(10,20)]));
});
test('nested ranges, multiple current rows and invalid blocks rejected',()=>{
 for(const rows of [[row(10,40),row(12,18),row(19,25)],[row(null,null,{is_current:true}),row(20,null,{is_current:true,wallet_id:'wallet-b'})],[row(20,10)],[row(0,10)],[row(-1,10)],[row(1.5,10)],[row(10,20,{is_current:true})],[row(10,20,{wallet_id:null})],[row(10,20,{is_current:null})]])assert.throws(()=>validate(rows));
});
test('browser deduplicates before timeline mutation, validates before and after, uses existing CAS RPC',()=>{
 const b=browser.slice(browser.indexOf('const rebuilt=dedupeOwnershipPeriods1074'),browser.indexOf('if(Number(written)!==rebuilt.length)'));
 assert.equal((b.match(/validateOwnershipPeriods1074\(rebuilt\)/g)||[]).length,2);
 assert.ok(b.indexOf('validateOwnershipPeriods1074(rebuilt)')<b.indexOf('r.is_current=!next'));
 assert.ok(b.lastIndexOf('validateOwnershipPeriods1074(rebuilt)')<b.indexOf('sb.rpc("wallettracking_dao_replace_ownership_1073"'));
 assert.match(b,/p_expected:ownershipSnapshot,p_periods:rebuilt/);
});
test('all 25 live wallet-reference tables receive and validate composite FKs; existing delete actions preserved',()=>{
 const expected=['dao_bot_claim_reviews','dao_reward_claim_candidates','lp_history_events','lp_position_cache','project_miners','project_nft_claims','project_nft_ownership','project_scan_state','project_transaction_asset_flows','project_transactions','snapshot_items','tln_vow_member_rewards','tln_vow_reward_bonus_claims','tln_vow_reward_delta_stage','tln_vow_reward_direct_claims','tln_vow_reward_indirect_claims','tln_vow_reward_receipt_stage','tln_vow_reward_referral_claims','tln_vow_staking_scan_cache','tln_vow_wallet_relevance_1032','tln_wallet_identity_cache','wallet_daily_refresh_attempts','wallet_daily_refresh_cache','wallet_reward_refresh_attempts','year_end_positions'];
 const cascade=new Set(['dao_reward_claim_candidates','tln_vow_member_rewards','tln_vow_reward_bonus_claims','tln_vow_reward_delta_stage','tln_vow_reward_direct_claims','tln_vow_reward_indirect_claims','tln_vow_reward_receipt_stage','tln_vow_reward_referral_claims','tln_vow_wallet_relevance_1032','wallet_daily_refresh_attempts','wallet_daily_refresh_cache','wallet_reward_refresh_attempts']);
 const matches=[...sql.matchAll(/ALTER TABLE public\.(\w+) ADD CONSTRAINT \w+_wallet_scope_1074_fk FOREIGN KEY \(user_id,wallet_id\) REFERENCES public\.wallets\(user_id,id\) ON DELETE (CASCADE|NO ACTION) NOT VALID;/g)];
 assert.deepEqual(matches.map(x=>x[1]).sort(),expected.sort());for(const [,name,action] of matches){assert.equal(action,cascade.has(name)?'CASCADE':'NO ACTION');assert.ok(sql.includes(`ALTER TABLE public.${name} VALIDATE CONSTRAINT ${name}_wallet_scope_1074_fk;`));}
 assert.match(sql,/snapshots_user_id_id_1074_key UNIQUE\(user_id,id\)/);assert.match(sql,/wallets_user_id_id_1074_key UNIQUE\(user_id,id\)/);assert.match(sql,/FOREIGN KEY \(user_id,snapshot_id\) REFERENCES public\.snapshots\(user_id,id\) ON DELETE CASCADE NOT VALID/);assert.match(sql,/CHECK \(wallet_id IS NULL OR user_id IS NOT NULL\)/);
});
test('migration deletes only known exact copies, verifies timestamps and rolls back on drift',()=>{
 assert.match(sql,/BEGIN;[\s\S]*COMMIT;\s*$/);assert.match(sql,/pg_try_advisory_xact_lock\(1063,899\)/);assert.match(sql,/LOCK TABLE public\.project_nft_ownership IN ACCESS EXCLUSIVE MODE/);assert.match(sql,/to_jsonb\(a\)-'id'-'created_at'\)=\(to_jsonb\(b\)-'id'-'created_at'\)/);assert.match(sql,/a\.created_at=p\.created_a AND b\.created_at=p\.created_b/);for(const id of ['1834::bigint,1837::bigint','1838,1839','1841,1842'])assert.ok(sql.includes(id));assert.match(sql,/DELETE FROM public\.project_nft_ownership WHERE id=p\.drop_id/);assert.match(sql,/IF v_deleted<>1 THEN RAISE EXCEPTION/);assert.doesNotMatch(sql,/(UPDATE|DELETE FROM|INSERT INTO) public\.(project_nft_claims|project_transactions|project_transaction_asset_flows|aptm_price_anchors|wallet_daily_balance_history)\b/);assert.doesNotMatch(sql,/cron\.(alter_job|schedule|unschedule)\(/);
});
test('constraints protect known half-open intervals and preserve unknown acquisition evidence',()=>{
 assert.match(sql,/CREATE EXTENSION IF NOT EXISTS btree_gist/);assert.match(sql,/current_setting\('server_version_num'\)::integer<150000/);assert.match(sql,/NULLS NOT DISTINCT/);assert.match(sql,/nft_ownership_current_1074_uidx[\s\S]*?WHERE is_current;/);assert.match(sql,/EXCLUDE USING gist[\s\S]*?int8range\(owned_from_block,owned_to_block,'\[\)'\)\) WITH &&/);assert.match(sql,/WHERE \(owned_from_block IS NOT NULL AND \(owned_to_block IS NOT NULL OR is_current\)\)/);assert.match(sql,/owned_from_block<=owned_to_block/);assert.match(sql,/CASE WHEN owned_from_block=owned_to_block THEN lower\(entry_tx_hash\) ELSE NULL END/);
});
test('existing RPC scope and grants preserved; batch conflicts rejected before delete and insert',()=>{
 const start=sql.indexOf('CREATE OR REPLACE FUNCTION public.wallettracking_dao_replace_ownership_1073');const rpc=sql.slice(start);
 assert.match(rpc,/SECURITY INVOKER SET search_path=''/);assert.match(rpc,/auth\.uid\(\)/);assert.match(rpc,/w\.id=r\.wallet_id AND w\.user_id=v_user/);assert.match(rpc,/IS DISTINCT FROM p_expected/);assert.match(rpc,/ERRCODE='40001'/);assert.match(rpc,/pg_advisory_xact_lock\(hashtextextended\(v_user::text\|\|':'\|\|p_contract\|\|':'\|\|p_nft::text,1073\)\)/);
 const del=rpc.indexOf('DELETE FROM public.project_nft_ownership');for(const reason of ['Duplicate ownership period','Multiple current ownership periods','Overlapping ownership periods'])assert.ok(rpc.indexOf(reason)>0&&rpc.indexOf(reason)<del);
 assert.match(rpc,/INSERT INTO public\.project_nft_ownership/);assert.match(rpc,/Ownership replacement incomplete/);assert.match(rpc,/FROM PUBLIC,anon,service_role/);assert.match(rpc,/TO authenticated/);assert.match(source1073,/pg_advisory_xact_lock\(hashtextextended\(p_user::text\|\|':'\|\|v_contract\|\|':'\|\|p_nft::text,1073\)\)/);
});
test('live SQL acceptance scripts use rollback, real authenticated role and a staging-only failure injection',()=>{
 for(const p of ['1074_rls_fk_rollback.sql','1074_ownership_rpc_rollback.sql','1074_completed_claim_rollback.sql','1074_rpc_midwrite_rollback_STAGING_ONLY.sql']){
  const s=read('tests/sql/'+p);assert.match(s,/BEGIN;[\s\S]*ROLLBACK;\s*$/);assert.doesNotMatch(s,/COMMIT;/);
 }
 const rls=read('tests/sql/1074_rls_fk_rollback.sql');assert.match(rls,/SET LOCAL ROLE authenticated;/);assert.match(rls,/Foreign ownership wallet accepted/);assert.match(rls,/Foreign snapshot accepted/);
 const rpc=read('tests/sql/1074_ownership_rpc_rollback.sql');assert.match(rpc,/Stale fingerprint accepted/);assert.match(rpc,/Direct overlapping insert accepted/);assert.match(rpc,/Negative test changed ownership/);
 const inject=read('tests/sql/1074_rpc_midwrite_rollback_STAGING_ONLY.sql');assert.match(inject,/Do not run against production/);assert.match(inject,/GET STACKED DIAGNOSTICS constraint_hit=CONSTRAINT_NAME/);assert.match(inject,/Old row lost after insert failure/);
 assert.match(sql,/Ownership dependencies changed since audit/);
});
