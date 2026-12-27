-- DEV read-only monitoring, no wallet addresses or identifiers.
BEGIN READ ONLY;
SELECT count(*) AS nachgewiesene_fenster,
       count(DISTINCT wallet_id) AS wallets,
       coalesce(sum(new_cursor-old_cursor),0) AS neue_bloecke,
       coalesce(sum(alchemy_in+alchemy_out),0) AS belegte_transfer_richtungszeilen,
       coalesce(sum(rpc_calls),0) AS blockchain_rpc_aufrufe
FROM public.tln_vow_claim_indexed_raw_audit_1090;
SELECT row_number() OVER (ORDER BY c.updated_at,c.wallet_id) AS wallet_nr,
       c.last_scanned_block AS scanblock,jsonb_array_length(c.payload) AS transfers,
       d.target_head-c.last_scanned_block AS offene_bloecke
FROM public.tln_vow_staking_scan_cache c
JOIN public.wallets w ON w.id=c.wallet_id AND w.user_id=c.user_id
CROSS JOIN public.tln_vow_claim_daily_1085 d
WHERE c.cache_key='erc20-history-v1' AND c.project_key='tln_vow' AND c.chain_key='bsc'
  AND w.is_own_wallet IS DISTINCT FROM false
ORDER BY c.updated_at,c.wallet_id;
ROLLBACK;
