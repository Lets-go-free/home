-- PROD 10.84, read-only. Raw-cache candidates, NOT confirmed claims.
BEGIN READ ONLY;
WITH raw AS (
  SELECT c.user_id,c.wallet_id,
         lower(e.v->>'hash') AS tx_hash,
         lower(e.v#>>'{rawContract,address}') AS token,
         e.v->>'_direction' AS richtung,
         e.v#>>'{metadata,blockTimestamp}' AS datum
  FROM public.tln_vow_staking_scan_cache c
  JOIN public.wallets w ON w.id=c.wallet_id AND w.user_id=c.user_id
  CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(c.payload)='array' THEN
      CASE WHEN jsonb_array_length(c.payload)<=50000 THEN c.payload
           ELSE '[]'::jsonb END
      ELSE '[]'::jsonb END
  ) e(v)
  WHERE c.project_key='tln_vow' AND c.chain_key='bsc'
    AND c.cache_key='erc20-history-v1' AND c.scanner_version='erc20-raw-v1'
    AND lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
    AND lower(e.v#>>'{rawContract,value}') ~ '^0x[0-9a-f]{1,64}$'
    AND lower(e.v#>>'{rawContract,value}') !~ '^0x0+$'
),
lp AS (
  SELECT DISTINCT r.user_id,r.wallet_id,r.tx_hash,r.token,r.datum,
    EXISTS (
      SELECT 1 FROM raw t
      WHERE t.user_id=r.user_id AND t.wallet_id=r.wallet_id
        AND t.tx_hash=r.tx_hash AND t.richtung='out'
        AND t.token='0xf7d142a354322c7560250caa0e2a06c89649e4c2'
    ) AS tln_abgabe
  FROM raw r
  WHERE r.richtung='in' AND r.token IN (
    '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995',
    '0x72dcf845ae36401e82e681b0e063d0703bac0bba',
    '0xc51c99af9d5c31d0c37d028500b2b344debdf188'
  )
),
hashes AS (SELECT DISTINCT tx_hash FROM lp),
facts AS (
  SELECT h.tx_hash,
         left(lower(g.payload->'entries'->h.tx_hash->>'input'),10) AS selector,
         lower(g.payload->'entries'->h.tx_hash->>'to') AS ziel
  FROM hashes h
  JOIN public.tln_vow_technical_global_cache g
    ON g.chain_key='bsc'
   AND (g.cache_key='tx-chainfacts' OR g.cache_key LIKE 'tx-chainfacts:%')
   AND jsonb_typeof(g.payload->'entries')='object'
   AND (g.payload->'entries') ? h.tx_hash
),
fact_summary AS (
  SELECT tx_hash,
    CASE WHEN count(DISTINCT (selector,ziel))=1 THEN min(selector) END AS selector,
    CASE WHEN count(DISTINCT (selector,ziel))=1 THEN min(ziel) END AS ziel
  FROM facts GROUP BY tx_hash
)
SELECT CASE l.token
         WHEN '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' THEN 'LPT (Kontrolle)'
         WHEN '0x72dcf845ae36401e82e681b0e063d0703bac0bba' THEN 'PCLP VOW/vUSD'
         ELSE 'PCLP VOW/v$'
       END AS lp_token,
       l.tln_abgabe,f.selector,f.ziel,
       count(DISTINCT l.tx_hash) AS transaktionen,
       min(l.datum) AS erstes_datum,
       max(l.datum) AS letztes_datum,
       min(l.tx_hash) AS beispiel_tx
FROM lp l
LEFT JOIN fact_summary f USING(tx_hash)
GROUP BY l.token,l.tln_abgabe,f.selector,f.ziel
ORDER BY l.tln_abgabe DESC,lp_token,transaktionen DESC;
ROLLBACK;
