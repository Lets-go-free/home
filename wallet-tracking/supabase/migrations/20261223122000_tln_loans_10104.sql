begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
-- Service-only BSC proof cache. No wallet address or provider response stored.
create table public.tln_vow_loan_returns_10104(
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 tx_hash text not null check(tx_hash ~ '^0x[0-9a-f]{64}$'),
 proof jsonb check(jsonb_typeof(proof)='object' and proof->>'tx'=tx_hash),
 retry_at timestamptz not null,
 primary key(user_id,wallet_id,tx_hash)
);
alter table public.tln_vow_loan_returns_10104 enable row level security;
revoke all on public.tln_vow_loan_returns_10104 from public,anon,authenticated;
grant select,insert,update on public.tln_vow_loan_returns_10104 to service_role;

-- The broad ERC20 history contains both directions. The reward-only
-- discovery scope intentionally does not cover VOW/vUSD.
create function public.wallettracking_tln_loan_next_10104()
returns table(user_id uuid,wallet_id uuid,evm_address_ciphertext text,tx_hash text,contract text)
language sql stable security invoker set search_path=pg_catalog,public as $$
 with contracts as materialized (
 select distinct s.user_id,s.wallet_id,s.evidence#>>'{claimProof1085,proof,contract}' as contract
 from public.tln_vow_reward_receipt_stage s
 where s.chain_key='bsc' and s.evidence->'receiptVerified'='true'::jsonb
 and s.evidence#>>'{claimProof1085,status}'='proven'
 and s.evidence#>>'{claimProof1085,kind}'='tln_vusd_collateral_redemption'
 ), candidates as (
 select distinct c.user_id,c.wallet_id,c.contract,lower(e.v->>'hash') as tx_hash
 from contracts c join public.tln_vow_staking_scan_cache r using(user_id,wallet_id)
 cross join lateral jsonb_array_elements(case when jsonb_typeof(r.payload)='array' then r.payload else '[]'::jsonb end) e(v)
 where r.project_key='tln_vow' and r.chain_key='bsc' and r.cache_key='erc20-history-v1'
 and lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
 and ((e.v->>'_direction'='in' and lower(e.v->>'from')=c.contract
 and lower(e.v#>>'{rawContract,address}')='0xf585b5b4f22816baf7629aea55b701662630397b')
 or (e.v->>'_direction'='out' and lower(e.v->>'to')=c.contract
 and lower(e.v#>>'{rawContract,address}')='0xc0d8daa6516bab4efce440860987e735bab44160'))
 )
 select c.user_id,c.wallet_id,w.evm_address_ciphertext,c.tx_hash,c.contract
 from candidates c join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
 left join public.tln_vow_loan_returns_10104 p on p.user_id=c.user_id and p.wallet_id=c.wallet_id and p.tx_hash=c.tx_hash
 where w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1
 and nullif(w.evm_address_ciphertext,'') is not null
 and (p.retry_at is null or p.retry_at<=now())
 order by p.retry_at nulls first,c.user_id,c.wallet_id,c.tx_hash limit 1;
$$;
revoke all on function public.wallettracking_tln_loan_next_10104() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_loan_next_10104() to service_role;

create function public.wallettracking_tln_claim_sources_10104(p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text)
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 select public.wallettracking_tln_claim_sources_1085(p_user_id,p_wallet_id,p_ciphertext,p_wallet_address)
 || jsonb_build_object('loanReturns',(select coalesce(jsonb_agg(p.proof order by p.tx_hash),'[]'::jsonb)
 from public.tln_vow_loan_returns_10104 p where p.user_id=p_user_id and p.wallet_id=p_wallet_id and p.proof is not null));
$$;
revoke all on function public.wallettracking_tln_claim_sources_10104(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_sources_10104(uuid,uuid,text,text) to service_role;
commit;
