BEGIN;
-- Existing values remain untouched; old cache rows have no proof of gap-free scanning.
ALTER TABLE public.historical_dex_pair_state_cache ADD COLUMN evidence_version integer NOT NULL DEFAULT 0;
COMMIT;
