-- Synthetic isolated rollback, never executed against live DEV.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
 w record; q record; p jsonb; data jsonb; f text[]; n integer;
 a constant uuid:='10980000-0000-4000-8000-000000000001';
 b constant uuid:='10980000-0000-4000-8000-000000000002';
 tx constant text:='0x'||repeat('0',60)||'1098';
 token constant text:='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 gas constant text:='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
 height constant bigint:=109800000;
begin
 select x.id,x.user_id,x.evm_address_ciphertext as cipher into w from public.wallets x
 where x.is_own_wallet is distinct from false and x.encryption_version=1 and x.key_version=1
 and nullif(x.evm_address_ciphertext,'') is not null and x.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
 order by x.id limit 1;
 if not found then raise exception 'Eligible test wallet missing'; end if;
 f:=public.wallettracking_tln_claim_no_route_factories_1093();
 if f is null then raise exception 'Price registry missing'; end if;
 if exists(select 1 from public.tln_vow_token_price_points_1085 x where x.chain_key='bsc' and x.block_number=height)
 then raise exception 'Synthetic block already priced'; end if;
 p:=jsonb_build_object('status','proven','kind','tln_plus_yield_mint','chain','bsc','hash',tx,'block',height,
 'reward',jsonb_build_object('token',token,'raw','250000000000000000000','decimals',18,'logIndex',7),
 'gas',jsonb_build_object('raw','100000000000000','decimals',18,'payer','0x'||repeat('1',40)),'fees','[]'::jsonb);
 insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified,created_at)
 values(w.user_id,w.id,'bsc',tx,height,jsonb_build_object('receiptVerified',true,'claimProof1085',p),false,'2000-01-01');
 insert into public.tln_vow_claim_tx_time_1085(chain_key,tx_hash,block_number,block_hash,block_timestamp,proof_kind)
 values('bsc',tx,height,'0x'||repeat('b',64),'2025-01-01T00:00:00Z','archive_block_tx_membership_v1');
 insert into public.tln_vow_claim_historical_retry_1085(chain_key,tx_hash,token_address,block_number,state,attempts,no_route_factories)
 values('bsc',tx,token,height,'done',1,f);
 if not public.wallettracking_tln_claim_reward_no_route_1098(tx,token,height)
 or public.wallettracking_tln_claim_no_route_costs_known_1098(tx,height,p) then raise exception 'Premature cost completion'; end if;
 select * into q from public.wallettracking_tln_claim_price_lease_1085(a);
 if q.tx_hash is distinct from tx then raise exception 'Missing price work not leased'; end if;
 if not public.wallettracking_tln_claim_price_finish_1085(w.user_id,w.id,tx,a,'{"status":"price_incomplete"}')
 then raise exception 'Cost finish CAS failed'; end if;
 update public.tln_vow_claim_price_retry_1085 set next_attempt_at='2000-01-01' where user_id=w.user_id and wallet_id=w.id and chain_key='bsc' and tx_hash=tx;
 insert into public.tln_vow_token_price_points_1085(chain_key,token_address,block_number,price_policy,price_usd,price_source,price_route)
 values('bsc',gas,height,'tln-vow-1085-v1',500,'synthetic','synthetic');
 if not public.wallettracking_tln_claim_no_route_costs_known_1098(tx,height,p)
 or public.wallettracking_tln_claim_no_route_costs_known_1098(tx,height,p||'{"kind":"tln_plus_stake_bonus_mint"}')
 or public.wallettracking_tln_claim_no_route_costs_known_1098(tx,height,p||'{"fees":[{"token":"0xf585b5b4f22816baf7629aea55b701662630397b"}]}')
 then raise exception 'Incorrect cost scope or missing fee accepted'; end if;
 select * into q from public.wallettracking_tln_claim_price_lease_1085(b);
 if q.tx_hash is not distinct from tx then raise exception 'Completed cost-only row re-leased'; end if;
 data:=public.wallettracking_tln_claim_sources_1085(w.user_id,w.id,w.cipher,'0x'||repeat('1',40));
 select count(*) into n from jsonb_array_elements(data->'staged') x
 where x->>'tx_hash'=tx and jsonb_array_length(x->'no_route_cost_points')=1
 and x->'no_route_cost_points'->0->>'token_address'=gas;
 if n<>1 then raise exception 'Scoped cost points unavailable'; end if;
 update public.tln_vow_claim_historical_retry_1085 set no_route_factories=array['0x'||repeat('1',40)]
 where chain_key='bsc' and tx_hash=tx and token_address=token and block_number=height;
 if public.wallettracking_tln_claim_no_route_costs_known_1098(tx,height,p) then raise exception 'Stale proof suppressed retry'; end if;
 select * into q from public.wallettracking_tln_claim_price_lease_1085(a);
 if q.tx_hash is distinct from tx then raise exception 'Stale proof did not resume queue'; end if;
 update public.tln_vow_claim_historical_retry_1085 set no_route_factories=f
 where chain_key='bsc' and tx_hash=tx and token_address=token and block_number=height;
 insert into public.tln_vow_token_price_points_1085(chain_key,token_address,block_number,price_policy,price_usd,price_source,price_route)
 values('bsc',token,height,'tln-vow-1085-v1',2,'synthetic','synthetic');
 if public.wallettracking_tln_claim_reward_no_route_1098(tx,token,height) then raise exception 'Actual price ignored'; end if;
 select count(*) into n from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace
 where ns.nspname='public' and p.proname in ('wallettracking_tln_claim_reward_no_route_1098','wallettracking_tln_claim_cost_tokens_1098','wallettracking_tln_claim_cost_points_1098','wallettracking_tln_claim_no_route_costs_known_1098','wallettracking_tln_claim_price_lease_1085','wallettracking_tln_claim_sources_1085')
 and not p.prosecdef and has_function_privilege('service_role',p.oid,'EXECUTE')
 and not has_function_privilege('anon',p.oid,'EXECUTE') and not has_function_privilege('authenticated',p.oid,'EXECUTE');
 if n<>6 then raise exception 'RPC ACL mismatch'; end if;
 raise notice 'No-route cost-only: exact cost points, missing cost, scoped projection, no re-lease, stale proof resumes, actual price wins, ACL OK';
end;
$test$;
rollback;
