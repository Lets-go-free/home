-- Isolated clone only. Synthetic data and temporary cache changes roll back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; leased record; actual jsonb; n integer;
 a constant uuid:='10101000-0000-4000-8000-000000000001';
 b constant uuid:='10101000-0000-4000-8000-000000000002';
 c constant uuid:='10101000-0000-4000-8000-000000000003';
 h constant text:='0x'||repeat('0',60)||'1011';
 foreign_tx constant text:='0x'||repeat('0',60)||'1012';
 final_tx constant text:='0x'||repeat('0',60)||'1013';
 tln constant text:='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
 gold constant text:='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
 rowdata jsonb; evidence jsonb;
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
 rowdata:=jsonb_build_object('hash',h,'uniqueId','synthetic-10101:1','blockNum','0x1',
 '_direction','out','from','0x'||repeat('1',40),'to','0x'||repeat('2',40),
 'rawContract',jsonb_build_object('address',tln,'value','0x1'));
 -- Isolate candidate selection from real cached work; all updates roll back.
 update public.tln_vow_staking_scan_cache set payload='[]'::jsonb
 where chain_key='bsc' and project_key='tln_vow' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1';
 update public.tln_vow_claim_scoped_raw_1096 set payload='[]'::jsonb where scope_key='reward-bsc-1096-v1';
 update public.tln_vow_claim_discovery_raw_1097 d set payload=case when d.user_id=w.user_id and d.wallet_id=w.id
 then jsonb_build_array(rowdata,
 jsonb_set(rowdata||jsonb_build_object('hash',foreign_tx,'uniqueId','synthetic-10101:2'),'{rawContract,address}',to_jsonb(gold)),
 rowdata||jsonb_build_object('hash',final_tx,'uniqueId','synthetic-10101:3'))
 else '[]'::jsonb end where scope_key='reward-bsc-1096-v1';
 insert into public.tln_vow_claim_history_retry_1085(user_id,wallet_id,tx_hash,state,attempts,next_attempt_at)
 values(w.user_id,w.id,final_tx,'reviewed',1,now());
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(a);
 if leased.tx_hash is distinct from h or leased.wallet_id is distinct from w.id or leased.user_id is distinct from w.user_id
 or leased.event is distinct from rowdata then raise exception 'TLN outflow not leased'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(b);
 if n<>0 then raise exception 'Foreign token, active lease or previously reviewed transaction leased'; end if;
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,null) then raise exception 'Wrong lease accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,a,w.cipher,1,null) then raise exception 'Retry not saved'; end if;
 if exists(select 1 from public.tln_vow_reward_receipt_stage where tx_hash=h) then raise exception 'Failed receipt stored'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(b);
 if n<>0 then raise exception 'Retry before due time'; end if;
 update public.tln_vow_claim_history_retry_1085 set next_attempt_at=now() where user_id=w.user_id and wallet_id=w.id and tx_hash=h;
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(b);
 if leased.tx_hash is distinct from h then raise exception 'Due retry not leased'; end if;
 evidence:=jsonb_build_object('receiptVerified',true,'classificationVerified',false,'transferLogsMatched',1,
 'claimPayments1085',jsonb_build_object('status','observed','claimStatus','not_proven','outgoing',jsonb_build_array(jsonb_build_object('token',tln,'role','unclassified','raw','1'))));
 if public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,evidence) then raise exception 'Missing independent source accepted'; end if;
 evidence:=evidence||jsonb_build_object('claimReceiptSource1097','nodereal-bsc-canonical-block','claimReceiptBlockHash1097','0x'||repeat('5',64));
 if not public.wallettracking_tln_claim_history_finish_1097(w.user_id,w.id,h,b,w.cipher,1,evidence) then raise exception 'Independent evidence not saved'; end if;
 select s.evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.tx_hash=h and not s.reward_classification_verified;
 if actual is null or actual ? 'claimProof1085' or actual->'claimPayments1085'->>'claimStatus' is distinct from 'not_proven'
 or actual->>'claimReceiptSource1097' is distinct from 'nodereal-bsc-canonical-block' then raise exception 'Unclassified outflow promoted or lost'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(c);
 if n<>0 then raise exception 'Completed outflow selected twice'; end if;
 if has_function_privilege('anon','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE')
 or has_function_privilege('authenticated','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE')
 or not has_function_privilege('service_role','public.wallettracking_tln_claim_history_lease_1085(uuid)','EXECUTE') then raise exception 'Replay ACL'; end if;
 raise notice 'TLN outgoing: exact wallet/cache scope, foreign token rejected, retry/lease, independent receipt, no claim inferred, no duplicate lease, ACL OK';
end;
$test$;
rollback;
