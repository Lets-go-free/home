-- Isolated clone only. Synthetic data and temporary cache changes roll back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; leased record; actual jsonb; n integer;
 a constant uuid:='10102000-0000-4000-8000-000000000001';
 b constant uuid:='10102000-0000-4000-8000-000000000002';
 c constant uuid:='10102000-0000-4000-8000-000000000003';
 h constant text:='0x'||repeat('0',60)||'1021';
 foreign_tx constant text:='0x'||repeat('0',60)||'1022';
 final_tx constant text:='0x'||repeat('0',60)||'1023';
 tln constant text:='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
 gold constant text:='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
 rowdata jsonb; evidence jsonb; old_evidence jsonb;
 wrapper constant text:='0x6ffd09c80d845de1616f76b4ff3354258a2c6958';
 vusd constant text:='0xc0d8daa6516bab4efce440860987e735bab44160';
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>now()) then raise exception 'Daily lease active'; end if;
 select x.id,x.user_id,x.evm_address_ciphertext as cipher into w
 from public.wallets x join public.tln_vow_claim_discovery_raw_1097 d on d.user_id=x.user_id and d.wallet_id=x.id
 where x.is_own_wallet is distinct from false and x.encryption_version=1 and x.key_version=1
 and nullif(x.evm_address_ciphertext,'') is not null and x.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 and d.scope_key='reward-bsc-1096-v1' and not d.coverage_verified
 order by x.id limit 1;
 if not found then raise exception 'Requires one eligible own wallet with discovery cache in test clone'; end if;
 if exists(select 1 from public.tln_vow_reward_receipt_stage where tx_hash in (h,foreign_tx,final_tx))
 or exists(select 1 from public.tln_vow_claim_history_retry_1085 where tx_hash in (h,foreign_tx,final_tx))
 then raise exception 'Synthetic identity already exists'; end if;
 rowdata:=jsonb_build_object('hash',h,'uniqueId','synthetic-10102:1','blockNum','0x1',
 '_direction','out','from','0x'||repeat('1',40),'to','0x'||repeat('2',40),
 'rawContract',jsonb_build_object('address',tln,'value','0x1'));
 -- Isolate candidate selection from real cached work; all updates roll back.
 update public.tln_vow_staking_scan_cache set payload='[]'::jsonb
 where chain_key='bsc' and project_key='tln_vow' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1';
 update public.tln_vow_claim_scoped_raw_1096 set payload='[]'::jsonb where scope_key='reward-bsc-1096-v1';
 update public.tln_vow_claim_discovery_raw_1097 d set payload=case when d.user_id=w.user_id and d.wallet_id=w.id
 then jsonb_build_array(rowdata,
 jsonb_set(rowdata||jsonb_build_object('hash',foreign_tx,'uniqueId','synthetic-10102:2'),'{rawContract,address}',to_jsonb(gold)),
 rowdata||jsonb_build_object('hash',final_tx,'uniqueId','synthetic-10102:3'))
 else '[]'::jsonb end where scope_key='reward-bsc-1096-v1';
 old_evidence:=jsonb_build_object('receiptVerified',true,'classificationVerified',false,'transferLogsMatched',1,
   'calledContract',wrapper,'selector','0xaa59575f','transactionSender','0x'||repeat('1',40),
   'claimPayments1085',jsonb_build_object('status','observed','claimStatus','not_proven'),
   'claimProof1085',jsonb_build_object('status','unverified','reason','previous'));
 if not public.wallettracking_tln_claim_redemption_reproof_10102(old_evidence)
 or public.wallettracking_tln_claim_redemption_reproof_10102(old_evidence||jsonb_build_object('claimProof1085',jsonb_build_object('status','proven')))
 or public.wallettracking_tln_claim_redemption_reproof_10102(old_evidence||jsonb_build_object('claimProof1085',jsonb_build_object('status','not_claim')))
 or public.wallettracking_tln_claim_redemption_reproof_10102(old_evidence||jsonb_build_object('claimReproof10102',true))
 or public.wallettracking_tln_claim_redemption_reproof_10102(old_evidence||jsonb_build_object('selector','0x12345678'))
 then raise exception 'Reproof scope'; end if;
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
 values(w.user_id,w.id,'bsc',h,1,old_evidence,false),
 (w.user_id,w.id,'bsc',final_tx,1,old_evidence||jsonb_build_object('claimProof1085',jsonb_build_object('status','proven')),false);
 insert into public.tln_vow_claim_history_retry_1085(user_id,wallet_id,tx_hash,state,attempts,next_attempt_at)
 values(w.user_id,w.id,h,'reviewed',1,now()),(w.user_id,w.id,final_tx,'reviewed',1,now());
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(a);
 if leased.tx_hash is distinct from h or leased.wallet_id is distinct from w.id or leased.user_id is distinct from w.user_id then raise exception 'Reviewed unresolved receipt not leased'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(b);
 if n<>0 then raise exception 'Foreign token, active lease or proven claim selected'; end if;
 evidence:=old_evidence||jsonb_build_object('claimReceiptSource1097','nodereal-bsc-canonical-block','claimReceiptBlockHash1097','0x'||repeat('5',64),
  'claimProof1085',jsonb_build_object('status','proven','kind','tln_vusd_redemption','chain','bsc','hash',h,'block',1,
    'reward',jsonb_build_object('token',vusd,'raw','984','decimals',18,'logIndex',2),
    'proof',jsonb_build_object('contract',wrapper,'selector','0xaa59575f')),
  'claimPayments1085',jsonb_build_object('status','observed','claimStatus','proven','hash',h,'block',1,'unclassifiedOutgoing',0));
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,evidence) then raise exception 'Wrong lease accepted'; end if;
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence-'claimReceiptSource1097') then raise exception 'Missing canonical source accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,evidence) then raise exception 'Reproof not saved'; end if;
 select s.evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.tx_hash=h;
 if actual->'claimProof1085' is distinct from evidence->'claimProof1085' or actual->'claimPayments1085' is distinct from evidence->'claimPayments1085'
 or actual->'claimReproof10102'->>'status' is distinct from 'proven'
 or actual->'claimReproof10102'->'previousProof' is distinct from old_evidence->'claimProof1085'
 then raise exception 'Reproof/previous evidence lost'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(c);
 if n<>0 then raise exception 'Completed/reviewed proof leased twice'; end if;
 -- The synthetic block is deliberately earliest; only a proven receipt allows vUSD pricing.
 select * into leased from public.wallettracking_tln_claim_historical_lease_1085(c);
 if leased.tx_hash is distinct from h or leased.token_address is distinct from vusd or leased.time_only is distinct from false
 then raise exception 'vUSD historical price scope'; end if;
 -- Test inconclusive reproof, preserving the old evidence and stopping repeated replay.
 update public.tln_vow_reward_receipt_stage set evidence=old_evidence
 where user_id=w.user_id and wallet_id=w.id and chain_key='bsc' and tx_hash=final_tx;
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(a);
 if leased.tx_hash is distinct from final_tx then raise exception 'Second unresolved receipt not leased'; end if;
 evidence:=old_evidence||jsonb_build_object('claimReceiptSource1097','nodereal-bsc-canonical-block','claimReceiptBlockHash1097','0x'||repeat('5',64),
 'claimProof1085',jsonb_build_object('status','unverified','reason','new_inconclusive'));
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,final_tx,a,w.cipher,1,evidence) then raise exception 'Inconclusive reproof not completed'; end if;
 select s.evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.tx_hash=final_tx;
 if actual->'claimProof1085' is distinct from old_evidence->'claimProof1085'
 or actual->'claimPayments1085' is distinct from old_evidence->'claimPayments1085'
 or actual->'claimReproof10102'->>'status' is distinct from 'inconclusive'
 then raise exception 'Inconclusive reproof overwrote prior evidence'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(c);
 if n<>0 then raise exception 'Inconclusive receipt re-leased'; end if;
 if has_function_privilege('anon','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE')
 or has_function_privilege('authenticated','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE')
 or not has_function_privilege('service_role','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE') then raise exception 'Replay ACL'; end if;
 if has_function_privilege('anon','public.wallettracking_tln_claim_redemption_reproof_10102(jsonb)','EXECUTE')
 or has_function_privilege('authenticated','public.wallettracking_tln_claim_redemption_reproof_10102(jsonb)','EXECUTE')
 or not has_function_privilege('service_role','public.wallettracking_tln_claim_redemption_reproof_10102(jsonb)','EXECUTE') then raise exception 'Reproof ACL'; end if;
 raise notice 'Redemption reproof: exact scope, protected previous proof, canonical source, CAS, audit, no duplicate lease, historical voucher target and ACL OK';
end;
$test$;
rollback;
