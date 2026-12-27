-- 10.98: no-route cost-only completion; no stored evidence or price rewrite.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create function public.wallettracking_tln_claim_reward_no_route_1098(p_tx_hash text,p_token text,p_block bigint)
returns boolean language sql stable security invoker set search_path=pg_catalog,public as $$
 select p_token='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736' and exists(
   select 1 from public.tln_vow_claim_historical_retry_1085 h
   join public.tln_vow_claim_tx_time_1085 t on t.chain_key=h.chain_key and t.tx_hash=h.tx_hash and t.block_number=h.block_number
   where h.chain_key='bsc' and h.tx_hash=p_tx_hash and h.token_address=p_token and h.block_number=p_block
     and h.state='done' and not h.time_only and h.no_route_factories=public.wallettracking_tln_claim_no_route_factories_1093()
     and not exists(select 1 from public.tln_vow_claim_historical_retry_1085 x where x.chain_key=h.chain_key and x.tx_hash=h.tx_hash and x.state='conflict')
     and not exists(select 1 from public.tln_vow_token_price_points_1085 p where p.chain_key=h.chain_key and p.token_address=h.token_address and p.block_number=h.block_number and p.price_policy='tln-vow-1085-v1')
 );
$$;
-- Gas and the native service both use the same WBNB price. No inferred fee,
-- collateral, or reward price. Invalid input yields NULL rather than success.
create function public.wallettracking_tln_claim_cost_tokens_1098(p_proof jsonb)
returns text[] language sql immutable security invoker set search_path=pg_catalog,public as $$
 with legs as (
   select j->>'token' as token from jsonb_array_elements(case when jsonb_typeof(p_proof->'fees')='array' then p_proof->'fees' else '[]'::jsonb end) j
   union all
   select j->>'token' from jsonb_array_elements(case when jsonb_typeof(p_proof->'collateralDeposits')='array' then p_proof->'collateralDeposits' else '[]'::jsonb end) j
   union all select '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c'
 )
 select case when p_proof->>'status'='proven'
   and p_proof->>'kind' in ('tln_plus_yield_mint','tln_plus_direct_staking_claim','tln_plus_bonus_mint','tln_plus_redemption')
   and p_proof->'reward'->>'token'='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'
   and jsonb_typeof(p_proof->'fees')='array'
   and (not (p_proof ? 'collateralDeposits') or jsonb_typeof(p_proof->'collateralDeposits')='array')
   and p_proof->'gas'->>'raw' ~ '^[0-9]{1,78}$'
   and p_proof->'gas'->>'decimals'='18'
   and count(*) between 1 and 65 and coalesce(bool_and(token is not null and token ~ '^0x[0-9a-f]{40}$'),false)
   then array_agg(distinct token order by token) else null end from legs;
$$;
create function public.wallettracking_tln_claim_cost_points_1098(p_proof jsonb,p_block bigint)
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 select coalesce(jsonb_agg(to_jsonb(p)-'created_at' order by p.token_address),'[]'::jsonb)
 from public.tln_vow_token_price_points_1085 p
 where p.chain_key='bsc' and p.block_number=p_block and p.price_policy='tln-vow-1085-v1'
 and p.token_address=any(public.wallettracking_tln_claim_cost_tokens_1098(p_proof));
$$;
create function public.wallettracking_tln_claim_no_route_costs_known_1098(p_tx_hash text,p_block bigint,p_proof jsonb)
returns boolean language sql stable security invoker set search_path=pg_catalog,public as $$
 select coalesce(p_proof->>'chain'='bsc' and p_proof->>'hash'=p_tx_hash and p_proof->'block'=to_jsonb(p_block)
   and public.wallettracking_tln_claim_reward_no_route_1098(p_tx_hash,p_proof->'reward'->>'token',p_block)
   and cardinality(public.wallettracking_tln_claim_cost_tokens_1098(p_proof))=jsonb_array_length(public.wallettracking_tln_claim_cost_points_1098(p_proof,p_block)),false);
$$;
revoke all on function public.wallettracking_tln_claim_reward_no_route_1098(text,text,bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_reward_no_route_1098(text,text,bigint) to service_role;
revoke all on function public.wallettracking_tln_claim_cost_tokens_1098(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_cost_tokens_1098(jsonb) to service_role;
revoke all on function public.wallettracking_tln_claim_cost_points_1098(jsonb,bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_cost_points_1098(jsonb,bigint) to service_role;
revoke all on function public.wallettracking_tln_claim_no_route_costs_known_1098(text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_no_route_costs_known_1098(text,bigint,jsonb) to service_role;

create or replace function public.wallettracking_tln_claim_price_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,block_number bigint,claim_proof jsonb,attempt_number bigint)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidate as (
    select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.block_number,s.evidence->'claimProof1085' as claim_proof
    from public.tln_vow_reward_receipt_stage s
    left join public.tln_vow_claim_price_retry_1085 r using(user_id,wallet_id,chain_key,tx_hash)
    where p_lease_id is not null and s.chain_key='bsc'
      and exists(select 1 from public.wallets w where w.user_id=s.user_id and w.id=s.wallet_id and w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1 and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$')
      and s.evidence->'claimProof1085'->>'status'='proven'
      and coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint','tln_plus_stake_bonus_mint')
      and s.evidence->'claimProof1085'->'reward'->>'token' not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7')
      and (coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_lpt_redemption','tln_pclp_redemption') or exists(
        select 1 from public.tln_vow_token_price_points_1085 p
          where p.chain_key=s.chain_key and p.block_number=s.block_number
            and p.price_policy='tln-vow-1085-v1'
            and ((s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption'
                  and p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and p.price_source='legacy_lpt_eth_mirror_v1')
              or (s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption'
                  and p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and p.price_source='legacy_pclp_bsc_pool_v1'))))
      and not (coalesce(s.evidence->'receiptVerified'='true'::jsonb,false) and s.reward_classification_verified=false
        and public.wallettracking_tln_claim_no_route_costs_known_1098(s.tx_hash,s.block_number,s.evidence->'claimProof1085'))
      and (r.state is null or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,s.created_at),s.created_at,s.user_id,s.wallet_id,s.tx_hash limit 1
  ), claimed as (
    insert into public.tln_vow_claim_price_retry_1085 as r(user_id,wallet_id,chain_key,tx_hash,state,lease_id,lease_until,next_attempt_at,attempts)
    select c.user_id,c.wallet_id,c.chain_key,c.tx_hash,'leased',p_lease_id,now()+interval '2 minutes',now(),1 from candidate c
    on conflict (user_id,wallet_id,chain_key,tx_hash) do update set
      state='leased',lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where ((r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    returning r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.attempts
  )
  select c.user_id,c.wallet_id,c.tx_hash,c.block_number,c.claim_proof,q.attempts from candidate c join claimed q using(user_id,wallet_id,chain_key,tx_hash);
$$;

create or replace function public.wallettracking_tln_claim_sources_1085(
  p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text
) returns jsonb
language sql stable security invoker set search_path = pg_catalog, public as $$
  with source as (select jsonb_build_object(
    'user_id',w.user_id,'wallet_id',w.id,'wallet',p_wallet_address,
    'direct', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_index,r.lot_stake_tx
      from public.tln_vow_reward_direct_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'indirect', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_index,r.lot_stake_tx,r.block_timestamp
      from public.tln_vow_reward_indirect_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'bonus', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_indexes,r.wallet_net_raw,r.block_timestamp
      from public.tln_vow_reward_bonus_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'referral', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.mint_log_indexes,r.wallet_net_raw,r.block_timestamp
      from public.tln_vow_reward_referral_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'staged', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.block_number,r.reward_classification_verified,
        r.evidence->'receiptVerified' as receipt_verified,r.evidence->'claimProof1085' as claim_proof,
        r.evidence->'claimValuation1085' as initial_valuation,q.state as retry_state,q.valuation as retry_valuation,
        case when public.wallettracking_tln_claim_reward_no_route_1098(r.tx_hash,r.evidence->'claimProof1085'->'reward'->>'token',r.block_number)
          then public.wallettracking_tln_claim_cost_points_1098(r.evidence->'claimProof1085',r.block_number) else null end as no_route_cost_points
      from public.tln_vow_reward_receipt_stage r
      left join public.tln_vow_claim_price_retry_1085 q
        on q.user_id=r.user_id and q.wallet_id=r.wallet_id and q.chain_key=r.chain_key and q.tx_hash=r.tx_hash
      where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' and r.evidence ? 'claimProof1085' limit 5001
    ) x),
    'manual', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      (select 'private'::text as source,case when octet_length(r.payload::text)<=5000000 then r.payload else null end as payload
        from public.tln_vow_staking_scan_cache r
        where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc'
          and r.project_key='tln_vow' and r.cache_key='verified-discovery-results' limit 2)
      union all
      (select 'global'::text as source,case when octet_length(r.payload::text)<=5000000 then r.payload else null end as payload
        from public.tln_vow_technical_global_cache r
        where r.chain_key='bsc' and r.scope_address=p_wallet_address and r.cache_key='global-onchain-detail' limit 2)
    ) x)
  ) as data
  from public.wallets w
  where w.user_id=p_user_id and w.id=p_wallet_id and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext
    and w.encryption_version=1 and w.key_version=1
    and p_wallet_address ~ '^0x[0-9a-f]{40}$'
  ), targets as (
    select distinct r->>'tx_hash' as tx_hash,r->>'token_address' as token_address,(r->>'block_number')::bigint as block_number
    from source s cross join lateral jsonb_array_elements((s.data->'direct')||(s.data->'indirect')||(s.data->'bonus')||(s.data->'referral')) r
    union
    select distinct r->>'tx_hash',r->'claim_proof'->'reward'->>'token',(r->>'block_number')::bigint
    from source s cross join lateral jsonb_array_elements(s.data->'staged') r
    where r->'claim_proof'->>'status'='proven'
  ), facts as (
    select c.tx_hash,c.token_address,c.block_number,
      exists(select 1 from public.tln_vow_claim_historical_retry_1085 r
        where r.chain_key='bsc' and r.tx_hash=c.tx_hash and r.state='conflict') as time_conflict,
      case when t.tx_hash is not null then to_jsonb(t)-'created_at' else null end as time_proof,
      case when p.token_address is not null then to_jsonb(p)-'created_at' else null end as price_point,
      (p.token_address is null and t.block_number=c.block_number and exists(
        select 1 from public.tln_vow_claim_historical_retry_1085 r
        where r.chain_key='bsc' and r.tx_hash=c.tx_hash and r.token_address=c.token_address
          and r.block_number=c.block_number and r.state='done'
          and r.no_route_factories=public.wallettracking_tln_claim_no_route_factories_1093())) as price_absence_verified
    from targets c
    left join public.tln_vow_claim_tx_time_1085 t on t.chain_key='bsc' and t.tx_hash=c.tx_hash
    left join public.tln_vow_token_price_points_1085 p on p.chain_key='bsc' and p.token_address=c.token_address
      and p.block_number=c.block_number and p.price_policy='tln-vow-1085-v1'
    where c.token_address is not null and (t.tx_hash is not null or p.token_address is not null or exists(
      select 1 from public.tln_vow_claim_historical_retry_1085 r where r.chain_key='bsc' and r.tx_hash=c.tx_hash and r.state='conflict'))
  )
  select s.data||jsonb_build_object('history',(select coalesce(jsonb_agg(to_jsonb(f)),'[]'::jsonb) from facts f))
    from source s;
$$;


commit;
