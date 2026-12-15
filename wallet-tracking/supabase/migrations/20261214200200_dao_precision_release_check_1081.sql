-- WalletTracking 10.81: validate the existing exact DAO amount helper.
-- No business data, grants, schema or cron changes. A failed check aborts the release.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
DO $wt_release_check$
DECLARE
    helper_oid oid := to_regprocedure('public.wallettracking_dao_raw_decimal(text,integer)');
BEGIN
    IF helper_oid IS NULL THEN
        RAISE EXCEPTION 'DAO exact amount helper missing';
    END IF;
    IF public.wallettracking_dao_raw_decimal('8845900000000000001',18) * 0.5
       IS DISTINCT FROM 4.4229500000000000005::numeric THEN
        RAISE EXCEPTION 'DAO exact USD precision check failed';
    END IF;
    IF has_function_privilege('anon',helper_oid,'EXECUTE')
       OR has_function_privilege('authenticated',helper_oid,'EXECUTE')
       OR NOT has_function_privilege('service_role',helper_oid,'EXECUTE') THEN
        RAISE EXCEPTION 'DAO exact amount helper permissions changed';
    END IF;
    RAISE NOTICE 'DAO exact amount and permission check passed';
END;
$wt_release_check$;
COMMIT;
