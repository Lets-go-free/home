-- Applies missing historical Apertum transaction prices and USD amounts.
CREATE OR REPLACE FUNCTION public.wallettracking_dao_fill_transaction_prices_1056(
  p_wallet uuid, p_prices jsonb DEFAULT '[]'::jsonb, p_tx_hash text DEFAULT NULL
) RETURNS integer
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $fn$
DECLARE
  v_user uuid;
  v_count integer;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  SELECT w.user_id INTO v_user FROM public.wallets w
  WHERE w.id = p_wallet AND (auth.role() = 'service_role' OR w.user_id = auth.uid());
  IF NOT FOUND THEN RAISE EXCEPTION 'Wallet ownership mismatch'; END IF;
  IF p_prices IS NULL OR jsonb_typeof(p_prices) <> 'array' THEN
    RAISE EXCEPTION 'Expected a price array';
  END IF;
  IF jsonb_array_length(p_prices) > 32 THEN RAISE EXCEPTION 'Too many price blocks'; END IF;
  IF p_tx_hash IS NOT NULL AND p_tx_hash !~ '^0x[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid transaction hash';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(p_prices) AS p(block bigint, proof_block bigint, price numeric)
    GROUP BY p.block
    HAVING count(*) <> 1 OR NOT bool_and(coalesce(
      p.block >= 88356 AND p.proof_block BETWEEN 88356 AND p.block
      AND p.price > 0 AND p.price::text NOT IN ('NaN','Infinity','-Infinity'), false))
  ) THEN RAISE EXCEPTION 'Invalid transaction price proof'; END IF;

  WITH supplied AS (
    SELECT * FROM jsonb_to_recordset(p_prices) AS p(block bigint, proof_block bigint, price numeric)
  ), eligible AS (
    SELECT t.id, coalesce(t.aptm_usd, a.aptm_usd, s.price) AS price,
           coalesce(a.sync_block, s.proof_block) AS proof_block
    FROM public.project_transactions t
    LEFT JOIN public.aptm_price_anchors a
      ON a.project_key = t.project_key AND a.chain_key = t.chain_key
     AND a.pool_address = '0x38acbfa5108d3c76d6cea4d380182e832a289b57'
     AND a.parser_version = 1 AND a.target_block = t.block_number
     AND a.aptm_usd > 0 AND a.aptm_usd::text NOT IN ('NaN','Infinity','-Infinity')
     AND a.sync_block BETWEEN 88356 AND a.target_block
     AND a.scanned_from_block BETWEEN 0 AND a.target_block
    LEFT JOIN supplied s ON s.block = t.block_number
    WHERE t.user_id = v_user AND t.wallet_id = p_wallet
      AND t.project_key = 'dao1' AND t.chain_key = 'apertum'
      AND t.block_number >= 88356
      AND coalesce(t.price_source, '') NOT LIKE '%prelaunch-no-market-v13%'
      AND t.price_is_manual IS DISTINCT FROM true
      AND (p_tx_hash IS NULL OR t.tx_hash = p_tx_hash)
      AND (t.aptm_usd IS NULL OR (t.gas_aptm > 0 AND t.gas_usd IS NULL)
           OR (t.value_aptm > 0 AND t.value_usd IS NULL))
      AND coalesce(t.aptm_usd, a.aptm_usd, s.price) > 0
      AND coalesce(t.aptm_usd, a.aptm_usd, s.price)::text NOT IN ('NaN','Infinity','-Infinity')
    ORDER BY t.block_number DESC, t.id
    LIMIT 500
    FOR UPDATE OF t
  )
  UPDATE public.project_transactions t
  SET aptm_usd = coalesce(t.aptm_usd, e.price),
      price_source = CASE WHEN t.aptm_usd IS NULL THEN
        'APTM/wUSDT Pool · Sync Block ' || e.proof_block::text || ' · exact-v13'
        ELSE t.price_source END,
      value_usd = CASE WHEN t.value_usd IS NULL AND t.value_aptm > 0
        THEN t.value_aptm * e.price ELSE t.value_usd END,
      gas_usd = CASE WHEN t.gas_usd IS NULL AND t.gas_aptm > 0
        THEN t.gas_aptm * coalesce(t.aptm_usd, e.price) ELSE t.gas_usd END,
      updated_at = now()
  FROM eligible e
  WHERE t.id = e.id AND t.price_is_manual IS DISTINCT FROM true
    AND (t.aptm_usd IS NULL OR (t.gas_aptm > 0 AND t.gas_usd IS NULL)
           OR (t.value_aptm > 0 AND t.value_usd IS NULL));
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END $fn$;

REVOKE ALL ON FUNCTION public.wallettracking_dao_fill_transaction_prices_1056(uuid,jsonb,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_fill_transaction_prices_1056(uuid,jsonb,text) TO authenticated, service_role;
