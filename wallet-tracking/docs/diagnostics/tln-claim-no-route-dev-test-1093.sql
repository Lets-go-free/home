-- Isolated rollback test. Synthetic chain facts test database constraints;
-- actual archived pool responses are tested by the worker separately.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; leased record; q record; data jsonb; f text[]; n integer;
 a constant uuid:='10930000-0000-4000-8000-000000000001';
 b constant uuid:='10930000-0000-4000-8000-000000000002';
 tx constant text:='0x'||repeat('0',63)||'3';
 token constant text:='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
begin
 select x.id,x.user_id,x.evm_address_ciphertext as cipher into w from public.wallets x
 where x.is_own_wallet is distinct from false and x.encryption_version=1 and x.key_version=1
 and nullif(x.evm_address_ciphertext,'') is not null and x.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 order by x.id limit 1;
 if not found then raise exception 'Requires eligible own EVM wallet in test clone'; end if;
 f:=public.wallettracking_tln_claim_no_route_factories_1093();
 if f is null then raise exception 'Verified TLN+ / VOW / USDT registry required'; end if;
 if exists(select 1 from public.tln_vow_reward_receipt_stage s where s.tx_hash=tx)
 then raise exception 'Synthetic identity already exists'; end if;
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
 values(w.user_id,w.id,'bsc',tx,1,jsonb_build_object('receiptVerified',true,'claimProof1085',jsonb_build_object(
 'status','proven','kind','tln_plus_stake_bonus_mint','chain','bsc','hash',tx,'block',1,
 'reward',jsonb_build_object('token',token,'raw','250000000000000000000'))),false);
 select * into leased from public.wallettracking_tln_claim_historical_lease_1085(a);
 if leased.tx_hash is distinct from tx or leased.token_address is distinct from token or leased.time_only is distinct from false
 then raise exception 'Synthetic historical lease mismatch'; end if;
 if public.wallettracking_tln_claim_historical_no_route_1093(tx,token,1,a,f)
 then raise exception 'No time proof accepted'; end if;
 insert into public.tln_vow_claim_tx_time_1085(chain_key,tx_hash,block_number,block_hash,block_timestamp,proof_kind)
 values('bsc',tx,1,'0x'||repeat('a',64),'2024-11-11T11:04:46Z','archive_block_tx_membership_v1');
 if public.wallettracking_tln_claim_historical_no_route_1093(tx,token,1,b,f)
 or public.wallettracking_tln_claim_historical_no_route_1093(tx,token,1,a,array['0x'||repeat('1',40)])
 or public.wallettracking_tln_claim_historical_no_route_1093(tx,token,2,a,f)
 then raise exception 'Incorrect scope, factory or lease was accepted'; end if;
 if not public.wallettracking_tln_claim_historical_no_route_1093(tx,token,1,a,f)
 then raise exception 'Valid absence proof not persisted'; end if;
 select r.state,r.no_route_factories,r.lease_id,r.lease_until into q
 from public.tln_vow_claim_historical_retry_1085 r where r.chain_key='bsc' and r.tx_hash=tx and r.token_address=token and r.block_number=1;
 if q.state is distinct from 'done' or q.no_route_factories is distinct from f or q.lease_id is not null or q.lease_until is not null
 then raise exception 'Incorrect completed proof state'; end if;
 select * into leased from public.wallettracking_tln_claim_historical_lease_1085(b);
 if leased.tx_hash is not distinct from tx then raise exception 'Confirmed absence incorrectly re-leased'; end if;
 data:=public.wallettracking_tln_claim_sources_1085(w.user_id,w.id,w.cipher,'0x'||repeat('1',40));
 select count(*) into n from jsonb_array_elements(data->'history') h
 where h->>'tx_hash'=tx and h->>'token_address'=token and h->'price_absence_verified'='true'::jsonb
 and h->'price_point'='null'::jsonb and h->'time_proof'->>'proof_kind'='archive_block_tx_membership_v1';
 if n<>1 then raise exception 'Projection did not preserve absence without price'; end if;
 if exists(select 1 from public.tln_vow_token_price_points_1085 p where p.chain_key='bsc' and p.token_address=token and p.block_number=1)
 then raise exception 'Fabricated price'; end if;
 if public.wallettracking_tln_claim_sources_1085(w.user_id,w.id,w.cipher||'x','0x'||repeat('1',40)) is not null
 then raise exception 'Changed wallet scope accepted'; end if;
 select count(*) into n from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace
 where ns.nspname='public' and p.proname in ('wallettracking_tln_claim_historical_no_route_1093',
 'wallettracking_tln_claim_no_route_factories_1093','wallettracking_tln_claim_historical_lease_1085','wallettracking_tln_claim_sources_1085')
 and not p.prosecdef and has_function_privilege('service_role',p.oid,'EXECUTE')
 and not has_function_privilege('anon',p.oid,'EXECUTE') and not has_function_privilege('authenticated',p.oid,'EXECUTE');
 if n<>4 then raise exception 'RPC ACL mismatch'; end if;
 raise notice 'Historical no-route: valid time, active V2 factories, lease CAS, no re-lease, scoped projection without price, ACL OK';
end;
$test$;
rollback;
