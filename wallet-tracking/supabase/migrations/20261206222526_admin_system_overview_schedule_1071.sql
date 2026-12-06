BEGIN;
-- Only safe schedule metadata leaves the database. Never return command text.
CREATE FUNCTION public.wallettracking_admin_system_overview_1071(p_day date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  base jsonb;
  jobs jsonb;
BEGIN
  IF auth.uid() IS NULL OR public.wallettracking_is_admin() IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Admin-Berechtigung erforderlich' USING ERRCODE='42501';
  END IF;
  base := public.wallettracking_admin_system_overview_1070(p_day);
  WITH safe_jobs AS (
    SELECT j.jobid,j.jobname,j.active,j.schedule,l.start_time,l.end_time,l.status,
      CASE WHEN l.return_message='1 row' THEN 'SQL: 1 Zeile' WHEN l.return_message='0 rows' THEN 'SQL: 0 Zeilen' ELSE NULL END AS run_hint,
      -- Recognise the explicit Swiss time window; never expose unmatched SQL.
      CASE WHEN j.command ~* $rx$Europe/Zurich['"].*::time\s*>=\s*time\s*'[0-2][0-9]:[0-5][0-9]:[0-5][0-9]'$rx$
        THEN substring(j.command from $rx$(?i)::time\s*>=\s*time\s*'([0-2][0-9]:[0-5][0-9]:[0-5][0-9])'$rx$) END AS window_start,
      CASE WHEN j.command ~* $rx$Europe/Zurich['"].*::time\s*<\s*time\s*'[0-2][0-9]:[0-5][0-9]:[0-5][0-9]'$rx$
        THEN substring(j.command from $rx$(?i)::time\s*<\s*time\s*'([0-2][0-9]:[0-5][0-9]:[0-5][0-9])'$rx$) END AS window_end,
      substring(j.command from $rx$(?i)::date\s*=\s*date\s*'([0-9]{4}-[0-9]{2}-[0-9]{2})'$rx$) AS only_day,
      substring(j.command from $rx$(?i)clock_timestamp\(\)\s*<\s*'([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]+)?[+-][0-9]{2}(?::[0-9]{2})?)'::timestamptz$rx$) AS expires_at,
      CASE WHEN j.jobname IN ('dao-reward-test-1m','dao-reward-1063-acceptance-test','tln-vow-raw-catchup-1m') THEN true ELSE false END AS bounded_test,
      CASE WHEN j.jobname IN ('wallet-daily-refresh-5m','dao-reward-daily-1m') OR j.command ~* 'Europe/Zurich' THEN true ELSE false END AS time_condition_possible
    FROM cron.job j LEFT JOIN LATERAL (
      SELECT start_time,end_time,status,return_message FROM cron.job_run_details x WHERE x.jobid=j.jobid ORDER BY start_time DESC LIMIT 1
    ) l ON true
    WHERE j.jobname IN ('wallet-daily-refresh-5m','dao-reward-test-1m','dao-reward-daily-1m','dao-reward-1063-acceptance-test','tln-vow-trade-sync-5m','tln-vow-evidence-stage-5m','tln-vow-evidence-receipts-5m','tln-vow-raw-catchup-1m','tln-vow-raw-audit-1m','alchemy-usage-refresh-15m','tln-vow-direct-claims-daily','tln-vow-bonus-claims-daily','tln-vow-referral-claims-daily','tln-vow-all-rewards-preview-daily')
  ) SELECT coalesce(jsonb_agg(to_jsonb(safe_jobs) ORDER BY jobid),'[]'::jsonb) INTO jobs FROM safe_jobs;
  RETURN base || jsonb_build_object('jobs',jobs,'cronTimezone',coalesce(current_setting('cron.timezone',true),'UTC'));
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_admin_system_overview_1071(date) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_admin_system_overview_1071(date) TO authenticated;
COMMIT;
