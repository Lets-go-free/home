-- Isolated clone only, no live changes. All synthetic writes roll back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 r record; stamp timestamptz:=clock_timestamp(); day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
 lease constant uuid:='10960000-0000-4000-8000-000000000001';
 other constant uuid:='10960000-0000-4000-8000-000000000002';
 anchor constant text:='0x'||repeat('5',64);
 token constant text:='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 h constant bigint:=1000000; e constant bigint:=1000;
 oldrow jsonb; newrow jsonb; data jsonb; saved_stamp timestamptz; actual jsonb;
 generic_before text; generic_after text;
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>stamp) then raise exception 'Daily job active'; end if;
 if exists(select 1 from public.tln_vow_claim_scoped_raw_1096) then raise exception 'Expected fresh scoped cache'; end if;
 select md5(coalesce(jsonb_agg(to_jsonb(c) order by c.user_id,c.wallet_id,c.cache_key),'[]'::jsonb)::text)
 into generic_before from public.tln_vow_staking_scan_cache c where c.cache_key='erc20-history-v1';
 update public.tln_vow_claim_daily_1085 set scan_day=day_ch,target_head=h,runs=1,
 lease_id=lease,lease_until=stamp+interval '3 minutes',lease_phase='raw',raw_user=null,raw_wallet=null where id;
 -- Make eligible existing retry rows due only in the test transaction.
 update public.tln_vow_claim_raw_retry_1085 q set failures=0,next_due=stamp-interval '1 minute'
 where q.prefix_conflict_block is null and q.scan_day=day_ch;
 select * into r from public.wallettracking_tln_claim_daily_raw_target_1096(lease);
 if not found or r.raw_cursor is not null or r.updated_at is not null or not r.raw_empty or r.bounded then raise exception 'New scope inherited generic state or target missing'; end if;
 oldrow:=jsonb_build_object('uniqueId','synthetic-1096-old','hash','0x'||repeat('6',64),'blockNum','0x'||to_hex(e),
 'from','0x'||repeat('1',40),'to','0x'||repeat('2',40),'_direction','in','rawContract',jsonb_build_object('address',token,'value','0x1'));
 newrow:=oldrow||jsonb_build_object('uniqueId','synthetic-1096-new','hash','0x'||repeat('7',64),'blockNum','0x'||to_hex(e+1));
 data:=jsonb_build_array(oldrow,newrow);
 if public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,null,null,0,e,h,anchor,jsonb_build_array(oldrow),1,0,1,0,2,10) then raise exception 'Foreign lease accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(lease,r.user_id,r.wallet_id,r.ciphertext,null,null,1,e,h,anchor,jsonb_build_array(oldrow),1,0,1,0,2,10) then raise exception 'Genesis gap accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(lease,r.user_id,r.wallet_id,r.ciphertext,null,null,0,e,h,anchor,jsonb_build_array(jsonb_set(oldrow,'{rawContract,address}','"0x615ca6429a48405faca36bb6f5c7377d6e486754"'::jsonb)),1,0,1,0,2,10) then raise exception 'Foreign token accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(lease,r.user_id,r.wallet_id,r.ciphertext,null,null,0,e,h,anchor,jsonb_build_array(oldrow),1,0,0,0,2,10) then raise exception 'Provider count discrepancy accepted'; end if;
 if not public.wallettracking_tln_claim_scoped_raw_save_1096(lease,r.user_id,r.wallet_id,r.ciphertext,null,null,0,e,h,anchor,jsonb_build_array(oldrow),1,0,1,0,2,10) then raise exception 'Proven genesis save rejected'; end if;
 select c.updated_at,c.payload into saved_stamp,actual from public.tln_vow_claim_scoped_raw_1096 c
 where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.scope_key='reward-bsc-1096-v1' and c.last_scanned_block=e;
 if not found or actual is distinct from jsonb_build_array(oldrow) then raise exception 'Genesis cache missing'; end if;
 if (select count(*) from public.tln_vow_claim_scoped_raw_audit_1096 a where a.lease_id=lease and a.old_cursor is null and a.new_cursor=e and a.new_updated=saved_stamp)<>1 then raise exception 'Genesis audit missing'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(lease,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp,e-23,e+1,h,anchor,data,2,0,2,0,2,10) then raise exception 'Lease reused'; end if;
 update public.tln_vow_claim_daily_1085 set lease_id=other where id;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp-interval '1 second',e-23,e+1,h,anchor,data,2,0,2,0,2,10) then raise exception 'Stale CAS accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp,e-23,e+1,h,anchor,jsonb_build_array(newrow),1,0,1,0,2,10) then raise exception 'Missing overlap accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp,e-23,e+1,h,anchor,data||jsonb_build_array(oldrow),3,0,3,0,2,10) then raise exception 'Duplicate accepted'; end if;
 if public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp,e-23,e+1,h,anchor,data,2,0,2,0,2,11) then raise exception 'Invalid RPC accounting accepted'; end if;
 if not public.wallettracking_tln_claim_scoped_raw_save_1096(other,r.user_id,r.wallet_id,r.ciphertext,e,saved_stamp,e-23,e+1,h,anchor,data,2,0,2,0,2,10) then raise exception 'Proven overlap save rejected'; end if;
 select c.payload into actual from public.tln_vow_claim_scoped_raw_1096 c
 where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.last_scanned_block=e+1;
 if not found or actual is distinct from data then raise exception 'Scoped overlap merge incorrect'; end if;
 select md5(coalesce(jsonb_agg(to_jsonb(c) order by c.user_id,c.wallet_id,c.cache_key),'[]'::jsonb)::text)
 into generic_after from public.tln_vow_staking_scan_cache c where c.cache_key='erc20-history-v1';
 if generic_before is distinct from generic_after then raise exception 'Generic cache changed'; end if;
 if exists(select 1 from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace where ns.nspname='public'
 and p.proname in ('wallettracking_tln_claim_daily_raw_target_1096','wallettracking_tln_claim_scoped_raw_save_1096','wallettracking_tln_claim_history_lease_1085')
 and (p.prosecdef or has_function_privilege('anon',p.oid,'EXECUTE') or has_function_privilege('authenticated',p.oid,'EXECUTE') or not has_function_privilege('service_role',p.oid,'EXECUTE'))) then raise exception 'RPC ACL mismatch'; end if;
 if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname in ('tln_vow_claim_scoped_raw_1096','tln_vow_claim_scoped_raw_audit_1096')
 and (not c.relrowsecurity or has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT'))) then raise exception 'Scoped cache ACL mismatch'; end if;
 raise notice 'Reward token scope: genesis, separate generic cache, foreign token, overlap, lease, CAS, audit, RPC accounting and ACL OK';
end;
$test$;
rollback;
