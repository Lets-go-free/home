-- STAGING ONLY: intentionally inject a CHECK failure after the RPC delete.
-- Takes an exclusive table lock for this transaction. Do not run against production.
BEGIN;
SET LOCAL lock_timeout='3s';
ALTER TABLE public.project_nft_ownership ADD CONSTRAINT wt1074_test_fail_after_delete
 CHECK (nft_id<>9223372036854769999 OR nft_name IS DISTINCT FROM 'WT1074 injected failure') NOT VALID;
DO $setup$
DECLARE u uuid; w uuid;
BEGIN
 SELECT x.user_id,x.id INTO STRICT u,w FROM public.wallets x ORDER BY x.id LIMIT 1;
 IF EXISTS(SELECT 1 FROM public.project_nft_ownership WHERE nft_id=9223372036854769999) THEN RAISE EXCEPTION 'Synthetic scope already exists'; END IF;
 PERFORM set_config('wt1074.wallet',w::text,true);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 PERFORM set_config('request.jwt.claim.role','authenticated',true);
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
END $setup$;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE u uuid:=auth.uid(); w uuid:=current_setting('wt1074.wallet')::uuid;
 c text:='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d'; n bigint:=9223372036854769999;
 p jsonb; fp text; cnt integer; constraint_hit text;
BEGIN
 p:=jsonb_build_object('user_id',u,'project_key','dao1','chain_key','apertum','nft_contract',c,'nft_id',n,'nft_name','WT1074 staging control','wallet_id',w,'owned_from_block',10,'owned_to_block',20,'is_current',false,'acquisition_verified',false);
 cnt:=public.wallettracking_dao_replace_ownership_1073(c,n,public.wallettracking_dao_ownership_snapshot_1073(c,n),jsonb_build_array(p));
 IF cnt<>1 THEN RAISE EXCEPTION 'Control row insert failed'; END IF;
 fp:=public.wallettracking_dao_ownership_snapshot_1073(c,n);
 BEGIN
  PERFORM public.wallettracking_dao_replace_ownership_1073(c,n,fp,jsonb_build_array(p||jsonb_build_object('nft_name','WT1074 injected failure')));
  RAISE EXCEPTION 'Injected post-delete failure did not happen';
 EXCEPTION WHEN check_violation THEN
  GET STACKED DIAGNOSTICS constraint_hit=CONSTRAINT_NAME;
  IF constraint_hit IS DISTINCT FROM 'wt1074_test_fail_after_delete' THEN RAISE; END IF;
 END;
 IF public.wallettracking_dao_ownership_snapshot_1073(c,n) IS DISTINCT FROM fp THEN RAISE EXCEPTION 'Old row lost after insert failure'; END IF;
END $test$;
SELECT 'PASS' AS post_delete_insert_rollback;
ROLLBACK;
