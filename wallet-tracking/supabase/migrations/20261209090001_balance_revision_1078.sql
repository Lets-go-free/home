BEGIN;
CREATE FUNCTION public.wallettracking_balance_revision_1078() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR auth.role() IS DISTINCT FROM 'authenticated' THEN RAISE EXCEPTION 'Authentication required'; END IF;
 RETURN jsonb_build_object('balances',(
  SELECT md5(coalesce(string_agg(jsonb_build_array(c.wallet_id,c.chain,c.attempted_at,c.refreshed_at,c.source,c.last_error)::text,'|' ORDER BY c.wallet_id,c.chain),''))
  FROM public.wallet_current_chain_1077 c WHERE c.user_id=auth.uid()),
 'history',(SELECT md5(coalesce(string_agg(jsonb_build_array(h.sample_day,h.captured_at)::text,'|' ORDER BY h.sample_day),''))
  FROM public.wallet_daily_balance_history h WHERE h.user_id=auth.uid()));
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_balance_revision_1078() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_balance_revision_1078() TO authenticated;
COMMIT;
