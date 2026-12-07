-- 10.73: strict miner ownership recovery and atomic browser persistence.
BEGIN;
DO $guard$
BEGIN
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname IN ('dao-reward-daily-1m','dao-reward-1063-acceptance-test','dao-reward-test-1m') AND active) THEN
  RAISE EXCEPTION 'Pause DAO schedulers before 10.73 migration';
 END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>clock_timestamp()) THEN
  RAISE EXCEPTION 'DAO lease still active';
 END IF;
END $guard$;
ALTER TABLE public.dao_reward_claim_candidates ADD COLUMN IF NOT EXISTS ownership_auto_attempted_at timestamptz;

-- User-specific NFT lock shared by browser CAS and server-side recovery.
-- Snapshot contains no addresses; do not trust a caller-supplied user ID.
CREATE OR REPLACE FUNCTION public.wallettracking_dao_ownership_snapshot_1073(p_contract text,p_nft bigint)
RETURNS text LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $fn$
DECLARE v_user uuid:=auth.uid(); v_result text;
BEGIN
 IF v_user IS NULL OR auth.role() IS DISTINCT FROM 'authenticated' OR p_contract IS NULL OR p_contract !~ '^0x[0-9a-f]{40}$' OR p_nft IS NULL OR p_nft<0 THEN
  RAISE EXCEPTION 'Invalid ownership scope';
 END IF;
 SELECT md5(coalesce(jsonb_agg(to_jsonb(o) ORDER BY o.id),'[]'::jsonb)::text) INTO v_result
 FROM public.project_nft_ownership o WHERE o.user_id=v_user AND o.project_key='dao1' AND o.chain_key='apertum'
 AND lower(o.nft_contract)=p_contract AND o.nft_id=p_nft;
 RETURN v_result;
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_ownership_snapshot_1073(text,bigint) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_ownership_snapshot_1073(text,bigint) TO authenticated;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_replace_ownership_1073(p_contract text,p_nft bigint,p_expected text,p_periods jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE v_user uuid:=auth.uid(); v_count integer;
BEGIN
 IF v_user IS NULL OR auth.role() IS DISTINCT FROM 'authenticated' OR p_contract IS NULL OR p_contract !~ '^0x[0-9a-f]{40}$' OR p_nft IS NULL OR p_nft<0
 OR p_expected IS NULL OR p_periods IS NULL OR jsonb_typeof(p_periods)<>'array' THEN RAISE EXCEPTION 'Invalid ownership replacement'; END IF;
 IF jsonb_array_length(p_periods) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Invalid ownership period count'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_user::text||':'||p_contract||':'||p_nft::text,1073));
 IF public.wallettracking_dao_ownership_snapshot_1073(p_contract,p_nft) IS DISTINCT FROM p_expected THEN
  RAISE EXCEPTION 'Ownership changed during refresh; retry from current data' USING ERRCODE='40001';
 END IF;
 IF EXISTS (SELECT 1 FROM jsonb_populate_recordset(NULL::public.project_nft_ownership,p_periods) r
 WHERE r.user_id IS DISTINCT FROM v_user OR r.project_key IS DISTINCT FROM 'dao1' OR r.chain_key IS DISTINCT FROM 'apertum'
 OR r.nft_contract IS DISTINCT FROM p_contract OR r.nft_id IS DISTINCT FROM p_nft OR r.wallet_address IS NOT NULL
 OR r.wallet_id IS NULL OR NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=r.wallet_id AND w.user_id=v_user)
 OR r.is_current IS NULL OR (r.owned_from_block IS NOT NULL AND r.owned_from_block<=0)
 OR (r.owned_to_block IS NOT NULL AND r.owned_to_block<=0)
 OR (r.owned_from_block>r.owned_to_block) OR (r.is_current AND r.owned_to_block IS NOT NULL)) THEN
  RAISE EXCEPTION 'Invalid or foreign ownership period';
 END IF;
 -- Delete and insert are ONE transaction; any error rolls back both operations.
 DELETE FROM public.project_nft_ownership o WHERE o.user_id=v_user AND o.project_key='dao1' AND o.chain_key='apertum'
 AND lower(o.nft_contract)=p_contract AND o.nft_id=p_nft;
 INSERT INTO public.project_nft_ownership(user_id,project_key,chain_key,nft_contract,nft_id,nft_name,wallet_id,
  owned_from_block,owned_to_block,owned_from_at,owned_to_at,is_current,entry_from_address,entry_tx_hash,
  acquisition_kind,acquisition_verified,acquisition_tx_hash)
 SELECT v_user,'dao1','apertum',p_contract,p_nft,r.nft_name,r.wallet_id,r.owned_from_block,r.owned_to_block,
 r.owned_from_at,r.owned_to_at,r.is_current,r.entry_from_address,r.entry_tx_hash,r.acquisition_kind,
 coalesce(r.acquisition_verified,false),r.acquisition_tx_hash
 FROM jsonb_populate_recordset(NULL::public.project_nft_ownership,p_periods) r;
 GET DIAGNOSTICS v_count=ROW_COUNT;
 IF v_count<>jsonb_array_length(p_periods) THEN RAISE EXCEPTION 'Ownership replacement incomplete'; END IF;
 RETURN v_count;
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_replace_ownership_1073(text,bigint,text,jsonb) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_replace_ownership_1073(text,bigint,text,jsonb) TO authenticated;

-- Called only after decrypted wallet, actual claim calldata, reward logs and native payout match.
-- Fresh complete history is supplied by the worker, not by browser/JWT callers.
-- No existing ownership, reward, historical price or claim row is overwritten.
CREATE OR REPLACE FUNCTION public.wallettracking_dao_recover_miner_ownership_1073(p_user uuid,p_wallet uuid,p_tx text,p_address text,p_nft bigint,p_started timestamptz,p_transfers jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' SET lock_timeout='3s' AS $fn$
DECLARE c public.dao_reward_claim_candidates%ROWTYPE; t public.project_transactions%ROWTYPE;
 v_contract constant text:='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d';
 v_zero constant text:='0x0000000000000000000000000000000000000000';
 v_count integer; v_owner_count integer; v_entry public.apertum_nft_transfer_cache%ROWTYPE;
 v_exit public.apertum_nft_transfer_cache%ROWTYPE; v_prior public.apertum_nft_transfer_cache%ROWTYPE;
 v_inserted integer:=0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 IF p_user IS NULL OR p_wallet IS NULL OR p_tx IS NULL OR p_tx !~ '^0x[0-9a-f]{64}$' OR p_address IS NULL OR p_address !~ '^0x[0-9a-f]{40}$' OR p_address=v_zero
 OR p_nft IS NULL OR p_nft<=0 OR p_started IS NULL OR p_started<clock_timestamp()-interval '5 minutes' OR p_started>clock_timestamp()
 OR p_transfers IS NULL OR jsonb_typeof(p_transfers)<>'array' THEN RAISE EXCEPTION 'Invalid ownership recovery input'; END IF;
 v_count:=jsonb_array_length(p_transfers);
 IF v_count NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Incomplete or over-budget NFT history'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets w WHERE w.id=p_wallet AND w.user_id=p_user) THEN RAISE EXCEPTION 'Wallet scope mismatch'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_wallet::text,78384));
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||v_contract||':'||p_nft::text,1073));
 SELECT * INTO STRICT c FROM public.dao_reward_claim_candidates x WHERE x.user_id=p_user AND x.wallet_id=p_wallet
 AND x.project_key='dao1' AND x.chain_key='apertum' AND x.tx_hash=p_tx FOR UPDATE;
 SELECT * INTO STRICT t FROM public.project_transactions x WHERE x.user_id=p_user AND x.wallet_id=p_wallet
 AND x.project_key='dao1' AND x.chain_key='apertum' AND x.tx_hash=p_tx FOR SHARE;
 IF c.status IS DISTINCT FROM 'ownership_verified' OR c.proof_reason IS DISTINCT FROM 'prior-transfer-recipient'
 OR c.nft_id IS DISTINCT FROM p_nft OR lower(c.nft_contract) IS DISTINCT FROM v_contract
 OR c.payout_status IS DISTINCT FROM 'verified' OR c.payout_token_address IS DISTINCT FROM 'native'
 OR c.payout_token_decimals IS DISTINCT FROM 18 OR c.payout_flow_count IS DISTINCT FROM 1
 OR c.payout_amount_raw IS NULL OR c.payout_amount_raw !~ '^[1-9][0-9]{0,77}$'
 OR c.canonical_existing_verified IS TRUE OR c.audit_classification IS NOT NULL OR c.claim_pipeline_status='completed'
 OR t.selector IS DISTINCT FROM '0x19da4078' OR lower(t.to_address) IS DISTINCT FROM v_contract
 OR lower(t.from_address) IS DISTINCT FROM p_address OR lower(coalesce(t.status,'')) NOT IN ('ok','success')
 OR t.block_number IS DISTINCT FROM c.claim_block OR c.claim_block IS NULL OR c.claim_block<=0
 OR t.tx_timestamp IS NULL OR coalesce(t.claim_reward_aptm,0)<>0 OR coalesce(t.claim_reward_usd,0)<>0
 OR t.claim_nft_id IS NOT NULL OR EXISTS(SELECT 1 FROM public.project_nft_claims n WHERE n.user_id=p_user AND n.project_key='dao1' AND n.chain_key='apertum' AND n.tx_hash=p_tx)
 THEN RAISE EXCEPTION 'Claim evidence or scope changed'; END IF;
 -- Validate all positions, identity, chronology, mint origin and continuous ERC-721 chain.
 IF EXISTS (SELECT 1 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x
 WHERE x.chain_key IS DISTINCT FROM 'apertum' OR x.nft_contract IS DISTINCT FROM v_contract OR x.nft_id IS DISTINCT FROM p_nft
 OR x.block_number IS NULL OR x.block_number<=0 OR x.log_index IS NULL OR x.log_index<0
 OR x.tx_hash IS NULL OR x.tx_hash !~ '^0x[0-9a-f]{64}$' OR x.from_address IS NULL OR x.from_address !~ '^0x[0-9a-f]{40}$'
 OR x.to_address IS NULL OR x.to_address !~ '^0x[0-9a-f]{40}$' OR (x.from_address=v_zero AND x.to_address=v_zero)
 OR x.block_timestamp>clock_timestamp()+interval '5 minutes') THEN RAISE EXCEPTION 'Malformed NFT transfer'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x GROUP BY x.block_number,x.log_index HAVING count(*)<>1)
 OR EXISTS(SELECT 1 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x GROUP BY x.tx_hash,x.log_index HAVING count(*)<>1)
 OR EXISTS(SELECT 1 FROM (SELECT x.from_address,lag(x.to_address,1,v_zero) OVER(ORDER BY x.block_number,x.log_index) AS previous_owner
 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x) q WHERE q.from_address IS DISTINCT FROM q.previous_owner)
 OR EXISTS(SELECT 1 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x WHERE x.block_number=c.claim_block)
 THEN RETURN jsonb_build_object('ready',false,'reason','ambiguous-or-incomplete-transfer-chain'); END IF;
 SELECT x.* INTO v_prior FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x
 WHERE x.block_number<c.claim_block ORDER BY x.block_number DESC,x.log_index DESC LIMIT 1;
 IF NOT FOUND OR v_prior.to_address IS DISTINCT FROM p_address THEN RETURN jsonb_build_object('ready',false,'reason','historical-owner-mismatch'); END IF;
 SELECT x.* INTO v_entry FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x
 WHERE x.block_number<c.claim_block AND x.to_address=p_address AND x.from_address<>p_address ORDER BY x.block_number DESC,x.log_index DESC LIMIT 1;
 IF NOT FOUND THEN RETURN jsonb_build_object('ready',false,'reason','missing-ownership-entry'); END IF;
 SELECT x.* INTO v_exit FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) x
 WHERE x.block_number>c.claim_block AND x.from_address=p_address AND x.to_address<>p_address ORDER BY x.block_number,x.log_index LIMIT 1;
 SELECT count(*) INTO v_owner_count FROM public.project_nft_ownership o WHERE o.user_id=p_user AND o.wallet_id=p_wallet AND o.project_key='dao1' AND o.chain_key='apertum'
 AND lower(o.nft_contract)=v_contract AND o.nft_id=p_nft AND o.owned_from_block<=c.claim_block AND (o.owned_to_block IS NULL OR o.owned_to_block>=c.claim_block);
 IF v_owner_count>1 THEN RETURN jsonb_build_object('ready',false,'reason','conflicting-ownership-periods'); END IF;
 IF v_owner_count=0 AND EXISTS(SELECT 1 FROM public.project_nft_ownership o WHERE o.user_id=p_user AND o.project_key='dao1' AND o.chain_key='apertum'
 AND lower(o.nft_contract)=v_contract AND o.nft_id=p_nft
 AND (o.owned_from_block IS NULL OR v_exit.block_number IS NULL OR o.owned_from_block<v_exit.block_number)
 AND (o.owned_to_block IS NULL OR o.owned_to_block>v_entry.block_number)) THEN
  RETURN jsonb_build_object('ready',false,'reason','conflicting-ownership-periods'); END IF;
 -- Serialize ONLY the short cache commit, not Explorer I/O. Existing cache rows are append-only here.
 -- The legacy global-cache writer is not in the source archive, so also coordinate via table locks.
 LOCK TABLE public.apertum_nft_history_coverage IN SHARE ROW EXCLUSIVE MODE;
 LOCK TABLE public.apertum_nft_transfer_cache IN SHARE ROW EXCLUSIVE MODE;
 IF EXISTS(SELECT 1 FROM public.apertum_nft_transfer_cache x WHERE x.chain_key='apertum' AND lower(x.nft_contract)=v_contract AND x.nft_id=p_nft
 AND NOT EXISTS(SELECT 1 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) r
 WHERE r.tx_hash=x.tx_hash AND r.log_index=x.log_index AND r.block_number=x.block_number
 AND r.from_address IS NOT DISTINCT FROM lower(x.from_address) AND r.to_address IS NOT DISTINCT FROM lower(x.to_address))) THEN
  RETURN jsonb_build_object('ready',false,'reason','persisted-history-conflict'); END IF;
 INSERT INTO public.apertum_nft_transfer_cache(chain_key,nft_contract,nft_id,tx_hash,log_index,block_number,block_timestamp,from_address,to_address,source)
 SELECT 'apertum',v_contract,p_nft,r.tx_hash,r.log_index,r.block_number,r.block_timestamp,r.from_address,r.to_address,'blockscout-instance'
 FROM jsonb_populate_recordset(NULL::public.apertum_nft_transfer_cache,p_transfers) r
 ON CONFLICT(chain_key,nft_contract,nft_id,tx_hash,log_index) DO NOTHING;
 IF (SELECT count(*) FROM public.apertum_nft_transfer_cache x WHERE x.chain_key='apertum' AND lower(x.nft_contract)=v_contract AND x.nft_id=p_nft)<>v_count THEN RAISE EXCEPTION 'Transfer cache count changed'; END IF;
 INSERT INTO public.apertum_nft_history_coverage(chain_key,nft_contract,nft_id,is_complete,transfer_count,checked_at,source)
 VALUES('apertum',v_contract,p_nft,true,v_count,p_started,'blockscout-instance')
 ON CONFLICT(chain_key,nft_contract,nft_id) DO UPDATE SET is_complete=true,transfer_count=excluded.transfer_count,
 checked_at=excluded.checked_at,source=excluded.source
 WHERE public.apertum_nft_history_coverage.checked_at<=excluded.checked_at;
 IF NOT EXISTS(SELECT 1 FROM public.apertum_nft_history_coverage h WHERE h.chain_key='apertum' AND h.nft_contract=v_contract AND h.nft_id=p_nft AND h.is_complete AND h.transfer_count=v_count) THEN
  RAISE EXCEPTION 'Concurrent history coverage changed'; END IF;
 IF v_owner_count=0 THEN
  INSERT INTO public.project_nft_ownership(user_id,project_key,chain_key,nft_contract,nft_id,nft_name,wallet_id,
  owned_from_block,owned_to_block,owned_from_at,owned_to_at,is_current,entry_from_address,entry_tx_hash,
  acquisition_kind,acquisition_verified,acquisition_tx_hash)
  VALUES(p_user,'dao1','apertum',v_contract,p_nft,'NFT #'||p_nft::text,p_wallet,
  v_entry.block_number,v_exit.block_number,v_entry.block_timestamp,v_exit.block_timestamp,v_exit.block_number IS NULL,
  v_entry.from_address,v_entry.tx_hash,CASE WHEN v_entry.from_address=v_zero THEN 'mint_to_own_wallet' ELSE 'wallet_receipt_only' END,
  v_entry.from_address=v_zero,v_entry.tx_hash);
  v_inserted:=1;
 END IF;
 IF (SELECT count(*) FROM public.project_nft_ownership o WHERE o.user_id=p_user AND o.wallet_id=p_wallet AND o.project_key='dao1' AND o.chain_key='apertum'
 AND lower(o.nft_contract)=v_contract AND o.nft_id=p_nft AND o.owned_from_block<=c.claim_block AND (o.owned_to_block IS NULL OR o.owned_to_block>=c.claim_block))<>1 THEN
  RAISE EXCEPTION 'Ownership postcondition failed'; END IF;
 RETURN jsonb_build_object('ready',true,'periodsInserted',v_inserted,'transferCount',v_count);
END $fn$;
REVOKE ALL ON FUNCTION public.wallettracking_dao_recover_miner_ownership_1073(uuid,uuid,text,text,bigint,timestamptz,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_recover_miner_ownership_1073(uuid,uuid,text,text,bigint,timestamptz,jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_next_native_claim_candidate(
 p_user uuid,p_wallet uuid,p_retry_blocked boolean DEFAULT false
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_candidate public.dao_reward_claim_candidates%ROWTYPE;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.wallets WHERE id=p_wallet AND user_id=p_user) THEN RAISE EXCEPTION 'Wallet ownership mismatch'; END IF;

 UPDATE public.dao_reward_claim_candidates c
 SET audit_classification='failed_transaction', audit_classified_at=clock_timestamp()
 WHERE c.user_id=p_user AND c.wallet_id=p_wallet
   AND c.project_key='dao1' AND c.chain_key='apertum'
   AND c.audit_classification IS NULL
   AND c.canonical_existing_verified IS DISTINCT FROM true
   AND c.payout_status = 'pending'
   AND c.claim_pipeline_status IS DISTINCT FROM 'completed'
   AND NOT EXISTS (
    SELECT 1 FROM public.project_nft_claims n
    WHERE n.user_id=c.user_id AND n.project_key=c.project_key
      AND n.chain_key=c.chain_key AND lower(n.tx_hash)=lower(c.tx_hash)
   )
   AND NOT EXISTS (
    SELECT 1 FROM public.project_transaction_asset_flows f
    WHERE f.user_id=c.user_id AND f.wallet_id=c.wallet_id
      AND f.project_key=c.project_key AND f.chain_key=c.chain_key
      AND lower(f.tx_hash)=lower(c.tx_hash) AND f.direction='eingang'
   )
   AND (SELECT count(*) FROM public.project_transactions tt
        WHERE tt.user_id=c.user_id AND tt.wallet_id=c.wallet_id
          AND tt.project_key=c.project_key AND tt.chain_key=c.chain_key
          AND lower(tt.tx_hash)=lower(c.tx_hash))=1
   AND EXISTS (
    SELECT 1 FROM public.project_transactions t
    WHERE t.user_id=c.user_id AND t.wallet_id=c.wallet_id
      AND t.project_key=c.project_key AND t.chain_key=c.chain_key
      AND lower(t.tx_hash)=lower(c.tx_hash)
      AND t.block_number=c.claim_block
      AND lower(coalesce(t.status,''))='error'
      AND coalesce(t.claim_reward_aptm,0)=0
      AND coalesce(t.claim_reward_usd,0)=0
   );

 SELECT d.* INTO v_candidate FROM public.dao_reward_claim_candidates d
 WHERE d.user_id=p_user AND d.wallet_id=p_wallet AND d.project_key='dao1' AND d.chain_key='apertum'
   AND d.canonical_existing_verified IS DISTINCT FROM true AND d.audit_classification IS NULL
   AND d.payout_status<>'no_payout_evidence' AND d.claim_pipeline_status<>'completed'
   AND (d.claim_pipeline_status='pending' OR COALESCE(p_retry_blocked,false)
     OR (d.claim_pipeline_status='blocked' AND d.claim_pipeline_reason='assigned-miner-history-proof-open'
       AND d.ownership_auto_attempted_at IS NULL
       AND d.status='ownership_verified' AND d.proof_reason='prior-transfer-recipient'
       AND lower(d.nft_contract)='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d'
       AND d.nft_id IS NOT NULL AND d.payout_status='verified' AND d.payout_token_address='native')
     OR (d.claim_pipeline_status='blocked' AND d.claim_pipeline_reason='canonical-price-missing'
       AND d.price_auto_attempted_at IS NULL)
     OR d.claim_pipeline_checked_at IS NULL OR d.claim_pipeline_checked_at<now()-interval '24 hours'
     OR (d.claim_pipeline_status='blocked' AND d.claim_pipeline_reason='ownership-or-bot-assignment-open'
       AND d.status='ownership_verified' AND d.proof_reason='prior-transfer-recipient'
       AND lower(d.nft_contract)='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d'
       AND d.nft_id IS NOT NULL AND d.payout_status='verified' AND d.payout_token_address='native'))
   AND EXISTS(SELECT 1 FROM public.project_transactions t WHERE t.user_id=p_user AND t.wallet_id=p_wallet
     AND t.project_key='dao1' AND t.chain_key='apertum' AND t.tx_hash=d.tx_hash
     AND lower(coalesce(t.status,'')) IN ('ok','success')
     AND t.block_number=d.claim_block
     AND lower(t.selector) IN ('0x86bb8f37','0x19da4078') AND COALESCE(t.claim_reward_aptm,0)=0 AND COALESCE(t.claim_reward_usd,0)=0)
   AND NOT EXISTS(SELECT 1 FROM public.project_nft_claims n WHERE n.user_id=p_user AND n.wallet_id=p_wallet
     AND n.project_key='dao1' AND n.chain_key='apertum' AND n.tx_hash=d.tx_hash)
 ORDER BY CASE WHEN d.claim_pipeline_status='pending' THEN 0 ELSE 1 END,
   d.claim_pipeline_checked_at NULLS FIRST,d.claim_block,d.tx_hash LIMIT 1;

 IF NOT FOUND THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('tx_hash',v_candidate.tx_hash,'claim_block',v_candidate.claim_block,
  'status',v_candidate.status,'nft_contract',v_candidate.nft_contract,
  'nft_id',v_candidate.nft_id::text,'payout_status',v_candidate.payout_status,
  'payout_checked_at',v_candidate.payout_checked_at,'proof_reason',v_candidate.proof_reason,
  'claim_pipeline_reason',v_candidate.claim_pipeline_reason);
END $fn$;

REVOKE ALL ON FUNCTION public.wallettracking_dao_next_native_claim_candidate(uuid,uuid,boolean)
 FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_next_native_claim_candidate(uuid,uuid,boolean)
 TO service_role;


COMMIT;
