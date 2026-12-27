-- Isolated clone only. No real receipt/ledger data is changed permanently.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; leased record; facts record; other record;
 a constant uuid:='10920000-0000-4000-8000-000000000001';
 b constant uuid:='10920000-0000-4000-8000-000000000002';
 c constant uuid:='10920000-0000-4000-8000-000000000003';
 tx constant text:='0x'||repeat('0',63)||'1';
 excluded_tx constant text:='0x'||repeat('0',63)||'2';
 token constant text:='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 wrapper constant text:='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8';
 initial jsonb; proposed jsonb; actual jsonb; data jsonb; n integer;
begin
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>now()) then raise exception 'Daily lease active'; end if;
 select x.id,x.user_id,x.evm_address_ciphertext as cipher into w
 from public.wallets x join public.tln_vow_staking_scan_cache s
 on s.user_id=x.user_id and s.wallet_id=x.id and s.chain_key='bsc' and s.project_key='tln_vow'
 and s.cache_key='erc20-history-v1' and s.scanner_version='erc20-raw-v1'
 where x.is_own_wallet is distinct from false and x.encryption_version=1 and x.key_version=1
 and nullif(x.evm_address_ciphertext,'') is not null and x.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 order by x.id limit 1;
 if not found then raise exception 'Requires one eligible own wallet with existing raw cache in test clone'; end if;
 if exists(select 1 from public.tln_vow_reward_receipt_stage s where s.tx_hash in (tx,excluded_tx))
 then raise exception 'Synthetic identity already exists'; end if;
 data:=jsonb_build_array(
 jsonb_build_object('hash',tx,'uniqueId','synthetic-1092:1','blockNum','0x1','_direction','in','rawContract',jsonb_build_object('address',token,'value','0xd8d726b7177a80000')),
 jsonb_build_object('hash',excluded_tx,'uniqueId','synthetic-1092:2','blockNum','0x1','_direction','in','rawContract',jsonb_build_object('address',token,'value','0x1')));
 -- Keep only synthetic candidates visible *inside this rollback transaction*.
 update public.tln_vow_staking_scan_cache s set payload=case when s.user_id=w.user_id and s.wallet_id=w.id then data else '[]'::jsonb end
 where s.chain_key='bsc' and s.project_key='tln_vow' and s.cache_key='erc20-history-v1' and s.scanner_version='erc20-raw-v1';
 initial:=jsonb_build_object('receiptVerified',true,'classificationVerified',false,'calledContract',wrapper,'selector','0xa7d545db',
 'claimProof1085',jsonb_build_object('status','unverified','reason','unsupported_native_value'),
 'claimPayments1085',jsonb_build_object('status','observed','nativeValueRole','unclassified'),
 'claimHistory1085','reviewed','legacyMarker','preserve');
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
 values(w.user_id,w.id,'bsc',tx,1,initial,false),
 (w.user_id,w.id,'bsc',excluded_tx,1,jsonb_set(initial,'{selector}','"0x2def6620"'::jsonb),false);
 insert into public.tln_vow_claim_history_retry_1085(user_id,wallet_id,tx_hash,state,attempts,next_attempt_at)
 values(w.user_id,w.id,tx,'reviewed',1,now()),(w.user_id,w.id,excluded_tx,'reviewed',1,now());
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(a);
 if leased.tx_hash is distinct from tx or leased.user_id is distinct from w.user_id or leased.wallet_id is distinct from w.id
 then raise exception 'Reviewed mixed stake not selectively re-leased'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(b);
 if n<>0 then raise exception 'Active lease or excluded selector exposed'; end if;
 if public.wallettracking_tln_claim_history_finish_1085(w.user_id,w.id,tx,b,w.cipher,1,null) then raise exception 'Foreign lease accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1085(w.user_id,w.id,tx,a,w.cipher,1,null) then raise exception 'Transient retry not accepted'; end if;
 select evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.tx_hash=tx;
 if actual is distinct from initial then raise exception 'Failed reproof changed evidence'; end if;
 update public.tln_vow_claim_history_retry_1085 q set next_attempt_at=now() where q.user_id=w.user_id and q.wallet_id=w.id and q.tx_hash=tx;
 select * into leased from public.wallettracking_tln_claim_history_lease_1085(b);
 if leased.tx_hash is distinct from tx then raise exception 'Retry not re-leased'; end if;
 -- Synthetic checked-worker output; JS receipt tests independently exercise the exact proof.
 proposed:=initial||jsonb_build_object('claimProof1085',jsonb_build_object(
 'status','proven','kind','tln_plus_stake_bonus_mint','chain','bsc','hash',tx,'block',1,'reward',jsonb_build_object('token',token,'raw','250000000000000000000')),
 'claimPayments1085',jsonb_build_object('status','observed','claimStatus','proven','nativeValueRole','mixed_transaction_unallocated','hash',tx,'block',1));
 if public.wallettracking_tln_claim_history_finish_1085(w.user_id,w.id,tx,b,w.cipher||'x',1,proposed) then raise exception 'Changed wallet accepted'; end if;
 if not public.wallettracking_tln_claim_history_finish_1085(w.user_id,w.id,tx,b,w.cipher,1,proposed) then raise exception 'Reproof not saved'; end if;
 select evidence into actual from public.tln_vow_reward_receipt_stage s where s.user_id=w.user_id and s.wallet_id=w.id and s.tx_hash=tx;
 if actual->'claimProof1085' is distinct from proposed->'claimProof1085'
 or actual->'claimPayments1085' is distinct from proposed->'claimPayments1085'
 or actual->'claimReproof1092'->'previousProof' is distinct from initial->'claimProof1085'
 or actual->'claimReproof1092'->'previousPayments' is distinct from initial->'claimPayments1085'
 or actual->>'legacyMarker' is distinct from 'preserve' then raise exception 'Reproof preservation failed'; end if;
 select count(*) into n from public.wallettracking_tln_claim_history_lease_1085(c);
 if n<>0 then raise exception 'One-time reproof repeated'; end if;
 -- Earliest synthetic block and hash; actual history starts later.
 select * into facts from public.wallettracking_tln_claim_historical_lease_1085(c);
 if facts.tx_hash is distinct from tx or facts.token_address is distinct from token or facts.time_only is distinct from false
 then raise exception 'Historical gross valuation not queued'; end if;
 select * into other from public.wallettracking_tln_claim_price_lease_1085(c);
 if other.tx_hash is not distinct from tx then raise exception 'Mixed transaction incorrectly queued for net'; end if;
 if exists(select 1 from public.tln_vow_claim_price_retry_1085 q where q.tx_hash=tx)
 then raise exception 'Mixed cost lease persisted'; end if;
 select count(*) into n from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace
 where ns.nspname='public' and p.proname in ('wallettracking_tln_claim_history_lease_1085','wallettracking_tln_claim_history_finish_1085',
 'wallettracking_tln_claim_historical_lease_1085','wallettracking_tln_claim_price_lease_1085')
 and not p.prosecdef and has_function_privilege('service_role',p.oid,'EXECUTE')
 and not has_function_privilege('anon',p.oid,'EXECUTE') and not has_function_privilege('authenticated',p.oid,'EXECUTE');
 if n<>4 then raise exception 'RPC ACL mismatch'; end if;
 raise notice 'Mixed stake reproof: scoped reviewed retry, lease CAS, immutable failure, old evidence audit, one-time replay, historical gross, mixed cost exclusion, ACL OK';
end;
$test$;
rollback;
