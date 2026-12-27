begin;
do $$
declare n integer;
begin
 if has_table_privilege('authenticated','public.tln_vow_loan_returns_10104','select')
 or has_function_privilege('anon','public.wallettracking_tln_loan_next_10104()','execute')
 or has_function_privilege('authenticated','public.wallettracking_tln_claim_sources_10104(uuid,uuid,text,text)','execute')
 then raise exception 'loan access'; end if;
 if public.wallettracking_tln_claim_sources_10104(null,null,null,null) is not null then raise exception 'scope'; end if;
 select count(*) into n from public.wallettracking_tln_loan_next_10104();
 if exists(select 1 from public.tln_vow_reward_receipt_stage where evidence#>>'{claimProof1085,kind}'='tln_vusd_collateral_redemption')
 and not exists(select 1 from public.tln_vow_loan_returns_10104) and n<>1 then raise exception 'no cached return candidate'; end if;
 raise notice 'Bounded loan selection: %',n;
end $$;
rollback;
