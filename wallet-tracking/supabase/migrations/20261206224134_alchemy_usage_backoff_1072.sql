BEGIN;
ALTER TABLE wallettracking_internal.alchemy_guard_1028
 ADD COLUMN usage_failures integer NOT NULL DEFAULT 0,
 ADD COLUMN usage_last_error text,
 ADD COLUMN usage_provider_status integer,
 ADD COLUMN usage_retry_at timestamptz,
 ADD COLUMN usage_last_attempt_at timestamptz,
 ADD COLUMN usage_lease_token uuid,
 ADD COLUMN usage_lease_until timestamptz;

-- Separate usage monitoring from blockchain guard events. The guard stays fail-closed.
CREATE FUNCTION public.wallettracking_alchemy_usage_begin_1072() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r wallettracking_internal.alchemy_guard_1028%ROWTYPE; t uuid; n timestamptz:=clock_timestamp();
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT r FROM wallettracking_internal.alchemy_guard_1028 WHERE id FOR UPDATE;
 IF r.usage_lease_until>n THEN RETURN jsonb_build_object('allowed',false,'reason','usage-in-flight','retryAt',r.usage_lease_until); END IF;
 IF r.usage_lease_token IS NOT NULL THEN
   UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_lease_token=NULL,usage_lease_until=NULL,
    usage_failures=least(usage_failures+1,1000),usage_last_error='usage-lease-expired',usage_provider_status=NULL,
    usage_retry_at=n+make_interval(mins=>CASE WHEN usage_failures=0 THEN 30 WHEN usage_failures=1 THEN 60 ELSE 120 END)
   WHERE id RETURNING * INTO r;
 END IF;
 IF r.usage_retry_at>n THEN RETURN jsonb_build_object('allowed',false,'reason','usage-backoff','retryAt',r.usage_retry_at); END IF;
 t:=gen_random_uuid();
 UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_lease_token=t,usage_lease_until=n+interval '2 minutes',usage_last_attempt_at=n WHERE id;
 RETURN jsonb_build_object('allowed',true,'token',t);
END $$;
CREATE FUNCTION public.wallettracking_alchemy_usage_finish_1072(p_token uuid,p_error text,p_provider_status integer,p_retry_at timestamptz) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r wallettracking_internal.alchemy_guard_1028%ROWTYPE; n timestamptz:=clock_timestamp();
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_error IS NOT NULL AND p_error NOT IN ('usage-access-not-configured','usage-provider-unavailable','usage-provider-invalid-json','invalid-usage-summary','invalid-or-stale-usage-summary','usage-limit-config-unavailable','usage-persistence-failed','usage-check-failed') THEN RAISE EXCEPTION 'Invalid usage error'; END IF;
 -- NULL error is diagnostic success only: release, but do not erase earlier failures.
 UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_lease_token=NULL,usage_lease_until=NULL,
  usage_failures=CASE WHEN p_error IS NULL THEN usage_failures ELSE least(usage_failures+1,1000) END,
  usage_last_error=coalesce(p_error,usage_last_error),
  usage_provider_status=CASE WHEN p_error IS NULL THEN usage_provider_status WHEN p_provider_status BETWEEN 100 AND 599 THEN p_provider_status ELSE NULL END,
  usage_retry_at=CASE WHEN p_error IS NULL THEN usage_retry_at ELSE greatest(n+make_interval(mins=>CASE WHEN usage_failures=0 THEN 30 WHEN usage_failures=1 THEN 60 ELSE 120 END),p_retry_at) END
 WHERE id AND usage_lease_token=p_token AND usage_lease_until>n RETURNING * INTO r;
 IF NOT FOUND THEN RAISE EXCEPTION 'Usage lease expired'; END IF;
 RETURN jsonb_build_object('usageFailures',r.usage_failures,'retryAt',r.usage_retry_at);
END $$;
-- Commit the validated usage and reset only the usage-backoff state in the same transaction.
CREATE FUNCTION public.wallettracking_alchemy_usage_commit_1072(p_token uuid,p_start timestamptz,p_end timestamptz,p_through timestamptz,p_limit numeric,p_used numeric,p_remaining numeric,p_percent numeric,p_source text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM wallettracking_internal.alchemy_guard_1028 WHERE id AND usage_lease_token=p_token AND usage_lease_until>clock_timestamp() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Usage lease expired'; END IF;
 result:=public.wallettracking_alchemy_usage_write_1030(p_start,p_end,p_through,p_limit,p_used,p_remaining,p_percent,p_source);
 UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_lease_token=NULL,usage_lease_until=NULL,usage_failures=0,usage_last_error=NULL,usage_provider_status=NULL,usage_retry_at=NULL WHERE id;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_usage_begin_1072(), public.wallettracking_alchemy_usage_finish_1072(uuid,text,integer,timestamptz), public.wallettracking_alchemy_usage_commit_1072(uuid,timestamptz,timestamptz,timestamptz,numeric,numeric,numeric,numeric,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_usage_begin_1072(), public.wallettracking_alchemy_usage_finish_1072(uuid,text,integer,timestamptz), public.wallettracking_alchemy_usage_commit_1072(uuid,timestamptz,timestamptz,timestamptz,numeric,numeric,numeric,numeric,text) TO service_role;

CREATE OR REPLACE FUNCTION wallettracking_internal.alchemy_queue_usage_1031() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r wallettracking_internal.alchemy_guard_1028%ROWTYPE; endpoint text; auth_secret text; rid bigint; n timestamptz:=clock_timestamp();
BEGIN
 SELECT * INTO STRICT r FROM wallettracking_internal.alchemy_guard_1028 WHERE id FOR UPDATE;
 IF r.usage_lease_until>n THEN RETURN jsonb_build_object('queued',false,'reason','usage-in-flight','retryAt',r.usage_lease_until); END IF;
 IF r.usage_retry_at>n THEN RETURN jsonb_build_object('queued',false,'reason','usage-backoff','retryAt',r.usage_retry_at); END IF;
 IF r.usage_last_queued_at>n-interval '60 seconds' THEN RETURN jsonb_build_object('queued',false,'reason','cooldown','retryAt',r.usage_last_queued_at+interval '60 seconds'); END IF;
 SELECT decrypted_secret INTO STRICT endpoint FROM vault.decrypted_secrets WHERE name='tln_vow_trade_sync_url';
 SELECT decrypted_secret INTO STRICT auth_secret FROM vault.decrypted_secrets WHERE name='tln_vow_reward_refresh_auth';
 IF nullif(trim(endpoint),'') IS NULL OR nullif(trim(auth_secret),'') IS NULL THEN RAISE EXCEPTION 'Usage refresh configuration missing'; END IF;
 SELECT net.http_post(url:=regexp_replace(rtrim(endpoint,'/'),'/functions/v1/.*$','')||'/functions/v1/alchemy-usage-refresh',headers:=jsonb_build_object('Content-Type','application/json','x-tln-reward-secret',auth_secret),body:='{}'::jsonb,timeout_milliseconds:=30000) INTO rid;
 UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_last_queued_at=clock_timestamp() WHERE id;
 RETURN jsonb_build_object('queued',true,'requestId',rid);
END $$;
REVOKE ALL ON FUNCTION wallettracking_internal.alchemy_queue_usage_1031() FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.wallettracking_alchemy_admin_status_1030() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF public.wallettracking_is_admin() IS DISTINCT FROM TRUE THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object('manualHold',manual_hold,'quotaHold',quota_hold,'blockedUntil',blocked_until,'limitPercent',limit_percent,'periodStart',period_start,'periodEnd',period_end,'usageThrough',usage_through,'cuLimit',cu_limit,'cuUsed',cu_used,'cuRemaining',cu_remaining,'percentUsed',percent_used,'configuredLimit',configured_cu_limit,'limitSource',limit_source,
 'usageFailures',usage_failures,'usageLastError',usage_last_error,'usageProviderStatus',usage_provider_status,'usageRetryAt',usage_retry_at,'usageLastAttemptAt',usage_last_attempt_at,'usageInFlight',coalesce(usage_lease_until>now(),false),'gate',public.wallettracking_alchemy_gate_1028()) INTO result FROM wallettracking_internal.alchemy_guard_1028 WHERE id;
 RETURN result;
END $$;
-- Existing admin status grants and cron cadence remain unchanged; 1071 inherits new fields through 1070.
COMMIT;
