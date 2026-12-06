-- 10.62: stored canonical native reward reconciliation; installation does not modify rows.
BEGIN;
CREATE OR REPLACE FUNCTION public.wallettracking_dao_existing_paid_eligible_1062(p_user uuid,p_wallet uuid,p_limit integer)
RETURNS TABLE(tx_hash text) LANGUAGE sql SET search_path='' AS $fn$
 SELECT c.tx_hash
 FROM public.dao_reward_claim_candidates c
 JOIN public.project_transactions t ON t.user_id=c.user_id AND t.wallet_id=c.wallet_id
  AND t.project_key=c.project_key AND t.chain_key=c.chain_key AND lower(t.tx_hash)=lower(c.tx_hash)
 JOIN public.project_nft_claims n ON n.user_id=c.user_id AND n.wallet_id=c.wallet_id
  AND n.project_key=c.project_key AND n.chain_key=c.chain_key AND lower(n.tx_hash)=lower(c.tx_hash)
 JOIN public.project_transaction_asset_flows f ON f.user_id=c.user_id AND f.wallet_id=c.wallet_id
  AND f.project_key=c.project_key AND f.chain_key=c.chain_key AND lower(f.tx_hash)=lower(c.tx_hash)
  AND f.direction='eingang'
 WHERE c.user_id=p_user AND c.wallet_id=p_wallet AND c.project_key='dao1' AND c.chain_key='apertum'
  AND c.canonical_existing_verified IS DISTINCT FROM true AND c.audit_classification IS NULL
  AND c.claim_pipeline_status IS DISTINCT FROM 'completed'
  AND c.status IN ('pending','ownership_verified') AND c.payout_status IN ('pending','verified')
  AND c.claim_block>0 AND t.block_number=c.claim_block AND n.block_number=c.claim_block
  AND f.block_number=c.claim_block AND lower(t.status) IN ('ok','success')
  AND c.nft_id IS NOT NULL AND c.nft_id>0 AND n.nft_id=c.nft_id AND t.claim_nft_id=c.nft_id
  AND c.nft_contract ~* '^0x[0-9a-f]{40}$' AND lower(n.nft_contract)=lower(c.nft_contract)
  -- The existing claim is reconciled, not a new historical NFT-ownership proof.
  AND ((lower(t.selector)='0x19da4078'
    AND lower(t.to_address)='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d'
    AND lower(c.nft_contract)=lower(t.to_address)
    AND lower(t.raw_input) ~ '^0x19da4078[0-9a-f]{128}$'
    AND substring(lower(t.raw_input),11,64)=CASE WHEN c.nft_id BETWEEN 1 AND 9007199254740991
      THEN lpad(to_hex(c.nft_id::bigint),64,'0') ELSE NULL END
    AND n.param1::text=c.nft_id::text)
   OR (lower(t.selector)='0x86bb8f37' AND lower(t.to_address)='0x2096bd2e860b450498a7c908708757a1eb306416'))
  AND f.flow_key=concat('claim-native:',lower(c.tx_hash)) AND f.token_address='native' AND f.token_decimals=18
  AND f.amount>0 AND n.reward_aptm>0 AND t.claim_reward_aptm>0
  AND CASE WHEN f.amount_raw ~ '^[0-9]{1,78}$' THEN
    f.amount::numeric * 1000000000000000000::numeric = f.amount_raw::numeric ELSE false END
  AND (c.payout_status='pending' OR (c.payout_token_address='native' AND c.payout_token_decimals=18
    AND c.payout_flow_count=1 AND c.payout_amount_raw=f.amount_raw))
  AND abs(f.amount::numeric-t.claim_reward_aptm::numeric)<=0.000000000001::numeric
  AND abs(f.amount::numeric-n.reward_aptm::numeric)<=0.000000000001::numeric
  AND n.reward_asset_address='native' AND n.reward_asset_decimals=18
  AND abs(f.amount::numeric-n.reward_asset_amount::numeric)<=0.000000000001::numeric
  AND f.value_usd>0 AND t.claim_reward_usd>0 AND n.reward_usd>0 AND n.reward_asset_usd>0
  AND abs(f.value_usd::numeric-t.claim_reward_usd::numeric)<=0.000000000001::numeric
  AND abs(f.value_usd::numeric-n.reward_usd::numeric)<=0.000000000001::numeric
  AND abs(f.value_usd::numeric-n.reward_asset_usd::numeric)<=0.000000000001::numeric
  AND n.price_is_manual=false AND n.price_source LIKE '%exact-v13%'
  AND n.price_block BETWEEN 88356 AND c.claim_block AND n.aptm_usd>0
  AND n.reward_asset_price_source=n.price_source
  AND f.price_usd>0 AND f.price_source LIKE '%exact-v13%'
  AND abs(f.price_usd::numeric-n.aptm_usd::numeric)<=0.000000000001::numeric
  AND (SELECT count(*) FROM public.project_transactions x WHERE x.user_id=c.user_id AND x.wallet_id=c.wallet_id
   AND x.project_key=c.project_key AND x.chain_key=c.chain_key AND lower(x.tx_hash)=lower(c.tx_hash))=1
  AND (SELECT count(*) FROM public.project_nft_claims x WHERE x.user_id=c.user_id AND x.wallet_id=c.wallet_id
   AND x.project_key=c.project_key AND x.chain_key=c.chain_key AND lower(x.tx_hash)=lower(c.tx_hash))=1
  AND (SELECT count(*) FROM public.project_transaction_asset_flows x WHERE x.user_id=c.user_id AND x.wallet_id=c.wallet_id
   AND x.project_key=c.project_key AND x.chain_key=c.chain_key AND lower(x.tx_hash)=lower(c.tx_hash) AND x.direction='eingang')=1
 ORDER BY c.claim_block,c.tx_hash LIMIT p_limit FOR UPDATE OF c FOR SHARE OF t,n,f;
$fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_existing_paid_eligible_1062(uuid,uuid,integer) FROM PUBLIC,anon,authenticated,service_role;

-- Shared implementation; authenticated access only for the caller's own wallet.
CREATE OR REPLACE FUNCTION public.wallettracking_dao_sync_existing_paid_1062(p_user uuid,p_wallet uuid,p_limit integer DEFAULT 500)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_updated integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND
   (auth.role() IS DISTINCT FROM 'authenticated' OR auth.uid() IS DISTINCT FROM p_user) THEN
  RAISE EXCEPTION 'Access denied'; END IF;
 IF p_limit IS NULL OR p_limit<1 OR p_limit>500 THEN RAISE EXCEPTION 'Invalid batch size'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
  RAISE EXCEPTION 'Wallet ownership mismatch'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('dao-existing-mark:'||p_user::text||':'||p_wallet::text,0));
 WITH eligible AS MATERIALIZED (SELECT * FROM public.wallettracking_dao_existing_paid_eligible_1062(p_user,p_wallet,p_limit))
 UPDATE public.dao_reward_claim_candidates c SET canonical_existing_verified=true,canonical_existing_checked_at=clock_timestamp()
 FROM eligible e WHERE c.user_id=p_user AND c.wallet_id=p_wallet AND c.project_key='dao1' AND c.chain_key='apertum'
  AND c.tx_hash=e.tx_hash AND c.audit_classification IS NULL AND c.canonical_existing_verified IS DISTINCT FROM true;
 GET DIAGNOSTICS v_updated=ROW_COUNT; RETURN v_updated;
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_sync_existing_paid_1062(uuid,uuid,integer) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_sync_existing_paid_1062(uuid,uuid,integer) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_mark_existing_paid_claims(p_user uuid,p_wallet uuid,p_limit integer DEFAULT 500)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 RETURN public.wallettracking_dao_sync_existing_paid_1062(p_user,p_wallet,p_limit);
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_mark_existing_paid_claims(uuid,uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_mark_existing_paid_claims(uuid,uuid,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.wallettracking_dao_mark_existing_paid_claims_guarded(
 p_user uuid, p_wallet uuid, p_expected_marked integer, p_expected_eligible integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
 v_marked_before integer; v_eligible integer; v_marked_after integer; v_updated integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 IF p_expected_marked IS NULL OR p_expected_marked < 0 OR
    p_expected_eligible IS NULL OR p_expected_eligible < 0 OR p_expected_eligible > 500 THEN
   RAISE EXCEPTION 'Invalid expected counts';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
  RAISE EXCEPTION 'Wallet ownership mismatch';
 END IF;
 -- Lock this wallet's candidate set for concurrent guarded operations.
 PERFORM pg_advisory_xact_lock(hashtextextended('dao-existing-mark:'||p_user::text||':'||p_wallet::text,0));
 SELECT count(*) INTO v_marked_before
 FROM public.dao_reward_claim_candidates c
 WHERE c.user_id=p_user AND c.wallet_id=p_wallet AND c.project_key='dao1'
   AND c.chain_key='apertum' AND c.canonical_existing_verified IS TRUE;
 IF v_marked_before <> p_expected_marked THEN
  RAISE EXCEPTION 'Existing mark count changed (expected %, actual %)',p_expected_marked,v_marked_before;
 END IF;
 SELECT count(*) INTO v_eligible FROM public.wallettracking_dao_existing_paid_eligible_1062(p_user,p_wallet,501);
 IF v_eligible <> p_expected_eligible THEN
  RAISE EXCEPTION 'Eligible count changed (expected %, actual %)',p_expected_eligible,v_eligible;
 END IF;
 -- Reuse the same 10.62 predicate. Both RPCs execute in
 -- one database transaction; any mismatch below rolls the writes back.
 SELECT public.wallettracking_dao_mark_existing_paid_claims(p_user,p_wallet,500) INTO v_updated;
 IF v_updated <> v_eligible THEN
  RAISE EXCEPTION 'Strict mark count mismatch (expected %, actual %)',v_eligible,v_updated;
 END IF;
 SELECT count(*) INTO v_marked_after
 FROM public.dao_reward_claim_candidates c
 WHERE c.user_id=p_user AND c.wallet_id=p_wallet AND c.project_key='dao1'
   AND c.chain_key='apertum' AND c.canonical_existing_verified IS TRUE;
 IF v_marked_after <> v_marked_before+v_updated THEN
  RAISE EXCEPTION 'Post-check count mismatch';
 END IF;
 RETURN jsonb_build_object('markedBefore',v_marked_before,
  'eligibleBefore',v_eligible,'newlyMarked',v_updated,'markedAfter',v_marked_after);
END $function$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_mark_existing_paid_claims_guarded(uuid,uuid,integer,integer)
 FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_mark_existing_paid_claims_guarded(uuid,uuid,integer,integer)
 TO service_role;
CREATE OR REPLACE FUNCTION public.wallettracking_dao_preview_existing_paid_1062(p_user uuid,p_wallet uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_eligible integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN
  RAISE EXCEPTION 'Wallet ownership mismatch'; END IF;
 SELECT count(*) INTO v_eligible FROM public.wallettracking_dao_existing_paid_eligible_1062(p_user,p_wallet,501);
 RETURN jsonb_build_object('eligible',v_eligible,'overBatchLimit',v_eligible>500);
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_preview_existing_paid_1062(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_preview_existing_paid_1062(uuid,uuid) TO service_role;
COMMIT;
