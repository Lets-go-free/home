-- 10.110: reuse existing historical receipt queue for own Options evidence.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create function public.wallettracking_tln_option_candidate_10110(e jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select coalesce(coalesce(e->>'_direction','')<>'in'
  and lower(e->>'from') ~ '^0x[0-9a-f]{40}$'
  and lower(e->>'from')<>'0x0000000000000000000000000000000000000000'
  and lower(e->>'hash') ~ '^0x[0-9a-f]{64}$'
  and lower(e->>'blockNum') ~ '^0x[0-9a-f]{1,13}$'
  and lower(e->'rawContract'->>'value') ~ '^0x[0-9a-f]{1,64}$'
  and lower(e->'rawContract'->>'value') !~ '^0x0+$'
  and ((lower(e->'rawContract'->>'address') in ('0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5') and lower(e->>'to')='0x0000000000000000000000000000000000000000')
  or (lower(e->'rawContract'->>'address')='0x9c23942ca2c35e06d1d20747f33705983a18d2ab' and lower(e->>'to')='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd')),false);
$$;
revoke all on function public.wallettracking_tln_option_candidate_10110(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_candidate_10110(jsonb) to service_role;
create function public.wallettracking_tln_option_target_10110(e jsonb,s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_option_candidate_10110(e) and not coalesce(s ? 'optionProof10110',false);
$$;
revoke all on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) to service_role;
create function public.wallettracking_tln_claim_history_lease_10110(p_lease_id uuid,p_options_only boolean)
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
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence) or public.wallettracking_tln_option_target_10110(e.v,s.evidence)),false) as reproof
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
        or (e.v->>'_direction'='out' and lower(e.v->'rawContract'->>'address') in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7')) or public.wallettracking_tln_option_target_10110(e.v,s.evidence))
      and (not p_options_only or public.wallettracking_tln_option_target_10110(e.v,s.evidence))
      and (coalesce(s.evidence->'claimProof1085'->>'status','')<>'proven' or public.wallettracking_tln_option_target_10110(e.v,s.evidence))
      and ((coalesce(s.evidence->'claimPayments1085'->>'status','')<>'observed'
        and not coalesce(s.evidence ? 'claimHistory1085',false)) or ((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence) or public.wallettracking_tln_option_target_10110(e.v,s.evidence)))
      and (r.state is null or (r.state='reviewed' and ((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)) or public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence) or public.wallettracking_tln_option_target_10110(e.v,s.evidence))) or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by reproof desc,public.wallettracking_tln_option_target_10110(e.v,s.evidence) desc,due,c.user_id,c.wallet_id,lower(e.v->>'hash'),e.v->>'uniqueId' limit 1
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

revoke all on function public.wallettracking_tln_claim_history_lease_10110(uuid,boolean) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_lease_10110(uuid,boolean) to service_role;
create or replace function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path=pg_catalog,public as $$
 select * from public.wallettracking_tln_claim_history_lease_10110(p_lease_id,false);
$$;
create or replace function public.wallettracking_tln_claim_history_finish_1097(
 p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare proof jsonb:=p_evidence->'optionProof10110';
begin
 if p_evidence is not null and (
   p_evidence->>'claimReceiptSource1097' is distinct from 'nodereal-bsc-canonical-block'
   or coalesce(p_evidence->>'claimReceiptBlockHash1097','') !~ '^0x[0-9a-f]{64}$'
   or coalesce(p_evidence->>'transferLogsMatched','') !~ '^[1-9][0-9]*$'
 ) then return false; end if;
 if proof is not null then
   if jsonb_typeof(proof) is distinct from 'object'
      or proof->>'tx' is distinct from p_tx_hash or proof->'block' is distinct from to_jsonb(p_block)
      or proof->>'blockHash' is distinct from p_evidence->>'claimReceiptBlockHash1097'
      or coalesce(proof->>'wallet','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(proof->>'status','') not in ('verified','not_option','unresolved')
      or coalesce(proof->>'date','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
      or jsonb_typeof(proof->'openings') is distinct from 'array'
      or jsonb_typeof(proof->'repayments') is distinct from 'array' then return false; end if;
   if jsonb_array_length(proof->'openings')>2000 or jsonb_array_length(proof->'repayments')>2000
      or (proof->>'status'='verified') is distinct from (jsonb_array_length(proof->'openings')+jsonb_array_length(proof->'repayments')>0)
      then return false; end if;
   if exists(select 1 from public.tln_vow_reward_receipt_stage s
     where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash
       and ((s.evidence ? 'claimReceiptBlockHash1097' and s.evidence->>'claimReceiptBlockHash1097' is distinct from proof->>'blockHash')
         or (s.evidence ? 'optionProof10110' and s.evidence->'optionProof10110' is distinct from proof))) then return false; end if;
 end if;
 if not public.wallettracking_tln_claim_history_finish_1085(p_user_id,p_wallet_id,p_tx_hash,p_lease_id,p_ciphertext,p_block,p_evidence) then return false; end if;
 if p_evidence is not null then
   update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||jsonb_build_object(
     'claimReceiptSource1097',p_evidence->>'claimReceiptSource1097','claimReceiptBlockHash1097',p_evidence->>'claimReceiptBlockHash1097')
     ||case when proof is null then '{}'::jsonb else jsonb_build_object('optionProof10110',proof) end
   where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash and s.block_number=p_block;
   if not found then raise exception 'independent receipt stage missing'; end if;
 end if;
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) to service_role;

-- Read only own, unchanged encrypted wallet identity. No raw cache exposure.
create function public.wallettracking_tln_options_sources_10110(p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text)
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 with own as (
  select w.id,w.user_id from public.wallets w
  where w.id=p_wallet_id and w.user_id=p_user_id and w.is_own_wallet is distinct from false
    and w.encryption_version=1 and w.key_version=1 and w.evm_address_ciphertext=p_ciphertext
    and w.evm_address_ciphertext<>'' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
    and p_wallet_address ~ '^0x[0-9a-f]{40}$'
 ), raw as (
   select c.payload from public.tln_vow_staking_scan_cache c join own w on w.id=c.wallet_id and w.user_id=c.user_id
   where c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
   union all
   select c.payload from public.tln_vow_claim_scoped_raw_1096 c join own w on w.id=c.wallet_id and w.user_id=c.user_id where c.scope_key='reward-bsc-1096-v1'
   union all
   select c.payload from public.tln_vow_claim_discovery_raw_1097 c join own w on w.id=c.wallet_id and w.user_id=c.user_id where c.scope_key='reward-bsc-1096-v1' and not c.coverage_verified
 ), candidates as (
   select distinct lower(e.v->>'hash') as tx from raw r
   cross join lateral jsonb_array_elements(case when jsonb_typeof(r.payload)='array' then case when jsonb_array_length(r.payload)<=50000 then r.payload else '[]'::jsonb end else '[]'::jsonb end) e(v)
   where public.wallettracking_tln_option_candidate_10110(e.v) and lower(e.v->>'from')=p_wallet_address
 ), proofs as (
   select s.tx_hash as tx,s.evidence->'optionProof10110' as proof
   from public.tln_vow_reward_receipt_stage s join own w on w.id=s.wallet_id and w.user_id=s.user_id
   where s.chain_key='bsc' and s.evidence->'receiptVerified'='true'::jsonb
     and s.evidence->>'claimReceiptSource1097'='nodereal-bsc-canonical-block'
     and s.evidence->'optionProof10110'->>'wallet'=p_wallet_address
     and s.evidence->'optionProof10110'->>'tx'=s.tx_hash
     and s.evidence->'optionProof10110'->'block'=to_jsonb(s.block_number)
     and s.evidence->'optionProof10110'->>'blockHash'=s.evidence->>'claimReceiptBlockHash1097'
   order by s.tx_hash limit 5001
 )
 select jsonb_build_object('user_id',w.user_id,'wallet_id',w.id,'wallet',p_wallet_address,
   'historyComplete',false,'candidates',(select count(*) from candidates),
   'reviewed',(select count(*) from candidates c join proofs p using(tx)),
   'proofs',(select coalesce(jsonb_agg(proof order by tx),'[]'::jsonb) from proofs))
 from own w;
$$;
revoke all on function public.wallettracking_tln_options_sources_10110(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_options_sources_10110(uuid,uuid,text,text) to service_role;
commit;
