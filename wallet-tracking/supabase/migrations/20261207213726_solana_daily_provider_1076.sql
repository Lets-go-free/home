BEGIN;
DO $migration$
DECLARE v_count integer;
BEGIN
 UPDATE public.chains SET rpc_url = 'https://api.mainnet.solana.com'
 WHERE chain_key = 'sol' AND wallet_type = 'sol' AND balance_provider = 'solana_rpc' AND enabled
   AND archive_rpc_provider = 'alchemy'
   AND rtrim(archive_rpc_url, '/') = 'https://solana-mainnet.g.alchemy.com/v2'
   AND (rpc_url IS NULL OR rpc_url = 'https://api.mainnet.solana.com');
 GET DIAGNOSTICS v_count = ROW_COUNT;
 IF v_count <> 1 THEN RAISE EXCEPTION 'Unexpected Solana chain configuration; inspect before retry'; END IF;
END $migration$;
COMMIT;
