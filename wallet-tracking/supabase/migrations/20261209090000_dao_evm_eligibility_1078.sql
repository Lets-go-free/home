-- 10.78: exclude canonical encrypted empty EVM fields; preserve all attempts and claims.
BEGIN;
-- Require stopped schedulers and drained leases before replacing functions.
DO $guard$
BEGIN
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname IN ('dao-reward-daily-1m','dao-reward-1063-acceptance-test','dao-reward-test-1m') AND active) THEN
  RAISE EXCEPTION 'Pause DAO schedulers before 10.78 migration';
 END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>clock_timestamp()) THEN
  RAISE EXCEPTION 'DAO lease still active';
 END IF;
END $guard$;

-- AES-GCM v1: 12-byte IV (16 base64url chars); empty plaintext has exactly
-- the 16-byte authentication tag (22 unpadded chars). This is a queue prefilter,
-- not proof of valid decryption. Nonempty/malformed envelopes remain diagnosable.
CREATE FUNCTION wallettracking_internal.dao_evm_candidate_1078(p_cipher text,p_enc integer,p_key integer)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT coalesce(p_enc=1 AND p_key=1 AND p_cipher IS NOT NULL
   AND p_cipher !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$',false);
$$;
REVOKE ALL ON FUNCTION wallettracking_internal.dao_evm_candidate_1078(text,integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION wallettracking_internal.dao_evm_candidate_1078(text,integer,integer) TO service_role,postgres;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_reward_claim_v2(p_day date)
RETURNS TABLE(user_id uuid,wallet_id uuid,lease_token uuid,step_count integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role only'; END IF;
 IF p_day IS DISTINCT FROM (now() AT TIME ZONE 'Europe/Zurich')::date THEN RAISE EXCEPTION 'Invalid day'; END IF;
 -- Serialize reservation decisions across both phases, not across projects.
 IF NOT pg_catalog.pg_try_advisory_xact_lock(1063, 899) THEN RETURN; END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts a
            WHERE a.project_key='dao1' AND a.lease_until>clock_timestamp()) THEN RETURN; END IF;
 -- A timed-out invocation is a failed attempt, not an unlimited free retry.
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='failed',lease_until=NULL,lease_token=NULL,
     failure_count=a.failure_count+1,
     last_error=jsonb_build_object('reason','worker-lease-expired','previousState',a.state)::text,
     updated_at=now()
 WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND a.state IN ('running','reward_running') AND a.lease_until<=clock_timestamp();
 -- Expose exhausted unfinished rows explicitly; never claim or rewrite historical rows.
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='blocked',lease_until=NULL,lease_token=NULL,
     last_error=jsonb_build_object('reason','daily-step-budget-exhausted','previousState',a.state,'previousError',a.last_error)::text,
     updated_at=now()
 WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND a.state IN ('pending','partial','staged','failed')
   AND a.step_count>=256 AND a.failure_count<3;

 INSERT INTO public.wallet_reward_refresh_attempts(user_id,wallet_id,project_key,scan_day)
 SELECT w.user_id,w.id,'dao1',p_day FROM public.wallets w
 WHERE wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)
 ON CONFLICT DO NOTHING;
 RETURN QUERY
 WITH next AS (
  SELECT a.user_id,a.wallet_id,a.scan_day
  FROM public.wallet_reward_refresh_attempts a
  JOIN public.wallets w ON w.id=a.wallet_id AND w.user_id=a.user_id
  WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)
   AND a.step_count < 256 AND a.failure_count < 3
   AND (a.state IN ('pending','failed','partial') OR (a.state='running' AND a.lease_until < now()))
  ORDER BY a.step_count,a.updated_at,a.user_id,a.wallet_id
  FOR UPDATE OF a SKIP LOCKED LIMIT 1
 )
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='running',attempt_count=a.attempt_count+1,step_count=a.step_count+1,
     lease_token=gen_random_uuid(), lease_until=now()+interval '10 minutes',updated_at=now()
 FROM next n
 WHERE (a.user_id,a.wallet_id,a.scan_day)=(n.user_id,n.wallet_id,n.scan_day)
  AND a.project_key='dao1'
 RETURNING a.user_id,a.wallet_id,a.lease_token,a.step_count;
END $function$;

CREATE OR REPLACE FUNCTION public.wallettracking_dao_reward_claim_staged_v3(p_day date)
RETURNS TABLE(user_id uuid,wallet_id uuid,lease_token uuid,step_count integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role only'; END IF;
 IF p_day IS DISTINCT FROM (now() AT TIME ZONE 'Europe/Zurich')::date THEN RAISE EXCEPTION 'Invalid day'; END IF;
 -- Serialize reservation decisions across both phases, not across projects.
 IF NOT pg_catalog.pg_try_advisory_xact_lock(1063, 899) THEN RETURN; END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts a
            WHERE a.project_key='dao1' AND a.lease_until>clock_timestamp()) THEN RETURN; END IF;
 -- A timed-out invocation is a failed attempt, not an unlimited free retry.
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='failed',lease_until=NULL,lease_token=NULL,
     failure_count=a.failure_count+1,
     last_error=jsonb_build_object('reason','worker-lease-expired','previousState',a.state)::text,
     updated_at=now()
 WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND a.state IN ('running','reward_running') AND a.lease_until<=clock_timestamp();
 -- Expose exhausted unfinished rows explicitly; never claim or rewrite historical rows.
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='blocked',lease_until=NULL,lease_token=NULL,
     last_error=jsonb_build_object('reason','daily-step-budget-exhausted','previousState',a.state,'previousError',a.last_error)::text,
     updated_at=now()
 WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND a.state IN ('pending','partial','staged','failed')
   AND a.step_count>=256 AND a.failure_count<3;

 RETURN QUERY
 WITH next AS (
  SELECT a.user_id,a.wallet_id,a.scan_day
  FROM public.wallet_reward_refresh_attempts a
  JOIN public.wallets w ON w.id=a.wallet_id AND w.user_id=a.user_id
  WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)
   AND a.step_count<256 AND a.failure_count<3
   AND (a.state='staged' OR (a.state='reward_running' AND a.lease_until<now()))
  ORDER BY a.step_count,a.updated_at,a.user_id,a.wallet_id
  FOR UPDATE OF a SKIP LOCKED LIMIT 1
 )
 UPDATE public.wallet_reward_refresh_attempts a
 SET state='reward_running',attempt_count=a.attempt_count+1,step_count=a.step_count+1,
     lease_token=gen_random_uuid(),lease_until=now()+interval '10 minutes',updated_at=now()
 FROM next n
 WHERE (a.user_id,a.wallet_id,a.scan_day)=(n.user_id,n.wallet_id,n.scan_day)
  AND a.project_key='dao1'
 RETURNING a.user_id,a.wallet_id,a.lease_token,a.step_count;
END $fn$;

-- Keep restricted permissions explicit after replacement.
REVOKE ALL ON FUNCTION public.wallettracking_dao_reward_claim_v2(date),
 public.wallettracking_dao_reward_claim_staged_v3(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_dao_reward_claim_v2(date),
 public.wallettracking_dao_reward_claim_staged_v3(date) TO service_role;


-- Read-only aggregate view; no cron commands, secrets, addresses or raw error text.
CREATE OR REPLACE FUNCTION public.wallettracking_admin_system_overview_1070(p_day date DEFAULT NULL)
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
    'eligibleDaoWallets',(SELECT count(*) FROM public.wallets w WHERE wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)),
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

-- Only safe schedule metadata leaves the database. Never return command text.
CREATE OR REPLACE FUNCTION public.wallettracking_admin_system_overview_1071(p_day date DEFAULT NULL)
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
    WHERE j.jobname IN ('wallet-daily-refresh-5m','dao-reward-test-1m','dao-reward-daily-1m','dao-reward-1063-acceptance-test','tln-vow-trade-sync-5m','tln-vow-evidence-stage-5m','tln-vow-evidence-receipts-5m','tln-vow-raw-catchup-1m','tln-vow-raw-audit-1m','alchemy-usage-refresh-15m','tln-vow-direct-claims-daily','tln-vow-bonus-claims-daily','tln-vow-referral-claims-daily','tln-vow-all-rewards-preview-daily','wallettracking-cron-log-cleanup-daily')
  ) SELECT coalesce(jsonb_agg(to_jsonb(safe_jobs) ORDER BY jobid),'[]'::jsonb) INTO jobs FROM safe_jobs;
  RETURN base || jsonb_build_object('jobs',jobs,'cronTimezone',coalesce(current_setting('cron.timezone',true),'UTC'));
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_admin_system_overview_1071(date) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_admin_system_overview_1071(date) TO authenticated;
-- Update only the known production cron predicate, no activation or schedule change.
DO $cron$
DECLARE j record; old_pred text := 'w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1'; new_pred text := 'wallettracking_internal.dao_evm_candidate_1078(w.evm_address_ciphertext,w.encryption_version::integer,w.key_version::integer)';
BEGIN
 SELECT jobid,command,active INTO STRICT j FROM cron.job WHERE jobname='dao-reward-daily-1m';
 IF j.active THEN RAISE EXCEPTION 'DAO job must be paused'; END IF;
 IF position(new_pred in j.command)>0 AND position(old_pred in j.command)=0 THEN RETURN; END IF;
 IF (length(j.command)-length(replace(j.command,old_pred,'')))<>length(old_pred) THEN
  RAISE EXCEPTION 'Unexpected DAO cron predicate; inspect without exposing secrets'; END IF;
 PERFORM cron.alter_job(j.jobid,command:=replace(j.command,old_pred,new_pred));
END $cron$;

COMMIT;
