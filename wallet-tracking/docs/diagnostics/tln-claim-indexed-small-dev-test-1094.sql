-- Isolated DEV clone only. All synthetic updates roll back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 r record; stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
 lease constant uuid:='10940000-0000-4000-8000-000000000001';
 other constant uuid:='10940000-0000-4000-8000-000000000002';
 anchor constant text:='0x'||repeat('5',64);
 f bigint; e bigint; h bigint; oldrow jsonb; newrow jsonb; data jsonb; saved_stamp timestamptz; actual jsonb;
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>stamp) then raise exception 'Daily job active'; end if;
 select w.user_id,w.id as wallet_id,w.evm_address_ciphertext as cipher,c.last_scanned_block as cursor,c.updated_at
 into r from public.wallets w join public.tln_vow_staking_scan_cache c
 on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
 where w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1
 and nullif(w.evm_address_ciphertext,'') is not null and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and c.complete_from_block=0 and c.scanner_version='erc20-raw-v1' and c.last_scanned_block>=23
 and c.updated_at is not null and jsonb_typeof(c.payload)='array' and jsonb_array_length(c.payload)>0
 order by c.last_scanned_block,w.id limit 1;
 if not found then raise exception 'Requires one populated own wallet'; end if;
 f:=r.cursor-23;e:=r.cursor+1;h:=r.cursor+300000;
 oldrow:=jsonb_build_object('uniqueId','synthetic-1094-old','hash','0x'||repeat('6',64),'blockNum','0x'||to_hex(r.cursor),
 'from','0x'||repeat('1',40),'to','0x'||repeat('2',40),'_direction','in','rawContract',jsonb_build_object('address','0x'||repeat('3',40),'value','0x1'));
 newrow:=oldrow||jsonb_build_object('uniqueId','synthetic-1094-new','hash','0x'||repeat('7',64),'blockNum','0x'||to_hex(e));
 data:=jsonb_build_array(oldrow,newrow);
 update public.tln_vow_staking_scan_cache c set payload=jsonb_build_array(oldrow)
 where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
 returning c.updated_at into saved_stamp;
 if not found then raise exception 'Test fixture not prepared'; end if;
 update public.tln_vow_claim_daily_1085 set scan_day=day_ch,target_head=h,runs=1,
 lease_id=lease,lease_until=stamp+interval '3 minutes',lease_phase='raw',raw_user=r.user_id,raw_wallet=r.wallet_id where id;
 insert into public.tln_vow_claim_raw_retry_1085(user_id,wallet_id,scan_day,failures,next_due)
 values(r.user_id,r.wallet_id,day_ch,1,stamp)
 on conflict(user_id,wallet_id) do update set scan_day=excluded.scan_day,failures=1,next_due=stamp,prefix_conflict_block=null;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,r.cursor,h,anchor,jsonb_build_array(oldrow),1,0,1,0,2,10) then raise exception 'No advancement accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f+1,e,h,anchor,data,2,0,2,0,2,10) then raise exception 'Partial overlap accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(other,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,data,2,0,2,0,2,10) then raise exception 'Foreign lease accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp-interval '1 second',f,e,h,anchor,data,2,0,2,0,2,10) then raise exception 'Stale CAS accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,data,2,0,1,0,2,10) then raise exception 'Unequal index count accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,jsonb_build_array(newrow),1,0,1,0,2,10) then raise exception 'Missing stored overlap accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,data||jsonb_build_array(oldrow),3,0,3,0,2,10) then raise exception 'Duplicate direction accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,jsonb_build_array(jsonb_set(oldrow,'{rawContract,value}','"0x2"'::jsonb),newrow),2,0,2,0,2,10) then raise exception 'Conflicting overlap accepted'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,data,2,0,2,0,2,21) then raise exception 'RPC cap bypassed'; end if;
 if not public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,r.cursor,saved_stamp,f,e,h,anchor,data,2,0,2,0,2,10) then raise exception 'Verified one-block gain rejected'; end if;
 select c.updated_at,c.payload into saved_stamp,actual from public.tln_vow_staking_scan_cache c
 where c.wallet_id=r.wallet_id and c.user_id=r.user_id and c.cache_key='erc20-history-v1' and c.last_scanned_block=e;
 if not found or actual is distinct from data then raise exception 'Stored cursor or deduplication incorrect'; end if;
 if (select count(*) from public.tln_vow_claim_indexed_raw_audit_1090 a where a.lease_id=lease and a.old_cursor=r.cursor and a.new_cursor=e and a.new_updated=saved_stamp)<>1 then raise exception 'Small-window audit missing'; end if;
 if public.wallettracking_tln_claim_indexed_raw_save_1090(lease,r.user_id,r.wallet_id,r.cipher,e,saved_stamp,e-23,e+200001,h,anchor,data,2,0,2,0,2,10) then raise exception 'Lease reused'; end if;
 update public.tln_vow_claim_daily_1085 set lease_id=other where id;
 if not public.wallettracking_tln_claim_indexed_raw_save_1090(other,r.user_id,r.wallet_id,r.cipher,e,saved_stamp,e-23,e+200001,h,anchor,data,2,0,2,0,2,10) then raise exception 'Wide window regression'; end if;
 if (select count(*) from public.tln_vow_claim_indexed_raw_audit_1090 a where a.lease_id=other and a.new_cursor=e+200001)<>1 then raise exception 'Wide-window audit missing'; end if;
 if exists(select 1 from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace where ns.nspname='public' and p.proname='wallettracking_tln_claim_indexed_raw_save_1090'
 and (p.prosecdef or has_function_privilege('anon',p.oid,'EXECUTE') or has_function_privilege('authenticated',p.oid,'EXECUTE') or not has_function_privilege('service_role',p.oid,'EXECUTE'))) then raise exception 'RPC ACL mismatch'; end if;
 raise notice 'Dual-index small and wide windows: positive gain, overlap, lease, CAS, equal counts, RPC cap, audit and ACL OK';
end;
$test$;
rollback;
