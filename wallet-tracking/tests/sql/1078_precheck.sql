-- Script 1; read-only. Save result separately before each release.
SELECT
 (SELECT count(*) FROM public.wallets) AS wallets,
 (SELECT count(DISTINCT user_id) FROM public.wallets) AS benutzer,
 (SELECT count(*) FROM public.wallets WHERE evm_address_ciphertext ~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' AND encryption_version=1 AND key_version=1) AS verschluesselt_leere_evm_felder,
 (SELECT count(*) FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>now()) AS aktive_dao_leases,
 (SELECT count(*) FROM public.wallet_balance_lease_1077 WHERE expires_at>now()) AS aktive_bestands_leases,
 (SELECT count(*) FROM cron.job WHERE jobname='dao-reward-daily-1m') AS dao_job_anzahl,
 (SELECT active FROM cron.job WHERE jobname='dao-reward-daily-1m') AS dao_job_aktiv,
 (SELECT position('w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1' IN command)>0 FROM cron.job WHERE jobname='dao-reward-daily-1m') AS dao_predikat_erwartet,
 (SELECT count(*) FROM public.wallet_current_chain_1077) AS chain_bestaende,
 (SELECT count(*) FROM public.wallet_daily_balance_history) AS historie_zeilen,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(h)::text),'' ORDER BY h.user_id,h.sample_day),'')) FROM public.wallet_daily_balance_history h) AS historie_fingerprint,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(c)::text),'' ORDER BY c.user_id,c.wallet_id),'')) FROM public.wallet_daily_refresh_cache c) AS cache_fingerprint,
 (SELECT md5(coalesce(string_agg(md5(to_jsonb(c)::text),'' ORDER BY c.user_id,c.scan_day),'')) FROM public.wallet_daily_refresh_completed c) AS abschluss_fingerprint,
 pg_size_pretty(pg_database_size(current_database())) AS db_groesse;
