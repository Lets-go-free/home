-- Separate idempotency test after RLS/ownership tests. No provider calls.
BEGIN;
SET LOCAL lock_timeout='3s';
SELECT set_config('request.jwt.claim.role','service_role',true),set_config('request.jwt.claims','{"role":"service_role"}',true);
DO $test$
DECLARE c public.dao_reward_claim_candidates%ROWTYPE; v_before jsonb; v_after jsonb; res jsonb;
BEGIN
 SELECT * INTO STRICT c FROM public.dao_reward_claim_candidates
 WHERE project_key='dao1' AND chain_key='apertum' AND claim_pipeline_status='completed'
 AND claim_pipeline_reason='native-claim-created' AND ownership_auto_attempted_at IS NOT NULL
 AND canonical_existing_verified IS FALSE AND audit_classification IS NULL
 ORDER BY claim_pipeline_checked_at DESC LIMIT 1;
 SELECT jsonb_agg(to_jsonb(n) ORDER BY n.id) INTO v_before FROM public.project_nft_claims n
 WHERE n.user_id=c.user_id AND n.project_key=c.project_key AND n.chain_key=c.chain_key AND n.tx_hash=c.tx_hash;
 IF v_before IS NULL OR jsonb_array_length(v_before)<>1 THEN RAISE EXCEPTION 'Missing or duplicate reference claim'; END IF;
 res:=public.wallettracking_dao_finalize_single_claim_with_metadata(c.user_id,c.wallet_id,c.tx_hash,NULL,NULL,NULL,false,NULL);
 SELECT jsonb_agg(to_jsonb(n) ORDER BY n.id) INTO v_after FROM public.project_nft_claims n
 WHERE n.user_id=c.user_id AND n.project_key=c.project_key AND n.chain_key=c.chain_key AND n.tx_hash=c.tx_hash;
 IF res->>'status' IS DISTINCT FROM 'completed' OR res->>'reason' IS DISTINCT FROM 'already-completed' OR (res->>'claimsCreated')::int IS DISTINCT FROM 0
 OR v_before IS DISTINCT FROM v_after THEN RAISE EXCEPTION 'Completed claim changed or re-created: %',res; END IF;
END $test$;
SELECT 'PASS' AS completed_claim_wiederholung;
ROLLBACK;
