-- In the isolated DEV clone, verify that a complete 25-block scan can be
-- stored atomically with original overlap and one new block. All writes roll back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare r record; f bigint; h bigint; oldrow jsonb; newrow jsonb; data jsonb; before_stamp timestamptz; result jsonb; n integer;
begin
 select w.user_id,w.id as wallet_id,w.evm_address_ciphertext as cipher,c.last_scanned_block as cursor,c.updated_at
 into r from public.wallets w join public.tln_vow_staking_scan_cache c
 on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
 where w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1
 and nullif(w.evm_address_ciphertext,'') is not null and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and c.complete_from_block=0 and c.scanner_version='erc20-raw-v1' and c.last_scanned_block>=23 and c.updated_at is not null
 order by w.id limit 1;
 if not found then raise exception 'Requires one populated own EVM raw cache'; end if;
 f:=r.cursor-23;h:=r.cursor+1;
 oldrow:=jsonb_build_object('uniqueId','synthetic-1092-old','hash','0x'||repeat('1',64),'blockNum','0x'||to_hex(r.cursor),
 'from','0x'||repeat('2',40),'to','0x'||repeat('3',40),'_direction','in','rawContract',jsonb_build_object('address','0x'||repeat('4',40),'value','0x1'));
 newrow:=oldrow||jsonb_build_object('uniqueId','synthetic-1092-new','hash','0x'||repeat('5',64),'blockNum','0x'||to_hex(h));
 data:=jsonb_build_array(oldrow,newrow);
 update public.tln_vow_staking_scan_cache c set payload=jsonb_build_array(oldrow)
 where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
 returning c.updated_at into before_stamp;
 if not found then raise exception 'Test fixture not prepared'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f,r.cursor,jsonb_build_array(oldrow))
 then raise exception 'No advancement accepted'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f+1,h,data)
 then raise exception 'Truncated overlap accepted'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp-interval '1 second',f,h,data)
 then raise exception 'Stale CAS accepted'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f,h,
   (select jsonb_agg(oldrow) from generate_series(1,251)))
 then raise exception 'Row cap bypassed'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f,h,
 jsonb_build_array(jsonb_set(oldrow,'{rawContract,value}','"0x2"'::jsonb),newrow))
 then raise exception 'Conflicting overlap accepted'; end if;
 if not public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f,h,data)
 then raise exception 'Valid dense minimum scan not saved'; end if;
 select c.payload into result from public.tln_vow_staking_scan_cache c
 where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
 and c.last_scanned_block=h and c.updated_at>before_stamp;
 if result is distinct from data then raise exception 'Overlapping transfer duplicated or lost'; end if;
 if public.wallettracking_tln_claim_raw_save_1085(r.user_id,r.wallet_id,r.cipher,r.cursor,before_stamp,f,h,data)
 then raise exception 'Stale cursor reused'; end if;
 raise notice 'Dense RAW: 24 overlap + 1 new block, row budget, wallet/CAS, duplicate and conflicts OK';
end;
$test$;
rollback;
