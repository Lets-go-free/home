BEGIN;

CREATE FUNCTION public.wallettracking_trade_sync_status_1049()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT CASE WHEN count(*) = 1 THEN bool_and(active) ELSE false END
  FROM cron.job
  WHERE jobname = 'tln-vow-trade-sync-5m';
$$;

CREATE FUNCTION public.wallettracking_trade_sync_set_1049(p_enabled boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  target_job bigint;
BEGIN
  IF auth.uid() IS NULL OR public.wallettracking_is_admin() IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Admin-Berechtigung erforderlich' USING ERRCODE = '42501';
  END IF;
  IF p_enabled IS NULL THEN
    RAISE EXCEPTION 'Schalterwert fehlt' USING ERRCODE = '22004';
  END IF;
  SELECT jobid INTO STRICT target_job
  FROM cron.job
  WHERE jobname = 'tln-vow-trade-sync-5m'
  FOR UPDATE;
  PERFORM cron.alter_job(target_job, active := p_enabled);
  RETURN p_enabled;
END;
$$;

REVOKE ALL ON FUNCTION public.wallettracking_trade_sync_status_1049()
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.wallettracking_trade_sync_set_1049(boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_trade_sync_status_1049() TO authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_trade_sync_set_1049(boolean) TO authenticated;

DO $$
DECLARE
  target_job bigint;
BEGIN
  SELECT jobid INTO STRICT target_job
  FROM cron.job
  WHERE jobname = 'tln-vow-trade-sync-5m';
  PERFORM cron.alter_job(target_job, active := false);
END;
$$;

COMMIT;
