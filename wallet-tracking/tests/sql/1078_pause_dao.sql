-- MUTATING: only after explicit release and precheck. Do not run with active DAO leases.
BEGIN;
DO $$
DECLARE j record;
BEGIN
 IF (now() AT TIME ZONE 'Europe/Zurich')::time BETWEEN time '01:00' AND time '04:00' THEN RAISE EXCEPTION 'Night window'; END IF;
 SELECT jobid,active INTO STRICT j FROM cron.job WHERE jobname='dao-reward-daily-1m';
 IF NOT j.active THEN RAISE EXCEPTION 'Unexpected inactive DAO job'; END IF;
 IF EXISTS(SELECT 1 FROM cron.job WHERE jobname IN ('dao-reward-1063-acceptance-test','dao-reward-test-1m') AND active) THEN RAISE EXCEPTION 'Other DAO scheduler active'; END IF;
 IF EXISTS(SELECT 1 FROM public.wallet_reward_refresh_attempts WHERE project_key='dao1' AND lease_until>clock_timestamp()) THEN RAISE EXCEPTION 'DAO lease active'; END IF;
 PERFORM cron.alter_job(j.jobid,active:=false);
END $$;
COMMIT;
