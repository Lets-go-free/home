-- Read-only after migration. Compare history and proof fingerprints to precheck (no other jobs).
SELECT (SELECT count(*) FROM public.wallet_current_chain_1077) AS chain_bestaende,
 (SELECT count(DISTINCT wallet_id) FROM public.wallet_current_chain_1077 WHERE refreshed_at IS NOT NULL) AS wallets_mit_bestaenden,
 (SELECT count(*) FROM public.wallet_current_chain_1077 c WHERE (SELECT count(*) FROM jsonb_array_elements(c.payload) i WHERE i->>'is_native'='true')<>1 AND c.payload IS NOT NULL) AS unvollstaendig,
 (SELECT count(*) FROM public.wallet_current_chain_1077 c JOIN public.wallet_daily_refresh_cache d USING(user_id,wallet_id) WHERE c.source='legacy-daily' AND c.refreshed_at IS DISTINCT FROM d.updated_at) AS zeitfehler_seed,
 (SELECT count(*) FROM public.wallet_balance_lease_1077 WHERE expires_at>now()) AS aktive_leases,
 has_function_privilege('authenticated','public.wallettracking_current_balances_1077(uuid)','EXECUTE') AS user_read,
 has_function_privilege('anon','public.wallettracking_current_balances_1077(uuid)','EXECUTE') AS anon_read,
 has_function_privilege('authenticated','public.wallettracking_balance_publish_1077(uuid,uuid,uuid,text,jsonb,text)','EXECUTE') AS user_write,
 has_function_privilege('authenticated','public.wallettracking_replace_own_automated_snapshot(jsonb)','EXECUTE') AS alter_browser_write,
 has_function_privilege('service_role','public.wallettracking_daily_claim(date)','EXECUTE') AS alter_cron_claim,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_balance_history x) AS historie_fingerprint,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_refresh_completed x) AS abschluss_fingerprint,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_refresh_cache x) AS tagescache_fingerprint;
