-- Single read-only result. No request submission and no secret plaintext.
SELECT
 (SELECT coalesce(jsonb_agg(jsonb_build_object('jobid',jobid,'jobname',jobname,
   'schedule',schedule,'active',active) ORDER BY jobid),'[]'::jsonb)
  FROM cron.job WHERE jobname IN
   ('dao-reward-daily-1m','dao-reward-test-1m','wallet-daily-refresh-5m')) AS jobs,
 (SELECT count(*) FROM vault.secrets WHERE name='wallet_daily_refresh_url') AS url_secret_entries,
 (SELECT count(*) FROM vault.secrets WHERE name='dao_reward_refresh_auth') AS dao_secret_entries,
 (SELECT count(*) FROM public.wallets WHERE evm_address_ciphertext IS NOT NULL
   AND encryption_version=1 AND key_version=1) AS eligible_wallets,
 (SELECT coalesce(jsonb_agg(to_jsonb(q) ORDER BY q.scan_day DESC,q.state),'[]'::jsonb)
  FROM (SELECT scan_day,state,count(*) AS wallets,sum(step_count) AS steps,sum(failure_count) AS failures
   FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1'
   AND scan_day >= (now() AT TIME ZONE 'Europe/Zurich')::date-1 GROUP BY scan_day,state) q) AS recent_queue;
