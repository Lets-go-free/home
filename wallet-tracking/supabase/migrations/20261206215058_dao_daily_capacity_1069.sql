-- 10.69: bounded daily capacity 256 steps; no cron/queue writes at installation.
BEGIN;
-- Require stopped schedulers and drained leases before replacing functions.
DO $guard$
BEGIN
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname IN ('dao-reward-daily-1m','dao-reward-1063-acceptance-test','dao-reward-test-1m') AND active) THEN
  RAISE EXCEPTION 'Pause DAO schedulers before 10.69 migration';
 END IF;
 IF EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>clock_timestamp()) THEN
  RAISE EXCEPTION 'DAO lease still active';
 END IF;
END $guard$;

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
 WHERE w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1
 ON CONFLICT DO NOTHING;
 RETURN QUERY
 WITH next AS (
  SELECT a.user_id,a.wallet_id,a.scan_day
  FROM public.wallet_reward_refresh_attempts a
  JOIN public.wallets w ON w.id=a.wallet_id AND w.user_id=a.user_id
  WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1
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
   AND w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1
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

COMMIT;
