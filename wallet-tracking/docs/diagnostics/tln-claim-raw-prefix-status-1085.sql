-- Aggregate read-only acceptance/inventory for 10.85; no addresses or IDs.
begin read only;
select '01 Prefix-Audit' as bereich,jsonb_build_object(
 'bestaetigte_spruenge',count(*),'wallets',count(distinct wallet_id),
 'uebersprungene_bloecke',coalesce(sum(new_cursor-coalesce(old_cursor,-1)),0),
 'letzter_nachweis',max(verified_at)) as ergebnis
from public.tln_vow_claim_raw_prefix_audit_1085
union all
select '02 Raw-Praefix-Retry',jsonb_build_object(
 'versuch_heute',count(*) filter(where prefix_attempt_day=(now() at time zone 'Europe/Zurich')::date),
 'nicht_abgeschlossen',count(*) filter(where prefix_pending),
 'widerspruch_pruefen',count(*) filter(where prefix_conflict_block is not null),
 'aeltester_widerspruchsblock',min(prefix_conflict_block))
from public.tln_vow_claim_raw_retry_1085;
rollback;
