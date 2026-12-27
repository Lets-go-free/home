-- Development candidate: exact block-end token price cache and scoped retry state.
-- No new cron job, canonical claim writes or changes to existing evidence.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
set local search_path = pg_catalog, public, extensions;
create table public.tln_vow_token_price_points_1085 (
  chain_key text not null check (chain_key = 'bsc'),
  token_address text not null check (token_address ~ '^0x[0-9a-f]{40}$'),
  block_number bigint not null check (block_number > 0),
  price_policy text not null check (price_policy = 'tln-vow-1085-v1'),
  price_usd numeric not null check (price_usd > 0 and price_usd < 'Infinity'::numeric),
  price_source text not null check (length(btrim(price_source)) between 1 and 512),
  price_route text not null check (length(btrim(price_route)) between 1 and 512),
  created_at timestamptz not null default now(),
  primary key (chain_key, token_address, block_number, price_policy)
);
alter table public.tln_vow_token_price_points_1085 enable row level security;
revoke all on public.tln_vow_token_price_points_1085 from public, anon, authenticated, service_role;
grant select, insert on public.tln_vow_token_price_points_1085 to service_role;

create table public.tln_vow_claim_price_retry_1085 (
  user_id uuid not null,
  wallet_id uuid not null,
  chain_key text not null default 'bsc' check (chain_key = 'bsc'),
  tx_hash text not null,
  state text not null check (state in ('leased','pending','valued')),
  lease_id uuid,
  lease_until timestamptz,
  next_attempt_at timestamptz not null default now(),
  attempts bigint not null default 0 check (attempts >= 0),
  valuation jsonb check (valuation is null or jsonb_typeof(valuation)='object'),
  updated_at timestamptz not null default now(),
  primary key (user_id,wallet_id,chain_key,tx_hash),
  foreign key (user_id,wallet_id,chain_key,tx_hash) references public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash) on delete cascade,
  check ((state='leased' and lease_id is not null and lease_until is not null) or (state<>'leased' and lease_id is null and lease_until is null))
);
alter table public.tln_vow_claim_price_retry_1085 enable row level security;
revoke all on public.tln_vow_claim_price_retry_1085 from public, anon, authenticated, service_role;
grant select,insert,update on public.tln_vow_claim_price_retry_1085 to service_role;
create index tln_vow_claim_price_proof_1085_idx on public.tln_vow_reward_receipt_stage (created_at,user_id,wallet_id,tx_hash)
  where chain_key='bsc' and evidence->'claimProof1085'->>'status'='proven';

create function public.wallettracking_tln_claim_price_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,block_number bigint,claim_proof jsonb,attempt_number bigint)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidate as (
    select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.block_number,s.evidence->'claimProof1085' as claim_proof
    from public.tln_vow_reward_receipt_stage s
    left join public.tln_vow_claim_price_retry_1085 r using(user_id,wallet_id,chain_key,tx_hash)
    where p_lease_id is not null and s.chain_key='bsc'
      and exists(select 1 from public.wallets w where w.user_id=s.user_id and w.id=s.wallet_id and w.is_own_wallet is distinct from false)
      and s.evidence->'claimProof1085'->>'status'='proven'
      and coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
      and s.evidence->'claimProof1085'->'reward'->>'token' not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7')
      and (coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_lpt_redemption','tln_pclp_redemption') or exists(
        select 1 from public.tln_vow_token_price_points_1085 p
          where p.chain_key=s.chain_key and p.block_number=s.block_number
            and p.price_policy='tln-vow-1085-v1'
            and ((s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption'
                  and p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and p.price_source='legacy_lpt_eth_mirror_v1')
              or (s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption'
                  and p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and p.price_source='legacy_pclp_bsc_pool_v1'))))
      and (r.state is null or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,s.created_at),s.created_at,s.user_id,s.wallet_id,s.tx_hash limit 1
  ), claimed as (
    insert into public.tln_vow_claim_price_retry_1085 as r(user_id,wallet_id,chain_key,tx_hash,state,lease_id,lease_until,next_attempt_at,attempts)
    select c.user_id,c.wallet_id,c.chain_key,c.tx_hash,'leased',p_lease_id,now()+interval '2 minutes',now(),1 from candidate c
    on conflict (user_id,wallet_id,chain_key,tx_hash) do update set
      state='leased',lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.attempts
  )
  select c.user_id,c.wallet_id,c.tx_hash,c.block_number,c.claim_proof,q.attempts from candidate c join claimed q using(user_id,wallet_id,chain_key,tx_hash);
$$;
revoke all on function public.wallettracking_tln_claim_price_lease_1085(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_price_lease_1085(uuid) to service_role;

create function public.wallettracking_tln_claim_price_finish_1085(p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_valuation jsonb)
returns boolean language sql volatile security invoker set search_path = pg_catalog, public as $$
  with finished as (
    update public.tln_vow_claim_price_retry_1085 r set
      state=case when p_valuation->>'status'='valued' then 'valued' else 'pending' end,
      valuation=p_valuation, lease_id=null,lease_until=null,updated_at=now(),
      next_attempt_at=now()+case when r.attempts>=5 then interval '24 hours' else interval '1 hour' end
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.chain_key='bsc' and r.tx_hash=p_tx_hash
      and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now()
      and jsonb_typeof(p_valuation)='object' and p_valuation->>'status' in ('valued','pending','price_incomplete')
      and (p_valuation->>'status'<>'valued' or jsonb_typeof(p_valuation->'netUsd')='number')
    returning 1
  ) select exists(select 1 from finished);
$$;
revoke all on function public.wallettracking_tln_claim_price_finish_1085(uuid,uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_price_finish_1085(uuid,uuid,text,uuid,jsonb) to service_role;
commit;
