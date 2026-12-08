-- One separate script. No permanent changes. Authenticated own read, foreign read empty, service-only writes.
BEGIN;
DO $$
DECLARE u uuid; w uuid; foreign_wallet uuid;
BEGIN
 SELECT user_id,wallet_id INTO STRICT u,w FROM public.wallet_current_chain_1077 LIMIT 1;
 SELECT wallet_id INTO STRICT foreign_wallet FROM public.wallet_current_chain_1077 WHERE user_id<>u LIMIT 1;
 PERFORM set_config('wt1077.wallet',w::text,true);PERFORM set_config('wt1077.foreign_wallet',foreign_wallet::text,true);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);PERFORM set_config('request.jwt.claim.role','authenticated',true);
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
BEGIN
 IF jsonb_array_length(public.wallettracking_current_balances_1077(current_setting('wt1077.wallet')::uuid))=0 THEN RAISE EXCEPTION 'Own read failed'; END IF;
 IF public.wallettracking_current_balances_1077(current_setting('wt1077.foreign_wallet')::uuid)<>'[]'::jsonb THEN RAISE EXCEPTION 'Foreign read leaked'; END IF;
 BEGIN
  PERFORM public.wallettracking_balance_acquire_1077(auth.uid(),current_setting('wt1077.wallet')::uuid,'sol');
  RAISE EXCEPTION 'User can acquire service lease' USING ERRCODE='XX000';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM 1 FROM public.wallet_current_chain_1077 LIMIT 1;
  RAISE EXCEPTION 'Direct table read allowed' USING ERRCODE='XX000';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 RAISE NOTICE 'PASS: own read/foreign scope/service-only write';
END $$;
ROLLBACK;
