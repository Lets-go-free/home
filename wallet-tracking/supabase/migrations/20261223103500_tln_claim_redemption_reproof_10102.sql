-- 10.102: narrow receipt reproof and historical voucher price scope.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create function public.wallettracking_tln_claim_redemption_reproof_10102(e jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select coalesce(e->'receiptVerified'='true'::jsonb
   and coalesce(e->'claimProof1085'->>'status','') in ('','unverified')
   and e->'claimPayments1085'->>'status'='observed'
   and not (e ? 'claimReproof10102')
   and ((e->>'calledContract'='0x6ffd09c80d845de1616f76b4ff3354258a2c6958' and e->>'selector' in ('0xaa59575f','0x94b918de'))
     or (e->>'calledContract' in ('0xf343195dfe90059ed9124620ac6f274e48788881','0x19b3f588bdc9a6f9ecb8255919b02f9adf053363','0x76a6047586084d9ec069d2fcfe53b571f73946f5') and e->>'selector'='0xdd467064')),false);
$$;
revoke all on function public.wallettracking_tln_claim_redemption_reproof_10102(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_redemption_reproof_10102(jsonb) to service_role;

create or replace function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidates as (
    select c.user_id,c.wallet_id,lower(e.v->>'hash') as tx_hash,e.v as event,
      coalesce(r.next_attempt_at,'-infinity'::timestamptz) as due, r.attempts as prior_attempts, coalesce(((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence)),false) as reproof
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
        and not coalesce(s.evidence ? 'claimHistory1085',false)) or ((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence)))
      and (r.state is null or (r.state='reviewed' and ((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence))) or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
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
create or replace function public.wallettracking_tln_claim_history_finish_1085(p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb)
returns boolean language plpgsql volatile security invoker set search_path = pg_catalog, public as $$
declare n bigint; saved_block bigint; saved_evidence jsonb; optional_fields jsonb;
begin
  select r.attempts into n from public.tln_vow_claim_history_retry_1085 r
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now() for update;
  if not found then return false; end if;
  if p_evidence is not null then
    if p_block is null or p_block<1 or jsonb_typeof(p_evidence)<>'object' or p_evidence->'receiptVerified' is distinct from 'true'::jsonb or p_evidence->'classificationVerified' is distinct from 'false'::jsonb then return false; end if;
    -- Bind the just-decrypted address to the unchanged wallet before persisting.
    perform 1 from public.wallets w where w.id=p_wallet_id and w.user_id=p_user_id and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext and w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1 for share;
    if not found then return false; end if;
    insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
      values(p_user_id,p_wallet_id,'bsc',p_tx_hash,p_block,p_evidence||jsonb_build_object('claimHistory1085','reviewed'),false)
      on conflict (user_id,wallet_id,chain_key,tx_hash) do nothing;
    select s.block_number,s.evidence into saved_block,saved_evidence from public.tln_vow_reward_receipt_stage s
      where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash for update;
    if not found or saved_block<>p_block or saved_evidence->'receiptVerified' is distinct from 'true'::jsonb then raise exception 'historical receipt conflict'; end if;
    -- Never replace legacy evidence or an existing proven claim/payment review.
    optional_fields=jsonb_build_object('claimHistory1085','reviewed');
    if public.wallettracking_tln_claim_redemption_reproof_10102(saved_evidence) then
      -- A previously reviewed unresolved receipt can be replayed once. Do not
      -- overwrite a verified classification or change the original evidence.
      if p_evidence->>'claimReceiptSource1097' is distinct from 'nodereal-bsc-canonical-block'
        or coalesce(p_evidence->>'claimReceiptBlockHash1097','') !~ '^0x[0-9a-f]{64}$'
        or (saved_evidence ? 'claimReceiptBlockHash1097' and saved_evidence->>'claimReceiptBlockHash1097' is distinct from p_evidence->>'claimReceiptBlockHash1097')
        or saved_evidence->>'calledContract' is distinct from p_evidence->>'calledContract'
        or saved_evidence->>'selector' is distinct from p_evidence->>'selector'
        or saved_evidence->>'transactionSender' is distinct from p_evidence->>'transactionSender' then
        return false;
      end if;
      optional_fields=optional_fields||jsonb_build_object('claimReproof10102',
        jsonb_build_object('status','inconclusive','previousProof',saved_evidence->'claimProof1085',
          'previousPayments',saved_evidence->'claimPayments1085'));
      if p_evidence->'claimProof1085'->>'status'='proven'
        and (
          (saved_evidence->>'selector'='0xaa59575f'
            and p_evidence->'claimProof1085'->>'kind'='tln_vusd_redemption'
            and p_evidence->'claimProof1085'->'reward'->>'token'='0xc0d8daa6516bab4efce440860987e735bab44160')
          or (saved_evidence->>'selector'='0xdd467064'
            and p_evidence->'claimProof1085'->>'kind'='tln_vusd_collateral_redemption'
            and p_evidence->'claimProof1085'->'reward'->>'token'='0xc0d8daa6516bab4efce440860987e735bab44160')
          or (saved_evidence->>'selector'='0x94b918de'
            and p_evidence->'claimProof1085'->>'kind'='tln_plus_redemption'
            and p_evidence->'claimProof1085'->'reward'->>'token'='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736')
        )
        and p_evidence->'claimProof1085'->'proof'->>'contract'=saved_evidence->>'calledContract'
        and p_evidence->'claimProof1085'->'proof'->>'selector'=saved_evidence->>'selector'
        and p_evidence->'claimProof1085'->>'hash'=p_tx_hash
        and p_evidence->'claimProof1085'->>'chain'='bsc'
        and p_evidence->'claimProof1085'->'block'=to_jsonb(p_block)
        and p_evidence->'claimPayments1085'->>'status'='observed'
        and p_evidence->'claimPayments1085'->>'claimStatus'='proven'
        and p_evidence->'claimPayments1085'->'unclassifiedOutgoing'='0'::jsonb
        and p_evidence->'claimPayments1085'->>'hash'=p_tx_hash
        and p_evidence->'claimPayments1085'->'block'=to_jsonb(p_block) then
        optional_fields=jsonb_set(optional_fields,'{claimReproof10102,status}','"proven"'::jsonb)
          ||jsonb_build_object('claimProof1085',p_evidence->'claimProof1085','claimPayments1085',p_evidence->'claimPayments1085');
      end if;
    elsif (saved_evidence->'receiptVerified'='true'::jsonb
         and saved_evidence->'claimProof1085'->>'status'='unverified'
         and saved_evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and saved_evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and saved_evidence->>'selector'='0xa7d545db'
         and saved_evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(saved_evidence ? 'claimReproof1092',false)) then
      -- Preserve old evidence on an inconclusive reproof. On success replace
      -- only the new proof/payment roles, and retain the old review in audit.
      optional_fields=optional_fields||jsonb_build_object('claimReproof1092',
        jsonb_build_object('status','reviewed','previousProof',saved_evidence->'claimProof1085',
         'previousPayments',saved_evidence->'claimPayments1085'));
      if p_evidence->'claimProof1085'->>'status'='proven'
        and p_evidence->'claimProof1085'->>'kind'='tln_plus_stake_bonus_mint'
        and p_evidence->'claimProof1085'->>'hash'=p_tx_hash
        and p_evidence->'claimProof1085'->>'chain'='bsc'
        and p_evidence->'claimProof1085'->'block'=to_jsonb(p_block)
        and p_evidence->'claimPayments1085'->>'status'='observed'
        and p_evidence->'claimPayments1085'->>'claimStatus'='proven'
        and p_evidence->'claimPayments1085'->>'nativeValueRole'='mixed_transaction_unallocated'
        and p_evidence->'claimPayments1085'->>'hash'=p_tx_hash
        and p_evidence->'claimPayments1085'->'block'=to_jsonb(p_block) then
        optional_fields=optional_fields||jsonb_build_object('claimProof1085',p_evidence->'claimProof1085',
          'claimPayments1085',p_evidence->'claimPayments1085');
      end if;
    else
    if p_evidence ? 'claimProof1085' and coalesce(saved_evidence->'claimProof1085'->>'status','')<>'proven' then
      optional_fields=optional_fields||jsonb_build_object('claimProof1085',p_evidence->'claimProof1085');
    end if;
    if p_evidence ? 'claimPayments1085' and coalesce(saved_evidence->'claimPayments1085'->>'status','')<>'observed' then
      optional_fields=optional_fields||jsonb_build_object('claimPayments1085',p_evidence->'claimPayments1085');
    end if;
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
        and s.evidence->'claimProof1085'->>'kind' in ('cave_gold_payout','tln_plus_yield_mint','tln_plus_direct_staking_claim','tln_plus_bonus_mint','tln_plus_stake_bonus_mint','tln_plus_redemption','tln_vusd_redemption','tln_vusd_collateral_redemption','tlnx_redemption','tln_lpt_redemption','tln_pclp_redemption','tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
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
        '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc0d8daa6516bab4efce440860987e735bab44160')
      -- LP history must come from the matched, proven redemption stage:
      -- old LP ledger rows or liquidity transfers alone never create work.
      and (p.token_address not in ('0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc0d8daa6516bab4efce440860987e735bab44160') or exists(
        select 1 from public.tln_vow_reward_receipt_stage s
        where s.user_id=p.user_id and s.wallet_id=p.wallet_id and s.chain_key=p.chain_key and s.tx_hash=p.tx_hash
          and s.block_number=p.block_number and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
          and s.evidence->'claimProof1085'->>'status'='proven'
          and ((p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption')
            or (p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption')
            or (p.token_address='0xc0d8daa6516bab4efce440860987e735bab44160' and s.evidence->'claimProof1085'->>'kind' in ('tln_vusd_redemption','tln_vusd_collateral_redemption')))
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
commit;
