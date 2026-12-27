BEGIN READ ONLY;
SELECT r.state, 
       public.wallettracking_tln_claim_no_route_costs_known_1098(s.tx_hash,s.block_number,s.evidence->'claimProof1085') AS kosten_belegt_ohne_rewardkurs,
       count(*) AS anzahl
FROM public.tln_vow_claim_price_retry_1085 r
JOIN public.tln_vow_reward_receipt_stage s USING(user_id,wallet_id,chain_key,tx_hash)
GROUP BY 1,2 ORDER BY 1,2;
SELECT count(*) AS aktive_cron_jobs FROM cron.job WHERE active;
ROLLBACK;
