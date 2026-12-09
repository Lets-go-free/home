-- Read-only inventory; definitions are not returned, so no unrelated SQL secrets exposed.
SELECT 'function' AS kind,n.nspname AS schema_name,p.proname AS object_name,
 pg_get_function_identity_arguments(p.oid) AS detail
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname IN ('public','wallettracking_internal') AND p.prokind IN ('f','p')
 AND (p.prosrc ILIKE '%aptm_price_history%' OR p.prosrc ILIKE '%aptm_price_coverage%' OR p.prosrc ILIKE '%aptm_price_anchors%')
UNION ALL
SELECT 'view',schemaname,viewname,'' FROM pg_views
WHERE schemaname IN ('public','wallettracking_internal')
 AND (definition ILIKE '%aptm_price_history%' OR definition ILIKE '%aptm_price_coverage%' OR definition ILIKE '%aptm_price_anchors%')
UNION ALL
SELECT 'table',n.nspname,c.relname,pg_size_pretty(pg_total_relation_size(c.oid))
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('aptm_price_history','aptm_price_coverage','aptm_price_anchors','historical_dex_pair_state_cache')
ORDER BY kind,schema_name,object_name;
