begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
-- No stored wallet address in the retry queue. Existing ledger keys stay authoritative.
create table public.tln_referral_retry_10105(
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 tx_hash text not null check(tx_hash ~ '^0x[0-9a-f]{64}$'),
 reason text not null check(reason ~ '^[a-z_]{1,40}$'),
 next_at timestamptz not null default now()+interval '1 hour',
 primary key(user_id,wallet_id,tx_hash)
);
alter table public.tln_referral_retry_10105 enable row level security;
revoke all on public.tln_referral_retry_10105 from public,anon,authenticated;
grant select,insert,update,delete on public.tln_referral_retry_10105 to service_role;

-- A verified receipt can prove a mint even before the historical level is known.
create function public.tln_referral_candidates_10105()
returns table(user_id uuid,wallet_id uuid,chain_key text,tx_hash text,block_number bigint,
 sender text,recipient text,raw_hex text,log_index jsonb,amount_raw text)
language sql stable security invoker set search_path=pg_catalog,public as $$
select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.block_number,
 s.evidence->>'transactionSender' as sender,
 m.v->>'to' as recipient,m.v->>'amountRaw' as raw_hex,
 m.v->'logIndex' as log_index,c.v->>'mintAmountRaw' as amount_raw
from public.tln_vow_reward_receipt_stage s
cross join lateral jsonb_array_elements(case when jsonb_typeof(s.evidence->'referralMintCandidates')='array'
 then s.evidence->'referralMintCandidates' else '[]'::jsonb end) c(v)
cross join lateral jsonb_array_elements(case when jsonb_typeof(s.evidence->'transfers')='array'
 then s.evidence->'transfers' else '[]'::jsonb end) m(v)
where s.chain_key='bsc' and s.evidence->'receiptVerified'='true'::jsonb
 and s.evidence->>'calledContract'='0x9a9e97a015ca65f48973835b45d4e28a99f89191'
 and s.evidence->>'selector'='0xa694fc3a'
 and s.evidence->>'transactionSender'<>m.v->>'to'
 and s.evidence->>'referralPrincipalTransfers'='1'
 and c.v->>'kind'='referral_mint_strong' and c.v->'receiptVerified'='true'::jsonb
 and c.v->>'token'='0xf7d142a354322c7560250caa0e2a06c89649e4c2'
 and c.v->>'mintAmountRaw'=c.v->>'walletNetRaw'
 and c.v->'mintLogIndexes'=jsonb_build_array(m.v->'logIndex')
 and m.v->>'token'=c.v->>'token' and m.v->>'from'='0x0000000000000000000000000000000000000000'
 and not exists(select 1 from public.tln_vow_reward_referral_claims r
  where r.user_id=s.user_id and r.wallet_id=s.wallet_id and r.chain_key=s.chain_key
   and r.tx_hash=s.tx_hash and r.token_address=c.v->>'token');
$$;
revoke all on function public.tln_referral_candidates_10105() from public,anon,authenticated;
grant execute on function public.tln_referral_candidates_10105() to service_role;

create function public.wallettracking_tln_referral_next_10105() returns jsonb
language sql stable security invoker set search_path=pg_catalog,public as $$
 select to_jsonb(c)||jsonb_build_object('cipher',w.evm_address_ciphertext)
 from public.tln_referral_candidates_10105() c
 join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
 left join public.tln_referral_retry_10105 q on q.user_id=c.user_id and q.wallet_id=c.wallet_id and q.tx_hash=c.tx_hash
 where w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1
 and nullif(w.evm_address_ciphertext,'') is not null
 and (q.next_at is null or q.next_at<=now())
 order by q.next_at nulls first,c.block_number,c.tx_hash,c.wallet_id limit 1
$$;
revoke all on function public.wallettracking_tln_referral_next_10105() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_referral_next_10105() to service_role;

create function public.wallettracking_tln_referral_commit_10105(p_candidate jsonb,p_level integer,p_hash text,p_time timestamptz)
returns boolean language plpgsql security invoker set search_path=pg_catalog,public as $$
declare
 c record;
 token constant text := '0xf7d142a354322c7560250caa0e2a06c89649e4c2';
begin
 if p_level is null or p_level not between 1 and 20 or p_hash is null or p_hash !~ '^0x[0-9a-f]{64}$'
 or p_time is null or p_time>now()+interval '1 minute' or p_time<>date_trunc('second',p_time) then return false; end if;
 perform 1 from public.wallets w where w.id=(p_candidate->>'wallet_id')::uuid
 and w.user_id=(p_candidate->>'user_id')::uuid and w.is_own_wallet is distinct from false
 and w.evm_address_ciphertext=p_candidate->>'cipher' and w.encryption_version=1 and w.key_version=1 for share;
 if not found then return false; end if;
 perform 1 from public.tln_vow_reward_receipt_stage s where s.user_id=(p_candidate->>'user_id')::uuid
 and s.wallet_id=(p_candidate->>'wallet_id')::uuid and s.chain_key='bsc' and s.tx_hash=p_candidate->>'tx_hash' for share;
 if not found then return false; end if;
 select v.* into c from public.tln_referral_candidates_10105() v
 where v.user_id=(p_candidate->>'user_id')::uuid and v.wallet_id=(p_candidate->>'wallet_id')::uuid
 and v.tx_hash=p_candidate->>'tx_hash' and to_jsonb(v)=p_candidate-'cipher';
 if not found then return false; end if;
 insert into public.tln_vow_claim_tx_time_1085(chain_key,tx_hash,block_number,block_hash,block_timestamp,proof_kind)
 values('bsc',c.tx_hash,c.block_number,p_hash,p_time,'archive_block_tx_membership_v1')
 on conflict(chain_key,tx_hash) do nothing;
 if not exists(select 1 from public.tln_vow_claim_tx_time_1085 t where t.chain_key='bsc' and t.tx_hash=c.tx_hash
  and t.block_number=c.block_number and t.block_hash=p_hash and t.block_timestamp=p_time)
 then raise exception 'referral time conflict'; end if;
 insert into public.tln_vow_reward_referral_claims(user_id,wallet_id,chain_key,tx_hash,block_number,token_address,
  amount_raw,wallet_net_raw,mint_log_indexes,partner_wallet,referral_level,proof_kind,block_timestamp,staking_contract)
 values(c.user_id,c.wallet_id,'bsc',c.tx_hash,c.block_number,token,c.amount_raw,c.amount_raw,
  jsonb_build_array(c.log_index),c.sender,p_level,'manual_step5_strong_verified_receipt_and_parent_path',
  p_time,'0x9a9e97a015ca65f48973835b45d4e28a99f89191');
 delete from public.tln_referral_retry_10105 where user_id=c.user_id and wallet_id=c.wallet_id and tx_hash=c.tx_hash;
 return true;
end $$;
revoke all on function public.wallettracking_tln_referral_commit_10105(jsonb,integer,text,timestamptz) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_referral_commit_10105(jsonb,integer,text,timestamptz) to service_role;

create function public.wallettracking_tln_claim_sources_10105(p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text)
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_claim_sources_10104(p_user_id,p_wallet_id,p_ciphertext,p_wallet_address)
 || jsonb_build_object('legacyMints',(select coalesce(jsonb_agg(to_jsonb(c)||jsonb_build_object('time',to_jsonb(t))),'[]'::jsonb)
 from public.tln_referral_candidates_10105() c left join public.tln_vow_claim_tx_time_1085 t on t.chain_key='bsc' and t.tx_hash=c.tx_hash
 where c.user_id=p_user_id and c.wallet_id=p_wallet_id and c.recipient=p_wallet_address),
 'tlnLevels',(select coalesce(jsonb_object_agg(r.tx_hash,r.referral_level),'{}'::jsonb)
 from public.tln_vow_reward_referral_claims r where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.chain_key='bsc'
 and r.token_address='0xf7d142a354322c7560250caa0e2a06c89649e4c2'))
$$;
revoke all on function public.wallettracking_tln_claim_sources_10105(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_sources_10105(uuid,uuid,text,text) to service_role;
commit;
