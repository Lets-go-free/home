BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
-- Price-only target selection; no write, no claim creation, no cursor change.
CREATE FUNCTION public.wallettracking_dao_next_wallet_price_target_1084(
 p_user uuid, p_wallet uuid, p_day date
) RETURNS TABLE(user_id uuid,wallet_id uuid,tx_hash text,claim_block bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN
   RAISE EXCEPTION 'Service role required';
 END IF;
 IF p_day IS NULL OR NOT EXISTS (SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
   RAISE EXCEPTION 'Invalid wallet scope or day';
 END IF;
 RETURN QUERY
 WITH targets AS (
   SELECT DISTINCT ON (f.block_number) f.block_number AS block, f.tx_hash::text AS hash
   FROM public.project_transaction_asset_flows f
   WHERE f.user_id=p_user AND f.wallet_id=p_wallet
     AND f.project_key='dao1' AND f.chain_key='apertum'
     AND f.block_number>=88356 AND f.tx_hash ~ '^0x[0-9a-f]{64}$'
     AND f.price_usd IS NULL AND f.value_usd IS NULL
     AND f.amount_raw ~ '^[0-9]+$' AND f.amount_raw ~ '[1-9]'
     AND f.token_decimals BETWEEN 0 AND 36
     AND ((lower(f.token_address)='native' AND upper(f.token_symbol)='APTM' AND f.token_decimals=18)
          OR lower(f.token_address)='0x110ac02ba3384bc055c13a87766049a74517beda')
     -- Do not overwrite an invalid existing anchor; those require separate audit.
     AND NOT EXISTS (SELECT 1 FROM public.aptm_price_anchors a
       WHERE lower(a.pool_address)='0x38acbfa5108d3c76d6cea4d380182e832a289b57'
         AND a.parser_version=1 AND a.target_block=f.block_number)
   ORDER BY f.block_number,f.tx_hash
 )
 SELECT p_user,p_wallet,t.hash,t.block FROM targets t
 ORDER BY md5(t.block::text || ':' || p_day::text),t.block
 LIMIT 1;
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_next_wallet_price_target_1084(uuid,uuid,date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_next_wallet_price_target_1084(uuid,uuid,date) TO service_role;
DO $fn$
DECLARE f regprocedure := 'public.wallettracking_dao_next_wallet_price_target_1084(uuid,uuid,date)'::regprocedure;
BEGIN
 IF has_function_privilege('anon',f,'EXECUTE') OR has_function_privilege('authenticated',f,'EXECUTE')
 OR NOT has_function_privilege('service_role',f,'EXECUTE') THEN
   RAISE EXCEPTION 'Unexpected wallet price target permissions';
 END IF;
 IF to_regprocedure('public.wallettracking_dao_apply_exact_target_anchors_scoped(uuid,uuid,integer,text)') IS NULL THEN
   RAISE EXCEPTION 'Existing exact price application missing';
 END IF;
END $fn$;
COMMIT;
