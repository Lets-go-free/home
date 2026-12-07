-- 10.74: NFT integrity, scope consistency across all 25 reviewed UUID wallet tables.
-- One transaction; any changed repair target, invalid pre-existing data or DDL failure aborts all changes.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='120s';
SET LOCAL search_path=pg_catalog,public,extensions;
DO $guard$
BEGIN
 IF current_setting('server_version_num')::integer<150000 THEN
  RAISE EXCEPTION '10.74 requires PostgreSQL 15+ (NULLS NOT DISTINCT)';
 END IF;
 IF NOT pg_try_advisory_xact_lock(1063,899) THEN
  RAISE EXCEPTION 'DAO reservation lock busy';
 END IF;
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobid IN (13,17,18) AND active) THEN
  RAISE EXCEPTION 'Pause DAO schedulers before 10.74 migration';
 END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>clock_timestamp())
 OR EXISTS (SELECT 1 FROM net.http_request_queue WHERE url LIKE '%/dao-reward-refresh%') THEN
  RAISE EXCEPTION 'DAO processing not idle';
 END IF;
END $guard$;
-- btree_gist supplies equality operators for scalar columns in the range exclusion.
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;
-- Lock before checking the repair targets; never delete an altered or unverified row.
LOCK TABLE public.project_nft_ownership IN ACCESS EXCLUSIVE MODE;
-- Recheck the dependency audit under lock. Do not cascade an audited repair into new references/triggers.
DO $dependencies$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype='f' AND confrelid='public.project_nft_ownership'::regclass)
 OR EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.project_nft_ownership'::regclass AND NOT tgisinternal AND tgenabled<>'D') THEN
  RAISE EXCEPTION 'Ownership dependencies changed since audit';
 END IF;
END $dependencies$;
DO $repair$
DECLARE p record; v_deleted integer;
BEGIN
 FOR p IN SELECT * FROM (VALUES
   (1834::bigint,1837::bigint,58801::bigint,740716::bigint,15206133::bigint,'2026-11-01T08:58:00.579467Z'::timestamptz,'2026-11-01T08:58:00.630071Z'::timestamptz),
   (1838,1839,120469,1732950,15206171,'2026-11-01T08:58:00.70702Z','2026-11-01T08:58:00.723965Z'),
   (1841,1842,120470,1732950,15206107,'2026-11-01T08:58:00.943379Z','2026-11-01T08:58:00.947468Z')) AS x(keep_id,drop_id,nft_id,from_block,to_block,created_a,created_b)
 LOOP
  IF NOT EXISTS (SELECT 1 FROM public.project_nft_ownership a JOIN public.project_nft_ownership b ON b.id=p.drop_id
    WHERE a.id=p.keep_id AND a.project_key='dao1' AND a.chain_key='apertum'
      AND EXISTS (SELECT 1 FROM public.wallets w WHERE w.id=a.wallet_id AND w.user_id=a.user_id)
      AND lower(a.nft_contract)='0xa1b761890c36e356f49f9df8d495fcffa76857ad' AND a.nft_id=p.nft_id
      AND a.owned_from_block=p.from_block AND a.owned_to_block=p.to_block AND NOT a.is_current
      AND a.acquisition_kind='mint_to_own_wallet' AND a.acquisition_verified
      AND a.created_at=p.created_a AND b.created_at=p.created_b AND a.created_at<b.created_at
      AND (to_jsonb(a)-'id'-'created_at')=(to_jsonb(b)-'id'-'created_at')) THEN
   RAISE EXCEPTION 'Repair target changed: % / %; no changes applied',p.keep_id,p.drop_id;
  END IF;
  DELETE FROM public.project_nft_ownership WHERE id=p.drop_id;
  GET DIAGNOSTICS v_deleted=ROW_COUNT;
  IF v_deleted<>1 THEN RAISE EXCEPTION 'Unexpected duplicate delete count'; END IF;
 END LOOP;
END $repair$;
-- Parent keys: retain original PKs. Composite references prevent cross-user wallet/snapshot IDs.
ALTER TABLE public.wallets ADD CONSTRAINT wallets_user_id_id_1074_key UNIQUE(user_id,id);
ALTER TABLE public.snapshots ADD CONSTRAINT snapshots_user_id_id_1074_key UNIQUE(user_id,id);
ALTER TABLE public.dao_bot_claim_reviews ADD CONSTRAINT dao_bot_claim_reviews_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.dao_reward_claim_candidates ADD CONSTRAINT dao_reward_claim_candidates_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.lp_history_events ADD CONSTRAINT lp_history_events_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.lp_position_cache ADD CONSTRAINT lp_position_cache_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_miners ADD CONSTRAINT project_miners_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_nft_claims ADD CONSTRAINT project_nft_claims_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_nft_ownership ADD CONSTRAINT project_nft_ownership_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_scan_state ADD CONSTRAINT project_scan_state_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_transaction_asset_flows ADD CONSTRAINT project_transaction_asset_flows_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.project_transactions ADD CONSTRAINT project_transactions_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.snapshot_items ADD CONSTRAINT snapshot_items_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.tln_vow_member_rewards ADD CONSTRAINT tln_vow_member_rewards_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_bonus_claims ADD CONSTRAINT tln_vow_reward_bonus_claims_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_delta_stage ADD CONSTRAINT tln_vow_reward_delta_stage_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_direct_claims ADD CONSTRAINT tln_vow_reward_direct_claims_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_indirect_claims ADD CONSTRAINT tln_vow_reward_indirect_claims_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_receipt_stage ADD CONSTRAINT tln_vow_reward_receipt_stage_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_reward_referral_claims ADD CONSTRAINT tln_vow_reward_referral_claims_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_vow_staking_scan_cache ADD CONSTRAINT tln_vow_staking_scan_cache_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.tln_vow_wallet_relevance_1032 ADD CONSTRAINT tln_vow_wallet_relevance_1032_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.tln_wallet_identity_cache ADD CONSTRAINT tln_wallet_identity_cache_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.wallet_daily_refresh_attempts ADD CONSTRAINT wallet_daily_refresh_attempts_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.wallet_daily_refresh_cache ADD CONSTRAINT wallet_daily_refresh_cache_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.wallet_reward_refresh_attempts ADD CONSTRAINT wallet_reward_refresh_attempts_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.year_end_positions ADD CONSTRAINT year_end_positions_wallet_scope_1074_fk FOREIGN KEY (user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE NO ACTION NOT VALID;
ALTER TABLE public.snapshot_items ADD CONSTRAINT snapshot_items_snapshot_scope_1074_fk FOREIGN KEY (user_id,snapshot_id) REFERENCES public.snapshots(user_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.dao_bot_claim_reviews VALIDATE CONSTRAINT dao_bot_claim_reviews_wallet_scope_1074_fk;
ALTER TABLE public.dao_reward_claim_candidates VALIDATE CONSTRAINT dao_reward_claim_candidates_wallet_scope_1074_fk;
ALTER TABLE public.lp_history_events VALIDATE CONSTRAINT lp_history_events_wallet_scope_1074_fk;
ALTER TABLE public.lp_position_cache VALIDATE CONSTRAINT lp_position_cache_wallet_scope_1074_fk;
ALTER TABLE public.project_miners VALIDATE CONSTRAINT project_miners_wallet_scope_1074_fk;
ALTER TABLE public.project_nft_claims VALIDATE CONSTRAINT project_nft_claims_wallet_scope_1074_fk;
ALTER TABLE public.project_nft_ownership VALIDATE CONSTRAINT project_nft_ownership_wallet_scope_1074_fk;
ALTER TABLE public.project_scan_state VALIDATE CONSTRAINT project_scan_state_wallet_scope_1074_fk;
ALTER TABLE public.project_transaction_asset_flows VALIDATE CONSTRAINT project_transaction_asset_flows_wallet_scope_1074_fk;
ALTER TABLE public.project_transactions VALIDATE CONSTRAINT project_transactions_wallet_scope_1074_fk;
ALTER TABLE public.snapshot_items VALIDATE CONSTRAINT snapshot_items_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_member_rewards VALIDATE CONSTRAINT tln_vow_member_rewards_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_bonus_claims VALIDATE CONSTRAINT tln_vow_reward_bonus_claims_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_delta_stage VALIDATE CONSTRAINT tln_vow_reward_delta_stage_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_direct_claims VALIDATE CONSTRAINT tln_vow_reward_direct_claims_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_indirect_claims VALIDATE CONSTRAINT tln_vow_reward_indirect_claims_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_receipt_stage VALIDATE CONSTRAINT tln_vow_reward_receipt_stage_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_reward_referral_claims VALIDATE CONSTRAINT tln_vow_reward_referral_claims_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_staking_scan_cache VALIDATE CONSTRAINT tln_vow_staking_scan_cache_wallet_scope_1074_fk;
ALTER TABLE public.tln_vow_wallet_relevance_1032 VALIDATE CONSTRAINT tln_vow_wallet_relevance_1032_wallet_scope_1074_fk;
ALTER TABLE public.tln_wallet_identity_cache VALIDATE CONSTRAINT tln_wallet_identity_cache_wallet_scope_1074_fk;
ALTER TABLE public.wallet_daily_refresh_attempts VALIDATE CONSTRAINT wallet_daily_refresh_attempts_wallet_scope_1074_fk;
ALTER TABLE public.wallet_daily_refresh_cache VALIDATE CONSTRAINT wallet_daily_refresh_cache_wallet_scope_1074_fk;
ALTER TABLE public.wallet_reward_refresh_attempts VALIDATE CONSTRAINT wallet_reward_refresh_attempts_wallet_scope_1074_fk;
ALTER TABLE public.year_end_positions VALIDATE CONSTRAINT year_end_positions_wallet_scope_1074_fk;
ALTER TABLE public.snapshot_items VALIDATE CONSTRAINT snapshot_items_snapshot_scope_1074_fk;
-- MATCH SIMPLE preserves optional wallet references; never allow a non-null reference with a null user.
DO $scope$
DECLARE r record;
BEGIN
 FOR r IN SELECT c.relname,k.conname FROM pg_constraint k
  JOIN pg_class c ON c.oid=k.conrelid
  JOIN pg_namespace n ON n.oid=c.relnamespace
  JOIN pg_attribute a ON a.attrelid=c.oid AND a.attname='user_id' AND NOT a.attisdropped
  WHERE n.nspname='public' AND k.contype='f' AND k.conname= c.relname||'_wallet_scope_1074_fk'
    AND NOT a.attnotnull
 LOOP
  EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (wallet_id IS NULL OR user_id IS NOT NULL)',r.relname,r.relname||'_wallet_user_1074_chk');
 END LOOP;
 IF EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='public.snapshot_items'::regclass AND attname='user_id' AND NOT attnotnull) THEN
  ALTER TABLE public.snapshot_items ADD CONSTRAINT snapshot_items_snapshot_user_1074_chk CHECK (snapshot_id IS NULL OR user_id IS NOT NULL);
 END IF;
END $scope$;

-- NULL historical evidence is not fabricated. A non-empty proven block interval is [start,end).
-- Adjacent periods share a transition block; the existing miner finalizer separately rejects same-block ambiguity.
ALTER TABLE public.project_nft_ownership ADD CONSTRAINT nft_ownership_valid_blocks_1074 CHECK (
 (owned_from_block IS NULL OR owned_from_block>0) AND (owned_to_block IS NULL OR owned_to_block>0)
 AND (owned_from_block IS NULL OR owned_to_block IS NULL OR owned_from_block<=owned_to_block)
 AND (NOT is_current OR owned_to_block IS NULL)
);
-- Zero-width periods with distinct entry TXs can coexist; identical/ambiguous ones cannot.
CREATE UNIQUE INDEX nft_ownership_period_1074_uidx ON public.project_nft_ownership
 (user_id,project_key,chain_key,lower(nft_contract),nft_id,wallet_id,owned_from_block,owned_to_block,is_current,
  (CASE WHEN owned_from_block=owned_to_block THEN lower(entry_tx_hash) ELSE NULL END)) NULLS NOT DISTINCT;
CREATE UNIQUE INDEX nft_ownership_current_1074_uidx ON public.project_nft_ownership
 (user_id,project_key,chain_key,lower(nft_contract),nft_id) WHERE is_current;
ALTER TABLE public.project_nft_ownership ADD CONSTRAINT nft_ownership_no_overlap_1074
 EXCLUDE USING gist (user_id WITH =,project_key WITH =,chain_key WITH =,(lower(nft_contract)) WITH =,nft_id WITH =,
  (int8range(owned_from_block,owned_to_block,'[)')) WITH &&)
 WHERE (owned_from_block IS NOT NULL AND (owned_to_block IS NOT NULL OR is_current));
-- Existing RPC name/signature and grants preserved, so an older browser is still protected.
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
 -- Reject invalid batches before the old periods are touched. Unknown historical
 -- starts remain unknown; zero-width periods and shared transition blocks are legal.
 IF EXISTS (
  SELECT 1 FROM jsonb_populate_recordset(NULL::public.project_nft_ownership,p_periods) r
  GROUP BY r.wallet_id,r.owned_from_block,r.owned_to_block,r.is_current,
   CASE WHEN r.owned_from_block=r.owned_to_block THEN lower(r.entry_tx_hash) ELSE NULL END
  HAVING count(*)>1
 ) THEN RAISE EXCEPTION 'Duplicate ownership period' USING ERRCODE='23505'; END IF;
 IF (SELECT count(*) FROM jsonb_populate_recordset(NULL::public.project_nft_ownership,p_periods) r WHERE r.is_current)>1 THEN
  RAISE EXCEPTION 'Multiple current ownership periods' USING ERRCODE='23505'; END IF;
 IF EXISTS (
  WITH periods AS (
   SELECT row_number() OVER () AS position,r.*
   FROM jsonb_populate_recordset(NULL::public.project_nft_ownership,p_periods) r
  )
  SELECT 1 FROM periods a JOIN periods b ON a.position<b.position
  WHERE a.owned_from_block IS NOT NULL AND b.owned_from_block IS NOT NULL
    AND (a.owned_to_block IS NOT NULL OR a.is_current)
    AND (b.owned_to_block IS NOT NULL OR b.is_current)
    AND int8range(a.owned_from_block,a.owned_to_block,'[)') && int8range(b.owned_from_block,b.owned_to_block,'[)')
 ) THEN RAISE EXCEPTION 'Overlapping ownership periods' USING ERRCODE='23P01'; END IF;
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

-- No reward, price, snapshot, queue, Cron, or secret update in this migration.
COMMIT;
