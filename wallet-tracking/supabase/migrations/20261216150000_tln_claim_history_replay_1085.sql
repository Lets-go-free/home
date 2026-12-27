-- Bounded historical replay of cached wallet transfers. Not a scan cursor or ledger.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
set local search_path = pg_catalog, public, extensions;
create table public.tln_vow_claim_history_retry_1085 (
  user_id uuid not null references auth.users(id) on delete cascade,
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  tx_hash text not null check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  state text not null check (state in ('leased','pending','reviewed')),
  lease_id uuid,
  lease_until timestamptz,
  next_attempt_at timestamptz not null default now(),
  attempts bigint not null default 0 check (attempts >= 0),
  primary key (user_id,wallet_id,tx_hash),
  check ((state='leased' and lease_id is not null and lease_until is not null) or (state<>'leased' and lease_id is null and lease_until is null))
);
alter table public.tln_vow_claim_history_retry_1085 enable row level security;
revoke all on public.tln_vow_claim_history_retry_1085 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_vow_claim_history_retry_1085 to service_role;
-- Existing legacy stage is insert-only for other paths. Permit scoped merge of
-- new optional metadata via the worker (service role only, no client grants).
grant update(evidence) on public.tln_vow_reward_receipt_stage to service_role;

create function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidates as (
    select c.user_id,c.wallet_id,lower(e.v->>'hash') as tx_hash,e.v as event,
      coalesce(r.next_attempt_at,'-infinity'::timestamptz) as due
    from public.tln_vow_staking_scan_cache c
    join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(c.payload)='array' then
      case when jsonb_array_length(c.payload)<=50000 then c.payload else '[]'::jsonb end else '[]'::jsonb end) e(v)
    left join public.tln_vow_reward_receipt_stage s on s.user_id=c.user_id and s.wallet_id=c.wallet_id and s.chain_key='bsc' and s.tx_hash=lower(e.v->>'hash')
    left join public.tln_vow_claim_history_retry_1085 r on r.user_id=c.user_id and r.wallet_id=c.wallet_id and r.tx_hash=lower(e.v->>'hash')
    where p_lease_id is not null and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
      and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.encryption_version=1 and w.key_version=1
      and lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
      and lower(e.v->>'blockNum') ~ '^0x[0-9a-f]{1,13}$'
      and lower(e.v->'rawContract'->>'value') ~ '^0x[0-9a-f]{1,64}$'
      and lower(e.v->'rawContract'->>'value') !~ '^0x0+$'
      and ((e.v->>'_direction'='in' and lower(e.v->'rawContract'->>'address') in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc51c99af9d5c31d0c37d028500b2b344debdf188'))
        or (e.v->>'_direction'='out' and lower(e.v->'rawContract'->>'address')='0x3dda9ea88136ecede768cd374a2af37219da55e7'))
      and coalesce(s.evidence->'claimProof1085'->>'status','')<>'proven'
      and coalesce(s.evidence->'claimPayments1085'->>'status','')<>'observed'
      and not coalesce(s.evidence ? 'claimHistory1085',false)
      and (r.state is null or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by due,c.user_id,c.wallet_id,lower(e.v->>'hash'),e.v->>'uniqueId' limit 1
  ), claimed as (
    insert into public.tln_vow_claim_history_retry_1085 as r(user_id,wallet_id,tx_hash,state,lease_id,lease_until,attempts)
    select c.user_id,c.wallet_id,c.tx_hash,'leased',p_lease_id,now()+interval '3 minutes',1 from candidates c
    on conflict (user_id,wallet_id,tx_hash) do update set state='leased',lease_id=p_lease_id,lease_until=now()+interval '3 minutes',attempts=r.attempts+1
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.user_id,r.wallet_id,r.tx_hash
  ) select c.user_id,c.wallet_id,c.tx_hash,c.event from candidates c join claimed q using(user_id,wallet_id,tx_hash);
$$;
revoke all on function public.wallettracking_tln_claim_history_lease_1085(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_lease_1085(uuid) to service_role;

create function public.wallettracking_tln_claim_history_finish_1085(p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb)
returns boolean language plpgsql volatile security invoker set search_path = pg_catalog, public as $$
declare n bigint; saved_block bigint; saved_evidence jsonb; optional_fields jsonb;
begin
  select r.attempts into n from public.tln_vow_claim_history_retry_1085 r
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now() for update;
  if not found then return false; end if;
  if p_evidence is not null then
    if p_block is null or p_block<1 or jsonb_typeof(p_evidence)<>'object' or p_evidence->'receiptVerified' is distinct from 'true'::jsonb or p_evidence->'classificationVerified' is distinct from 'false'::jsonb then return false; end if;
    -- Bind the just-decrypted address to the unchanged wallet before persisting.
    perform 1 from public.wallets w where w.id=p_wallet_id and w.user_id=p_user_id and w.evm_address_ciphertext=p_ciphertext and w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1 for share;
    if not found then return false; end if;
    insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
      values(p_user_id,p_wallet_id,'bsc',p_tx_hash,p_block,p_evidence||jsonb_build_object('claimHistory1085','reviewed'),false)
      on conflict (user_id,wallet_id,chain_key,tx_hash) do nothing;
    select s.block_number,s.evidence into saved_block,saved_evidence from public.tln_vow_reward_receipt_stage s
      where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash for update;
    if not found or saved_block<>p_block or saved_evidence->'receiptVerified' is distinct from 'true'::jsonb then raise exception 'historical receipt conflict'; end if;
    -- Never replace legacy evidence or an existing proven claim/payment review.
    optional_fields=jsonb_build_object('claimHistory1085','reviewed');
    if p_evidence ? 'claimProof1085' and coalesce(saved_evidence->'claimProof1085'->>'status','')<>'proven' then
      optional_fields=optional_fields||jsonb_build_object('claimProof1085',p_evidence->'claimProof1085');
    end if;
    if p_evidence ? 'claimPayments1085' and coalesce(saved_evidence->'claimPayments1085'->>'status','')<>'observed' then
      optional_fields=optional_fields||jsonb_build_object('claimPayments1085',p_evidence->'claimPayments1085');
    end if;
    update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||optional_fields
      where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash;
  end if;
  update public.tln_vow_claim_history_retry_1085 r set state=case when p_evidence is null then 'pending' else 'reviewed' end,
    lease_id=null,lease_until=null,next_attempt_at=now()+case when n>=5 then interval '24 hours' else interval '1 hour' end
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash;
  return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_history_finish_1085(uuid,uuid,text,uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_finish_1085(uuid,uuid,text,uuid,text,bigint,jsonb) to service_role;
commit;
