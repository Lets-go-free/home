-- 10.101: verify outgoing deferred TLN as well as TLNx, without inferring rewards.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create or replace function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidates as (
    select c.user_id,c.wallet_id,lower(e.v->>'hash') as tx_hash,e.v as event,
      coalesce(r.next_attempt_at,'-infinity'::timestamptz) as due, r.attempts as prior_attempts, coalesce((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)),false) as reproof
    from (
      select user_id,wallet_id,payload from public.tln_vow_staking_scan_cache
      where project_key='tln_vow' and chain_key='bsc' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1'
      union all
      select user_id,wallet_id,payload from public.tln_vow_claim_scoped_raw_1096
      where scope_key='reward-bsc-1096-v1'
      union all
      select user_id,wallet_id,payload from public.tln_vow_claim_discovery_raw_1097
      where scope_key='reward-bsc-1096-v1' and not coverage_verified
    ) c
    join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(c.payload)='array' then
      case when jsonb_array_length(c.payload)<=50000 then c.payload else '[]'::jsonb end else '[]'::jsonb end) e(v)
    left join public.tln_vow_reward_receipt_stage s on s.user_id=c.user_id and s.wallet_id=c.wallet_id and s.chain_key='bsc' and s.tx_hash=lower(e.v->>'hash')
    left join public.tln_vow_claim_history_retry_1085 r on r.user_id=c.user_id and r.wallet_id=c.wallet_id and r.tx_hash=lower(e.v->>'hash')
    where p_lease_id is not null
      and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.encryption_version=1 and w.key_version=1
      and lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
      and lower(e.v->>'blockNum') ~ '^0x[0-9a-f]{1,13}$'
      and lower(e.v->'rawContract'->>'value') ~ '^0x[0-9a-f]{1,64}$'
      and lower(e.v->'rawContract'->>'value') !~ '^0x0+$'
      and ((e.v->>'_direction'='in' and lower(e.v->'rawContract'->>'address') in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab'))
        or (e.v->>'_direction'='out' and lower(e.v->'rawContract'->>'address') in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7')))
      and coalesce(s.evidence->'claimProof1085'->>'status','')<>'proven'
      and ((coalesce(s.evidence->'claimPayments1085'->>'status','')<>'observed'
        and not coalesce(s.evidence ? 'claimHistory1085',false)) or (s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)))
      and (r.state is null or (r.state='reviewed' and (s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false))) or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by reproof desc,due,c.user_id,c.wallet_id,lower(e.v->>'hash'),e.v->>'uniqueId' limit 1
  ), claimed as (
    insert into public.tln_vow_claim_history_retry_1085 as r(user_id,wallet_id,tx_hash,state,lease_id,lease_until,attempts)
    select c.user_id,c.wallet_id,c.tx_hash,'leased',p_lease_id,now()+interval '3 minutes',1 from candidates c
    on conflict (user_id,wallet_id,tx_hash) do update set state='leased',lease_id=p_lease_id,lease_until=now()+interval '3 minutes',attempts=r.attempts+1
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
      or (r.state='reviewed' and exists(select 1 from candidates c
        where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.tx_hash=r.tx_hash and c.reproof and c.prior_attempts=r.attempts))
    returning r.user_id,r.wallet_id,r.tx_hash
  ) select c.user_id,c.wallet_id,c.tx_hash,c.event from candidates c join claimed q using(user_id,wallet_id,tx_hash);
$$;

revoke all on function public.wallettracking_tln_claim_history_lease_1085(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_lease_1085(uuid) to service_role;
commit;
