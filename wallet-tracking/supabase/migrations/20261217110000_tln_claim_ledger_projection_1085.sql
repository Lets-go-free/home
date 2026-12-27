-- 10.85: bounded one-wallet source snapshot for canonical read projection.
-- No writes to claims, no cron, no grants to browser roles.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create function public.wallettracking_tln_claim_sources_1085(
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
        r.evidence->'claimValuation1085' as initial_valuation,q.state as retry_state,q.valuation as retry_valuation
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
  where w.user_id=p_user_id and w.id=p_wallet_id and w.evm_address_ciphertext=p_ciphertext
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
      case when p.token_address is not null then to_jsonb(p)-'created_at' else null end as price_point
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
revoke all on function public.wallettracking_tln_claim_sources_1085(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_sources_1085(uuid,uuid,text,text) to service_role;
commit;
