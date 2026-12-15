-- WalletTracking 10.79

-- Exact DAO token amounts and USD valuation.

-- Restore original service-only RPC permissions.

-- Definitions and permissions only.

-- No historical data changes or cron activation.



BEGIN;

SET LOCAL lock_timeout = '5s';

SET LOCAL statement_timeout = '60s';



DO $wt_guard$

BEGIN


    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_reconcile_verified_claims(uuid,uuid,integer)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE v_row record; v_updated integer := 0; v_count integer;
BEGIN
    IF auth.role() IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role required';
    END IF;
    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
        RAISE EXCEPTION 'Invalid limit';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
        RAISE EXCEPTION 'Wallet ownership mismatch';
    END IF;
    -- A payout alone is not proof of ownership. Only candidates with a proven
    -- historical NFT and a matching existing canonical claim qualify.
    -- Exact raw amounts, token addresses, prices and all contributing flows
    -- must agree. Ambiguities are intentionally left for manual review.
    FOR v_row IN
        SELECT c.tx_hash, c.nft_contract, c.nft_id,
               c.payout_token_address AS token_address,
               c.payout_token_decimals AS decimals,
               sum(f.amount_raw::numeric) AS raw_sum,
               sum(f.value_usd) AS total_usd,
               min(f.price_usd) AS price_min,
               max(f.price_usd) AS price_max,
               min(f.price_source) AS price_source,
               count(*) AS flow_count
        FROM public.dao_reward_claim_candidates c
        JOIN public.project_transactions t
          ON t.user_id=c.user_id AND t.wallet_id=c.wallet_id
         AND t.project_key='dao1' AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
        JOIN public.project_nft_claims n
          ON n.user_id=c.user_id AND n.wallet_id=c.wallet_id
         AND n.project_key='dao1' AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
         AND n.nft_id=c.nft_id
         AND lower(n.nft_contract)=lower(c.nft_contract)
        JOIN public.project_transaction_asset_flows f
          ON f.user_id=c.user_id AND f.wallet_id=c.wallet_id
         AND f.project_key='dao1' AND f.chain_key='apertum'
         AND f.tx_hash=c.tx_hash
         AND lower(f.token_address)=lower(c.payout_token_address)
         AND f.token_decimals=c.payout_token_decimals
         AND f.direction='eingang'
         AND (
              (f.token_address='native' AND f.flow_key='claim-native:'||c.tx_hash)
              OR (f.token_address<>'native' AND lower(f.counterparty_address)=lower(t.to_address))
         )
        WHERE c.user_id=p_user AND c.wallet_id=p_wallet
          AND c.project_key='dao1' AND c.chain_key='apertum'
          AND c.status='ownership_verified' AND c.payout_status='verified'
          AND c.payout_amount_raw ~ '^[0-9]+$'
          AND c.payout_token_decimals BETWEEN 0 AND 36
          AND t.selector IN ('0x86bb8f37','0x19da4078')
          AND lower(t.status) IN ('ok','success')
          AND f.amount_raw ~ '^[0-9]+$'
          AND f.price_usd > 0 AND f.value_usd IS NOT NULL
          AND f.price_source IS NOT NULL AND length(f.price_source)>0
          AND n.price_is_manual=false
          AND n.reward_asset_address IS NULL AND n.reward_asset_amount IS NULL
          AND n.reward_asset_usd IS NULL AND n.reward_asset_price_source IS NULL
        GROUP BY c.tx_hash,c.nft_contract,c.nft_id,c.payout_token_address,
                 c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
        HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
           AND count(*)=c.payout_flow_count
           AND count(DISTINCT f.flow_key)=count(*)
           AND min(f.price_usd)=max(f.price_usd)
           AND min(f.price_source)=max(f.price_source)
           AND sum(f.value_usd)>0
        ORDER BY c.tx_hash LIMIT p_limit
    LOOP
        UPDATE public.project_nft_claims n
        SET reward_asset_address=v_row.token_address,
            reward_asset_decimals=v_row.decimals,
            reward_asset_amount=v_row.raw_sum / power(10::numeric,v_row.decimals),
            reward_asset_usd=v_row.total_usd,
            reward_asset_price_source=v_row.price_source,
            updated_at=now()
        WHERE n.user_id=p_user AND n.wallet_id=p_wallet
          AND n.project_key='dao1' AND n.chain_key='apertum'
          AND n.tx_hash=v_row.tx_hash
          AND n.nft_id=v_row.nft_id
          AND lower(n.nft_contract)=lower(v_row.nft_contract)
          AND n.price_is_manual=false
          AND n.reward_asset_address IS NULL AND n.reward_asset_amount IS NULL
          AND n.reward_asset_usd IS NULL AND n.reward_asset_price_source IS NULL;
        GET DIAGNOSTICS v_count = ROW_COUNT;
        v_updated := v_updated + v_count;
    END LOOP;
    RETURN v_updated;
END
$wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_reconcile_verified_claims(uuid,uuid,integer)';
    END IF;



    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_create_verified_legacy_claims(uuid,uuid,integer)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE v_created integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78384));
 WITH verified AS (
   SELECT c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
          t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
          c.payout_token_address AS token_address,
          c.payout_token_decimals AS decimals,
          min(f.token_symbol) AS token_symbol,
          sum(f.amount_raw::numeric) AS total_raw,
          sum(f.value_usd) AS total_usd,
          min(f.price_usd) AS price_min, max(f.price_usd) AS price_max,
          min(f.price_source) AS source_min,max(f.price_source) AS source_max,
          count(*) AS flow_count
   FROM public.dao_reward_claim_candidates c
   JOIN public.project_transactions t ON t.user_id=c.user_id
     AND t.wallet_id=c.wallet_id AND t.project_key='dao1'
     AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
   JOIN public.project_transaction_asset_flows f ON f.user_id=c.user_id
     AND f.wallet_id=c.wallet_id AND f.project_key='dao1'
     AND f.chain_key='apertum' AND f.tx_hash=c.tx_hash
     AND lower(f.token_address)=lower(c.payout_token_address)
     AND f.token_decimals=c.payout_token_decimals
     AND f.direction='eingang'
     AND ( (lower(f.token_address)='native' AND f.flow_key='claim-native:'||c.tx_hash)
        OR (lower(f.token_address)<>'native' AND lower(f.counterparty_address)=lower(t.to_address)) )
   WHERE c.user_id=p_user AND c.wallet_id=p_wallet
     AND c.project_key='dao1' AND c.chain_key='apertum'
     AND c.status='ownership_verified' AND c.payout_status='verified'
     AND c.nft_contract ~* '^0x[0-9a-f]{40}$' AND c.nft_id IS NOT NULL
     AND c.payout_amount_raw ~ '^[0-9]+$'
     AND c.payout_token_decimals BETWEEN 0 AND 36
     AND t.selector='0x86bb8f37' -- legacy only; no new-miner inference
     AND lower(t.status) IN ('ok','success')
     AND t.block_number=c.claim_block AND t.tx_timestamp IS NOT NULL
     AND f.amount_raw ~ '^[0-9]+$'
     AND f.value_usd IS NOT NULL AND f.value_usd>0
     AND f.price_usd>0 AND f.price_source IS NOT NULL AND length(f.price_source)>0
     AND f.token_symbol IS NOT NULL AND length(f.token_symbol)>0
     AND NOT EXISTS (
       SELECT 1 FROM public.project_nft_claims n
       WHERE n.user_id=c.user_id AND n.project_key='dao1'
         AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
     )
   GROUP BY c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
     t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
     c.payout_token_address,c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
   HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
      AND count(*)=c.payout_flow_count
      AND count(DISTINCT f.flow_key)=count(*)
      AND min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
      AND min(f.token_symbol)=max(f.token_symbol)
      AND sum(f.value_usd)>0
   ORDER BY t.block_number,c.tx_hash LIMIT p_limit
 ), inserted AS (
   INSERT INTO public.project_nft_claims (
      user_id,project_key,chain_key,wallet_id,nft_contract,nft_id,nft_name,
      tx_hash,block_number,tx_timestamp,reward_aptm,gas_aptm,net_aptm,
      reward_asset_address,reward_asset_symbol,reward_asset_decimals,
      reward_asset_amount,reward_asset_usd,reward_asset_price_source,updated_at
   )
   SELECT user_id,'dao1','apertum',wallet_id,nft_contract,nft_id,
      'NFT #'||nft_id::text,tx_hash,block_number,tx_timestamp,
      CASE WHEN lower(token_address)='native' THEN total_raw/power(10::numeric,decimals) ELSE NULL END,
      coalesce(gas_aptm,0),
      CASE WHEN lower(token_address)='native' THEN total_raw/power(10::numeric,decimals)-coalesce(gas_aptm,0) ELSE 0 END,
      token_address,token_symbol,decimals,total_raw/power(10::numeric,decimals),
      total_usd,source_min,now()
   FROM verified
   ON CONFLICT (user_id,project_key,chain_key,tx_hash) DO NOTHING
   RETURNING id
 )
 SELECT count(*) INTO v_created FROM inserted;
 RETURN v_created;
END $wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_create_verified_legacy_claims(uuid,uuid,integer)';
    END IF;



    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_create_verified_unassigned_miner_claims(uuid,uuid,integer)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE v_created integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78384));
 WITH verified AS (
   SELECT c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
          t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
          c.payout_token_address AS token_address,
          c.payout_token_decimals AS decimals,
          min(f.token_symbol) AS token_symbol,
          sum(f.amount_raw::numeric) AS total_raw,
          sum(f.value_usd) AS total_usd,
          min(f.price_usd) AS price_min, max(f.price_usd) AS price_max,
          min(f.price_source) AS source_min,max(f.price_source) AS source_max,
          count(*) AS flow_count
   FROM public.dao_reward_claim_candidates c
   JOIN public.project_transactions t ON t.user_id=c.user_id
     AND t.wallet_id=c.wallet_id AND t.project_key='dao1'
     AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
   JOIN public.project_transaction_asset_flows f ON f.user_id=c.user_id
     AND f.wallet_id=c.wallet_id AND f.project_key='dao1'
     AND f.chain_key='apertum' AND f.tx_hash=c.tx_hash
     AND lower(f.token_address)=lower(c.payout_token_address)
     AND f.token_decimals=c.payout_token_decimals
     AND f.direction='eingang'
     AND ( (lower(f.token_address)='native' AND f.flow_key='claim-native:'||c.tx_hash)
        OR (lower(f.token_address)<>'native' AND lower(f.counterparty_address)=lower(t.to_address)) )
   WHERE c.user_id=p_user AND c.wallet_id=p_wallet
     AND c.project_key='dao1' AND c.chain_key='apertum'
     AND c.status='unassigned_miner' AND c.payout_status='verified'
     AND c.nft_contract IS NULL AND c.nft_id IS NULL
     AND c.payout_amount_raw ~ '^[0-9]+$'
     AND c.payout_token_decimals BETWEEN 0 AND 36
     AND t.selector='0x19da4078' -- New Miner only; cannot substitute with legacy
     AND lower(t.status) IN ('ok','success')
     AND t.block_number=c.claim_block AND t.tx_timestamp IS NOT NULL
     AND t.to_address IS NOT NULL AND t.to_address ~* '^0x[0-9a-f]{40}$'
     AND f.amount_raw ~ '^[0-9]+$'
     AND f.value_usd IS NOT NULL AND f.value_usd>0
     AND f.price_usd>0 AND f.price_source IS NOT NULL AND length(f.price_source)>0
     AND f.token_symbol IS NOT NULL AND length(f.token_symbol)>0
     AND NOT EXISTS (
       SELECT 1 FROM public.project_nft_claims n
       WHERE n.user_id=c.user_id AND n.project_key='dao1'
         AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
     )
   GROUP BY c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
     t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
     c.payout_token_address,c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
   HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
      AND count(*)=c.payout_flow_count
      AND count(DISTINCT f.flow_key)=count(*)
      AND min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
      AND min(f.token_symbol)=max(f.token_symbol)
      AND sum(f.value_usd)>0
   ORDER BY t.block_number,c.tx_hash LIMIT p_limit
 ), inserted AS (
   INSERT INTO public.project_nft_claims (
      user_id,project_key,chain_key,wallet_id,nft_contract,nft_id,nft_name,nft_subtype,
      tx_hash,block_number,tx_timestamp,reward_aptm,gas_aptm,net_aptm,
      reward_asset_address,reward_asset_symbol,reward_asset_decimals,
      reward_asset_amount,reward_asset_usd,reward_asset_price_source,updated_at
   )
   SELECT user_id,'dao1','apertum',wallet_id,NULL::text,NULL::bigint,
      'Nicht zugeordnet','Mining-Bot',tx_hash,block_number,tx_timestamp,
      CASE WHEN lower(token_address)='native' THEN total_raw/power(10::numeric,decimals) ELSE NULL END,
      coalesce(gas_aptm,0),
      CASE WHEN lower(token_address)='native' THEN total_raw/power(10::numeric,decimals)-coalesce(gas_aptm,0) ELSE 0 END,
      token_address,token_symbol,decimals,total_raw/power(10::numeric,decimals),
      total_usd,source_min,now()
   FROM verified
   ON CONFLICT (user_id,project_key,chain_key,tx_hash) DO NOTHING
   RETURNING id
 )
 SELECT count(*) INTO v_created FROM inserted;
 RETURN v_created;
END $wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_create_verified_unassigned_miner_claims(uuid,uuid,integer)';
    END IF;



    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE v_updated integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_tx IS NOT NULL AND p_tx !~ '^0x[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid claim hash'; END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets
               WHERE id=p_wallet AND user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(
  pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78787));
 WITH eligible AS (
  SELECT f.id, a.aptm_usd AS unit_price,
         CASE WHEN lower(f.token_address)='native'
           THEN 'APTM/wUSDT Pool · Sync Block ' || a.sync_block::text || ' · exact-v13'
           ELSE 'wAPTM/APTM 1:1 · APTM/wUSDT Pool · Sync Block ' || a.sync_block::text || ' · exact-v13'
         END AS source,
         (f.amount_raw::numeric / power(10::numeric,f.token_decimals)) * a.aptm_usd AS usd
  FROM public.project_transaction_asset_flows f
  JOIN public.aptm_price_anchors a
    ON a.project_key='dao1' AND a.chain_key='apertum'
   AND lower(a.pool_address)='0x38acbfa5108d3c76d6cea4d380182e832a289b57'
   AND a.parser_version=1 AND a.target_block=f.block_number
  WHERE f.user_id=p_user AND f.wallet_id=p_wallet
    AND f.project_key='dao1' AND f.chain_key='apertum'
    AND (p_tx IS NULL OR f.tx_hash=p_tx)
    AND f.price_usd IS NULL AND f.value_usd IS NULL
    AND f.amount_raw ~ '^[0-9]+$' AND f.token_decimals BETWEEN 0 AND 36
    AND (
      (lower(f.token_address)='native' AND upper(f.token_symbol)='APTM' AND f.token_decimals=18)
      OR lower(f.token_address)='0x110ac02ba3384bc055c13a87766049a74517beda'
    )
    AND f.block_number >= 88356
    AND a.sync_block IS NOT NULL AND a.sync_block <= f.block_number
    AND a.aptm_usd IS NOT NULL AND a.aptm_usd > 0
    AND a.scanned_from_block >= 0 AND a.scanned_from_block <= a.target_block
  ORDER BY f.block_number,f.id LIMIT p_limit
 ), updated AS (
  UPDATE public.project_transaction_asset_flows f
  SET price_usd=e.unit_price,value_usd=e.usd,price_source=e.source,updated_at=now()
  FROM eligible e WHERE f.id=e.id
    AND f.user_id=p_user AND f.wallet_id=p_wallet
    AND f.price_usd IS NULL AND f.value_usd IS NULL
  RETURNING f.id
 ) SELECT count(*) INTO v_updated FROM updated;
 RETURN v_updated;
END $wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text)';
    END IF;



    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_reuse_exact_block_prices_scoped(uuid,uuid,integer,text)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE v_updated integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_tx IS NOT NULL AND p_tx !~ '^0x[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid claim hash';END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets
               WHERE id=p_wallet AND user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(
  pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78787));
 WITH valued AS (
   SELECT f.block_number, lower(f.token_address) AS token, f.token_decimals,
          min(f.price_usd) AS unit_price, min(f.price_source) AS source,
          count(*) AS supports
   FROM public.project_transaction_asset_flows f
   WHERE f.user_id=p_user AND f.wallet_id=p_wallet
     AND f.project_key='dao1' AND f.chain_key='apertum'
     AND f.price_usd>0 AND f.value_usd IS NOT NULL
     AND f.price_source IS NOT NULL
     AND (f.price_source='Stablecoin-Parität · 1 USD'
       OR f.price_source LIKE 'APTM/wUSDT Pool · Sync Block %'
       OR f.price_source LIKE 'wAPTM/APTM 1:1 · APTM/wUSDT Pool · Sync Block %'
       OR f.price_source='Zentrale historische Apertum-Preisengine')
   GROUP BY f.block_number,lower(f.token_address),f.token_decimals
   HAVING min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
 ), eligible AS (
   SELECT target.id, valued.unit_price, valued.source,
          (target.amount_raw::numeric / power(10::numeric,target.token_decimals)) * valued.unit_price AS usd
   FROM public.project_transaction_asset_flows target
   JOIN valued ON valued.block_number=target.block_number
       AND valued.token=lower(target.token_address)
       AND valued.token_decimals=target.token_decimals
   WHERE target.user_id=p_user AND target.wallet_id=p_wallet
     AND target.project_key='dao1' AND target.chain_key='apertum'
     AND (p_tx IS NULL OR target.tx_hash=p_tx)
     AND target.price_usd IS NULL AND target.value_usd IS NULL
     AND target.amount_raw ~ '^[0-9]+$'
     AND target.token_decimals BETWEEN 0 AND 36
   ORDER BY target.block_number,target.id LIMIT p_limit
 ), updated AS (
   UPDATE public.project_transaction_asset_flows f
   SET price_usd=e.unit_price, value_usd=e.usd,
       price_source=e.source, updated_at=now()
   FROM eligible e WHERE f.id=e.id
     AND f.user_id=p_user AND f.wallet_id=p_wallet
     AND f.price_usd IS NULL AND f.value_usd IS NULL
   RETURNING f.id
 ) SELECT count(*) INTO v_updated FROM updated;
 RETURN v_updated;
END $wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_reuse_exact_block_prices_scoped(uuid,uuid,integer,text)';
    END IF;



    IF (
        SELECT btrim(prosrc,E' \n\r\t')
        FROM pg_proc
        WHERE oid=to_regprocedure('public.wallettracking_dao_raw_decimal(text,integer)')
    ) IS DISTINCT FROM
        btrim($wt_expected$
DECLARE digits text;
BEGIN
 IF p_raw !~ '^[0-9]+$' OR length(p_raw)>100 OR p_decimals<0 OR p_decimals>36 THEN RAISE EXCEPTION 'Invalid raw decimal';END IF;
 IF p_decimals=0 THEN RETURN p_raw::numeric;END IF;
 digits:=lpad(p_raw,GREATEST(length(p_raw),p_decimals+1),'0');
 RETURN (left(digits,length(digits)-p_decimals)||'.'||right(digits,p_decimals))::numeric;
END $wt_expected$,E' \n\r\t')
    THEN
        RAISE EXCEPTION
            'Unexpected installed function: public.wallettracking_dao_raw_decimal(text,integer)';
    END IF;


END

$wt_guard$;



CREATE OR REPLACE FUNCTION public.wallettracking_dao_reconcile_verified_claims(
    p_user uuid, p_wallet uuid, p_limit integer DEFAULT 20)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $fn$
DECLARE v_row record; v_updated integer := 0; v_count integer;
BEGIN
    IF auth.role() IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role required';
    END IF;
    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
        RAISE EXCEPTION 'Invalid limit';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
        RAISE EXCEPTION 'Wallet ownership mismatch';
    END IF;
    -- A payout alone is not proof of ownership. Only candidates with a proven
    -- historical NFT and a matching existing canonical claim qualify.
    -- Exact raw amounts, token addresses, prices and all contributing flows
    -- must agree. Ambiguities are intentionally left for manual review.
    FOR v_row IN
        SELECT c.tx_hash, c.nft_contract, c.nft_id,
               c.payout_token_address AS token_address,
               c.payout_token_decimals AS decimals,
               sum(f.amount_raw::numeric) AS raw_sum,
               sum(f.value_usd) AS total_usd,
               min(f.price_usd) AS price_min,
               max(f.price_usd) AS price_max,
               min(f.price_source) AS price_source,
               count(*) AS flow_count
        FROM public.dao_reward_claim_candidates c
        JOIN public.project_transactions t
          ON t.user_id=c.user_id AND t.wallet_id=c.wallet_id
         AND t.project_key='dao1' AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
        JOIN public.project_nft_claims n
          ON n.user_id=c.user_id AND n.wallet_id=c.wallet_id
         AND n.project_key='dao1' AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
         AND n.nft_id=c.nft_id
         AND lower(n.nft_contract)=lower(c.nft_contract)
        JOIN public.project_transaction_asset_flows f
          ON f.user_id=c.user_id AND f.wallet_id=c.wallet_id
         AND f.project_key='dao1' AND f.chain_key='apertum'
         AND f.tx_hash=c.tx_hash
         AND lower(f.token_address)=lower(c.payout_token_address)
         AND f.token_decimals=c.payout_token_decimals
         AND f.direction='eingang'
         AND (
              (f.token_address='native' AND f.flow_key='claim-native:'||c.tx_hash)
              OR (f.token_address<>'native' AND lower(f.counterparty_address)=lower(t.to_address))
         )
        WHERE c.user_id=p_user AND c.wallet_id=p_wallet
          AND c.project_key='dao1' AND c.chain_key='apertum'
          AND c.status='ownership_verified' AND c.payout_status='verified'
          AND c.payout_amount_raw ~ '^[0-9]+$'
          AND c.payout_token_decimals BETWEEN 0 AND 36
          AND t.selector IN ('0x86bb8f37','0x19da4078')
          AND lower(t.status) IN ('ok','success')
          AND f.amount_raw ~ '^[0-9]+$'
          AND f.price_usd > 0 AND f.value_usd IS NOT NULL
          AND f.price_source IS NOT NULL AND length(f.price_source)>0
          AND n.price_is_manual=false
          AND n.reward_asset_address IS NULL AND n.reward_asset_amount IS NULL
          AND n.reward_asset_usd IS NULL AND n.reward_asset_price_source IS NULL
        GROUP BY c.tx_hash,c.nft_contract,c.nft_id,c.payout_token_address,
                 c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
        HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
           AND count(*)=c.payout_flow_count
           AND count(DISTINCT f.flow_key)=count(*)
           AND min(f.price_usd)=max(f.price_usd)
           AND min(f.price_source)=max(f.price_source)
           AND sum(f.value_usd)>0
        ORDER BY c.tx_hash LIMIT p_limit
    LOOP
        UPDATE public.project_nft_claims n
        SET reward_asset_address=v_row.token_address,
            reward_asset_decimals=v_row.decimals,
            reward_asset_amount=public.wallettracking_dao_raw_decimal(v_row.raw_sum::text,v_row.decimals),
            reward_asset_usd=v_row.total_usd,
            reward_asset_price_source=v_row.price_source,
            updated_at=now()
        WHERE n.user_id=p_user AND n.wallet_id=p_wallet
          AND n.project_key='dao1' AND n.chain_key='apertum'
          AND n.tx_hash=v_row.tx_hash
          AND n.nft_id=v_row.nft_id
          AND lower(n.nft_contract)=lower(v_row.nft_contract)
          AND n.price_is_manual=false
          AND n.reward_asset_address IS NULL AND n.reward_asset_amount IS NULL
          AND n.reward_asset_usd IS NULL AND n.reward_asset_price_source IS NULL;
        GET DIAGNOSTICS v_count = ROW_COUNT;
        v_updated := v_updated + v_count;
    END LOOP;
    RETURN v_updated;
END
$fn$;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_create_verified_legacy_claims(
 p_user uuid, p_wallet uuid, p_limit integer DEFAULT 20
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE v_created integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78384));
 WITH verified AS (
   SELECT c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
          t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
          c.payout_token_address AS token_address,
          c.payout_token_decimals AS decimals,
          min(f.token_symbol) AS token_symbol,
          sum(f.amount_raw::numeric) AS total_raw,
          sum(f.value_usd) AS total_usd,
          min(f.price_usd) AS price_min, max(f.price_usd) AS price_max,
          min(f.price_source) AS source_min,max(f.price_source) AS source_max,
          count(*) AS flow_count
   FROM public.dao_reward_claim_candidates c
   JOIN public.project_transactions t ON t.user_id=c.user_id
     AND t.wallet_id=c.wallet_id AND t.project_key='dao1'
     AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
   JOIN public.project_transaction_asset_flows f ON f.user_id=c.user_id
     AND f.wallet_id=c.wallet_id AND f.project_key='dao1'
     AND f.chain_key='apertum' AND f.tx_hash=c.tx_hash
     AND lower(f.token_address)=lower(c.payout_token_address)
     AND f.token_decimals=c.payout_token_decimals
     AND f.direction='eingang'
     AND ( (lower(f.token_address)='native' AND f.flow_key='claim-native:'||c.tx_hash)
        OR (lower(f.token_address)<>'native' AND lower(f.counterparty_address)=lower(t.to_address)) )
   WHERE c.user_id=p_user AND c.wallet_id=p_wallet
     AND c.project_key='dao1' AND c.chain_key='apertum'
     AND c.status='ownership_verified' AND c.payout_status='verified'
     AND c.nft_contract ~* '^0x[0-9a-f]{40}$' AND c.nft_id IS NOT NULL
     AND c.payout_amount_raw ~ '^[0-9]+$'
     AND c.payout_token_decimals BETWEEN 0 AND 36
     AND t.selector='0x86bb8f37' -- legacy only; no new-miner inference
     AND lower(t.status) IN ('ok','success')
     AND t.block_number=c.claim_block AND t.tx_timestamp IS NOT NULL
     AND f.amount_raw ~ '^[0-9]+$'
     AND f.value_usd IS NOT NULL AND f.value_usd>0
     AND f.price_usd>0 AND f.price_source IS NOT NULL AND length(f.price_source)>0
     AND f.token_symbol IS NOT NULL AND length(f.token_symbol)>0
     AND NOT EXISTS (
       SELECT 1 FROM public.project_nft_claims n
       WHERE n.user_id=c.user_id AND n.project_key='dao1'
         AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
     )
   GROUP BY c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
     t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
     c.payout_token_address,c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
   HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
      AND count(*)=c.payout_flow_count
      AND count(DISTINCT f.flow_key)=count(*)
      AND min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
      AND min(f.token_symbol)=max(f.token_symbol)
      AND sum(f.value_usd)>0
   ORDER BY t.block_number,c.tx_hash LIMIT p_limit
 ), inserted AS (
   INSERT INTO public.project_nft_claims (
      user_id,project_key,chain_key,wallet_id,nft_contract,nft_id,nft_name,
      tx_hash,block_number,tx_timestamp,reward_aptm,gas_aptm,net_aptm,
      reward_asset_address,reward_asset_symbol,reward_asset_decimals,
      reward_asset_amount,reward_asset_usd,reward_asset_price_source,updated_at
   )
   SELECT user_id,'dao1','apertum',wallet_id,nft_contract,nft_id,
      'NFT #'||nft_id::text,tx_hash,block_number,tx_timestamp,
      CASE WHEN lower(token_address)='native' THEN public.wallettracking_dao_raw_decimal(total_raw::text,decimals) ELSE NULL END,
      coalesce(gas_aptm,0),
      CASE WHEN lower(token_address)='native' THEN public.wallettracking_dao_raw_decimal(total_raw::text,decimals)-coalesce(gas_aptm,0) ELSE 0 END,
      token_address,token_symbol,decimals,public.wallettracking_dao_raw_decimal(total_raw::text,decimals),
      total_usd,source_min,now()
   FROM verified
   ON CONFLICT (user_id,project_key,chain_key,tx_hash) DO NOTHING
   RETURNING id
 )
 SELECT count(*) INTO v_created FROM inserted;
 RETURN v_created;
END $fn$;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_create_verified_unassigned_miner_claims(
 p_user uuid, p_wallet uuid, p_limit integer DEFAULT 20
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE v_created integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78384));
 WITH verified AS (
   SELECT c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
          t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
          c.payout_token_address AS token_address,
          c.payout_token_decimals AS decimals,
          min(f.token_symbol) AS token_symbol,
          sum(f.amount_raw::numeric) AS total_raw,
          sum(f.value_usd) AS total_usd,
          min(f.price_usd) AS price_min, max(f.price_usd) AS price_max,
          min(f.price_source) AS source_min,max(f.price_source) AS source_max,
          count(*) AS flow_count
   FROM public.dao_reward_claim_candidates c
   JOIN public.project_transactions t ON t.user_id=c.user_id
     AND t.wallet_id=c.wallet_id AND t.project_key='dao1'
     AND t.chain_key='apertum' AND t.tx_hash=c.tx_hash
   JOIN public.project_transaction_asset_flows f ON f.user_id=c.user_id
     AND f.wallet_id=c.wallet_id AND f.project_key='dao1'
     AND f.chain_key='apertum' AND f.tx_hash=c.tx_hash
     AND lower(f.token_address)=lower(c.payout_token_address)
     AND f.token_decimals=c.payout_token_decimals
     AND f.direction='eingang'
     AND ( (lower(f.token_address)='native' AND f.flow_key='claim-native:'||c.tx_hash)
        OR (lower(f.token_address)<>'native' AND lower(f.counterparty_address)=lower(t.to_address)) )
   WHERE c.user_id=p_user AND c.wallet_id=p_wallet
     AND c.project_key='dao1' AND c.chain_key='apertum'
     AND c.status='unassigned_miner' AND c.payout_status='verified'
     AND c.nft_contract IS NULL AND c.nft_id IS NULL
     AND c.payout_amount_raw ~ '^[0-9]+$'
     AND c.payout_token_decimals BETWEEN 0 AND 36
     AND t.selector='0x19da4078' -- New Miner only; cannot substitute with legacy
     AND lower(t.status) IN ('ok','success')
     AND t.block_number=c.claim_block AND t.tx_timestamp IS NOT NULL
     AND t.to_address IS NOT NULL AND t.to_address ~* '^0x[0-9a-f]{40}$'
     AND f.amount_raw ~ '^[0-9]+$'
     AND f.value_usd IS NOT NULL AND f.value_usd>0
     AND f.price_usd>0 AND f.price_source IS NOT NULL AND length(f.price_source)>0
     AND f.token_symbol IS NOT NULL AND length(f.token_symbol)>0
     AND NOT EXISTS (
       SELECT 1 FROM public.project_nft_claims n
       WHERE n.user_id=c.user_id AND n.project_key='dao1'
         AND n.chain_key='apertum' AND n.tx_hash=c.tx_hash
     )
   GROUP BY c.user_id,c.wallet_id,c.tx_hash,c.nft_contract,c.nft_id,
     t.block_number,t.tx_timestamp,t.gas_aptm,t.to_address,
     c.payout_token_address,c.payout_token_decimals,c.payout_amount_raw,c.payout_flow_count
   HAVING sum(f.amount_raw::numeric)=c.payout_amount_raw::numeric
      AND count(*)=c.payout_flow_count
      AND count(DISTINCT f.flow_key)=count(*)
      AND min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
      AND min(f.token_symbol)=max(f.token_symbol)
      AND sum(f.value_usd)>0
   ORDER BY t.block_number,c.tx_hash LIMIT p_limit
 ), inserted AS (
   INSERT INTO public.project_nft_claims (
      user_id,project_key,chain_key,wallet_id,nft_contract,nft_id,nft_name,nft_subtype,
      tx_hash,block_number,tx_timestamp,reward_aptm,gas_aptm,net_aptm,
      reward_asset_address,reward_asset_symbol,reward_asset_decimals,
      reward_asset_amount,reward_asset_usd,reward_asset_price_source,updated_at
   )
   SELECT user_id,'dao1','apertum',wallet_id,NULL::text,NULL::bigint,
      'Nicht zugeordnet','Mining-Bot',tx_hash,block_number,tx_timestamp,
      CASE WHEN lower(token_address)='native' THEN public.wallettracking_dao_raw_decimal(total_raw::text,decimals) ELSE NULL END,
      coalesce(gas_aptm,0),
      CASE WHEN lower(token_address)='native' THEN public.wallettracking_dao_raw_decimal(total_raw::text,decimals)-coalesce(gas_aptm,0) ELSE 0 END,
      token_address,token_symbol,decimals,public.wallettracking_dao_raw_decimal(total_raw::text,decimals),
      total_usd,source_min,now()
   FROM verified
   ON CONFLICT (user_id,project_key,chain_key,tx_hash) DO NOTHING
   RETURNING id
 )
 SELECT count(*) INTO v_created FROM inserted;
 RETURN v_created;
END $fn$;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_apply_exact_target_anchors_scoped(
 p_user uuid, p_wallet uuid, p_limit integer, p_tx text
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE v_updated integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_tx IS NOT NULL AND p_tx !~ '^0x[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid claim hash'; END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets
               WHERE id=p_wallet AND user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(
  pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78787));
 WITH eligible AS (
  SELECT f.id, a.aptm_usd AS unit_price,
         CASE WHEN lower(f.token_address)='native'
           THEN 'APTM/wUSDT Pool · Sync Block ' || a.sync_block::text || ' · exact-v13'
           ELSE 'wAPTM/APTM 1:1 · APTM/wUSDT Pool · Sync Block ' || a.sync_block::text || ' · exact-v13'
         END AS source,
         public.wallettracking_dao_raw_decimal(f.amount_raw,f.token_decimals) * a.aptm_usd AS usd
  FROM public.project_transaction_asset_flows f
  JOIN public.aptm_price_anchors a
    ON a.project_key='dao1' AND a.chain_key='apertum'
   AND lower(a.pool_address)='0x38acbfa5108d3c76d6cea4d380182e832a289b57'
   AND a.parser_version=1 AND a.target_block=f.block_number
  WHERE f.user_id=p_user AND f.wallet_id=p_wallet
    AND f.project_key='dao1' AND f.chain_key='apertum'
    AND (p_tx IS NULL OR f.tx_hash=p_tx)
    AND f.price_usd IS NULL AND f.value_usd IS NULL
    AND f.amount_raw ~ '^[0-9]+$' AND f.token_decimals BETWEEN 0 AND 36
    AND (
      (lower(f.token_address)='native' AND upper(f.token_symbol)='APTM' AND f.token_decimals=18)
      OR lower(f.token_address)='0x110ac02ba3384bc055c13a87766049a74517beda'
    )
    AND f.block_number >= 88356
    AND a.sync_block IS NOT NULL AND a.sync_block <= f.block_number
    AND a.aptm_usd IS NOT NULL AND a.aptm_usd > 0
    AND a.scanned_from_block >= 0 AND a.scanned_from_block <= a.target_block
  ORDER BY f.block_number,f.id LIMIT p_limit
 ), updated AS (
  UPDATE public.project_transaction_asset_flows f
  SET price_usd=e.unit_price,value_usd=e.usd,price_source=e.source,updated_at=now()
  FROM eligible e WHERE f.id=e.id
    AND f.user_id=p_user AND f.wallet_id=p_wallet
    AND f.price_usd IS NULL AND f.value_usd IS NULL
  RETURNING f.id
 ) SELECT count(*) INTO v_updated FROM updated;
 RETURN v_updated;
END $fn$;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_reuse_exact_block_prices_scoped(
 p_user uuid, p_wallet uuid, p_limit integer,p_tx text
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE v_updated integer := 0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_tx IS NOT NULL AND p_tx !~ '^0x[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid claim hash';END IF;
 IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
   RAISE EXCEPTION 'Invalid limit';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets
               WHERE id=p_wallet AND user_id=p_user) THEN
   RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(
  pg_catalog.hashtextextended(p_user::text || ':' || p_wallet::text, 78787));
 WITH valued AS (
   SELECT f.block_number, lower(f.token_address) AS token, f.token_decimals,
          min(f.price_usd) AS unit_price, min(f.price_source) AS source,
          count(*) AS supports
   FROM public.project_transaction_asset_flows f
   WHERE f.user_id=p_user AND f.wallet_id=p_wallet
     AND f.project_key='dao1' AND f.chain_key='apertum'
     AND f.price_usd>0 AND f.value_usd IS NOT NULL
     AND f.price_source IS NOT NULL
     AND (f.price_source='Stablecoin-Parität · 1 USD'
       OR f.price_source LIKE 'APTM/wUSDT Pool · Sync Block %'
       OR f.price_source LIKE 'wAPTM/APTM 1:1 · APTM/wUSDT Pool · Sync Block %'
       OR f.price_source='Zentrale historische Apertum-Preisengine')
   GROUP BY f.block_number,lower(f.token_address),f.token_decimals
   HAVING min(f.price_usd)=max(f.price_usd)
      AND min(f.price_source)=max(f.price_source)
 ), eligible AS (
   SELECT target.id, valued.unit_price, valued.source,
          public.wallettracking_dao_raw_decimal(target.amount_raw,target.token_decimals) * valued.unit_price AS usd
   FROM public.project_transaction_asset_flows target
   JOIN valued ON valued.block_number=target.block_number
       AND valued.token=lower(target.token_address)
       AND valued.token_decimals=target.token_decimals
   WHERE target.user_id=p_user AND target.wallet_id=p_wallet
     AND target.project_key='dao1' AND target.chain_key='apertum'
     AND (p_tx IS NULL OR target.tx_hash=p_tx)
     AND target.price_usd IS NULL AND target.value_usd IS NULL
     AND target.amount_raw ~ '^[0-9]+$'
     AND target.token_decimals BETWEEN 0 AND 36
   ORDER BY target.block_number,target.id LIMIT p_limit
 ), updated AS (
   UPDATE public.project_transaction_asset_flows f
   SET price_usd=e.unit_price, value_usd=e.usd,
       price_source=e.source, updated_at=now()
   FROM eligible e WHERE f.id=e.id
     AND f.user_id=p_user AND f.wallet_id=p_wallet
     AND f.price_usd IS NULL AND f.value_usd IS NULL
   RETURNING f.id
 ) SELECT count(*) INTO v_updated FROM updated;
 RETURN v_updated;
END $fn$;



REVOKE ALL ON FUNCTION public.wallettracking_dao_reconcile_verified_claims(uuid,uuid,integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_reconcile_verified_claims(uuid,uuid,integer) TO service_role;

REVOKE ALL ON FUNCTION public.wallettracking_dao_create_verified_legacy_claims(uuid,uuid,integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_create_verified_legacy_claims(uuid,uuid,integer) TO service_role;

REVOKE ALL ON FUNCTION public.wallettracking_dao_create_verified_unassigned_miner_claims(uuid,uuid,integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_create_verified_unassigned_miner_claims(uuid,uuid,integer) TO service_role;

REVOKE ALL ON FUNCTION public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text) TO service_role;

REVOKE ALL ON FUNCTION public.wallettracking_dao_reuse_exact_block_prices_scoped(uuid,uuid,integer,text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_reuse_exact_block_prices_scoped(uuid,uuid,integer,text) TO service_role;

REVOKE ALL ON FUNCTION public.wallettracking_dao_raw_decimal(text,integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.wallettracking_dao_raw_decimal(text,integer) TO service_role;


DO $wt_verify$
DECLARE
    signature text;
    function_oid oid;
BEGIN
    FOREACH signature IN ARRAY ARRAY[
        'public.wallettracking_dao_reconcile_verified_claims(uuid,uuid,integer)',
        'public.wallettracking_dao_create_verified_legacy_claims(uuid,uuid,integer)',
        'public.wallettracking_dao_create_verified_unassigned_miner_claims(uuid,uuid,integer)',
        'public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text)',
        'public.wallettracking_dao_reuse_exact_block_prices_scoped(uuid,uuid,integer,text)',
        'public.wallettracking_dao_raw_decimal(text,integer)'
    ]
    LOOP
        function_oid := to_regprocedure(signature);

        IF function_oid IS NULL
           OR has_function_privilege(
               'anon',function_oid,'EXECUTE'
           )
           OR has_function_privilege(
               'authenticated',function_oid,'EXECUTE'
           )
           OR NOT has_function_privilege(
               'service_role',function_oid,'EXECUTE'
           )
        THEN
            RAISE EXCEPTION
                'Invalid permissions: %', signature;
        END IF;
    END LOOP;

    IF public.wallettracking_dao_raw_decimal(
        '8845900000000000001',18
    ) * 0.5
       IS DISTINCT FROM
        4.4229500000000000005::numeric
    THEN
        RAISE EXCEPTION 'Exact USD precision failed';
    END IF;

    RAISE NOTICE 'Exact precision: OK';
    RAISE NOTICE 'All six RPC permission checks: OK';
END
$wt_verify$;

COMMIT;

