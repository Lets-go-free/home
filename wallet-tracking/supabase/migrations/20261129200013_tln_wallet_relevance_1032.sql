BEGIN;
CREATE TABLE public.tln_vow_wallet_relevance_1032 (
 user_id uuid NOT NULL,
 wallet_id uuid NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
 fingerprint text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
 relevant boolean NOT NULL,
 checked_at timestamptz NOT NULL,
 PRIMARY KEY (user_id,wallet_id)
);
ALTER TABLE public.tln_vow_wallet_relevance_1032 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tln_vow_wallet_relevance_1032 FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.tln_vow_wallet_relevance_1032 TO service_role;
CREATE FUNCTION public.wallettracking_tln_relevance_save_1032(p_user uuid,p_wallet uuid,p_ciphertext text,p_fingerprint text,p_relevant boolean,p_checked_at timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_relevant IS NULL OR p_checked_at IS NULL OR p_checked_at > clock_timestamp() + interval '10 seconds' OR p_checked_at < clock_timestamp()-interval '5 minutes' OR p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN RETURN false; END IF;
 PERFORM 1 FROM public.wallets WHERE id=p_wallet AND user_id=p_user AND evm_address_ciphertext=p_ciphertext AND encryption_version=1 AND key_version=1 FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.tln_vow_wallet_relevance_1032 AS c (user_id,wallet_id,fingerprint,relevant,checked_at)
 VALUES (p_user,p_wallet,p_fingerprint,p_relevant,p_checked_at)
 ON CONFLICT (user_id,wallet_id) DO UPDATE SET fingerprint=excluded.fingerprint,relevant=excluded.relevant,checked_at=excluded.checked_at
 WHERE excluded.checked_at>=c.checked_at AND (c.fingerprint<>excluded.fingerprint OR NOT c.relevant OR excluded.relevant);
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_tln_relevance_save_1032(uuid,uuid,text,text,boolean,timestamptz) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_tln_relevance_save_1032(uuid,uuid,text,text,boolean,timestamptz) TO service_role;
COMMIT;
