-- Replace only the verified metadata finalizer's same-block history guard.
-- Candidate, claim, price and cron data are not migrated.
DO $migration$
DECLARE
  definition text;
  original constant text := $old$
           AND (SELECT count(*) FROM public.apertum_nft_transfer_cache tr
             WHERE tr.chain_key='apertum' AND lower(tr.nft_contract)=lower(c.nft_contract)
               AND tr.nft_id=c.nft_id AND tr.block_number=(SELECT max(p.block_number)
                 FROM public.apertum_nft_transfer_cache p WHERE p.chain_key='apertum'
                   AND lower(p.nft_contract)=lower(c.nft_contract) AND p.nft_id=c.nft_id
                   AND p.block_number<c.claim_block))=1$old$;
  replacement constant text := $new$
           AND EXISTS (
             SELECT 1
             FROM (
               SELECT count(*) AS total,
                      count(DISTINCT ordered.log_index) AS unique_indices,
                      bool_and(ordered.log_index >= 0 AND coalesce(ordered.recipient ~ '^0x[0-9a-f]{40}$', false)
                        AND (ordered.position = 1 OR
                             coalesce(ordered.sender = ordered.previous_recipient, false))) AS valid_chain
               FROM (
                 SELECT z.log_index, lower(z.from_address) AS sender, lower(z.to_address) AS recipient,
                        row_number() OVER by_log AS position,
                        lag(lower(z.to_address)) OVER by_log AS previous_recipient
                 FROM public.apertum_nft_transfer_cache z
                 WHERE z.chain_key = 'apertum' AND lower(z.nft_contract) = lower(c.nft_contract)
                   AND z.nft_id = c.nft_id AND z.block_number = (
                     SELECT max(p.block_number)
                     FROM public.apertum_nft_transfer_cache p
                     WHERE p.chain_key = 'apertum' AND lower(p.nft_contract) = lower(c.nft_contract)
                       AND p.nft_id = c.nft_id AND p.block_number < c.claim_block
                   )
                 WINDOW by_log AS (ORDER BY z.log_index)
               ) ordered
             ) proof
             WHERE proof.total > 0 AND proof.total = proof.unique_indices
               AND proof.valid_chain IS TRUE
           )$new$;
BEGIN
  SELECT pg_get_functiondef(
    'public.wallettracking_dao_finalize_single_claim_with_metadata(uuid,uuid,text,text,integer,numeric,boolean,text)'::regprocedure
  ) INTO definition;

  IF strpos(definition, replacement) > 0 THEN
    RETURN;
  END IF;
  IF md5(definition) <> '8dd5ce9b720bbb4c418244cdc06dfd39'
     OR position(original IN definition) = 0
     OR length(definition) - length(replace(definition, original, '')) <> length(original) THEN
    RAISE EXCEPTION 'DAO miner finalizer differs from the verified live definition';
  END IF;

  EXECUTE replace(definition, original, replacement);
END;
$migration$;
