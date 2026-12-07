-- 10.75: persist the live-tested 07.12.2026 guard correction.
-- Missing usage telemetry alone is not a block. Existing holds/cooldown remain.
BEGIN;
CREATE OR REPLACE FUNCTION public.wallettracking_alchemy_gate_1028()
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path TO '' AS $function$
SELECT jsonb_build_object(
 'allowed', NOT manual_hold AND NOT quota_hold AND (blocked_until IS NULL OR blocked_until <= now()),
 'reason', CASE WHEN manual_hold THEN 'operator-hold' WHEN quota_hold THEN 'quota-hold'
 WHEN blocked_until > now() THEN 'cooldown'
 WHEN usage_through IS NULL OR usage_through < now()-interval '1 hour' OR period_end IS NULL OR period_end <= now() THEN 'usage-manual-monitoring'
 ELSE 'available' END,
 'manualMonitoring', NOT coalesce(usage_through >= now()-interval '1 hour' AND period_end > now(),false))
FROM wallettracking_internal.alchemy_guard_1028 WHERE id;
$function$;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_gate_1028() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_gate_1028() TO authenticated, service_role;
COMMIT;
