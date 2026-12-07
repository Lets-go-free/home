-- Step after migration. Read-only. Baseline counts can legitimately change with new activity.
WITH fks AS (
 SELECT k.conname,k.convalidated,k.confrelid,k.contype
 FROM pg_constraint k JOIN pg_namespace n ON n.oid=k.connamespace
 WHERE n.nspname='public' AND k.contype='f' AND k.conname LIKE '%_scope_1074_fk'
), nft AS (
 SELECT * FROM public.project_nft_ownership
), ranges AS (
 SELECT id,user_id,project_key,chain_key,lower(nft_contract) AS contract,nft_id,
  int8range(owned_from_block,owned_to_block,'[)') AS period
 FROM nft WHERE owned_from_block IS NOT NULL AND (owned_to_block IS NOT NULL OR is_current)
), reference_claims AS (
 SELECT c.id,c.reward_aptm,c.reward_usd,c.block_number,o.owned_from_block,o.owned_to_block
 FROM nft o JOIN public.project_nft_claims c
 ON c.user_id=o.user_id AND c.wallet_id=o.wallet_id AND c.project_key=o.project_key
 AND c.chain_key=o.chain_key AND lower(c.nft_contract)=lower(o.nft_contract) AND c.nft_id=o.nft_id
 WHERE o.id IN (1834,1838,1841)
)
SELECT
 (SELECT count(*) FROM fks WHERE confrelid='public.wallets'::regclass AND convalidated) AS validierte_wallet_fks,
 (SELECT count(*) FROM fks WHERE confrelid='public.snapshots'::regclass AND convalidated) AS validierte_snapshot_fks,
 (SELECT count(*) FROM pg_constraint WHERE connamespace='public'::regnamespace AND conname IN ('wallets_user_id_id_1074_key','snapshots_user_id_id_1074_key','nft_ownership_valid_blocks_1074','nft_ownership_no_overlap_1074') AND convalidated) AS validierte_schutz_constraints,
 (SELECT count(*) FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid WHERE c.relname IN ('nft_ownership_period_1074_uidx','nft_ownership_current_1074_uidx') AND i.indisunique AND i.indisvalid AND i.indisready) AS gueltige_unique_indizes,
 (SELECT count(*) FROM nft) AS ownership_gesamt,
 (SELECT count(*) FROM nft WHERE id IN (1834,1838,1841)) AS erhaltene_referenzperioden,
 (SELECT count(*) FROM nft WHERE id IN (1837,1839,1842)) AS verbleibende_duplikate,
 (SELECT count(*) FROM ranges a JOIN ranges b ON a.id<b.id AND a.user_id=b.user_id AND a.project_key=b.project_key AND a.chain_key=b.chain_key AND a.contract=b.contract AND a.nft_id=b.nft_id AND a.period && b.period) AS ueberschneidende_bekannte_perioden,
 (SELECT count(*) FROM public.project_nft_claims) AS claims_gesamt,
 (SELECT count(*) FROM reference_claims) AS referenz_claims,
 (SELECT count(*) FROM reference_claims WHERE block_number<owned_from_block OR block_number>owned_to_block) AS referenz_claims_ausserhalb,
 (SELECT sum(reward_aptm) FROM reference_claims) AS referenz_reward_aptm,
 (SELECT sum(reward_usd) FROM reference_claims) AS referenz_reward_usd;
