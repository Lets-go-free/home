-- 10.93: historical TLN+ V2 absence proof, scoped to the active registry.
-- Missing pools are not zero-valued prices. No rewrite and no cron changes.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
alter table public.tln_vow_claim_historical_retry_1085
  add column no_route_factories text[],
  add constraint tln_claim_no_route_scope_1093 check (
    no_route_factories is null or (
      state='done' and not time_only and token_address='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'
      and cardinality(no_route_factories) between 1 and 20
      and array_position(no_route_factories,null) is null));

-- Fail closed if the price policy's TLN+ / VOW registration changes.
-- A changed factory list makes an earlier absence proof inapplicable.
create function public.wallettracking_tln_claim_no_route_factories_1093()
returns text[] language sql stable security invoker set search_path=pg_catalog,public as $$
  with f as (
    select distinct lower(d.factory_address) as address from public.dex_configs d
    where d.enabled and d.chain_key='bsc' and d.version='v2'
  ), refs as (
    select distinct lower(r.contract_address) as address from public.defi_project_tokens r
    where r.enabled and r.chain_key='bsc' and r.project_key='tln_vow' and r.role='reference'
  )
  select case when count(*) between 1 and 20 and count(f.address)=count(*)
    and coalesce(bool_and(f.address ~ '^0x[0-9a-f]{40}$' and f.address<>'0x0000000000000000000000000000000000000000'),false)
    and (select array_agg(address order by address) from refs)=array['0xf585b5b4f22816baf7629aea55b701662630397b']::text[]
    and (select count(*) from public.predefined_tokens t where t.enabled and t.chain='bsc'
      and lower(t.address)='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'
      and lower(coalesce(nullif(t.symbol,''),t.label))='tln+'
      and t.defi_project_key='tln_vow' and t.defi_category='defi_token' and t.decimals=18)=1
    and (select count(*) from public.predefined_tokens t where t.enabled and t.chain='bsc'
      and lower(t.address)='0x55d398326f99059ff775485246999027b3197955'
      and lower(coalesce(nullif(t.symbol,''),nullif(t.label,''),t.name))='usdt')=1
    then array_agg(f.address order by f.address) else null end from f;
$$;
revoke all on function public.wallettracking_tln_claim_no_route_factories_1093() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_no_route_factories_1093() to service_role;

create function public.wallettracking_tln_claim_historical_no_route_1093(
  p_tx_hash text,p_token_address text,p_block_number bigint,p_lease_id uuid,p_factories text[]
) returns boolean language sql volatile security invoker set search_path=pg_catalog,public as $$
  with finished as (
    update public.tln_vow_claim_historical_retry_1085 r set
      state='done', no_route_factories=p_factories, lease_id=null,lease_until=null,updated_at=now()
    where r.chain_key='bsc' and r.tx_hash=p_tx_hash and r.token_address=p_token_address
      and r.block_number=p_block_number and r.state='leased' and r.lease_id=p_lease_id
      and r.lease_until>now() and not r.time_only
      and p_token_address='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'
      and p_factories is not null and p_factories=public.wallettracking_tln_claim_no_route_factories_1093()
      and exists(select 1 from public.tln_vow_claim_tx_time_1085 t
        where t.chain_key=r.chain_key and t.tx_hash=r.tx_hash and t.block_number=r.block_number)
      and not exists(select 1 from public.tln_vow_token_price_points_1085 p
        where p.chain_key=r.chain_key and p.token_address=r.token_address and p.block_number=r.block_number
          and p.price_policy='tln-vow-1085-v1')
    returning 1
  ) select exists(select 1 from finished);
$$;
revoke all on function public.wallettracking_tln_claim_historical_no_route_1093(text,text,bigint,uuid,text[]) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_historical_no_route_1093(text,text,bigint,uuid,text[]) to service_role;

create or replace function public.wallettracking_tln_claim_historical_lease_1085(p_lease_id uuid)
returns table(tx_hash text,token_address text,block_number bigint,attempt_number bigint,time_only boolean)
language sql volatile security invoker set search_path = pg_catalog,public as $$
  with persisted as (
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_direct_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_indirect_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_bonus_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_referral_claims r
    union all
    select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.evidence->'claimProof1085'->'reward'->>'token',s.block_number
      from public.tln_vow_reward_receipt_stage s
      where s.evidence->'claimProof1085'->>'status'='proven'
        and s.evidence->'claimProof1085'->>'kind' in ('cave_gold_payout','tln_plus_yield_mint','tln_plus_direct_staking_claim','tln_plus_bonus_mint','tln_plus_stake_bonus_mint','tln_plus_redemption','tlnx_redemption','tln_lpt_redemption','tln_pclp_redemption','tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
        and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
        and s.evidence->'claimProof1085'->>'hash'=s.tx_hash and s.evidence->'claimProof1085'->>'chain'='bsc'
        and s.evidence->'claimProof1085'->'block'=to_jsonb(s.block_number)
  ), scoped as (
    select p.chain_key,p.tx_hash,p.token_address,p.block_number,
      (p.token_address in ('0x3dda9ea88136ecede768cd374a2af37219da55e7','0xf7d142a354322c7560250caa0e2a06c89649e4c2')) as time_only
      from persisted p join public.wallets w on w.user_id=p.user_id and w.id=p.wallet_id
      where p.chain_key='bsc' and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.encryption_version=1 and w.key_version=1
      and p.block_number>0 and p.tx_hash ~ '^0x[0-9a-f]{64}$'
      and p.token_address in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',
        '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7',
        '0x9c23942ca2c35e06d1d20747f33705983a18d2ab','0xf585b5b4f22816baf7629aea55b701662630397b',
        '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba')
      -- LP history must come from the matched, proven redemption stage:
      -- old LP ledger rows or liquidity transfers alone never create work.
      and (p.token_address not in ('0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba') or exists(
        select 1 from public.tln_vow_reward_receipt_stage s
        where s.user_id=p.user_id and s.wallet_id=p.wallet_id and s.chain_key=p.chain_key and s.tx_hash=p.tx_hash
          and s.block_number=p.block_number and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
          and s.evidence->'claimProof1085'->>'status'='proven'
          and ((p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption')
            or (p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption'))
          and s.evidence->'claimProof1085'->'reward'->>'token'=p.token_address
          and s.evidence->'claimProof1085'->>'hash'=p.tx_hash
          and s.evidence->'claimProof1085'->'block'=to_jsonb(p.block_number)))
  ), targets as (
    select q.chain_key,q.tx_hash,q.token_address,q.block_number,bool_or(q.time_only) as time_only
    from scoped q group by q.chain_key,q.tx_hash,q.token_address,q.block_number
  ), candidate as (
    select c.chain_key,c.tx_hash,c.token_address,c.block_number,c.time_only
    from targets c
    left join public.tln_vow_claim_tx_time_1085 t using(chain_key,tx_hash)
    left join public.tln_vow_token_price_points_1085 p
      on p.chain_key=c.chain_key and p.token_address=c.token_address and p.block_number=c.block_number and p.price_policy='tln-vow-1085-v1'
      and (c.token_address<>'0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' or p.price_source='legacy_lpt_eth_mirror_v1')
      and (c.token_address<>'0x72dcf845ae36401e82e681b0e063d0703bac0bba' or p.price_source='legacy_pclp_bsc_pool_v1')
    left join public.tln_vow_claim_historical_retry_1085 r
      on r.chain_key=c.chain_key and r.tx_hash=c.tx_hash and r.token_address=c.token_address and r.block_number=c.block_number
    where p_lease_id is not null
      and not exists (select 1 from public.tln_vow_claim_historical_retry_1085 x where x.chain_key=c.chain_key and x.tx_hash=c.tx_hash and x.state='conflict')
      and (t.tx_hash is null or t.block_number<>c.block_number or
        (not c.time_only and p.token_address is null))
      and not coalesce(t.block_number=c.block_number and r.no_route_factories=public.wallettracking_tln_claim_no_route_factories_1093(),false)
      and (r.state is null or r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,'-infinity'::timestamptz),c.block_number,c.tx_hash,c.token_address
    limit 1
  ), claimed as (
    insert into public.tln_vow_claim_historical_retry_1085 as r(chain_key,tx_hash,token_address,block_number,time_only,state,lease_id,lease_until,attempts)
    select c.chain_key,c.tx_hash,c.token_address,c.block_number,c.time_only,'leased',p_lease_id,now()+interval '2 minutes',1 from candidate c
    on conflict(chain_key,tx_hash,token_address,block_number) do update set
      state='leased',time_only=excluded.time_only,no_route_factories=null,lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.tx_hash,r.token_address,r.block_number,r.attempts,r.time_only
  )
  select q.tx_hash,q.token_address,q.block_number,q.attempts,q.time_only from claimed q;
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
