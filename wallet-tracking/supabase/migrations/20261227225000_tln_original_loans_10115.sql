-- 10.115: reclassify only independently verified original FUND opening receipts.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create function public.wallettracking_tln_original_pending_10115(s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select coalesce(s->>'receiptVerified'='true'
 and s->>'claimReceiptSource1097'='nodereal-bsc-canonical-block'
 and s->>'claimReceiptBlockHash1097' ~ '^0x[0-9a-f]{64}$'
 and s->>'calledContract'='0x28f21ab6bfe5267031f4c540f8db085e26dca031'
 and s->>'selector'='0x66dfbfb4'
 and s->>'transactionSender'=s->'optionProof10110'->>'wallet'
 and s->>'transactionSender' ~ '^0x[0-9a-f]{40}$'
 and s->'optionProof10110'->>'status'='not_option'
 and s->'optionProof10110'->'openings'='[]'::jsonb
 and s->'optionProof10110'->'repayments'='[]'::jsonb
 and s->'optionProof10110'->>'blockHash'=s->>'claimReceiptBlockHash1097'
 and coalesce(s->'claimProof1085'->>'status','')<>'proven'
 and not (s ? 'optionReproof10115'),false);
$$;
revoke all on function public.wallettracking_tln_original_pending_10115(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_original_pending_10115(jsonb) to service_role;
create function public.wallettracking_tln_original_valid_10115(p jsonb)
returns boolean language plpgsql immutable security invoker set search_path=pg_catalog,public as $$
declare o jsonb; k text; n numeric; paid numeric;
begin
 if p->>'parserVersion' is distinct from '10115' or p->'repayments' is distinct from '[]'::jsonb
 or jsonb_typeof(p->'openings') is distinct from 'array' then return false; end if;
 if p->>'status'='unresolved' then return p->'openings'='[]'::jsonb; end if;
 if p->>'status' is distinct from 'verified' or jsonb_array_length(p->'openings')<>1 then return false; end if;
 o:=p->'openings'->0;
 foreach k in array array['creditId','raw','burnRaw','legacyWalletTransferRaw','legacyCollateralRaw','legacyWithheldRaw'] loop
   if jsonb_typeof(o->k) is distinct from 'string' or coalesce(o->>k,'') !~ '^[1-9][0-9]{0,77}$' then return false; end if;
 end loop;
 foreach k in array array['burnLogIndex','legacyCollateralLogIndex','legacyWalletTransferLogIndex','eventLogIndex'] loop
   if jsonb_typeof(o->k) is distinct from 'number' or coalesce(o->>k,'') !~ '^[0-9]{1,16}$'
      or (o->>k)::numeric>9007199254740991 then return false; end if;
 end loop;
 n:=(o->>'raw')::numeric; paid:=(o->>'legacyWalletTransferRaw')::numeric;
 return coalesce(o->>'openingContract'='0x28f21ab6bfe5267031f4c540f8db085e26dca031'
 and o->>'rawType'='0' and o->>'burnToken'='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'
 and (o->>'creditId')::numeric<=9007199254740991 and o->>'legacyEventAddress' ~ '^0x[0-9a-f]{40}$'
 and o->>'raw'=o->>'burnRaw' and paid=trunc(n*82/100) and (o->>'legacyWithheldRaw')::numeric=n-paid
 and o->>'walletCreditRaw'=o->>'legacyWalletTransferRaw' and o->>'walletDebitRaw'='0'
 and o->>'mintRaw'='0' and o->'mintRecipient'='null'::jsonb and o->'mintLogIndex'='null'::jsonb
 and o->>'observedVowToOptionsRaw'='0' and not (o ? 'contractTransferRaw') and not (o ? 'upfrontFeeRaw')
 and (o->>'burnLogIndex')::numeric<(o->>'legacyCollateralLogIndex')::numeric
 and (o->>'legacyCollateralLogIndex')::numeric<(o->>'legacyWalletTransferLogIndex')::numeric
 and (o->>'legacyWalletTransferLogIndex')::numeric<(o->>'eventLogIndex')::numeric,false);
end;
$$;
revoke all on function public.wallettracking_tln_original_valid_10115(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_original_valid_10115(jsonb) to service_role;
create or replace function public.wallettracking_tln_option_target_10110(e jsonb,s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_option_candidate_10110(e) and (not coalesce(s ? 'optionProof10110',false) or public.wallettracking_tln_option_reproof_10111(s) or public.wallettracking_tln_option_extended_pending_10112(s) or public.wallettracking_tln_original_pending_10115(s));
$$;
revoke all on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) to service_role;
create or replace function public.wallettracking_tln_claim_history_finish_1097(
 p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare proof jsonb:=p_evidence->'optionProof10110'; ext jsonb:=p_evidence->'optionExtended10112'; saved jsonb; extended_replay boolean:=false; reproof boolean:=false; original_replay boolean:=false; audit jsonb:='{}'::jsonb;
begin
 if p_evidence is not null and (
   p_evidence->>'claimReceiptSource1097' is distinct from 'nodereal-bsc-canonical-block'
   or coalesce(p_evidence->>'claimReceiptBlockHash1097','') !~ '^0x[0-9a-f]{64}$'
   or coalesce(p_evidence->>'transferLogsMatched','') !~ '^[1-9][0-9]*$'
 ) then return false; end if;
 if ext is not null and (not public.wallettracking_tln_option_extended_valid_10112(proof,ext)
    or p_evidence->>'calledContract' is distinct from '0x68e8e7d410997d3febcaab59f0ada250ca86c40f'
    or p_evidence->>'selector' is distinct from ext->>'selector'
    or p_evidence->>'transactionSender' is distinct from proof->>'wallet') then return false; end if;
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
   if proof->>'parserVersion'='10115' or exists(select 1 from jsonb_array_elements(proof->'openings') o where o ? 'openingContract') then
     if not public.wallettracking_tln_original_valid_10115(proof)
       or p_evidence->>'calledContract' is distinct from '0x28f21ab6bfe5267031f4c540f8db085e26dca031'
       or p_evidence->>'selector' is distinct from '0x66dfbfb4'
       or p_evidence->>'transactionSender' is distinct from proof->>'wallet'
       or p_evidence->'claimProof1085'->>'status'='proven' then return false; end if;
   end if;
   -- Same lease -> stage lock order as the existing finish function.
   perform 1 from public.tln_vow_claim_history_retry_1085 r
     where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash
       and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now() for update;
   if not found then return false; end if;
   select s.evidence into saved from public.tln_vow_reward_receipt_stage s
     where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash for update;
   if saved is not null then
     if saved ? 'optionExtended10112' and ext is not null and saved->'optionExtended10112' is distinct from ext then return false; end if;
     if public.wallettracking_tln_option_extended_pending_10112(saved) then
       if ext is null or saved->'optionProof10110' is distinct from proof
          or saved->>'calledContract' is distinct from p_evidence->>'calledContract'
          or saved->>'selector' is distinct from p_evidence->>'selector'
          or saved->>'transactionSender' is distinct from p_evidence->>'transactionSender' then return false; end if;
       extended_replay:=true;
     end if;
     if saved ? 'claimReceiptBlockHash1097' and saved->>'claimReceiptBlockHash1097' is distinct from proof->>'blockHash' then return false; end if;
     if public.wallettracking_tln_original_pending_10115(saved) then
       if not public.wallettracking_tln_original_valid_10115(proof)
          or proof->>'wallet' is distinct from saved->'optionProof10110'->>'wallet'
          or proof->>'tx' is distinct from saved->'optionProof10110'->>'tx'
          or proof->'block' is distinct from saved->'optionProof10110'->'block'
          or proof->>'blockHash' is distinct from saved->'optionProof10110'->>'blockHash'
          or proof->>'date' is distinct from saved->'optionProof10110'->>'date'
          or saved->>'calledContract' is distinct from p_evidence->>'calledContract'
          or saved->>'selector' is distinct from p_evidence->>'selector'
          or saved->>'transactionSender' is distinct from p_evidence->>'transactionSender' then return false; end if;
       original_replay:=true;
       audit:=jsonb_build_object('optionReproof10115',jsonb_build_object('previousProof',saved->'optionProof10110','status',proof->>'status'));
     elsif saved ? 'optionProof10110' and saved->'optionProof10110' is distinct from proof then
       if not public.wallettracking_tln_option_reproof_10111(saved)
          or proof->>'parserVersion' is distinct from '10111'
          or proof->>'status' not in ('verified','unresolved')
          or proof->>'wallet' is distinct from saved->'optionProof10110'->>'wallet'
          or proof->>'tx' is distinct from saved->'optionProof10110'->>'tx'
          or proof->'block' is distinct from saved->'optionProof10110'->'block'
          or proof->>'blockHash' is distinct from saved->'optionProof10110'->>'blockHash'
          or proof->>'date' is distinct from saved->'optionProof10110'->>'date'
          or saved->>'calledContract' is distinct from p_evidence->>'calledContract'
          or saved->>'selector' is distinct from p_evidence->>'selector'
          or saved->>'transactionSender' is distinct from p_evidence->>'transactionSender'
          or proof->>'wallet' is distinct from p_evidence->>'transactionSender'
          then return false; end if;
       -- No new repayment / different route can replace a legacy opening attempt.
       if proof->>'status'='verified' and (jsonb_array_length(proof->'openings')<>1 or jsonb_array_length(proof->'repayments')<>0
          or proof->'openings'->0->>'contractTransferFrom' is distinct from '0x28f21ab6bfe5267031f4c540f8db085e26dca031'
          or proof->'openings'->0->>'contractTransferRaw' is distinct from proof->'openings'->0->>'raw'
          or proof->'openings'->0->>'mintRaw' is distinct from '0') then return false; end if;
       reproof:=true;
       audit:=jsonb_build_object('optionReproof10111',jsonb_build_object('previousProof',saved->'optionProof10110','status',proof->>'status'));
     end if;
   end if;
 end if;
 if not public.wallettracking_tln_claim_history_finish_1085(p_user_id,p_wallet_id,p_tx_hash,p_lease_id,p_ciphertext,p_block,
   case when reproof or extended_replay or original_replay then p_evidence-'claimProof1085'-'claimPayments1085' else p_evidence end) then return false; end if;
 if p_evidence is not null then
   update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||jsonb_build_object(
     'claimReceiptSource1097',p_evidence->>'claimReceiptSource1097','claimReceiptBlockHash1097',p_evidence->>'claimReceiptBlockHash1097')
     ||case when proof is null then '{}'::jsonb else jsonb_build_object('optionProof10110',proof) end||audit||case when ext is null then '{}'::jsonb else jsonb_build_object('optionExtended10112',ext) end
   where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash and s.block_number=p_block;
   if not found then raise exception 'independent receipt stage missing'; end if;
 end if;
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) to service_role;

create or replace function public.wallettracking_tln_options_sources_10110(p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text)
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
   select s.tx_hash as tx,(s.evidence->'optionProof10110')||case when s.evidence ? 'optionExtended10112' then jsonb_build_object('extended10112',s.evidence->'optionExtended10112') else '{}'::jsonb end as proof
   from public.tln_vow_reward_receipt_stage s join own w on w.id=s.wallet_id and w.user_id=s.user_id
   where s.chain_key='bsc' and s.evidence->'receiptVerified'='true'::jsonb
     and s.evidence->>'claimReceiptSource1097'='nodereal-bsc-canonical-block'
     and not public.wallettracking_tln_original_pending_10115(s.evidence)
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
