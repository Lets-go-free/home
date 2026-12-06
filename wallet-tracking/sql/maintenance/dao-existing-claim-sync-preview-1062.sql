-- Run separately AFTER migration 10.62, BEFORE browser/Edge deployment if possible.
-- Supabase SQL Editor (postgres). No data writes; eligibility function takes transient row locks.
-- Scope: affected wallet from the 06.12.2026 live audit. No production hard-coded scope.
WITH target AS (
 SELECT w.user_id,w.id AS wallet_id FROM public.wallets w
 WHERE w.id='4c16c7a8-d22a-46c8-ba09-adb9a91b9542'::uuid
), eligible AS MATERIALIZED (
 SELECT e.tx_hash FROM target w CROSS JOIN LATERAL
 public.wallettracking_dao_existing_paid_eligible_1062(w.user_id,w.wallet_id,501) e
), candidates AS (
 SELECT c.tx_hash,c.canonical_existing_verified,c.audit_classification,c.payout_status,c.claim_pipeline_status
 FROM target w JOIN public.dao_reward_claim_candidates c ON c.user_id=w.user_id AND c.wallet_id=w.wallet_id
 WHERE c.project_key='dao1' AND c.chain_key='apertum'
)
SELECT (SELECT count(*) FROM target) AS wallet_vorhanden,
 (SELECT count(*) FROM eligible) AS synchronisierbar,
 (SELECT count(*) FROM candidates WHERE canonical_existing_verified IS TRUE) AS bereits_markiert,
 (SELECT count(*) FROM candidates WHERE canonical_existing_verified IS DISTINCT FROM TRUE
    AND audit_classification IS NULL AND payout_status='pending' AND claim_pipeline_status IS DISTINCT FROM 'completed') AS offene_pending_kandidaten,
 (SELECT count(*) FROM candidates WHERE canonical_existing_verified IS DISTINCT FROM TRUE
    AND audit_classification IS NULL AND payout_status='pending' AND claim_pipeline_status IS DISTINCT FROM 'completed'
    AND NOT EXISTS(SELECT 1 FROM eligible e WHERE e.tx_hash=candidates.tx_hash)) AS offene_nicht_synchronisierbar;
