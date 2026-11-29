BEGIN;
ALTER TABLE wallettracking_internal.alchemy_guard_1028
 ADD COLUMN configured_cu_limit numeric NOT NULL DEFAULT 30000000 CHECK (configured_cu_limit > 0 AND configured_cu_limit <= 1000000000000000),
 ADD COLUMN limit_source text CHECK (limit_source IN ('provider','configured-free-tier'));
CREATE FUNCTION public.wallettracking_alchemy_limit_1030() RETURNS numeric
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
 SELECT configured_cu_limit FROM wallettracking_internal.alchemy_guard_1028 WHERE id
$$;
CREATE FUNCTION public.wallettracking_alchemy_usage_write_1030(p_start timestamptz,p_end timestamptz,p_through timestamptz,p_limit numeric,p_used numeric,p_remaining numeric,p_percent numeric,p_source text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE result jsonb; configured numeric;
BEGIN
 SELECT configured_cu_limit INTO STRICT configured FROM wallettracking_internal.alchemy_guard_1028 WHERE id FOR UPDATE;
 IF p_source IS NULL OR p_source NOT IN ('provider','configured-free-tier') OR (p_source='configured-free-tier' AND p_limit IS DISTINCT FROM configured) OR p_through IS NULL OR p_through < now()-interval '1 hour' OR p_through>p_end OR p_remaining IS DISTINCT FROM greatest(0,p_limit-p_used) THEN RAISE EXCEPTION 'Invalid or stale usage'; END IF;
 result := public.wallettracking_alchemy_usage_1028(p_start,p_end,p_through,p_limit,p_used,p_remaining,p_percent);
 UPDATE wallettracking_internal.alchemy_guard_1028 SET limit_source=p_source WHERE id;
 RETURN result || jsonb_build_object('limitSource',p_source,'periodStart',p_start);
END $$;
CREATE FUNCTION public.wallettracking_alchemy_admin_status_1030() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE result jsonb;
BEGIN
 IF public.wallettracking_is_admin() IS DISTINCT FROM TRUE THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object('manualHold',manual_hold,'quotaHold',quota_hold,'blockedUntil',blocked_until,'limitPercent',limit_percent,'periodStart',period_start,'periodEnd',period_end,'usageThrough',usage_through,'cuLimit',cu_limit,'cuUsed',cu_used,'cuRemaining',cu_remaining,'percentUsed',percent_used,'configuredLimit',configured_cu_limit,'limitSource',limit_source) INTO result FROM wallettracking_internal.alchemy_guard_1028 WHERE id;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_limit_1030() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_limit_1030() TO service_role;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_usage_write_1030(timestamptz,timestamptz,timestamptz,numeric,numeric,numeric,numeric,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_usage_write_1030(timestamptz,timestamptz,timestamptz,numeric,numeric,numeric,numeric,text) TO service_role;
REVOKE ALL ON FUNCTION public.wallettracking_alchemy_admin_status_1030() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_alchemy_admin_status_1030() TO authenticated;
COMMIT;
