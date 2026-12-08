-- 10.77: independent current holdings, never replace daily proof from browser.
BEGIN;
CREATE TABLE public.wallet_current_chain_1077 (
 user_id uuid NOT NULL, wallet_id uuid NOT NULL, chain text NOT NULL,
 payload jsonb CHECK(payload IS NULL OR jsonb_typeof(payload)='array'),
 refreshed_at timestamptz, attempted_at timestamptz NOT NULL,
 last_error text, source text NOT NULL CHECK(source IN ('daily','manual','legacy-daily')),
 PRIMARY KEY(user_id,wallet_id,chain),
 FOREIGN KEY(user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE,
 CHECK((payload IS NULL)=(refreshed_at IS NULL))
);
CREATE TABLE public.wallet_balance_lease_1077 (
 user_id uuid NOT NULL, wallet_id uuid NOT NULL, token uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('daily','manual')), chain text, scan_day date,
 expires_at timestamptz NOT NULL,
 PRIMARY KEY(user_id,wallet_id),
 FOREIGN KEY(user_id,wallet_id) REFERENCES public.wallets(user_id,id) ON DELETE CASCADE,
 CHECK((kind='daily' AND scan_day IS NOT NULL AND chain IS NULL) OR (kind='manual' AND scan_day IS NULL AND chain IS NOT NULL))
);
ALTER TABLE public.wallet_current_chain_1077 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_balance_lease_1077 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.wallet_current_chain_1077, public.wallet_balance_lease_1077 FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.wallet_current_chain_1077,public.wallet_balance_lease_1077 TO service_role;
-- Seed only the proven complete daily wallet cache; preserve original timestamps.
INSERT INTO public.wallet_current_chain_1077(user_id,wallet_id,chain,payload,refreshed_at,attempted_at,source)
SELECT c.user_id,c.wallet_id,i->>'chain',jsonb_agg(i),c.updated_at,c.updated_at,'legacy-daily'
FROM public.wallet_daily_refresh_cache c JOIN public.wallets w ON (w.user_id,w.id)=(c.user_id,c.wallet_id)
CROSS JOIN LATERAL jsonb_array_elements(c.payload) i
GROUP BY c.user_id,c.wallet_id,i->>'chain',c.updated_at
HAVING count(*) FILTER(WHERE i->>'is_native'='true' AND i->'amount' IS NOT NULL)=1;
-- An address edit must never show an old address's holdings or accept an in-flight result.
CREATE FUNCTION public.wallettracking_balance_address_change_1077() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF (OLD.evm_address_ciphertext,OLD.btc_address_ciphertext,OLD.xrp_address_ciphertext,OLD.sol_address_ciphertext,OLD.tron_address_ciphertext,OLD.akash_address_ciphertext,OLD.encryption_version,OLD.key_version)
 IS DISTINCT FROM (NEW.evm_address_ciphertext,NEW.btc_address_ciphertext,NEW.xrp_address_ciphertext,NEW.sol_address_ciphertext,NEW.tron_address_ciphertext,NEW.akash_address_ciphertext,NEW.encryption_version,NEW.key_version) THEN
  IF EXISTS(SELECT 1 FROM public.wallet_balance_lease_1077 l WHERE (l.user_id,l.wallet_id)=(OLD.user_id,OLD.id) AND l.expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'Wallet balance refresh running'; END IF;
  IF (extract(hour from clock_timestamp() AT TIME ZONE 'Europe/Zurich')>=1 AND extract(hour from clock_timestamp() AT TIME ZONE 'Europe/Zurich')<4) THEN RAISE EXCEPTION 'Address changes unavailable during daily refresh'; END IF;
  DELETE FROM public.wallet_balance_lease_1077 WHERE (user_id,wallet_id)=(OLD.user_id,OLD.id);
  DELETE FROM public.wallet_current_chain_1077 c USING public.chains ch WHERE (c.user_id,c.wallet_id)=(OLD.user_id,OLD.id) AND c.chain=ch.chain_key AND
   (OLD.encryption_version IS DISTINCT FROM NEW.encryption_version OR OLD.key_version IS DISTINCT FROM NEW.key_version OR CASE ch.wallet_type
   WHEN 'evm' THEN OLD.evm_address_ciphertext IS DISTINCT FROM NEW.evm_address_ciphertext WHEN 'btc' THEN OLD.btc_address_ciphertext IS DISTINCT FROM NEW.btc_address_ciphertext
   WHEN 'xrp' THEN OLD.xrp_address_ciphertext IS DISTINCT FROM NEW.xrp_address_ciphertext WHEN 'sol' THEN OLD.sol_address_ciphertext IS DISTINCT FROM NEW.sol_address_ciphertext
   WHEN 'tron' THEN OLD.tron_address_ciphertext IS DISTINCT FROM NEW.tron_address_ciphertext WHEN 'akash' THEN OLD.akash_address_ciphertext IS DISTINCT FROM NEW.akash_address_ciphertext ELSE true END);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER wallettracking_balance_address_change_1077 BEFORE UPDATE ON public.wallets FOR EACH ROW EXECUTE FUNCTION public.wallettracking_balance_address_change_1077();
REVOKE ALL ON FUNCTION public.wallettracking_balance_address_change_1077() FROM PUBLIC,anon,authenticated;
-- Shared wallet-level lease (conservative: different chains of same wallet also serialized).
CREATE FUNCTION public.wallettracking_balance_acquire_1077(p_user uuid,p_wallet uuid,p_chain text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_token uuid:=gen_random_uuid();
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 IF extract(hour from clock_timestamp() AT TIME ZONE 'Europe/Zurich') BETWEEN 1 AND 3 THEN RETURN NULL; END IF;
 PERFORM pg_advisory_xact_lock(107700);
 PERFORM 1 FROM public.wallets WHERE (user_id,id)=(p_user,p_wallet) FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Wallet unavailable'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.chains WHERE chain_key=p_chain AND enabled AND balance_provider IS NOT NULL) THEN RAISE EXCEPTION 'Chain unavailable'; END IF;
 IF EXISTS(SELECT 1 FROM public.wallet_daily_refresh_attempts WHERE (user_id,wallet_id)=(p_user,p_wallet) AND state='running' AND lease_until>clock_timestamp()) THEN RETURN NULL; END IF;
 INSERT INTO public.wallet_balance_lease_1077 VALUES(p_user,p_wallet,v_token,'manual',p_chain,NULL,clock_timestamp()+interval '4 minutes')
 ON CONFLICT(user_id,wallet_id) DO UPDATE SET token=excluded.token,kind=excluded.kind,chain=excluded.chain,scan_day=NULL,expires_at=excluded.expires_at
 WHERE wallet_balance_lease_1077.expires_at<=clock_timestamp();
 IF NOT FOUND THEN RETURN NULL; END IF;
 RETURN v_token;
END $$;
CREATE FUNCTION public.wallettracking_daily_claim_1077(p_day date) RETURNS TABLE(user_id uuid,wallet_id uuid,token uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_user uuid; v_wallet uuid; v_token uuid:=gen_random_uuid(); v_exp timestamptz;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' OR p_day IS DISTINCT FROM (now() AT TIME ZONE 'Europe/Zurich')::date THEN RAISE EXCEPTION 'Invalid daily claim'; END IF;
 PERFORM pg_advisory_xact_lock(107700);
 INSERT INTO public.wallet_daily_refresh_attempts(user_id,wallet_id,scan_day) SELECT w.user_id,w.id,p_day FROM public.wallets w ON CONFLICT ON CONSTRAINT wallet_daily_refresh_attempts_pkey DO NOTHING;
 SELECT a.user_id,a.wallet_id INTO v_user,v_wallet FROM public.wallet_daily_refresh_attempts a
 JOIN public.wallets w ON (w.user_id,w.id)=(a.user_id,a.wallet_id)
 WHERE a.scan_day=p_day AND a.attempt_count<3 AND (a.state IN('pending','failed') OR (a.state='running' AND a.lease_until<=clock_timestamp()))
 AND NOT EXISTS(SELECT 1 FROM public.wallet_balance_lease_1077 l WHERE (l.user_id,l.wallet_id)=(a.user_id,a.wallet_id) AND l.expires_at>clock_timestamp())
 ORDER BY a.attempt_count,a.updated_at,a.user_id,a.wallet_id FOR UPDATE OF w,a SKIP LOCKED LIMIT 1;
 IF NOT FOUND THEN RETURN; END IF;
 v_exp:=clock_timestamp()+interval '4 minutes';
 UPDATE public.wallet_daily_refresh_attempts a SET attempt_count=a.attempt_count+1,state='running',lease_until=v_exp,updated_at=now() WHERE (a.user_id,a.wallet_id,a.scan_day)=(v_user,v_wallet,p_day);
 INSERT INTO public.wallet_balance_lease_1077 AS l VALUES(v_user,v_wallet,v_token,'daily',NULL,p_day,v_exp)
 ON CONFLICT ON CONSTRAINT wallet_balance_lease_1077_pkey DO UPDATE SET token=excluded.token,kind='daily',chain=NULL,scan_day=excluded.scan_day,expires_at=excluded.expires_at;
 RETURN QUERY SELECT v_user,v_wallet,v_token;
END $$;
-- Lock the wallet row, then verify fencing token. Late workers cannot publish or release a newer lease.
CREATE FUNCTION public.wallettracking_balance_fence_1077(p_user uuid,p_wallet uuid,p_token uuid) RETURNS public.wallet_balance_lease_1077
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE l public.wallet_balance_lease_1077;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 PERFORM 1 FROM public.wallets WHERE (user_id,id)=(p_user,p_wallet) FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Wallet unavailable'; END IF;
 SELECT * INTO l FROM public.wallet_balance_lease_1077 WHERE (user_id,wallet_id,token)=(p_user,p_wallet,p_token) AND expires_at>clock_timestamp() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Balance lease expired or missing'; END IF;
 RETURN l;
END $$;
-- A single chain replacement, including explicit native zero, or error metadata ONLY.
CREATE FUNCTION public.wallettracking_balance_publish_1077(p_user uuid,p_wallet uuid,p_token uuid,p_chain text,p_items jsonb,p_error text DEFAULT NULL) RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE l public.wallet_balance_lease_1077; v_at timestamptz;
BEGIN
 l:=public.wallettracking_balance_fence_1077(p_user,p_wallet,p_token);
 v_at:=clock_timestamp();
 IF (l.kind='manual' AND l.chain<>p_chain) OR NOT EXISTS(SELECT 1 FROM public.chains WHERE chain_key=p_chain AND enabled) THEN RAISE EXCEPTION 'Chain scope mismatch'; END IF;
 IF p_error IS NOT NULL THEN
  IF p_items IS NOT NULL THEN RAISE EXCEPTION 'Failure cannot publish positions'; END IF;
  INSERT INTO public.wallet_current_chain_1077 AS c(user_id,wallet_id,chain,payload,refreshed_at,attempted_at,last_error,source)
  VALUES(p_user,p_wallet,p_chain,NULL,NULL,v_at,left(p_error,500),l.kind)
  ON CONFLICT(user_id,wallet_id,chain) DO UPDATE SET attempted_at=excluded.attempted_at,last_error=excluded.last_error;
  RETURN NULL;
 END IF;
 IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 10000 THEN RAISE EXCEPTION 'Invalid positions'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_to_recordset(p_items) i(chain text,symbol text,address text,is_native boolean,amount numeric,price_usd numeric)
 WHERE i.chain IS DISTINCT FROM p_chain OR i.symbol IS NULL OR length(i.symbol) NOT BETWEEN 1 AND 120 OR i.is_native IS NULL OR i.is_native IS DISTINCT FROM (i.address IS NULL) OR (i.address IS NOT NULL AND length(i.address) NOT BETWEEN 1 AND 512) OR i.amount IS NULL OR i.amount<0 OR i.amount::text IN('NaN','Infinity','-Infinity') OR (i.price_usd IS NOT NULL AND (i.price_usd<0 OR i.price_usd::text IN('NaN','Infinity','-Infinity')))) THEN RAISE EXCEPTION 'Invalid position'; END IF;
 IF (SELECT count(*) FROM jsonb_array_elements(p_items) i WHERE i->>'is_native'='true')<>1 OR EXISTS(SELECT 1 FROM jsonb_to_recordset(p_items) i(address text) GROUP BY i.address HAVING count(*)>1) THEN RAISE EXCEPTION 'Missing native or duplicate positions'; END IF;
 INSERT INTO public.wallet_current_chain_1077 AS c VALUES(p_user,p_wallet,p_chain,p_items,v_at,v_at,NULL,l.kind)
 ON CONFLICT(user_id,wallet_id,chain) DO UPDATE SET payload=excluded.payload,refreshed_at=excluded.refreshed_at,attempted_at=excluded.attempted_at,last_error=NULL,source=excluded.source;
 RETURN v_at;
END $$;
CREATE FUNCTION public.wallettracking_balance_release_1077(p_user uuid,p_wallet uuid,p_token uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
 DELETE FROM public.wallet_balance_lease_1077 WHERE (user_id,wallet_id,token)=(p_user,p_wallet,p_token) AND kind='manual';
END $$;
CREATE FUNCTION public.wallettracking_daily_finish_1077(p_user uuid,p_wallet uuid,p_token uuid,p_day date,p_items jsonb,p_error text DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE l public.wallet_balance_lease_1077; ready boolean:=false;
BEGIN
 l:=public.wallettracking_balance_fence_1077(p_user,p_wallet,p_token);
 IF l.kind<>'daily' OR l.scan_day IS DISTINCT FROM p_day THEN RAISE EXCEPTION 'Daily scope mismatch'; END IF;
 IF p_error IS NULL THEN
  ready:=public.wallettracking_daily_complete(p_wallet,p_user,p_day,p_items);
 ELSE
  -- Setup errors may occur before any chain is attempted. Preserve all payloads;
  -- flag only previously stored chains not already processed by this lease.
  UPDATE public.wallet_current_chain_1077 SET attempted_at=clock_timestamp(),last_error='Tagesabruf unvollständig'
  WHERE (user_id,wallet_id)=(p_user,p_wallet) AND attempted_at<l.expires_at-interval '4 minutes';
  PERFORM public.wallettracking_daily_fail(p_wallet,p_user,p_day,p_error);
 END IF;
 DELETE FROM public.wallet_balance_lease_1077 WHERE (user_id,wallet_id,token)=(p_user,p_wallet,p_token);
 RETURN ready;
END $$;
-- Read-only user endpoint, no direct table privileges, no browser writes to daily proof.
CREATE FUNCTION public.wallettracking_current_balances_1077(p_wallet uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR auth.role() IS DISTINCT FROM 'authenticated' THEN RAISE EXCEPTION 'Authentication required'; END IF;
 RETURN (SELECT coalesce(jsonb_agg(to_jsonb(c)-'user_id' ORDER BY c.wallet_id,c.chain),'[]'::jsonb) FROM public.wallet_current_chain_1077 c WHERE c.user_id=auth.uid() AND (p_wallet IS NULL OR c.wallet_id=p_wallet));
END $$;
REVOKE ALL ON FUNCTION public.wallettracking_balance_acquire_1077(uuid,uuid,text),public.wallettracking_daily_claim_1077(date),public.wallettracking_balance_fence_1077(uuid,uuid,uuid),public.wallettracking_balance_publish_1077(uuid,uuid,uuid,text,jsonb,text),public.wallettracking_balance_release_1077(uuid,uuid,uuid),public.wallettracking_daily_finish_1077(uuid,uuid,uuid,date,jsonb,text),public.wallettracking_current_balances_1077(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wallettracking_balance_acquire_1077(uuid,uuid,text),public.wallettracking_daily_claim_1077(date),public.wallettracking_balance_fence_1077(uuid,uuid,uuid),public.wallettracking_balance_publish_1077(uuid,uuid,uuid,text,jsonb,text),public.wallettracking_balance_release_1077(uuid,uuid,uuid),public.wallettracking_daily_finish_1077(uuid,uuid,uuid,date,jsonb,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.wallettracking_current_balances_1077(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.wallettracking_replace_own_automated_snapshot(jsonb) FROM authenticated,anon,PUBLIC;
-- Old worker entry points must not bypass fencing. Owner (new SECURITY DEFINER wrapper) retains execute.
REVOKE EXECUTE ON FUNCTION public.wallettracking_daily_claim(date),public.wallettracking_daily_complete(uuid,uuid,date,jsonb),public.wallettracking_daily_fail(uuid,uuid,date,text) FROM service_role,PUBLIC,anon,authenticated;
COMMIT;
