-- Read-only after migrations. No claims/attempts modified; today's failed attempts remain evidence.
SELECT
 (SELECT count(*) FROM public.wallets) AS wallets,
 (SELECT count(*) FROM public.wallets w WHERE wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)) AS dao_kandidaten,
 (SELECT active FROM cron.job WHERE jobname='dao-reward-daily-1m') AS dao_job_aktiv,
 (SELECT position('wallettracking_internal.dao_evm_candidate_1078(' IN command)>0 FROM cron.job WHERE jobname='dao-reward-daily-1m') AS dao_predikat_neu,
 (SELECT count(*) FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>now()) AS aktive_dao_leases,
 (SELECT count(*) FROM public.wallet_current_chain_1077) AS chain_bestaende,
 (SELECT count(*) FROM public.historical_dex_pair_state_cache WHERE evidence_version<>0) AS neue_pair_nachweise,
 has_function_privilege('authenticated','public.wallettracking_balance_revision_1078()','EXECUTE') AS user_revision_read,
 has_function_privilege('anon','public.wallettracking_balance_revision_1078()','EXECUTE') AS anon_revision_read,
 has_function_privilege('authenticated','public.wallettracking_dao_reward_claim_v2(date)','EXECUTE') AS user_dao_claim,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(h)::text),'' ORDER BY h.user_id,h.sample_day),'')) FROM public.wallet_daily_balance_history h) AS historie_fingerprint,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(c)::text),'' ORDER BY c.user_id,c.wallet_id),'')) FROM public.wallet_daily_refresh_cache c) AS cache_fingerprint,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(c)::text),'' ORDER BY c.user_id,c.scan_day),'')) FROM public.wallet_daily_refresh_completed c) AS abschluss_fingerprint;
