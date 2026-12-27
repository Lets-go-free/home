begin;
do $$
declare
 c jsonb; h text; ts timestamptz; n integer; total numeric; a jsonb;
begin
 if has_function_privilege('authenticated','public.tln_referral_candidates_10105()','execute')
 or has_function_privilege('anon','public.tln_referral_candidates_10105()','execute')
 or has_function_privilege('anon','public.wallettracking_tln_referral_next_10105()','execute')
 or has_function_privilege('authenticated','public.wallettracking_tln_referral_commit_10105(jsonb,integer,text,timestamptz)','execute')
 or has_function_privilege('authenticated','public.wallettracking_tln_claim_sources_10105(uuid,uuid,text,text)','execute') then raise exception 'referral ACL'; end if;
 if public.wallettracking_tln_claim_sources_10105(null,null,null,null) is not null then raise exception 'scope'; end if;
 select count(*),sum(amount_raw::numeric)/1e18 into n,total from public.tln_referral_candidates_10105();
 raise notice 'TLN pending: %, amount: %',n,total;
 c:=public.wallettracking_tln_referral_next_10105();
 if n>0 and c is null and not exists(select 1 from public.tln_referral_retry_10105) then raise exception 'candidate invisible'; end if;
 if c is null then return; end if;
 a:=public.wallettracking_tln_claim_sources_10105((c->>'user_id')::uuid,(c->>'wallet_id')::uuid,c->>'cipher',c->>'recipient');
 if a is null or not exists(select 1 from jsonb_array_elements(a->'legacyMints') x where x->>'tx_hash'=c->>'tx_hash') then raise exception 'mint missing'; end if;
 -- Isolated rollback only. No claim of a real block or level in this write-path test.
 select block_hash,block_timestamp into h,ts from public.tln_vow_claim_tx_time_1085 where chain_key='bsc' and tx_hash=c->>'tx_hash';
 h:=coalesce(h,'0x'||repeat('a',64)); ts:=coalesce(ts,'2023-10-07 18:20:16+00'::timestamptz);
 if public.wallettracking_tln_referral_commit_10105(c,0,h,ts)
 or public.wallettracking_tln_referral_commit_10105(c||'{"amount_raw":"0"}'::jsonb,1,h,ts)
 or public.wallettracking_tln_referral_commit_10105(c||'{"cipher":"invalid"}'::jsonb,1,h,ts) then raise exception 'invalid scope accepted'; end if;
 if not public.wallettracking_tln_referral_commit_10105(c,1,h,ts) then raise exception 'commit rejected'; end if;
 if public.wallettracking_tln_referral_commit_10105(c,1,h,ts) then raise exception 'duplicate'; end if;
 a:=public.wallettracking_tln_claim_sources_10105((c->>'user_id')::uuid,(c->>'wallet_id')::uuid,c->>'cipher',c->>'recipient');
 if (a->'tlnLevels'->>(c->>'tx_hash')) is distinct from '1'
 or exists(select 1 from jsonb_array_elements(a->'legacyMints') x where x->>'tx_hash'=c->>'tx_hash')
 or not exists(select 1 from jsonb_array_elements(a->'referral') x where x->>'tx_hash'=c->>'tx_hash' and x->>'amount_raw'=c->>'amount_raw')
 then raise exception 'ledger projection'; end if;
 raise notice 'Historical referral: scope, rollback write, pending replacement and duplicate protection OK';
end $$;
rollback;
