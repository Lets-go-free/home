-- 10.33: restore the original least-privilege model after the manual grant.
-- The worker writes exclusively through the existing SECURITY DEFINER RPC.
BEGIN;
DO $$
DECLARE
  f oid := to_regprocedure('public.wallettracking_tln_relevance_save_1032(uuid,uuid,text,text,boolean,timestamptz)');
  t oid := to_regclass('public.tln_vow_wallet_relevance_1032');
  fn_owner oid;
BEGIN
  IF f IS NULL OR t IS NULL THEN RAISE EXCEPTION '10.32 prerequisite missing'; END IF;
  SELECT proowner INTO fn_owner FROM pg_proc WHERE oid=f AND prosecdef;
  IF fn_owner IS NULL OR fn_owner=(SELECT oid FROM pg_roles WHERE rolname='service_role') THEN
    RAISE EXCEPTION 'Expected independently owned SECURITY DEFINER RPC';
  END IF;
  IF NOT has_function_privilege('service_role',f,'EXECUTE')
    OR has_function_privilege('authenticated',f,'EXECUTE')
    OR has_function_privilege('anon',f,'EXECUTE')
    OR NOT has_table_privilege(fn_owner,t,'SELECT')
    OR NOT has_table_privilege(fn_owner,t,'INSERT')
    OR NOT has_table_privilege(fn_owner,t,'UPDATE')
    OR NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_roles r ON r.oid=fn_owner
       WHERE c.oid=t AND c.relrowsecurity AND (r.rolsuper OR r.rolbypassrls OR (c.relowner=fn_owner AND NOT c.relforcerowsecurity)))
    THEN RAISE EXCEPTION 'Unexpected RPC privileges or RLS configuration'; END IF;
END $$;
REVOKE INSERT, UPDATE ON TABLE public.tln_vow_wallet_relevance_1032 FROM service_role;
DO $$
BEGIN
  IF NOT has_table_privilege('service_role','public.tln_vow_wallet_relevance_1032','SELECT')
    OR has_table_privilege('service_role','public.tln_vow_wallet_relevance_1032','INSERT')
    OR has_table_privilege('service_role','public.tln_vow_wallet_relevance_1032','UPDATE')
    THEN RAISE EXCEPTION 'Unexpected effective grants; rollback'; END IF;
END $$;
COMMIT;
