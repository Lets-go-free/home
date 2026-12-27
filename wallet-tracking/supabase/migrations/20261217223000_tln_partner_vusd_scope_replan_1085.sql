-- Synchronize daily vUSD scope with newly committed verified team facts.
-- Does not make the event cursor a graph-completeness assertion.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

alter table public.tln_partner_vusd_plan_1085
  add column scope_revision bigint not null default -1 check(scope_revision>=-1);
alter table public.tln_partner_vusd_daily_1085
  add column in_scope boolean not null default true;

-- Two seeded cursors contribute a baseline of 2, even before the first delta.
-- Only successful cache additions change their monotonic scope counters;
-- empty windows and migration/upgrade review-only events do not replan balances.
create function public.wallettracking_tln_partner_vusd_scope_revision_1085()
returns bigint language sql stable security invoker set search_path=pg_catalog,public as $$
  select (count(*)+coalesce(sum(scope_revision),0))::bigint from public.tln_team_graph_event_cursor_1085
$$;
revoke all on function public.wallettracking_tln_partner_vusd_scope_revision_1085() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_scope_revision_1085() to service_role;

create or replace function public.wallettracking_tln_partner_vusd_state_1085()
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 select jsonb_build_object('planned',exists(select 1 from public.tln_partner_vusd_plan_1085
   where id and scan_day=(now() at time zone 'Europe/Zurich')::date
     and scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085()),
   'day',(now() at time zone 'Europe/Zurich')::date)
$$;
revoke all on function public.wallettracking_tln_partner_vusd_state_1085() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_state_1085() to service_role;

create or replace function public.wallettracking_tln_partner_vusd_plan_1085(p_roots text[])
returns jsonb language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date:=(now() at time zone 'Europe/Zurich')::date; v_revision bigint; v_scope text[]; n integer;
begin
 if p_roots is null or cardinality(p_roots)>10000 or exists(
    select 1 from unnest(p_roots) r where r is null or r !~ '^0x[0-9a-f]{40}$') then
    raise exception 'invalid_partner_roots';
 end if;
 perform pg_advisory_xact_lock(1085,171200);
 perform pg_advisory_xact_lock(1085,171201);
 -- Read revision BEFORE evaluating graph scope. If the graph changes while
 -- planning, a subsequent state check will identify the newer revision.
 v_revision:=public.wallettracking_tln_partner_vusd_scope_revision_1085();
 if exists(select 1 from public.tln_partner_vusd_plan_1085 where id and scan_day=d and scope_revision=v_revision) then
   return jsonb_build_object('planned',true,'day',d,'new_plan',false);
 end if;
 -- Do not change the current queue while another balance batch is in flight.
 if exists(select 1 from public.tln_partner_vusd_daily_1085 q where q.scan_day=d and q.lease_until>now()) then
   return jsonb_build_object('planned',false,'deferred',true,'day',d,'new_plan',false);
 end if;
 select coalesce(array_agg(s.wallet_address order by s.wallet_address),array[]::text[])
   into v_scope from public.wallettracking_tln_partner_vusd_scope_1085(p_roots) s;
 n:=cardinality(v_scope);

 -- Keep same-day attempts, leases and last success if a previously known
 -- partner remains or returns to scope. New day resets the attempts only.
 insert into public.tln_partner_vusd_daily_1085 as q(wallet_address,chain_key,scan_day,in_scope)
 select w,c.chain_key,d,true from unnest(v_scope) w
 cross join (values ('bsc'),('eth')) c(chain_key)
 on conflict(wallet_address,chain_key) do update set
   in_scope=true,scan_day=excluded.scan_day,
   attempts=case when q.scan_day<>d then 0 else q.attempts end,
   lease_id=case when q.scan_day<>d then null else q.lease_id end,
   lease_until=case when q.scan_day<>d then null else q.lease_until end,
   next_attempt_at=case when q.scan_day<>d then now() else q.next_attempt_at end
 where q.scan_day<>excluded.scan_day or not q.in_scope;
 -- A primary-registry addition can supersede a former supplemental parent.
 -- Do not keep polling addresses no longer in any verified own downline.
 -- Retain last success and today's attempt counter if the wallet re-enters.
 update public.tln_partner_vusd_daily_1085 q set in_scope=false
   where q.in_scope and not(q.wallet_address=any(v_scope));
 delete from public.tln_partner_vusd_daily_1085 where scan_day<d-7;
 insert into public.tln_partner_vusd_plan_1085(id,scan_day,partner_count,scope_revision)
 values(true,d,n,v_revision) on conflict(id) do update set scan_day=excluded.scan_day,
    partner_count=excluded.partner_count,scope_revision=excluded.scope_revision,planned_at=now();
 return jsonb_build_object('planned',true,'day',d,'new_plan',true,'partners',n);
end;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_plan_1085(text[]) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_plan_1085(text[]) to service_role;

create or replace function public.wallettracking_tln_partner_vusd_lease_1085(p_lease uuid)
returns table(wallet_address text,chain_key text,scan_day date)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date := (now() at time zone 'Europe/Zurich')::date; c text;
begin
 if p_lease is null then raise exception 'missing_lease'; end if;
 -- Keep only one live batch globally, independent from the existing reward jobs.
 perform pg_advisory_xact_lock(1085,171201);
 -- A graph merge may have committed since the worker read state. Do not
 -- lease new addresses from a superseded plan.
 -- OUT parameter scan_day must not shadow the plan table's scan_day.
 if not exists(select 1 from public.tln_partner_vusd_plan_1085 p
    where p.id and p.scan_day=d and p.scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085()) then return; end if;
 if exists(select 1 from public.tln_partner_vusd_daily_1085 q
  where q.scan_day=d and q.lease_until>now()) then return; end if;
 select q.chain_key into c from public.tln_partner_vusd_daily_1085 q
 where q.scan_day=d and q.in_scope and q.last_success_day is distinct from d and q.attempts<3
   and q.next_attempt_at<=now() and (q.lease_until is null or q.lease_until<=now())
 order by q.next_attempt_at,q.chain_key,q.wallet_address limit 1;
 if c is null then return; end if;
 return query with candidates as (
   select q.wallet_address,q.chain_key from public.tln_partner_vusd_daily_1085 q
   where q.scan_day=d and q.in_scope and q.chain_key=c and q.last_success_day is distinct from d and q.attempts<3
     and q.next_attempt_at<=now() and (q.lease_until is null or q.lease_until<=now())
   order by q.next_attempt_at,q.wallet_address limit 40 for update skip locked
 ), leased as (
  update public.tln_partner_vusd_daily_1085 q
    set lease_id=p_lease,lease_until=now()+interval '2 minutes',attempts=q.attempts+1
    from candidates x where q.wallet_address=x.wallet_address and q.chain_key=x.chain_key
    returning q.wallet_address,q.chain_key,q.scan_day
 ) select l.wallet_address,l.chain_key,l.scan_day from leased l;
end;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_lease_1085(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_lease_1085(uuid) to service_role;

create or replace function public.wallettracking_tln_partner_vusd_read_1085(p_roots text[],p_tracked text[])
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 with root_status as (
   select exists(
     select 1 from public.tln_vow_identity_global_cache i
     where i.chain_key='bsc' and lower(i.wallet_address)=any(coalesce(p_roots,array[]::text[]))
       and i.verified_at is not null and i.node_id>0
   ) as has_root
 ), graph_status as (
   select
     count(*)=2 and coalesce(bool_and(last_caught_up_day is not distinct from (now() at time zone 'Europe/Zurich')::date),false) as events_current,
     count(*)=2 and coalesce(bool_and(coverage_complete),false) as coverage_complete,
     max(last_caught_up_day) filter(where registry_contract='0x028c911c10c9e346158206991e02d09bd0a8a35b') as main_event_caught_up_day,
     max(last_caught_up_day) filter(where registry_contract='0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c') as additional_event_caught_up_day
   from public.tln_team_graph_event_cursor_1085
 ), scope as (
   select s.wallet_address from public.wallettracking_tln_partner_vusd_scope_1085(p_roots) s
   where not(s.wallet_address=any(coalesce(p_tracked,array[]::text[])))
 ), rows as (
   select s.wallet_address,
     (select case when count(distinct i.node_id)=1 then min(i.node_id)::text else null end
      from public.tln_vow_identity_global_cache i where i.chain_key='bsc'
       and lower(i.wallet_address)=s.wallet_address and i.node_id>0 and i.verified_at is not null) as tln_id,
     b.balance_raw::text as bsc_raw,e.balance_raw::text as eth_raw,
     b.last_success_at as bsc_at,e.last_success_at as eth_at,
     (b.last_success_day is distinct from (now() at time zone 'Europe/Zurich')::date
       or e.last_success_day is distinct from (now() at time zone 'Europe/Zurich')::date) as partial
   from scope s
   left join public.tln_partner_vusd_daily_1085 b on b.wallet_address=s.wallet_address and b.chain_key='bsc'
   left join public.tln_partner_vusd_daily_1085 e on e.wallet_address=s.wallet_address and e.chain_key='eth'
 )
 select jsonb_build_object('partners',count(*),'pending',count(*) filter(where partial),
   'graph_pending',(select has_root and (not events_current or not coverage_complete) from root_status cross join graph_status),
   'graph_event_pending',(select has_root and not events_current from root_status cross join graph_status),
   'graph_coverage_incomplete',(select has_root and not coverage_complete from root_status cross join graph_status),
   'main_event_caught_up_day',(select main_event_caught_up_day from graph_status),
   'additional_event_caught_up_day',(select additional_event_caught_up_day from graph_status),
   'scope_plan_pending',exists(
     select 1 from scope s cross join (values('bsc'),('eth')) c(chain_key)
     left join public.tln_partner_vusd_daily_1085 q on q.wallet_address=s.wallet_address and q.chain_key=c.chain_key
     where q.scan_day is distinct from (now() at time zone 'Europe/Zurich')::date or q.in_scope is distinct from true
   ),
   'graph_verified_at',(select max(g.verified_at) from public.tln_vow_smartnode_graph_state g
      where g.chain_key='bsc' and lower(g.contract_address)='0x028c911c10c9e346158206991e02d09bd0a8a35b'),
   'additional_graph_verified_at',(select max(g.verified_at) from public.tln_vow_smartnode_graph_state g
      where g.chain_key='bsc' and lower(g.contract_address)='0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c'),
   'rows',coalesce(jsonb_agg(to_jsonb(rows) order by wallet_address) filter(where
     coalesce(bsc_raw::numeric,0)>0 or coalesce(eth_raw::numeric,0)>0),'[]'::jsonb))
 from rows;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_read_1085(text[],text[]) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_read_1085(text[],text[]) to service_role;
commit;
