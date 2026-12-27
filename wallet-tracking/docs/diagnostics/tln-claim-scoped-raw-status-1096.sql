BEGIN READ ONLY;
SELECT d.scan_day,d.runs,d.target_head,d.lease_phase
FROM public.tln_vow_claim_daily_1085 d;
SELECT c.last_scanned_block AS scanblock,
       coalesce(jsonb_array_length(c.payload),0) AS reward_transfers,
       d.target_head-coalesce(c.last_scanned_block,-1) AS offene_bloecke,
       r.failures,r.next_due AT TIME ZONE 'Europe/Zurich' AS naechster_versuch_ch
FROM public.wallets w
CROSS JOIN public.tln_vow_claim_daily_1085 d
LEFT JOIN public.tln_vow_claim_scoped_raw_1096 c
 ON c.user_id=w.user_id AND c.wallet_id=w.id AND c.scope_key='reward-bsc-1096-v1'
LEFT JOIN public.tln_vow_claim_raw_retry_1085 r ON r.user_id=w.user_id AND r.wallet_id=w.id
WHERE w.is_own_wallet IS DISTINCT FROM false AND w.encryption_version=1 AND w.key_version=1
 AND w.evm_address_ciphertext<>'' AND w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
ORDER BY c.last_scanned_block NULLS FIRST,w.id;
SELECT old_cursor,new_cursor,new_cursor-coalesce(old_cursor,-1) AS neue_bloecke,
       alchemy_in+alchemy_out AS alchemy_transfers,node_in+node_out AS nodereal_transfers,rpc_calls
FROM public.tln_vow_claim_scoped_raw_audit_1096 ORDER BY new_updated DESC LIMIT 10;
SELECT phase,last_outcome,failures FROM public.tln_vow_claim_daily_phase_1085 ORDER BY phase;
SELECT count(*) AS aktive_cron_jobs FROM cron.job WHERE active;
ROLLBACK;
