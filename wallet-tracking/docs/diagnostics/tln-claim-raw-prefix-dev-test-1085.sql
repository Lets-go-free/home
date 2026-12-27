-- DEV ONLY: all new and old TLN jobs OFF. No real provider call.
-- Synthetic index evidence on one existing DEV empty/missing ERC20 cache;
-- all writes rolled back, no wallet data or keys printed.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 r record; f bigint; h bigint; stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
 lease constant uuid:='10850000-0000-4000-8000-000000000067';
 foreign_lease constant uuid:='10850000-0000-4000-8000-000000000068';
 anchor constant text:='0x'||repeat('5',64);
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>stamp) then
   raise exception 'Daily job active';
 end if;
 select w.user_id,w.id as wallet_id,w.evm_address_ciphertext as cipher,c.last_scanned_block as cursor,c.updated_at
 into r from public.wallets w left join public.tln_vow_staking_scan_cache c
 on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow' and c.chain_key='bsc'
 and c.cache_key='erc20-history-v1'
 where w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and w.encryption_version=1 and w.key_version=1
 and (c.wallet_id is null or (c.payload='[]'::jsonb and c.complete_from_block=0
   and c.scanner_version='erc20-raw-v1' and c.last_scanned_block>=0 and c.updated_at is not null))
 order by c.wallet_id nulls first,w.id limit 1;
 if not found then raise exception 'DEV requires one own EVM wallet with missing/empty genesis raw cache'; end if;
 f:=coalesce(r.cursor,0)+200001;h:=f+1000;
 update public.tln_vow_claim_daily_1085 set scan_day=day_ch,target_head=h,runs=1,
   lease_id=lease,lease_until=stamp+interval '3 minutes',lease_phase='raw',raw_user=r.user_id,raw_wallet=r.wallet_id where id;
 insert into public.tln_vow_claim_raw_retry_1085(user_id,wallet_id,scan_day,failures,next_due,prefix_attempt_day,prefix_pending)
 values(r.user_id,r.wallet_id,day_ch,1,stamp,day_ch,true)
 on conflict(user_id,wallet_id) do update set scan_day=excluded.scan_day,failures=1,next_due=stamp,
   prefix_attempt_day=day_ch,prefix_pending=true,prefix_conflict_block=null;
 if public.wallettracking_tln_claim_daily_raw_prefix_save_1085(foreign_lease,r.user_id,r.wallet_id,r.cipher,r.cursor,r.updated_at,h,anchor,f,f,null,f,null)
   then raise exception 'Foreign lease accepted'; end if;
 if public.wallettracking_tln_claim_daily_raw_prefix_save_1085(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,r.updated_at,h,anchor,f,f,null,f-1,null)
   then raise exception 'Discrepant index accepted'; end if;
 if public.wallettracking_tln_claim_daily_raw_prefix_save_1085(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,r.updated_at,h+1,anchor,f,f,null,f,null)
   then raise exception 'Changed anchor accepted'; end if;
 if public.wallettracking_tln_claim_daily_raw_prefix_save_1085(lease,r.user_id,r.wallet_id,r.cipher||'invalid',r.cursor,r.updated_at,h,anchor,f,f,null,f,null)
   then raise exception 'Cipher mismatch accepted'; end if;
 if not public.wallettracking_tln_claim_daily_raw_prefix_save_1085(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,r.updated_at,h,anchor,f,f,null,f,null)
   then raise exception 'Verified synthetic prefix not saved'; end if;
 if not exists(select 1 from public.tln_vow_staking_scan_cache c
   where c.wallet_id=r.wallet_id and c.user_id=r.user_id and c.project_key='tln_vow' and c.chain_key='bsc'
     and c.cache_key='erc20-history-v1' and c.payload='[]'::jsonb and c.last_scanned_block=f-1 and c.complete_from_block=0)
   or not exists(select 1 from public.tln_vow_claim_raw_prefix_audit_1085 a where a.lease_id=lease and a.new_cursor=f-1
     and a.wallet_id=r.wallet_id and a.head_hash=anchor) then raise exception 'Cache or audit missing'; end if;
 if public.wallettracking_tln_claim_daily_raw_prefix_save_1085(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,r.updated_at,h,anchor,f,f,null,f,null)
   then raise exception 'Stale cache CAS accepted'; end if;
 if not public.wallettracking_tln_claim_daily_raw_prefix_conflict_1085(lease,r.user_id,r.wallet_id,r.cipher,f-1,f-2)
   then raise exception 'Conflict not recorded'; end if;
 if not exists(select 1 from public.tln_vow_claim_raw_retry_1085 q where q.user_id=r.user_id and q.wallet_id=r.wallet_id
     and q.prefix_conflict_block=f-2 and not q.prefix_pending)
   then raise exception 'Persistent conflict flag missing'; end if;
 if exists(select 1 from public.wallettracking_tln_claim_raw_target_1085(h) q where q.wallet_id=r.wallet_id and q.user_id=r.user_id)
   then raise exception 'Manual target selected blocked wallet'; end if;
 if not public.wallettracking_tln_claim_daily_finish_1085(lease,'retry')
   then raise exception 'Retry finish failed'; end if;
 raise notice 'Raw-prefix scope, head, independent index agreement, empty cache CAS, audit and blocker: OK';
end;
$test$;
rollback;
