-- 10.85: immutable public-chain transaction time proof and bounded enrichment
-- queue. No wallet address, private payload, claim insert, cron or user grants.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create table public.tln_vow_claim_tx_time_1085 (
  chain_key text not null check (chain_key='bsc'),
  tx_hash text not null check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  block_number bigint not null check (block_number>0),
  block_hash text not null check (block_hash ~ '^0x[0-9a-f]{64}$'),
  block_timestamp timestamptz not null check (block_timestamp >= '2020-08-29T00:00:00Z'::timestamptz and block_timestamp < 'infinity'::timestamptz),
  proof_kind text not null check (proof_kind='archive_block_tx_membership_v1'),
  created_at timestamptz not null default now(),
  primary key(chain_key,tx_hash)
);
alter table public.tln_vow_claim_tx_time_1085 enable row level security;
revoke all on public.tln_vow_claim_tx_time_1085 from public,anon,authenticated,service_role;
grant select,insert on public.tln_vow_claim_tx_time_1085 to service_role;

-- Only public transaction/token/block keys and retry metadata, not a claim
-- ledger or a cached copy of a wallet balance. Points remain globally reusable.
create table public.tln_vow_claim_historical_retry_1085 (
  chain_key text not null check (chain_key='bsc'),
  tx_hash text not null check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  token_address text not null check (token_address ~ '^0x[0-9a-f]{40}$'),
  block_number bigint not null check (block_number>0),
  time_only boolean not null default false,
  state text not null check (state in ('leased','pending','done','conflict')),
  lease_id uuid,
  lease_until timestamptz,
  attempts bigint not null check (attempts>0),
  next_attempt_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(chain_key,tx_hash,token_address,block_number),
  check ((state='leased' and lease_id is not null and lease_until is not null) or
    (state<>'leased' and lease_id is null and lease_until is null))
);
alter table public.tln_vow_claim_historical_retry_1085 enable row level security;
revoke all on public.tln_vow_claim_historical_retry_1085 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_vow_claim_historical_retry_1085 to service_role;

-- Candidates are existing exact persisted evidence, not the raw/manual
-- transfer inventory. No claim decisions are made by this queue; the final
-- read projection must reconcile cross-ledger conflicts first.
create function public.wallettracking_tln_claim_historical_lease_1085(p_lease_id uuid)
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
        and s.evidence->'claimProof1085'->>'kind' in ('cave_gold_payout','tln_plus_yield_mint','tln_plus_direct_staking_claim','tln_plus_bonus_mint','tln_plus_redemption','tlnx_redemption','tln_lpt_redemption','tln_pclp_redemption','tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
        and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
        and s.evidence->'claimProof1085'->>'hash'=s.tx_hash and s.evidence->'claimProof1085'->>'chain'='bsc'
        and s.evidence->'claimProof1085'->'block'=to_jsonb(s.block_number)
  ), scoped as (
    select p.chain_key,p.tx_hash,p.token_address,p.block_number,
      (p.token_address in ('0x3dda9ea88136ecede768cd374a2af37219da55e7','0xf7d142a354322c7560250caa0e2a06c89649e4c2')) as time_only
      from persisted p join public.wallets w on w.user_id=p.user_id and w.id=p.wallet_id
      where p.chain_key='bsc' and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.encryption_version=1 and w.key_version=1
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
      and (r.state is null or r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,'-infinity'::timestamptz),c.block_number,c.tx_hash,c.token_address
    limit 1
  ), claimed as (
    insert into public.tln_vow_claim_historical_retry_1085 as r(chain_key,tx_hash,token_address,block_number,time_only,state,lease_id,lease_until,attempts)
    select c.chain_key,c.tx_hash,c.token_address,c.block_number,c.time_only,'leased',p_lease_id,now()+interval '2 minutes',1 from candidate c
    on conflict(chain_key,tx_hash,token_address,block_number) do update set
      state='leased',time_only=excluded.time_only,lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.tx_hash,r.token_address,r.block_number,r.attempts,r.time_only
  )
  select q.tx_hash,q.token_address,q.block_number,q.attempts,q.time_only from claimed q;
$$;
revoke all on function public.wallettracking_tln_claim_historical_lease_1085(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_historical_lease_1085(uuid) to service_role;

-- Derive success from actually persisted time/price rows, not from a worker
-- "success" flag. A block mismatch or price failure remains due with backoff.
create function public.wallettracking_tln_claim_historical_finish_1085(
  p_tx_hash text,p_token_address text,p_block_number bigint,p_lease_id uuid,p_time_conflict boolean
) returns table(completed boolean)
language sql volatile security invoker set search_path = pg_catalog,public as $$
  with updated as (
    update public.tln_vow_claim_historical_retry_1085 r set
      state=case when p_time_conflict then 'conflict' when exists(select 1 from public.tln_vow_claim_tx_time_1085 t
        where t.chain_key=r.chain_key and t.tx_hash=r.tx_hash and t.block_number=r.block_number)
        and (r.time_only or exists(
          select 1 from public.tln_vow_token_price_points_1085 p where p.chain_key=r.chain_key
            and p.token_address=r.token_address and p.block_number=r.block_number and p.price_policy='tln-vow-1085-v1'
            and (r.token_address<>'0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' or p.price_source='legacy_lpt_eth_mirror_v1')
            and (r.token_address<>'0x72dcf845ae36401e82e681b0e063d0703bac0bba' or p.price_source='legacy_pclp_bsc_pool_v1')))
        then 'done' else 'pending' end,
      lease_id=null,lease_until=null,updated_at=now(),
      next_attempt_at=now()+case when r.attempts>=5 then interval '24 hours' else interval '1 hour' end
    where r.chain_key='bsc' and r.tx_hash=p_tx_hash and r.token_address=p_token_address and r.block_number=p_block_number
      and p_time_conflict is not null and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now()
    returning r.state
  ) select u.state='done' from updated u;
$$;
revoke all on function public.wallettracking_tln_claim_historical_finish_1085(text,text,bigint,uuid,boolean) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_historical_finish_1085(text,text,bigint,uuid,boolean) to service_role;
commit;
