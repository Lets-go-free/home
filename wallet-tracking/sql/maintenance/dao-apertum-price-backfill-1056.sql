-- Run once after installing the 10.56 migration.
-- Uses only stored prices and block-exact anchors. No chain requests.
BEGIN;
SET LOCAL ROLE service_role;
SET LOCAL request.jwt.claim.role = 'service_role';

DO $backfill$
DECLARE
  v_owner uuid;
  v_wallet uuid;
  v_batch integer;
  v_total integer;
BEGIN
  SELECT user_id INTO STRICT v_owner
  FROM public.wallets
  WHERE id = '4c16c7a8-d22a-46c8-ba09-adb9a91b9542';

  FOR v_wallet IN
    SELECT DISTINCT wallet_id FROM public.project_transactions
    WHERE user_id = v_owner AND project_key = 'dao1'
      AND chain_key = 'apertum' AND wallet_id IS NOT NULL
    ORDER BY wallet_id
  LOOP
    v_total := 0;
    LOOP
      v_batch := public.wallettracking_dao_fill_transaction_prices_1056(v_wallet);
      v_total := v_total + v_batch;
      EXIT WHEN v_batch < 500;
    END LOOP;
    RAISE NOTICE 'Wallet %: % Transaktionszeilen ergänzt', v_wallet, v_total;
  END LOOP;
END;
$backfill$;

SELECT
  t.wallet_id,
  count(*) FILTER (WHERE t.aptm_usd IS NULL) AS noch_ohne_kurs,
  count(*) FILTER (WHERE t.gas_aptm > 0 AND t.gas_usd IS NULL) AS noch_ohne_gas_usd
FROM public.project_transactions t
JOIN public.wallets w ON w.id = '4c16c7a8-d22a-46c8-ba09-adb9a91b9542'
  AND w.user_id = t.user_id
WHERE t.project_key = 'dao1' AND t.chain_key = 'apertum'
  AND t.block_number >= 88356
  AND coalesce(t.price_source, '') NOT LIKE '%prelaunch-no-market-v13%'
GROUP BY t.wallet_id
ORDER BY t.wallet_id;

COMMIT;
