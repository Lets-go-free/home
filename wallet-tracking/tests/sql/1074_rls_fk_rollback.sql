-- After postcheck. Run as privileged SQL editor session, with DAO jobs off.
-- Uses existing data only in rolled-back subtransactions. No persistent changes.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $setup$
DECLARE u uuid; other_wallet uuid; other_user uuid; other_snapshot uuid; own_id bigint; claim_id bigint;
BEGIN
 SELECT o.user_id,o.id INTO STRICT u,own_id FROM public.project_nft_ownership o
 WHERE EXISTS(SELECT 1 FROM public.snapshot_items i WHERE i.user_id=o.user_id)
 AND EXISTS(SELECT 1 FROM public.project_nft_claims c WHERE c.user_id=o.user_id)
 AND EXISTS(SELECT 1 FROM public.wallets w WHERE w.user_id<>o.user_id
  AND EXISTS(SELECT 1 FROM public.project_nft_ownership f WHERE f.user_id=w.user_id)
  AND EXISTS(SELECT 1 FROM public.project_nft_claims f WHERE f.user_id=w.user_id)
  AND EXISTS(SELECT 1 FROM public.snapshot_items f WHERE f.user_id=w.user_id))
 ORDER BY o.id LIMIT 1;
 SELECT w.id,w.user_id INTO STRICT other_wallet,other_user FROM public.wallets w WHERE w.user_id<>u
 AND EXISTS(SELECT 1 FROM public.project_nft_ownership f WHERE f.user_id=w.user_id)
 AND EXISTS(SELECT 1 FROM public.project_nft_claims f WHERE f.user_id=w.user_id)
 AND EXISTS(SELECT 1 FROM public.snapshot_items f WHERE f.user_id=w.user_id)
 ORDER BY w.id LIMIT 1;
 SELECT s.id INTO STRICT other_snapshot FROM public.snapshots s WHERE s.user_id=other_user ORDER BY s.id LIMIT 1;
 SELECT c.id INTO STRICT claim_id FROM public.project_nft_claims c WHERE c.user_id=u ORDER BY c.id LIMIT 1;
 PERFORM set_config('wt1074.own_id',own_id::text,true);
 PERFORM set_config('wt1074.claim_id',claim_id::text,true);
 PERFORM set_config('wt1074.other_wallet',other_wallet::text,true);
 PERFORM set_config('wt1074.other_user',other_user::text,true);
 PERFORM set_config('wt1074.other_snapshot',other_snapshot::text,true);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 PERFORM set_config('request.jwt.claim.role','authenticated',true);
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
END $setup$;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE own_id bigint:=current_setting('wt1074.own_id')::bigint;
 claim_id bigint:=current_setting('wt1074.claim_id')::bigint;
 other_wallet uuid:=current_setting('wt1074.other_wallet')::uuid;
 other_user uuid:=current_setting('wt1074.other_user')::uuid;
 other_snapshot uuid:=current_setting('wt1074.other_snapshot')::uuid;
 item_id uuid;
BEGIN
 IF auth.uid() IS NULL OR auth.role()<>'authenticated' THEN RAISE EXCEPTION 'JWT context not active'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.project_nft_ownership WHERE id=own_id) THEN RAISE EXCEPTION 'Own row not visible'; END IF;
 IF EXISTS(SELECT 1 FROM public.project_nft_ownership WHERE user_id=other_user)
 OR EXISTS(SELECT 1 FROM public.project_nft_claims WHERE user_id=other_user)
 OR EXISTS(SELECT 1 FROM public.snapshot_items WHERE user_id=other_user) THEN RAISE EXCEPTION 'Foreign data visible'; END IF;
 BEGIN
  UPDATE public.project_nft_ownership SET wallet_id=other_wallet WHERE id=own_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Own ownership row not updatable'; END IF;
  RAISE EXCEPTION 'Foreign ownership wallet accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 BEGIN
  UPDATE public.project_nft_claims SET wallet_id=other_wallet WHERE id=claim_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Own claim not updatable'; END IF;
  RAISE EXCEPTION 'Foreign claim wallet accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 SELECT i.id INTO STRICT item_id FROM public.snapshot_items i WHERE i.user_id=auth.uid() ORDER BY i.id LIMIT 1;
 BEGIN
  UPDATE public.snapshot_items SET snapshot_id=other_snapshot WHERE id=item_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Own snapshot item not updatable'; END IF;
  RAISE EXCEPTION 'Foreign snapshot accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 BEGIN
  UPDATE public.project_nft_ownership SET user_id=other_user WHERE id=own_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Own ownership row not updatable'; END IF;
  RAISE EXCEPTION 'Foreign user accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $test$;
SELECT 'PASS' AS rls_fk_negativtest;
ROLLBACK;
