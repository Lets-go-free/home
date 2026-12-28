-- Isolated DB clone, no persistent writes.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; lease record; actual jsonb; previous jsonb; oldproof jsonb; evidence jsonb; proof jsonb; n integer; inventory jsonb;
 a constant uuid:='10116000-0000-4000-8000-000000000001';
 b constant uuid:='10116000-0000-4000-8000-000000000002';
 h constant text:='0x'||repeat('0',59)||'10116';
 x constant text:='0x'||repeat('0',59)||'10117';
 zero constant text:='0x'||repeat('0',40);
 own constant text:='0x'||repeat('1',40);
 foreign_wallet constant text:='0x'||repeat('2',40);
 gold constant text:='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 bh constant text:='0x'||repeat('5',64);
 rowdata jsonb; opening jsonb;
begin
 select v.id,v.user_id,v.evm_address_ciphertext as cipher into w
 from public.wallets v join public.tln_vow_claim_discovery_raw_1097 d on d.user_id=v.user_id and d.wallet_id=v.id
 where v.is_own_wallet is distinct from false and v.encryption_version=1 and v.key_version=1
 and nullif(v.evm_address_ciphertext,'') is not null and v.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and d.scope_key='reward-bsc-1096-v1' and not d.coverage_verified order by v.id limit 1;
 if not found then raise exception 'Requires eligible cached DEV wallet'; end if;
 select count(*) into n from public.tln_vow_reward_receipt_stage s
 where s.chain_key='bsc' and public.wallettracking_tln_original_pending_10116(s.evidence);
 raise notice 'Existing Original candidates (stored 10115 unresolved proof): %',n;
 rowdata:=jsonb_build_object('hash',h,'uniqueId','synthetic-10116:1','blockNum','0x1','_direction','out','from',own,'to',zero,
   'rawContract',jsonb_build_object('address',gold,'value','0x1'));
 if not public.wallettracking_tln_option_candidate_10110(rowdata) or public.wallettracking_tln_option_candidate_10110(rowdata||jsonb_build_object('to',foreign_wallet)) then raise exception 'Invalid candidate predicate'; end if;
 update public.tln_vow_staking_scan_cache set payload='[]'::jsonb where chain_key='bsc' and project_key='tln_vow' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1';
 update public.tln_vow_claim_scoped_raw_1096 set payload='[]'::jsonb where scope_key='reward-bsc-1096-v1';
 update public.tln_vow_claim_discovery_raw_1097 d set payload=case when d.user_id=w.user_id and d.wallet_id=w.id
 then jsonb_build_array(rowdata,rowdata,rowdata||jsonb_build_object('hash',x,'to',foreign_wallet))
 else '[]'::jsonb end where scope_key='reward-bsc-1096-v1';
 previous:=jsonb_build_object('receiptVerified',true,'classificationVerified',false,'transferLogsMatched',1,
   'claimPayments1085',jsonb_build_object('status','observed'),'claimHistory1085','reviewed',
   'claimReceiptSource1097','nodereal-bsc-canonical-block','claimReceiptBlockHash1097',bh,
   'calledContract','0x28f21ab6bfe5267031f4c540f8db085e26dca031','selector','0x66dfbfb4','transactionSender',own);
 oldproof:=jsonb_build_object('status','unresolved','parserVersion','10115','wallet',own,'tx',h,'block',1,'blockHash',bh,'date','2024-11-26T16:00:00.000Z',
  'openings','[]'::jsonb,'repayments','[]'::jsonb);
 previous:=previous||jsonb_build_object('optionProof10110',oldproof,'optionReproof10115',jsonb_build_object('status','unresolved','previousProof',(oldproof-'parserVersion')||jsonb_build_object('status','not_option')));
 opening:=jsonb_build_object('openingContract','0x28f21ab6bfe5267031f4c540f8db085e26dca031','creditId','1489','rawType','0',
  'raw','1185000000000000000000','burnRaw','1185000000000000000000','burnToken',gold,'burnLogIndex',135,
  'mintRaw','0','mintRecipient',null,'mintLogIndex',null,'observedVowToOptionsRaw','0','walletDebitRaw','0',
  'walletCreditRaw','971700000000000000000','legacyWalletTransferRaw','971700000000000000000','legacyWalletTransferLogIndex',137,
  'legacyCollateralRaw','10533333333333333333333','legacyCollateralLogIndex',136,'legacyWithheldRaw','213300000000000000000',
  'legacyEventAddress','0x0000000000000000000000000000000000000000','legacyInputAddress',gold,'eventLogIndex',138,'legacyNativeValueRaw','1000000000000000');
 proof:=oldproof||jsonb_build_object('status','verified','parserVersion','10116','openings',jsonb_build_array(opening));
 if not public.wallettracking_tln_original_pending_10116(previous)
 or public.wallettracking_tln_original_pending_10116(previous||jsonb_build_object('claimProof1085',jsonb_build_object('status','proven')))
 or public.wallettracking_tln_original_valid_10116(proof||jsonb_build_object('openings',jsonb_build_array(opening||jsonb_build_object('legacyNativeValueRaw','1'))))
 or public.wallettracking_tln_original_valid_10116(proof||jsonb_build_object('openings',jsonb_build_array(opening-'legacyNativeValueRaw')))
 or not public.wallettracking_tln_original_valid_10116(proof)
 or public.wallettracking_tln_original_valid_10116(proof||jsonb_build_object('openings',jsonb_build_array(opening||jsonb_build_object('legacyWithheldRaw','1'))))
 then raise exception 'Original proof guard'; end if;
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
 values(w.user_id,w.id,'bsc',h,1,previous,false);
 insert into public.tln_vow_claim_history_retry_1085(user_id,wallet_id,tx_hash,state,attempts,next_attempt_at)
 values(w.user_id,w.id,h,'reviewed',1,now());
 inventory:=public.wallettracking_tln_options_sources_10110(w.user_id,w.id,w.cipher,own);
 if inventory->'reviewed' is distinct from '0'::jsonb then raise exception 'Pending Original already reviewed'; end if;
 select * into lease from public.wallettracking_tln_claim_history_lease_10110(a,true);
 if lease.tx_hash is distinct from h or lease.user_id is distinct from w.user_id or lease.wallet_id is distinct from w.id then raise exception 'Original not leased'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_10110(b,true);
 if n<>0 then raise exception 'Duplicate lease'; end if;
 evidence:=previous||jsonb_build_object('optionProof10110',proof);
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,evidence)
 or public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,previous)
 or public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence||jsonb_build_object('transactionSender',foreign_wallet))
 or public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence||jsonb_build_object('optionProof10110',proof||jsonb_build_object('date','2025-01-01T00:00:00.000Z')))
 then raise exception 'Invalid Original replay accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence) then raise exception 'Original proof not stored'; end if;
 select s.evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.chain_key='bsc' and s.tx_hash=h;
 if actual-'optionReproof10116'-'optionProof10110' is distinct from previous-'optionProof10110'
 or actual->'optionReproof10116'->'previousProof' is distinct from oldproof or actual->'optionProof10110' is distinct from proof then raise exception 'Existing evidence modified'; end if;
 inventory:=public.wallettracking_tln_options_sources_10110(w.user_id,w.id,w.cipher,own);
 if inventory->'reviewed' is distinct from '1'::jsonb or not inventory->'proofs' @> jsonb_build_array(proof) then raise exception 'Original read not projected'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_10110(b,true);
 if n<>0 then raise exception 'Reviewed Original leased again'; end if;
 if has_function_privilege('anon','public.wallettracking_tln_original_valid_10116(jsonb)','EXECUTE')
 or has_function_privilege('authenticated','public.wallettracking_tln_original_pending_10116(jsonb)','EXECUTE')
 or not has_function_privilege('service_role','public.wallettracking_tln_original_valid_10116(jsonb)','EXECUTE') then raise exception 'Original ACL'; end if;
 raise notice 'Original Loan 10.116: one-time replay, raw amounts, scope, audit, lease and ACL OK';
end;
$test$;
rollback;
