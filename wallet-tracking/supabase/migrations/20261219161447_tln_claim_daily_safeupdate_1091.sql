-- 10.91: preserve REST safeupdate protection during the Zurich day rollover.
-- Only the four declared daily phases are reset; function signature, ACL, lease logic unchanged.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create or replace function public.wallettracking_tln_claim_daily_lease_1085(p_lease_id uuid)
returns table(phase text,target_head bigint)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; chosen text; stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
begin
 if p_lease_id is null or (stamp at time zone 'Europe/Zurich')::time<time '04:20' then return; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_until>stamp or d.scan_day>day_ch then return; end if;
 if d.scan_day<day_ch then
   update public.tln_vow_claim_daily_phase_1085 p set failures=0,next_due=stamp
   where p.phase in ('raw','replay','facts','cost');
   update public.tln_vow_claim_daily_1085 x set scan_day=day_ch,target_head=null,runs=0,
     lease_id=null,lease_until=null,lease_phase=null,raw_user=null,raw_wallet=null where x.id;
   d.runs:=0;d.target_head:=null;
 end if;
 if d.runs>=240 then return; end if;
 select p.phase into chosen from public.tln_vow_claim_daily_phase_1085 p
   where p.next_due<=stamp and p.failures<3 order by p.last_started nulls first,p.phase limit 1;
 if not found then return; end if;
 -- Reserve failure/backoff BEFORE external work; crashes are not free retries.
 update public.tln_vow_claim_daily_phase_1085 p set last_started=stamp,next_due=stamp+interval '15 minutes',
   failures=p.failures+1,last_outcome='leased' where p.phase=chosen;
 update public.tln_vow_claim_daily_1085 x set lease_id=p_lease_id,lease_until=stamp+interval '3 minutes',
   lease_phase=chosen,runs=x.runs+1,raw_user=null,raw_wallet=null where x.id;
 return query select chosen,d.target_head;
end;
$$;
commit;
