BEGIN READ ONLY;
SELECT s.evidence->>'selector' AS selector,
       s.evidence->'claimProof1085'->>'status' AS nachweis,
       s.evidence->'claimProof1085'->>'kind' AS claim_typ,
       s.evidence->'claimReproof10102'->>'status' AS nachpruefung,
       count(*) AS anzahl
FROM public.tln_vow_reward_receipt_stage s
WHERE s.evidence->>'selector' IN ('0xaa59575f','0xdd467064','0x94b918de')
AND s.chain_key='bsc'
GROUP BY 1,2,3,4 ORDER BY 1,2,3,4;
SELECT count(*) AS offene_nachpruefungen
FROM public.tln_vow_reward_receipt_stage s
WHERE s.chain_key='bsc' AND public.wallettracking_tln_claim_redemption_reproof_10102(s.evidence);
SELECT state,count(*) AS anzahl FROM public.tln_vow_claim_history_retry_1085 GROUP BY state;
SELECT state,count(*) AS anzahl FROM public.tln_vow_claim_historical_retry_1085 GROUP BY state;
SELECT state,count(*) AS anzahl FROM public.tln_vow_claim_price_retry_1085 GROUP BY state;
SELECT count(*) AS aktive_cron_jobs FROM cron.job WHERE active;
ROLLBACK;
