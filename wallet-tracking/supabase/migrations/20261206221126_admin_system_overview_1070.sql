BEGIN;
-- Read-only aggregate view; no cron commands, secrets, addresses or raw error text.
CREATE FUNCTION public.wallettracking_admin_system_overview_1070(p_day date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  today date := (now() AT TIME ZONE 'Europe/Zurich')::date;
  d date := coalesce(p_day,today);
  result jsonb;
BEGIN
  IF auth.uid() IS NULL OR public.wallettracking_is_admin() IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Admin-Berechtigung erforderlich' USING ERRCODE='42501';
  END IF;
  IF d < today-7 OR d > today THEN RAISE EXCEPTION 'Invalid report day' USING ERRCODE='22023'; END IF;
  WITH dao AS (
    SELECT a.wallet_id,a.state,a.step_count,a.failure_count,a.updated_at,
      coalesce(a.lease_until > now(),false) AS leased,
      (SELECT count(*) FROM public.dao_reward_claim_candidates c
       WHERE c.user_id=a.user_id AND c.wallet_id=a.wallet_id AND c.project_key='dao1' AND c.chain_key='apertum'
       AND c.canonical_existing_verified IS DISTINCT FROM true AND c.audit_classification IS NULL
       AND c.payout_status IS DISTINCT FROM 'no_payout_evidence' AND c.claim_pipeline_status IS DISTINCT FROM 'completed') AS unresolved,
      CASE WHEN a.last_error IS NULL THEN NULL WHEN a.last_error LIKE '%daily-step-budget-exhausted%' THEN 'Tageslimit erreicht'
      WHEN a.last_error LIKE '%worker-lease-expired%' THEN 'Lease abgelaufen'
      WHEN a.last_error LIKE '%no-eligible-claim-with-open-readiness%' THEN 'Offene Prüffälle ohne verarbeitbaren Claim'
      ELSE 'Prüffall / Fehler (Details im SQL-Editor)' END AS issue
    FROM public.wallet_reward_refresh_attempts a WHERE a.project_key='dao1' AND a.scan_day=d
  ), daily AS (
    SELECT state,attempt_count,updated_at,coalesce(lease_until>now(),false) AS leased,last_error IS NOT NULL AS has_error
    FROM public.wallet_daily_refresh_attempts WHERE scan_day=d
  ), jobs AS (
    SELECT j.jobid,j.jobname,j.active,j.schedule,l.start_time,l.end_time,l.status,
      CASE WHEN l.return_message='1 row' THEN 'HTTP-Auftrag möglich' WHEN l.return_message='0 rows' THEN 'Kein Auftrag' ELSE NULL END AS run_hint
    FROM cron.job j LEFT JOIN LATERAL (
      SELECT start_time,end_time,status,return_message FROM cron.job_run_details x WHERE x.jobid=j.jobid
      ORDER BY start_time DESC LIMIT 1
    ) l ON true
    WHERE j.jobname IN ('wallet-daily-refresh-5m','dao-reward-test-1m','dao-reward-daily-1m','dao-reward-1063-acceptance-test','tln-vow-trade-sync-5m','tln-vow-evidence-stage-5m','tln-vow-evidence-receipts-5m','tln-vow-raw-catchup-1m','tln-vow-raw-audit-1m','alchemy-usage-refresh-15m')
  )
  SELECT jsonb_build_object('day',d,'today',today,'capturedAt',now(),
    'eligibleDaoWallets',(SELECT count(*) FROM public.wallets w WHERE w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1),
    'dao',jsonb_build_object('total',(SELECT count(*) FROM dao),'completed',(SELECT count(*) FROM dao WHERE state='completed'),
      'unresolved',(SELECT coalesce(sum(unresolved),0) FROM dao),'steps',(SELECT coalesce(sum(step_count),0) FROM dao),
      'failures',(SELECT coalesce(sum(failure_count),0) FROM dao),'leases',(SELECT count(*) FROM dao WHERE leased),
      'states',(SELECT coalesce(jsonb_object_agg(state,n),'{}'::jsonb) FROM (SELECT state,count(*) n FROM dao GROUP BY state) s),
      'wallets',(SELECT coalesce(jsonb_agg(jsonb_build_object('walletRef',left(wallet_id::text,8),'state',state,'steps',step_count,'failures',failure_count,'unresolved',unresolved,'leased',leased,'updatedAt',updated_at,'issue',issue) ORDER BY state='completed',unresolved DESC,wallet_id),'[]'::jsonb) FROM dao)),
    'daily',jsonb_build_object('total',(SELECT count(*) FROM daily),'completed',(SELECT count(*) FROM daily WHERE state='completed'),
      'errors',(SELECT count(*) FROM daily WHERE has_error),'leases',(SELECT count(*) FROM daily WHERE leased),
      'states',(SELECT coalesce(jsonb_object_agg(state,n),'{}'::jsonb) FROM (SELECT state,count(*) n FROM daily GROUP BY state) s),
      'lastUpdate',(SELECT max(updated_at) FROM daily),
      'completedUsers',(SELECT count(*) FROM public.wallet_daily_refresh_completed WHERE scan_day=d),
      'finalizeErrors',(SELECT count(*) FROM public.wallet_daily_finalize_errors WHERE scan_day=d),
      'lastSnapshot',(SELECT max(captured_at) FROM public.wallet_daily_balance_history WHERE sample_day=d)),
    'jobs',(SELECT coalesce(jsonb_agg(to_jsonb(jobs) ORDER BY jobid),'[]'::jsonb) FROM jobs),
    'alchemy',public.wallettracking_alchemy_admin_status_1030(),
    'cache',(SELECT coalesce(jsonb_agg(to_jsonb(v) ORDER BY namespace,cache_key),'[]'::jsonb) FROM (
      SELECT namespace,cache_key,max(updated_at) AS updated_at FROM public.cache_data_versions
      WHERE (namespace='dao1' AND cache_key IN ('legacy-tree','aptmdao-tree')) OR (namespace='tln-vow' AND cache_key='smartnode-global-graph') GROUP BY namespace,cache_key
    ) v)) INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_admin_system_overview_1070(date) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_admin_system_overview_1070(date) TO authenticated;
COMMIT;
