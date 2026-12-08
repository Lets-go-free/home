-- Run before migration outside 01:00–04:00 CH; read-only. Save result for postcheck.
SELECT (now() AT TIME ZONE 'Europe/Zurich') AS zeit_ch,
 (SELECT count(*) FROM public.wallets) AS wallets,
 (SELECT count(*) FROM public.wallet_daily_refresh_attempts WHERE scan_day='2026-12-08' AND state='completed') AS wallets_0812,
 (SELECT count(*) FROM public.wallet_daily_refresh_completed WHERE scan_day='2026-12-08') AS benutzer_0812,
 (SELECT count(*) FROM public.wallet_daily_refresh_attempts WHERE state='running' AND lease_until>now()) AS aktive_leases,
 (SELECT count(*) FROM public.wallet_daily_refresh_cache) AS wallet_cache,
 (SELECT count(*) FROM public.wallet_daily_balance_history) AS historische_zeilen,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_balance_history x) AS historie_fingerprint,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_refresh_completed x) AS abschluss_fingerprint,
 (SELECT md5(coalesce(string_agg(to_jsonb(x)::text,'|' ORDER BY to_jsonb(x)::text),'')) FROM public.wallet_daily_refresh_cache x) AS tagescache_fingerprint;
