-- 10.84 read-only inventory. Symbol alone is discovery, never claim proof.
BEGIN READ ONLY;
WITH
refs(label,tx_hash) AS (
 VALUES
 ('Legacy LPT'::text,'0x8b006efb61b17c2de81615010e18a5b23345f30eb7ec90e76fe8afc6b300d98c'::text),
 ('PC-LP Legacy 2','0xce5aa91fd02c74b47d1314a72e18b77c17d74eeb7dd24f7ea29933a6d5cda9bd')
),
registry AS (
 SELECT '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' AS token,
        'Legacy-LPT (Quellcode)' AS label
 UNION ALL
 SELECT lower(p.address),coalesce(p.symbol,p.label,'LP')
 FROM public.predefined_tokens p
 WHERE p.chain='bsc' AND p.defi_project_key='tln_vow'
   AND (p.defi_category IN ('lp_token','historical_staking_token','staking_token')
     OR upper(regexp_replace(coalesce(p.symbol,''),'[^a-zA-Z0-9]','','g')) IN
        ('LPT','PCLP','PCLPS','CAKELP','PANCAKELP','PANCAKELPS'))
 UNION ALL
 SELECT lower(s.pair_address),coalesce(to_jsonb(s)->>'pair_label','Staking-Pair')
 FROM public.defi_staking_contracts s
 WHERE s.project_key='tln_vow' AND s.chain_key='bsc'
),
assets AS (
 SELECT token,string_agg(DISTINCT label,' / ') AS labels
 FROM registry
 WHERE token ~ '^0x[0-9a-f]{40}$'
   AND token NOT IN (
     '0xf7d142a354322c7560250caa0e2a06c89649e4c2',
     '0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',
     '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',
     '0x3dda9ea88136ecede768cd374a2af37219da55e7',
     '0xf585b5b4f22816baf7629aea55b701662630397b',
     '0x9c23942ca2c35e06d1d20747f33705983a18d2ab')
 GROUP BY token
),
wallet_cache AS (
 SELECT w.user_id,w.id AS wallet_id,c.payload,c.scanner_version
 FROM public.wallets w
 LEFT JOIN public.tln_vow_staking_scan_cache c
   ON c.user_id=w.user_id AND c.wallet_id=w.id AND c.project_key='tln_vow'
   AND c.chain_key='bsc' AND c.cache_key='erc20-history-v1'
 WHERE w.evm_address_ciphertext IS NOT NULL
),
raw AS (
 SELECT c.user_id,c.wallet_id,
        lower(e.v->>'hash') AS tx_hash,
        lower(e.v#>>'{rawContract,address}') AS token,
        e.v->>'asset' AS symbol,
        e.v->>'_direction' AS richtung,
        e.v#>>'{metadata,blockTimestamp}' AS datum
 FROM wallet_cache c
 CROSS JOIN LATERAL jsonb_array_elements(
   CASE WHEN jsonb_typeof(c.payload)='array' AND c.scanner_version='erc20-raw-v1'
     THEN CASE WHEN jsonb_array_length(c.payload)<=50000 THEN c.payload ELSE '[]'::jsonb END
     ELSE '[]'::jsonb END
 ) e(v)
),
candidates AS (
 SELECT r.*,coalesce(a.labels,r.symbol) AS label,
        CASE WHEN a.token IS NOT NULL THEN 'registry' ELSE 'nur_symbol' END AS quelle
 FROM raw r LEFT JOIN assets a ON a.token=r.token
 WHERE r.tx_hash ~ '^0x[0-9a-f]{64}$' AND r.token ~ '^0x[0-9a-f]{40}$'
   AND r.richtung IN ('in','out')
   AND (a.token IS NOT NULL OR upper(regexp_replace(coalesce(r.symbol,''),'[^a-zA-Z0-9]','','g'))
       IN ('LPT','PCLP','PCLPS','CAKELP','PANCAKELP','PANCAKELPS'))
),
manual_payloads AS (
 SELECT c.user_id,c.wallet_id,c.payload
 FROM public.tln_vow_staking_scan_cache c
 JOIN public.wallets w ON w.id=c.wallet_id AND w.user_id=c.user_id
 WHERE c.project_key='tln_vow' AND c.chain_key='bsc'
   AND c.cache_key='verified-discovery-results' AND w.evm_address_ciphertext IS NOT NULL
), manual_rows AS (
 SELECT p.user_id,p.wallet_id,lower(r.v->>'hash') AS tx_hash,lower(r.v->>'token') AS token,r.v->>'symbol' AS symbol
 FROM manual_payloads p
 CROSS JOIN LATERAL jsonb_array_elements(
   CASE WHEN jsonb_typeof(p.payload#>'{process,lots}')='array' THEN p.payload#>'{process,lots}' ELSE '[]'::jsonb END
 ) l(v)
 CROSS JOIN LATERAL jsonb_array_elements(
   CASE WHEN jsonb_typeof(l.v->'rewardClaims')='array' THEN l.v->'rewardClaims' ELSE '[]'::jsonb END
 ) r(v)
 UNION ALL
 SELECT p.user_id,p.wallet_id,lower(r.v->>'hash'),lower(r.v->>'token'),r.v->>'symbol'
 FROM manual_payloads p
 CROSS JOIN LATERAL jsonb_array_elements(
   CASE WHEN jsonb_typeof(p.payload#>'{globals,provenRewardRows}')='array' THEN p.payload#>'{globals,provenRewardRows}' ELSE '[]'::jsonb END
 ) r(v)
), manual_candidates AS (
 SELECT DISTINCT m.user_id,m.wallet_id,m.tx_hash,m.token,coalesce(a.labels,m.symbol) AS label
 FROM manual_rows m LEFT JOIN assets a ON a.token=m.token
 WHERE m.tx_hash ~ '^0x[0-9a-f]{64}$' AND m.token ~ '^0x[0-9a-f]{40}$'
   AND (a.token IS NOT NULL OR upper(regexp_replace(coalesce(m.symbol,''),'[^a-zA-Z0-9]','','g'))
       IN ('LPT','PCLP','PCLPS','CAKELP','PANCAKELP','PANCAKELPS'))
), hashes AS (
 SELECT tx_hash FROM candidates UNION SELECT tx_hash FROM refs UNION SELECT tx_hash FROM manual_candidates
),
facts AS (
 SELECT h.tx_hash,g.payload->'entries'->h.tx_hash AS f
 FROM hashes h
 JOIN public.tln_vow_technical_global_cache g
   ON g.chain_key='bsc' AND (g.cache_key='tx-chainfacts' OR g.cache_key LIKE 'tx-chainfacts:%')
   AND jsonb_typeof(g.payload->'entries')='object'
   AND (g.payload->'entries') ? h.tx_hash
),
fact_summary AS (
 SELECT tx_hash,
   CASE WHEN count(DISTINCT (coalesce(left(lower(f->>'input'),10),''),coalesce(lower(f->>'to'),'')))=1
        THEN min(left(lower(f->>'input'),10)) END AS selector,
   CASE WHEN count(DISTINCT (coalesce(left(lower(f->>'input'),10),''),coalesce(lower(f->>'to'),'')))=1
        THEN min(lower(f->>'to')) END AS ziel,
   count(*) AS cache_kopien,
   count(DISTINCT (coalesce(left(lower(f->>'input'),10),''),coalesce(lower(f->>'to'),''))) AS varianten
 FROM facts GROUP BY tx_hash
),
anchor_logs AS (
 SELECT r.label,r.tx_hash,
   jsonb_agg(DISTINCT jsonb_build_object(
     'token',lower(l.v->>'address'),'raw',l.v->>'data','log_index',l.v->>'logIndex',
     'an_tx_sender',lower(right(l.v->'topics'->>2,40))=lower(right(f.f->>'from',40)),
     'von_tx_sender',lower(right(l.v->'topics'->>1,40))=lower(right(f.f->>'from',40)),
     'mint',right(l.v->'topics'->>1,40)=repeat('0',40)
   )) FILTER (WHERE l.v IS NOT NULL) AS transfers
 FROM refs r
 LEFT JOIN facts f ON f.tx_hash=r.tx_hash
 LEFT JOIN LATERAL jsonb_array_elements(
   CASE WHEN jsonb_typeof(f.f#>'{referralReceipt,logs}')='array' THEN f.f#>'{referralReceipt,logs}'
        WHEN jsonb_typeof(f.f#>'{receipt,logs}')='array' THEN f.f#>'{receipt,logs}'
        ELSE '[]'::jsonb END
 ) l(v) ON lower(l.v->'topics'->>0)='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
         AND jsonb_typeof(l.v->'topics')='array'
         AND CASE WHEN jsonb_typeof(l.v->'topics')='array' THEN jsonb_array_length(l.v->'topics')=3 ELSE false END
 GROUP BY r.label,r.tx_hash
)
SELECT '01 Referenzclaims' AS bereich,a.label AS gruppe,
 jsonb_build_object('tx',a.tx_hash,'selector',f.selector,'ziel',f.ziel,'cache_kopien',coalesce(f.cache_kopien,0),
                    'transfers',a.transfers) AS ergebnis
FROM anchor_logs a LEFT JOIN fact_summary f USING(tx_hash)
UNION ALL
SELECT '02 LP-Kandidaten',c.label||' / '||c.richtung,
 jsonb_build_object('token',c.token,'quelle',c.quelle,'selector',f.selector,'ziel',f.ziel,
   'cache_varianten',f.varianten,'wallets',count(DISTINCT (c.user_id,c.wallet_id)),
   'transfers',count(*),'transaktionen',count(DISTINCT c.tx_hash),
   'erstes_datum',min(c.datum),'letztes_datum',max(c.datum),'beispiel_tx',min(c.tx_hash))
FROM candidates c LEFT JOIN fact_summary f USING(tx_hash)
GROUP BY c.label,c.richtung,c.token,c.quelle,f.selector,f.ziel,f.varianten
UNION ALL
SELECT '03 Registry',labels,jsonb_build_object('token',token) FROM assets
UNION ALL
SELECT '04 Manuelle Hinweise',m.label,jsonb_build_object(
 'token',m.token,'wallets',count(DISTINCT (m.user_id,m.wallet_id)),
 'transaktionen',count(DISTINCT m.tx_hash),'beispiel_tx',min(m.tx_hash),
 'selector',f.selector,'ziel',f.ziel)
FROM manual_candidates m LEFT JOIN fact_summary f USING(tx_hash)
GROUP BY m.label,m.token,f.selector,f.ziel
UNION ALL
SELECT '05 Rohcache','Abdeckung',jsonb_build_object(
 'wallets',count(*),'mit_raw',count(*) FILTER (WHERE payload IS NOT NULL),
 'brauchbare_arrays',count(*) FILTER (WHERE scanner_version='erc20-raw-v1' AND
   CASE WHEN jsonb_typeof(payload)='array' THEN jsonb_array_length(payload)<=50000 ELSE false END))
FROM wallet_cache
ORDER BY 1,2;
ROLLBACK;
