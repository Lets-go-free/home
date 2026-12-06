-- WalletTracking 10.63: serialized DAO daily reservations and inactive production scheduler.
-- Existing canonical evidence, price, finish and ownership guards are unchanged.
BEGIN;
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
   AND a.step_count>=32 AND a.failure_count<3;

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
   AND a.step_count < 32 AND a.failure_count < 3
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
   AND a.step_count>=32 AND a.failure_count<3;

 RETURN QUERY
 WITH next AS (
  SELECT a.user_id,a.wallet_id,a.scan_day
  FROM public.wallet_reward_refresh_attempts a
  JOIN public.wallets w ON w.id=a.wallet_id AND w.user_id=a.user_id
  WHERE a.project_key='dao1' AND a.scan_day=p_day
   AND w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1
   AND a.step_count<32 AND a.failure_count<3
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

-- Install disabled; no network request during installation. Keep old job 13 untouched.
DO $install$
DECLARE v_job bigint;
BEGIN
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname='dao-reward-daily-1m' AND active) THEN
  RAISE EXCEPTION 'Pause existing dao-reward-daily-1m before reinstalling';
 END IF;
 v_job := cron.schedule('dao-reward-daily-1m','* * * * *',$command$
 SELECT net.http_post(
   url := regexp_replace(rtrim((SELECT decrypted_secret FROM vault.decrypted_secrets
     WHERE name='wallet_daily_refresh_url' LIMIT 1),'/'),'/functions/v1/.*$','') || '/functions/v1/dao-reward-refresh',
   headers := jsonb_build_object('Content-Type','application/json','x-dao-reward-cron-secret',
     (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='dao_reward_refresh_auth' LIMIT 1)),
   body := '{"mode":"cron-daily-step-1063"}'::jsonb,
   timeout_milliseconds := 120000
 )
 WHERE (now() AT TIME ZONE 'Europe/Zurich')::time >= TIME '01:00:00'
   AND (now() AT TIME ZONE 'Europe/Zurich')::time < TIME '04:00:00'
   AND NOT EXISTS (SELECT 1 FROM public.wallet_reward_refresh_attempts a
     WHERE a.project_key='dao1' AND a.lease_until>clock_timestamp())
   AND EXISTS (
    SELECT 1 FROM public.wallets w
    LEFT JOIN public.wallet_reward_refresh_attempts a
     ON a.user_id=w.user_id AND a.wallet_id=w.id AND a.project_key='dao1'
     AND a.scan_day=(now() AT TIME ZONE 'Europe/Zurich')::date
    WHERE w.evm_address_ciphertext IS NOT NULL AND w.encryption_version=1 AND w.key_version=1
     AND (a.wallet_id IS NULL OR (a.failure_count<3 AND a.state IN
      ('pending','partial','staged','failed','running','reward_running')))
   );
 $command$);
 PERFORM cron.alter_job(v_job,active := false);
END $install$;
COMMIT;
