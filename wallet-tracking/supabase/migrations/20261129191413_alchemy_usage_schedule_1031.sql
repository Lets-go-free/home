BEGIN;
ALTER TABLE wallettracking_internal.alchemy_guard_1028 ADD COLUMN usage_last_queued_at timestamptz;
CREATE FUNCTION wallettracking_internal.alchemy_queue_usage_1031() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE last_at timestamptz; endpoint text; auth_secret text; rid bigint;
BEGIN
 SELECT usage_last_queued_at INTO STRICT last_at FROM wallettracking_internal.alchemy_guard_1028 WHERE id FOR UPDATE;
 IF last_at > clock_timestamp()-interval '60 seconds' THEN RETURN jsonb_build_object('queued',false,'reason','cooldown'); END IF;
 SELECT decrypted_secret INTO STRICT endpoint FROM vault.decrypted_secrets WHERE name='tln_vow_trade_sync_url';
 SELECT decrypted_secret INTO STRICT auth_secret FROM vault.decrypted_secrets WHERE name='tln_vow_reward_refresh_auth';
 IF nullif(trim(endpoint),'') IS NULL OR nullif(trim(auth_secret),'') IS NULL THEN RAISE EXCEPTION 'Usage refresh configuration missing'; END IF;
 SELECT net.http_post(url:=regexp_replace(rtrim(endpoint,'/'),'/functions/v1/.*$','')||'/functions/v1/alchemy-usage-refresh',headers:=jsonb_build_object('Content-Type','application/json','x-tln-reward-secret',auth_secret),body:='{}'::jsonb,timeout_milliseconds:=30000) INTO rid;
 UPDATE wallettracking_internal.alchemy_guard_1028 SET usage_last_queued_at=clock_timestamp() WHERE id;
 RETURN jsonb_build_object('queued',true,'requestId',rid);
END $$;
REVOKE ALL ON FUNCTION wallettracking_internal.alchemy_queue_usage_1031() FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.wallettracking_alchemy_admin_refresh_1031() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF public.wallettracking_is_admin() IS DISTINCT FROM TRUE THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 RETURN wallettracking_internal.alchemy_queue_usage_1031();
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_admin_refresh_1031() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_admin_refresh_1031() TO authenticated;
-- Fail closed on expired or stale measurements; never clear manual hold.
CREATE OR REPLACE FUNCTION public.wallettracking_alchemy_gate_1028() RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
 SELECT jsonb_build_object('allowed', NOT manual_hold AND NOT quota_hold AND (blocked_until IS NULL OR blocked_until <= now()) AND coalesce(usage_through >= now()-interval '1 hour' AND period_end > now(),false),
 'reason', CASE WHEN manual_hold THEN 'operator-hold' WHEN quota_hold THEN 'quota-hold' WHEN blocked_until > now() THEN 'cooldown' WHEN usage_through IS NULL OR usage_through < now()-interval '1 hour' OR period_end IS NULL OR period_end <= now() THEN 'usage-stale' ELSE 'available' END)
 FROM wallettracking_internal.alchemy_guard_1028 WHERE id
$$;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname='alchemy-usage-refresh-15m') THEN RAISE EXCEPTION 'Usage job already exists'; END IF;
 IF NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name='tln_vow_trade_sync_url') OR NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name='tln_vow_reward_refresh_auth') THEN RAISE EXCEPTION 'Missing Vault entries'; END IF;
 PERFORM cron.schedule('alchemy-usage-refresh-15m','0,15,30,45 * * * *','SELECT wallettracking_internal.alchemy_queue_usage_1031();');
END $$;
COMMIT;
