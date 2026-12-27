-- 10.111: a single guarded replay of unresolved direct TLN+ Options, through the existing queue.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create function public.wallettracking_tln_option_reproof_10111(s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select coalesce(s->'receiptVerified'='true'::jsonb
  and s->>'claimReceiptSource1097'='nodereal-bsc-canonical-block'
  and s->>'claimReceiptBlockHash1097' ~ '^0x[0-9a-f]{64}$'
  and s->>'calledContract'='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd'
  and s->>'selector'='0x281e9649'
  and s->'optionProof10110'->>'status'='unresolved'
  and not (s->'optionProof10110' ? 'parserVersion')
  and s->'optionProof10110'->'openings'='[]'::jsonb
  and s->'optionProof10110'->'repayments'='[]'::jsonb
  and not (s ? 'optionReproof10111'),false);
$$;
revoke all on function public.wallettracking_tln_option_reproof_10111(jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_reproof_10111(jsonb) to service_role;
create or replace function public.wallettracking_tln_option_target_10110(e jsonb,s jsonb)
returns boolean language sql immutable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_option_candidate_10110(e) and (not coalesce(s ? 'optionProof10110',false) or public.wallettracking_tln_option_reproof_10111(s));
$$;
revoke all on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_option_target_10110(jsonb,jsonb) to service_role;
create or replace function public.wallettracking_tln_claim_history_finish_1097(
 p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare proof jsonb:=p_evidence->'optionProof10110'; saved jsonb; reproof boolean:=false; audit jsonb:='{}'::jsonb;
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
   -- Same lease -> stage lock order as the existing finish function.
   perform 1 from public.tln_vow_claim_history_retry_1085 r
     where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash
       and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now() for update;
   if not found then return false; end if;
   select s.evidence into saved from public.tln_vow_reward_receipt_stage s
     where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash for update;
   if saved is not null then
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
   case when reproof then p_evidence-'claimProof1085'-'claimPayments1085' else p_evidence end) then return false; end if;
 if p_evidence is not null then
   update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||jsonb_build_object(
     'claimReceiptSource1097',p_evidence->>'claimReceiptSource1097','claimReceiptBlockHash1097',p_evidence->>'claimReceiptBlockHash1097')
     ||case when proof is null then '{}'::jsonb else jsonb_build_object('optionProof10110',proof) end||audit
   where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash and s.block_number=p_block;
   if not found then raise exception 'independent receipt stage missing'; end if;
 end if;
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) to service_role;

commit;
