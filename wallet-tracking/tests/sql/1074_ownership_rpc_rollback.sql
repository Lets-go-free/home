-- Separate test after FK/RLS test. Synthetic NFT scope; all rows rolled back.
-- Positive RPC inserts use identity sequences: harmless sequence gaps may remain.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $setup$
DECLARE u uuid; w uuid; n bigint:=9223372036854770000;
BEGIN
 SELECT x.user_id,x.id INTO STRICT u,w FROM public.wallets x ORDER BY x.id LIMIT 1;
 IF EXISTS(SELECT 1 FROM public.project_nft_ownership WHERE nft_id=n) THEN RAISE EXCEPTION 'Synthetic scope already exists'; END IF;
 PERFORM set_config('wt1074.wallet',w::text,true);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 PERFORM set_config('request.jwt.claim.role','authenticated',true);
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
END $setup$;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE u uuid:=auth.uid(); w uuid:=current_setting('wt1074.wallet')::uuid;
 c text:='0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d'; n bigint:=9223372036854770000;
 p jsonb; q jsonb; live jsonb; fp text; initial_fp text; cnt integer;
BEGIN
 p:=jsonb_build_object('user_id',u,'project_key','dao1','chain_key','apertum','nft_contract',c,'nft_id',n,'nft_name','10.74 rollback test','wallet_id',w,'owned_from_block',10,'owned_to_block',20,'is_current',false,'acquisition_verified',false);
 q:=p||jsonb_build_object('owned_from_block',20,'owned_to_block',NULL,'is_current',true);
 live:=jsonb_build_array(p,q);
 initial_fp:=public.wallettracking_dao_ownership_snapshot_1073(c,n);
 cnt:=public.wallettracking_dao_replace_ownership_1073(c,n,initial_fp,live);
 IF cnt<>2 THEN RAISE EXCEPTION 'Initial legal replacement failed'; END IF;
 fp:=public.wallettracking_dao_ownership_snapshot_1073(c,n);
 BEGIN
  PERFORM public.wallettracking_dao_replace_ownership_1073(c,n,fp,jsonb_build_array(p,p));
  RAISE EXCEPTION 'Duplicate batch accepted';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 BEGIN
  PERFORM public.wallettracking_dao_replace_ownership_1073(c,n,fp,jsonb_build_array(p,q||jsonb_build_object('owned_from_block',15)));
  RAISE EXCEPTION 'Overlapping batch accepted';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 BEGIN
  PERFORM public.wallettracking_dao_replace_ownership_1073(c,n,fp,jsonb_build_array(q,q||jsonb_build_object('owned_from_block',NULL)));
  RAISE EXCEPTION 'Two current periods accepted';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 BEGIN
  PERFORM public.wallettracking_dao_replace_ownership_1073(c,n,initial_fp,live);
  RAISE EXCEPTION 'Stale fingerprint accepted';
 EXCEPTION WHEN serialization_failure THEN NULL; END;
 -- Direct DML must not bypass the constraints.
 BEGIN
  INSERT INTO public.project_nft_ownership(user_id,project_key,chain_key,nft_contract,nft_id,wallet_id,owned_from_block,owned_to_block,is_current)
  VALUES(u,'dao1','apertum',c,n,w,15,19,false);
  RAISE EXCEPTION 'Direct overlapping insert accepted';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 BEGIN
  INSERT INTO public.project_nft_ownership(user_id,project_key,chain_key,nft_contract,nft_id,wallet_id,owned_from_block,owned_to_block,is_current)
  VALUES(u,'dao1','apertum',c,n,w,10,20,false);
  RAISE EXCEPTION 'Direct duplicate insert accepted';
 EXCEPTION WHEN unique_violation OR exclusion_violation THEN NULL; END;
 IF public.wallettracking_dao_ownership_snapshot_1073(c,n) IS DISTINCT FROM fp THEN RAISE EXCEPTION 'Negative test changed ownership'; END IF;
 -- Repeated valid refresh with a new CAS fingerprint: still exactly two rows.
 cnt:=public.wallettracking_dao_replace_ownership_1073(c,n,fp,live);
 IF cnt<>2 OR (SELECT count(*) FROM public.project_nft_ownership WHERE user_id=u AND nft_contract=c AND nft_id=n)<>2 THEN
  RAISE EXCEPTION 'Repeated replacement not consistent';
 END IF;
END $test$;
SELECT 'PASS' AS ownership_rpc_negativtest;
ROLLBACK;
