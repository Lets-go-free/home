-- 10.112: exact separate predecessor evidence. Existing proof and receipt queue retained.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create function public.wallettracking_tln_option_extended_pending_10112(s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select coalesce(s->'receiptVerified'='true'::jsonb
  and s->>'claimReceiptSource1097'='nodereal-bsc-canonical-block'
  and s->>'claimReceiptBlockHash1097' ~ '^0x[0-9a-f]{64}$'
  and s->>'calledContract'='0x68e8e7d410997d3febcaab59f0ada250ca86c40f'
  and s->>'selector' in ('0xfcc36b43','0xe669c73d')
  and s->'optionProof10110'->>'status'='verified'
  and s->'optionProof10110'->'openings' @> '[{"rawType":"5"}]'::jsonb
  and not (s ? 'optionExtended10112'),false);
$$;
revoke all on function public.wallettracking_tln_option_extended_pending_10112(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_extended_pending_10112(jsonb) to service_role;
create function public.wallettracking_tln_option_extended_valid_10112(p jsonb,e jsonb)
returns boolean language plpgsql immutable security invoker set search_path=pg_catalog,public as $$
declare l jsonb; o jsonb; k text;
begin
 if p is null or e is null or p->>'status' is distinct from 'verified' or jsonb_typeof(e) is distinct from 'object'
 or jsonb_typeof(e->'links') is distinct from 'array'
 or coalesce(e->>'selector','') not in ('0xfcc36b43','0xe669c73d')
 or not coalesce(p->'openings' @> '[{"rawType":"5"}]'::jsonb,false) then return false; end if;
 foreach k in array array['wallet','tx','block','blockHash','date'] loop
  if p->k is null or p->k is distinct from e->k then return false; end if;
 end loop;
 if e->>'status'='unresolved' then return jsonb_array_length(e->'links')=0; end if;
 if e->>'status' is distinct from 'verified' or jsonb_array_length(e->'links')<>1 or jsonb_array_length(p->'openings')<>1
 or p->'repayments' is distinct from '[]'::jsonb then return false; end if;
 l:=e->'links'->0; o:=p->'openings'->0;
 foreach k in array array['oldId','newId','oldCollateralRaw','newAmountRaw','goldRaw'] loop
  if coalesce(l->>k,'') !~ '^[1-9][0-9]{0,77}$' or jsonb_typeof(l->k) is distinct from 'string' then return false; end if;
 end loop;
 if (l->>'oldId')::numeric>9007199254740991 or (l->>'newId')::numeric>9007199254740991
 or o->>'rawType' is distinct from '5' or o->>'burnToken' is distinct from '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5'
 or o->>'mintRecipient' is distinct from '0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd'
 or o->>'mintRaw' is distinct from o->>'raw' or o->>'walletCreditRaw' is distinct from '0' or o->>'walletDebitRaw' is distinct from '0'
 or l->>'newId' is distinct from o->>'creditId' or l->>'newAmountRaw' is distinct from o->>'raw' or l->>'goldRaw' is distinct from o->>'burnRaw'
 or coalesce(l->>'oldCollateralRecipient','') !~ '^0x[0-9a-f]{40}$' then return false; end if;
 foreach k in array array['oldCollateralLogIndex','oldEventLogIndex','goldInLogIndex','creditLogIndex'] loop
  if coalesce(l->>k,'') !~ '^[0-9]{1,15}$' or jsonb_typeof(l->k) is distinct from 'number' then return false; end if;
 end loop;
 foreach k in array array['burnLogIndex','mintLogIndex','eventLogIndex'] loop
  if coalesce(o->>k,'') !~ '^[0-9]{1,15}$' or jsonb_typeof(o->k) is distinct from 'number' then return false; end if;
 end loop;
 if not ((l->>'oldCollateralLogIndex')::bigint<(l->>'oldEventLogIndex')::bigint
 and (l->>'oldEventLogIndex')::bigint<(l->>'goldInLogIndex')::bigint
 and (l->>'goldInLogIndex')::bigint<(o->>'burnLogIndex')::bigint
 and (o->>'burnLogIndex')::bigint<(o->>'mintLogIndex')::bigint
 and (o->>'mintLogIndex')::bigint<(l->>'creditLogIndex')::bigint and (l->>'creditLogIndex')::bigint<(o->>'eventLogIndex')::bigint) then return false; end if;
 if e->>'selector'='0xfcc36b43' then
  return coalesce(l->>'oldContract'='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd'
   and l->>'oldId'<>l->>'newId' and l->>'oldCollateralRecipient'='0x26365f9ad9fe1db32f91686eaa596dafb96f62bc',false);
 end if;
 return coalesce(l->>'oldContract'='0x28f21ab6bfe5267031f4c540f8db085e26dca031'
  and l->>'oldCollateralRecipient' not in ('0x0000000000000000000000000000000000000000',p->>'wallet')
  and ((l->>'legacyRecipient'='0x0000000000000000000000000000000000000000' and l->>'oldCollateralRecipient'='0xeed7a67c139bbdd58f2b9b1354ac366b419985ea')
   or l->>'legacyRecipient'=l->>'oldCollateralRecipient'),false);
end;
$$;
revoke all on function public.wallettracking_tln_option_extended_valid_10112(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_extended_valid_10112(jsonb,jsonb) to service_role;
create or replace function public.wallettracking_tln_option_target_10110(e jsonb,s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_option_candidate_10110(e) and (not coalesce(s ? 'optionProof10110',false) or public.wallettracking_tln_option_reproof_10111(s) or public.wallettracking_tln_option_extended_pending_10112(s));
$$;
revoke all on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) to service_role;
create or replace function public.wallettracking_tln_claim_history_finish_1097(
 p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare proof jsonb:=p_evidence->'optionProof10110'; ext jsonb:=p_evidence->'optionExtended10112'; saved jsonb; extended_replay boolean:=false; reproof boolean:=false; audit jsonb:='{}'::jsonb;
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
     if saved ? 'optionProof10110' and saved->'optionProof10110' is distinct from proof then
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
   case when reproof or extended_replay then p_evidence-'claimProof1085'-'claimPayments1085' else p_evidence end) then return false; end if;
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
