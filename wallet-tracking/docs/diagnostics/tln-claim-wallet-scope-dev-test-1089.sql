-- Run only against an isolated DEV clone. No RPC provider; rollback all test state.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
 h constant bigint:=2000000000;
 lease constant uuid:='10890000-0000-4000-8000-000000000001';
 empty_pattern constant text:='^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$';
 r record;
 expected uuid[];
 seen uuid[]:='{}';
 daily_seen uuid[]:='{}';
 skipped integer:=0;
 n integer;
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>stamp)
 then raise exception 'Claim scheduler active'; end if;
 -- In the disposable copy allow all otherwise eligible rows to be reached.
 update public.tln_vow_claim_raw_retry_1085 set prefix_conflict_block=null,scan_day=day_ch-1;
 select coalesce(array_agg(w.id order by w.id),'{}'::uuid[]) into expected
 from public.wallets w left join public.tln_vow_staking_scan_cache c
 on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow' and c.chain_key='bsc'
 and c.cache_key='erc20-history-v1'
 where w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1
 and nullif(w.evm_address_ciphertext,'') is not null and w.evm_address_ciphertext !~ empty_pattern
 and (c.wallet_id is null or (c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
 and c.last_scanned_block>=0 and c.last_scanned_block<h and c.updated_at is not null
 and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end));
 -- Reject out-of-scope direct reads and cache writes, even with a valid wallet ID.
 for r in select w.id,w.user_id,w.evm_address_ciphertext as cipher
 from public.wallets w where w.encryption_version=1 and w.key_version=1
 and (w.is_own_wallet=false or nullif(w.evm_address_ciphertext,'') is null
      or w.evm_address_ciphertext ~ empty_pattern)
 loop
   if public.wallettracking_tln_claim_sources_1085(r.user_id,r.id,r.cipher,'0x'||repeat('1',40)) is not null
   then raise exception 'Out-of-scope source accepted'; end if;
   if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.id,r.cipher,null,null,0,0,'[]'::jsonb)
   then raise exception 'Out-of-scope raw save accepted'; end if;
   skipped:=skipped+1;
 end loop;
 -- Exhaust manual selector by temporarily recording a conflict for every selected row.
 loop
   select * into r from public.wallettracking_tln_claim_raw_target_1085(h);
   exit when not found;
   if not (r.wallet_id=any(expected)) or r.wallet_id=any(seen)
   then raise exception 'Manual target scope or repeat'; end if;
   seen:=array_append(seen,r.wallet_id);
   insert into public.tln_vow_claim_raw_retry_1085(user_id,wallet_id,scan_day,failures,next_due,prefix_conflict_block)
   values(r.user_id,r.wallet_id,day_ch-1,0,stamp,1)
   on conflict(user_id,wallet_id) do update set prefix_conflict_block=1;
 end loop;
 if cardinality(seen)<>cardinality(expected) then raise exception 'Manual eligible coverage mismatch'; end if;
 update public.tln_vow_claim_raw_retry_1085 set prefix_conflict_block=null,scan_day=day_ch-1;
 -- Exercise actual daily selection without relying on the time-of-day gate.
 update public.tln_vow_claim_daily_1085 set scan_day=day_ch,target_head=h,runs=1,
   lease_id=lease,lease_until=stamp+interval '3 minutes',lease_phase='raw',raw_user=null,raw_wallet=null where id;
 loop
   select * into r from public.wallettracking_tln_claim_daily_raw_target_1085(lease);
   exit when not found;
   if not (r.wallet_id=any(expected)) or r.wallet_id=any(daily_seen)
   then raise exception 'Daily target scope or repeat'; end if;
   daily_seen:=array_append(daily_seen,r.wallet_id);
   update public.tln_vow_claim_raw_retry_1085 q set prefix_conflict_block=1
    where q.user_id=r.user_id and q.wallet_id=r.wallet_id;
   update public.tln_vow_claim_daily_1085 set raw_user=null,raw_wallet=null where id;
 end loop;
 if cardinality(daily_seen)<>cardinality(expected) then raise exception 'Daily eligible coverage mismatch'; end if;
 -- Existing service-only ACL for all changed RPCs.
 select count(*) into n from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace
 where ns.nspname='public' and p.proname in (
 'wallettracking_tln_claim_daily_raw_target_1085','wallettracking_tln_claim_raw_target_1085',
 'wallettracking_tln_claim_raw_save_1085','wallettracking_tln_claim_daily_raw_prefix_save_1085',
 'wallettracking_tln_claim_daily_raw_prefix_conflict_1085','wallettracking_tln_claim_history_lease_1085',
 'wallettracking_tln_claim_history_finish_1085','wallettracking_tln_claim_historical_lease_1085',
 'wallettracking_tln_claim_price_lease_1085','wallettracking_tln_claim_sources_1085')
 and has_function_privilege('service_role',p.oid,'EXECUTE')
 and not has_function_privilege('anon',p.oid,'EXECUTE')
 and not has_function_privilege('authenticated',p.oid,'EXECUTE') and not p.prosecdef;
 if n<>10 then raise exception 'Claim RPC ACL count mismatch'; end if;
 raise notice 'Own EVM eligible: % | daily: % | manual: % | excluded source/save checks: % | RPC ACL: %',
 cardinality(expected),cardinality(daily_seen),cardinality(seen),skipped,n;
end;
$test$;
rollback;
