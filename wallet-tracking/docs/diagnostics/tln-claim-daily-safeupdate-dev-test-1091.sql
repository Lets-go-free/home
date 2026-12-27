-- DEV only, after 10.91; run after 04:20 Europe/Zurich, with all jobs OFF.
-- Reproduce the actual Supabase REST safeupdate session behaviour.
-- No RPC HTTP, no provider calls; all control-state changes rolled back.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
load 'safeupdate';
set local role service_role;
set local request.jwt.claims='{"role":"service_role"}';
do $test$
declare
 stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
 a constant uuid:='10850000-0000-4000-8000-000000000001';
 b constant uuid:='10850000-0000-4000-8000-000000000002';
 c constant uuid:='10850000-0000-4000-8000-000000000003';
 phase_name text; h bigint; n integer; first_wallet uuid; next_wallet uuid;
 guard_rejected boolean:=false;
begin
 if (stamp at time zone 'Europe/Zurich')::time<time '04:20' then
   raise exception 'Run this DEV-only test after 04:20 CH';
 end if;
 if exists(select 1 from public.tln_vow_claim_daily_1085 where lease_until>stamp) then
   raise exception 'Claim scheduler already active';
 end if;
 begin
   update public.tln_vow_claim_daily_phase_1085 set failures=failures;
 exception when cardinality_violation then
   if position('UPDATE requires a WHERE clause' in SQLERRM)=0 then raise; end if;
   guard_rejected:=true;
 end;
 if not guard_rejected then raise exception 'safeupdate not active in this session'; end if;
 update public.tln_vow_claim_daily_1085 set scan_day=day_ch-1,target_head=1,runs=240,
   lease_id=null,lease_until=null,lease_phase=null,raw_user=null,raw_wallet=null where id;
 update public.tln_vow_claim_daily_phase_1085 set last_started=case when phase='raw' then null else stamp end,
   next_due=stamp+interval '1 day',failures=3 where phase in ('raw','replay','facts','cost');
 if not public.wallettracking_tln_claim_daily_due_1085() then raise exception 'New day not due'; end if;
 select phase,target_head into phase_name,h from public.wallettracking_tln_claim_daily_lease_1085(a);
 if phase_name is distinct from 'raw' or h is not null then raise exception 'Daily reset or raw selection failed'; end if;
 if (select count(*) from public.tln_vow_claim_daily_phase_1085 p
    where p.phase<>'raw' and p.failures=0 and p.next_due<=clock_timestamp())<>3 then raise exception 'Other phases not reset'; end if;
 if not exists(select 1 from public.tln_vow_claim_daily_1085 d where d.id and d.scan_day=day_ch and d.runs=1 and d.target_head is null)
    then raise exception 'New day state incorrect'; end if;
 if exists(select 1 from pg_proc p where p.oid='public.wallettracking_tln_claim_daily_lease_1085(uuid)'::regprocedure
    and (p.prosecdef or has_function_privilege('anon',p.oid,'EXECUTE') or has_function_privilege('authenticated',p.oid,'EXECUTE') or not has_function_privilege('service_role',p.oid,'EXECUTE')))
    then raise exception 'Daily lease ACL changed'; end if;
 if public.wallettracking_tln_claim_daily_due_1085() then raise exception 'Active lease shown due'; end if;
 select count(*) into n from public.wallettracking_tln_claim_daily_lease_1085(b);
 if n<>0 then raise exception 'Concurrent lease admitted'; end if;
 if public.wallettracking_tln_claim_daily_head_1085(b,200000) then raise exception 'Foreign lease set head'; end if;
 if not public.wallettracking_tln_claim_daily_head_1085(a,139928931) then raise exception 'Head not saved'; end if;
 if public.wallettracking_tln_claim_daily_head_1085(a,139928932) then raise exception 'Head changed'; end if;
 if public.wallettracking_tln_claim_daily_finish_1085(b,'idle') then raise exception 'Foreign finish accepted'; end if;
 -- Use existing eligible DEV wallets if present. No wallet data is read by the test output.
 select q.wallet_id into first_wallet from public.wallettracking_tln_claim_daily_raw_target_1085(a) q;
 if first_wallet is not null then
   if not public.wallettracking_tln_claim_daily_finish_1085(a,'retry') then raise exception 'Raw retry failed'; end if;
   if not exists(select 1 from public.tln_vow_claim_raw_retry_1085 where wallet_id=first_wallet
      and scan_day=day_ch and failures>0 and next_due>stamp) then raise exception 'Wallet not backlogged'; end if;
   update public.tln_vow_claim_daily_phase_1085 set next_due=case when phase='raw' then stamp else stamp+interval '1 day' end where phase in ('raw','replay','facts','cost');
   select phase,target_head into phase_name,h from public.wallettracking_tln_claim_daily_lease_1085(b);
   if phase_name is distinct from 'raw' or h is distinct from 139928931 then raise exception 'Fixed head lost'; end if;
   select q.wallet_id into next_wallet from public.wallettracking_tln_claim_daily_raw_target_1085(b) q;
   if next_wallet=first_wallet then raise exception 'Failed wallet selected again'; end if;
   if not public.wallettracking_tln_claim_daily_finish_1085(b,case when next_wallet is null then 'idle' else 'retry' end)
       then raise exception 'Raw second finish failed'; end if;
 else
   if not public.wallettracking_tln_claim_daily_finish_1085(a,'idle') then raise exception 'Idle finish failed'; end if;
 end if;
 update public.tln_vow_claim_daily_phase_1085 set next_due=case when phase='facts' then stamp else stamp+interval '1 day' end,failures=0 where phase in ('raw','replay','facts','cost');
 select phase into phase_name from public.wallettracking_tln_claim_daily_lease_1085(c);
 if phase_name is distinct from 'facts' then raise exception 'Facts phase not selected'; end if;
 -- Emulate a crashed worker. Reservation must remain and late finish must fail.
 update public.tln_vow_claim_daily_1085 set lease_until=stamp-interval '1 second' where id;
 if public.wallettracking_tln_claim_daily_finish_1085(c,'work') then raise exception 'Expired finish accepted'; end if;
 if not exists(select 1 from public.tln_vow_claim_daily_phase_1085 where phase='facts' and failures=1 and next_due>stamp)
   then raise exception 'Crash lost backoff'; end if;
 update public.tln_vow_claim_daily_phase_1085 set next_due=stamp,failures=0 where phase in ('raw','replay','facts','cost');
 update public.tln_vow_claim_daily_1085 set runs=240 where id;
 if public.wallettracking_tln_claim_daily_due_1085() then raise exception 'Daily cap ignored'; end if;
 select count(*) into n from public.wallettracking_tln_claim_daily_lease_1085(a);
 if n<>0 then raise exception 'Lease exceeded daily cap'; end if;
 raise notice 'safeupdate active, day rollover, four-phase reset, lease ACL, head, raw backoff, expiry and cap: OK';
end;
$test$;
rollback;
