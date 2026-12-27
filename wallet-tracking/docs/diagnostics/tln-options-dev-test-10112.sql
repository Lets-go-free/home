-- Isolated DB clone, no persistent writes.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; lease record; actual jsonb; previous jsonb; oldproof jsonb; evidence jsonb; proof jsonb; n integer; inventory jsonb;
 a constant uuid:='10112000-0000-4000-8000-000000000001';
 b constant uuid:='10112000-0000-4000-8000-000000000002';
 h constant text:='0x'||repeat('0',59)||'10112';
 x constant text:='0x'||repeat('0',59)||'10113';
 zero constant text:='0x'||repeat('0',40);
 own constant text:='0x'||repeat('1',40);
 foreign_wallet constant text:='0x'||repeat('2',40);
 gold constant text:='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
 bh constant text:='0x'||repeat('5',64);
 rowdata jsonb; ext jsonb; link jsonb;
begin
 select v.id,v.user_id,v.evm_address_ciphertext as cipher into w
 from public.wallets v join public.tln_vow_claim_discovery_raw_1097 d on d.user_id=v.user_id and d.wallet_id=v.id
 where v.is_own_wallet is distinct from false and v.encryption_version=1 and v.key_version=1
 and nullif(v.evm_address_ciphertext,'') is not null and v.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and d.scope_key='reward-bsc-1096-v1' and not d.coverage_verified order by v.id limit 1;
 if not found then raise exception 'Requires eligible cached DEV wallet'; end if;
 select count(*) into n from public.tln_vow_reward_receipt_stage s
 where s.chain_key='bsc' and public.wallettracking_tln_option_extended_pending_10112(s.evidence);
 raise notice 'Existing Extended candidates (stored proof, not yet linked): %',n;
 rowdata:=jsonb_build_object('hash',h,'uniqueId','synthetic-10112:1','blockNum','0x1','_direction','out','from',own,'to',zero,
   'rawContract',jsonb_build_object('address',gold,'value','0x1'));
 if not public.wallettracking_tln_option_candidate_10110(rowdata) or public.wallettracking_tln_option_candidate_10110(rowdata||jsonb_build_object('to',foreign_wallet)) then raise exception 'Invalid candidate predicate'; end if;
 update public.tln_vow_staking_scan_cache set payload='[]'::jsonb where chain_key='bsc' and project_key='tln_vow' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1';
 update public.tln_vow_claim_scoped_raw_1096 set payload='[]'::jsonb where scope_key='reward-bsc-1096-v1';
 update public.tln_vow_claim_discovery_raw_1097 d set payload=case when d.user_id=w.user_id and d.wallet_id=w.id
 then jsonb_build_array(rowdata,rowdata,rowdata||jsonb_build_object('hash',x,'to',foreign_wallet))
 else '[]'::jsonb end where scope_key='reward-bsc-1096-v1';
 previous:=jsonb_build_object('receiptVerified',true,'classificationVerified',false,'transferLogsMatched',1,
   'claimProof1085',jsonb_build_object('status','proven','kind','synthetic_existing'),'claimPayments1085',jsonb_build_object('status','observed'),
   'claimHistory1085','reviewed','claimReceiptSource1097','nodereal-bsc-canonical-block','claimReceiptBlockHash1097',bh,
   'calledContract','0x68e8e7d410997d3febcaab59f0ada250ca86c40f','selector','0xe669c73d','transactionSender',own);
 proof:=jsonb_build_object('status','verified','wallet',own,'tx',h,'block',1,'blockHash',bh,'date','2024-08-26T18:00:00.000Z',
   'openings',jsonb_build_array(jsonb_build_object('creditId','1433','rawType','5','raw','5940','burnRaw','39','burnToken',gold,
   'mintRecipient','0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd','mintRaw','5940','walletCreditRaw','0','walletDebitRaw','0',
   'burnLogIndex',4,'mintLogIndex',5,'eventLogIndex',7)),'repayments','[]'::jsonb);
 previous:=previous||jsonb_build_object('optionProof10110',proof);
 link:=jsonb_build_object('oldId','1433','newId','1433','oldContract','0x28f21ab6bfe5267031f4c540f8db085e26dca031',
  'oldCollateralRaw','76061','oldCollateralRecipient','0x630a51ba757775a480a955c75638eb814fe77be3','legacyRecipient','0x630a51ba757775a480a955c75638eb814fe77be3',
  'oldCollateralLogIndex',1,'oldEventLogIndex',2,'goldInLogIndex',3,'creditLogIndex',6,'newAmountRaw','5940','goldRaw','39');
 ext:=(proof-'openings'-'repayments')||jsonb_build_object('selector','0xe669c73d','links',jsonb_build_array(link));
 if not public.wallettracking_tln_option_extended_pending_10112(previous)
 or not public.wallettracking_tln_option_extended_valid_10112(proof,ext)
 or public.wallettracking_tln_option_extended_valid_10112(proof,ext||jsonb_build_object('wallet',foreign_wallet))
 or public.wallettracking_tln_option_extended_valid_10112(proof,ext||jsonb_build_object('links',jsonb_build_array(link||jsonb_build_object('newAmountRaw','1'))))
 or public.wallettracking_tln_option_extended_valid_10112(proof,ext||jsonb_build_object('links',jsonb_build_array(link||jsonb_build_object('oldCollateralRecipient',foreign_wallet))))
 then raise exception 'Invalid Extended proof guard'; end if;
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
 values(w.user_id,w.id,'bsc',h,1,previous,false);
 insert into public.tln_vow_claim_history_retry_1085(user_id,wallet_id,tx_hash,state,attempts,next_attempt_at)
 values(w.user_id,w.id,h,'reviewed',1,now());
 select * into lease from public.wallettracking_tln_claim_history_lease_10110(a,true);
 if lease.tx_hash is distinct from h or lease.user_id is distinct from w.user_id or lease.wallet_id is distinct from w.id then raise exception 'Existing Extended not leased'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_10110(b,true);
 if n<>0 then raise exception 'Duplicate lease'; end if;
 evidence:=previous||jsonb_build_object('optionExtended10112',ext);
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,evidence)
 or public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence||jsonb_build_object('optionExtended10112',ext||jsonb_build_object('wallet',foreign_wallet)))
 or public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence||jsonb_build_object('optionProof10110',proof||jsonb_build_object('date','2025-01-01T00:00:00.000Z')))
 then raise exception 'Invalid Extended replay accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence) then raise exception 'Extended proof not stored'; end if;
 select s.evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.chain_key='bsc' and s.tx_hash=h;
 if actual-'optionExtended10112' is distinct from previous or actual->'optionExtended10112' is distinct from ext then raise exception 'Existing evidence modified'; end if;
 inventory:=public.wallettracking_tln_options_sources_10110(w.user_id,w.id,w.cipher,own);
 if inventory->'reviewed' is distinct from '1'::jsonb or not inventory->'proofs' @> jsonb_build_array(proof||jsonb_build_object('extended10112',ext)) then raise exception 'Extended read not projected'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_10110(b,true);
 if n<>0 then raise exception 'Reviewed Extended leased again'; end if;
 if has_function_privilege('anon','public.wallettracking_tln_option_extended_valid_10112(jsonb,jsonb)','EXECUTE')
 or has_function_privilege('authenticated','public.wallettracking_tln_option_extended_pending_10112(jsonb)','EXECUTE')
 or not has_function_privilege('service_role','public.wallettracking_tln_option_extended_valid_10112(jsonb,jsonb)','EXECUTE') then raise exception 'Extended ACL'; end if;
 raise notice 'Options 10.112: exact contract-scoped link, existing proof unchanged, scope, no duplicate lease and ACL OK';
end;
$test$;
rollback;
