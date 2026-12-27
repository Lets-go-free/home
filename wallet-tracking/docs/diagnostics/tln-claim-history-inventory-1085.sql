-- Supabase SQL Editor, applicable to 10.84 without installing 10.85.
-- Read only, anonymous aggregate inventory; no wallet IDs or addresses.
BEGIN READ ONLY;
WITH wallet_inventory AS (
  SELECT w.id, w.user_id,
         w.encryption_version = 1 AND w.key_version = 1 AS supported,
         c.wallet_id IS NOT NULL AS has_raw,
         c.scanner_version, c.complete_from_block, c.last_scanned_block, c.updated_at,
         CASE WHEN jsonb_typeof(c.payload)='array' THEN jsonb_array_length(c.payload) END AS raw_rows,
         EXISTS (SELECT 1 FROM public.tln_vow_staking_scan_cache d
           WHERE d.user_id=w.user_id AND d.wallet_id=w.id AND d.project_key='tln_vow'
             AND d.chain_key='bsc' AND d.cache_key='verified-discovery-results') AS manual_snapshot,
         EXISTS (SELECT 1 FROM public.tln_vow_reward_receipt_stage r
           WHERE r.user_id=w.user_id AND r.wallet_id=w.id AND r.chain_key='bsc') AS has_receipts
  FROM public.wallets w
  LEFT JOIN public.tln_vow_staking_scan_cache c
    ON c.user_id=w.user_id AND c.wallet_id=w.id AND c.project_key='tln_vow'
      AND c.chain_key='bsc' AND c.cache_key='erc20-history-v1'
  WHERE w.evm_address_ciphertext IS NOT NULL
), classified AS (
  SELECT *, CASE
    WHEN supported IS DISTINCT FROM true THEN 'unsupported_encryption'
    WHEN NOT has_raw THEN 'missing_raw_cache'
    WHEN scanner_version IS DISTINCT FROM 'erc20-raw-v1' OR raw_rows IS NULL
      OR complete_from_block IS NULL OR last_scanned_block IS NULL
      OR complete_from_block<0 OR last_scanned_block<complete_from_block
      OR updated_at IS NULL THEN 'invalid_raw_cache'
    WHEN complete_from_block>0 THEN 'missing_prefix'
    WHEN raw_rows>50000 THEN 'above_replay_limit'
    WHEN raw_rows>49750 THEN 'near_replay_limit'
    WHEN raw_rows=0 THEN 'empty_raw_cache'
    ELSE 'existing_raw_cache'
  END AS status
  FROM wallet_inventory
)
SELECT '01 Wallets' AS bereich,status AS gruppe,jsonb_build_object(
  'wallets',count(*),'private_snapshots',count(*) FILTER(WHERE manual_snapshot),
  'receipt_wallets',count(*) FILTER(WHERE has_receipts),
  'raw_rows',sum(raw_rows),'min_end',min(last_scanned_block),'max_end',max(last_scanned_block),
  'oldest_update',min(updated_at)) AS ergebnis
FROM classified GROUP BY status
UNION ALL
SELECT '02 Global cache',cache_key,jsonb_build_object('rows',count(*),'latest_update',max(updated_at))
FROM public.tln_vow_technical_global_cache
WHERE chain_key='bsc' GROUP BY cache_key
ORDER BY 1,2;
ROLLBACK;
