-- Outside night window, no worker running. One script, transaction rolled back.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $$
DECLARE u uuid; w uuid; c text; t uuid; old jsonb; new_items jsonb; initial_history text; initial_proof text; others text; after_others text; ts timestamptz; new_t uuid;
BEGIN
 SELECT user_id,wallet_id,chain,payload INTO STRICT u,w,c,old FROM public.wallet_current_chain_1077 WHERE payload IS NOT NULL ORDER BY wallet_id,chain LIMIT 1;
 PERFORM set_config('request.jwt.claim.role','service_role',true);
 PERFORM set_config('request.jwt.claims','{"role":"service_role"}',true);
 SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) INTO initial_history FROM public.wallet_daily_balance_history x;
 SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) INTO initial_proof FROM public.wallet_daily_refresh_completed x;
 SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) INTO others FROM public.wallet_current_chain_1077 x WHERE (x.user_id,x.wallet_id,x.chain)<>(u,w,c);
 t:=public.wallettracking_balance_acquire_1077(u,w,c);
 IF t IS NULL THEN RAISE EXCEPTION 'Lease unavailable; run outside night job'; END IF;
 IF public.wallettracking_balance_acquire_1077(u,w,c) IS NOT NULL THEN RAISE EXCEPTION 'Parallel lease accepted'; END IF;
 SELECT refreshed_at INTO ts FROM public.wallet_current_chain_1077 WHERE (user_id,wallet_id,chain)=(u,w,c);
 PERFORM public.wallettracking_balance_publish_1077(u,w,t,c,NULL,'synthetic provider failure');
 IF NOT EXISTS(SELECT 1 FROM public.wallet_current_chain_1077 WHERE (user_id,wallet_id,chain)=(u,w,c) AND payload=old AND refreshed_at=ts AND last_error='synthetic provider failure') THEN RAISE EXCEPTION 'Failure mutated previous data'; END IF;
 BEGIN
  PERFORM public.wallettracking_balance_publish_1077(u,w,t,c,'[]'::jsonb,NULL);
  RAISE EXCEPTION 'Empty invalid result accepted' USING ERRCODE='XX000';
 EXCEPTION WHEN raise_exception THEN NULL; END;
 SELECT jsonb_agg(i||'{"amount":0}'::jsonb) INTO new_items FROM jsonb_array_elements(old) i WHERE i->>'is_native'='true';
 ts:=public.wallettracking_balance_publish_1077(u,w,t,c,new_items,NULL);
 IF NOT EXISTS(SELECT 1 FROM public.wallet_current_chain_1077 WHERE (user_id,wallet_id,chain)=(u,w,c) AND payload=new_items AND refreshed_at=ts AND last_error IS NULL) THEN RAISE EXCEPTION 'Confirmed zero not committed'; END IF;
 PERFORM public.wallettracking_balance_release_1077(u,w,t);
 new_t:=public.wallettracking_balance_acquire_1077(u,w,c);
 IF new_t IS NULL OR new_t=t THEN RAISE EXCEPTION 'New lease missing'; END IF;
 BEGIN
  PERFORM public.wallettracking_balance_publish_1077(u,w,t,c,old,NULL);
  RAISE EXCEPTION 'Old fencing token accepted' USING ERRCODE='XX000';
 EXCEPTION WHEN raise_exception THEN NULL; END;
 PERFORM public.wallettracking_balance_release_1077(u,w,t);
 IF NOT EXISTS(SELECT 1 FROM public.wallet_balance_lease_1077 WHERE token=new_t) THEN RAISE EXCEPTION 'Old token released newer lease'; END IF;
 SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) INTO after_others FROM public.wallet_current_chain_1077 x WHERE (x.user_id,x.wallet_id,x.chain)<>(u,w,c);
 IF others IS DISTINCT FROM after_others THEN RAISE EXCEPTION 'Other holdings mutated'; END IF;
 IF initial_history IS DISTINCT FROM (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_balance_history x) OR initial_proof IS DISTINCT FROM (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_refresh_completed x) THEN RAISE EXCEPTION 'History or proof mutated'; END IF;
 PERFORM public.wallettracking_balance_release_1077(u,w,new_t);
 RAISE NOTICE 'PASS: failure/zero/fence/independent scope/history';
END $$;
ROLLBACK;
