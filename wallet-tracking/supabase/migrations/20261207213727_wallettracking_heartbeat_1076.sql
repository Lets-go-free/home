-- Already live-tested 07.12.2026; persist in next release migration.
BEGIN;
CREATE OR REPLACE FUNCTION public.wallettracking_heartbeat()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
AS $function$ SELECT jsonb_build_object('ok',true,'timestamp',now()); $function$;
REVOKE ALL ON FUNCTION public.wallettracking_heartbeat() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_heartbeat() TO anon;
COMMIT;
