begin;
-- Isolated DEV only. Sample totals refer to the diagnosed pre-installation snapshot.
do $$
declare
 c jsonb; h text; ts timestamptz; n int:=0; direct_count int:=0; wrapped_count int:=0;
 total numeric:=0; saved text; baseline bigint;
begin
 select count(*) into baseline from public.tln_vow_reward_referral_claims;
 for i in 1..7 loop
  c:=public.wallettracking_tln_referral_next_10105();
  exit when c is null;
  if c->>'contract'='0x85f82230883693f1bbff65be1f7663ee5f0aa5f8' then direct_count:=direct_count+1;
  elsif c->>'contract'='0x98e2c67a060441eda304b960d06e12048e8f3703' then wrapped_count:=wrapped_count+1;
  else raise exception 'Unexpected candidate'; end if;
  select block_hash,block_timestamp into h,ts from public.tln_vow_claim_tx_time_1085 where chain_key='bsc' and tx_hash=c->>'tx_hash';
  h:=coalesce(h,'0x'||repeat('a',64)); ts:=coalesce(ts,'2024-05-01 10:00:00+00'::timestamptz);
  -- Synthetic level and fallback timestamp for rollback only. Real RPC proof is mandatory in the worker.
  if public.wallettracking_tln_referral_commit_10105(c||'{"contract":"other"}'::jsonb,1,h,ts) then raise exception 'contract mismatch accepted'; end if;
  if not public.wallettracking_tln_referral_commit_10105(c,1,h,ts) then raise exception 'commit failed'; end if;
  if public.wallettracking_tln_referral_commit_10105(c,1,h,ts) then raise exception 'duplicate'; end if;
  select staking_contract into saved from public.tln_vow_reward_referral_claims
   where user_id=(c->>'user_id')::uuid and wallet_id=(c->>'wallet_id')::uuid and chain_key='bsc'
   and tx_hash=c->>'tx_hash' and token_address='0xf7d142a354322c7560250caa0e2a06c89649e4c2' and amount_raw=c->>'amount_raw';
  if saved is distinct from (c->>'contract') then raise exception 'stored contract mismatch'; end if;
  n:=n+1; total:=total+(c->>'amount_raw')::numeric;
 end loop;
 raise notice 'TLN 10.106 direct %, wrapper %, total %, raw %',direct_count,wrapped_count,n,total;
 if direct_count<>4 or wrapped_count<>3 or total<>21698491623346319982416 or public.wallettracking_tln_referral_next_10105() is not null
 or (select count(*) from public.tln_vow_reward_referral_claims)<>baseline+7 then raise exception 'Unexpected DEV sample'; end if;
end $$;
rollback;
