-- Daily global balance cache for the original vUSD (BSC/ETH).
-- Only public on-chain facts; no persisted root-to-user or partner-to-user mapping.
-- All routines and tables are service-role only. No cron activated by this migration.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

create table public.tln_partner_vusd_daily_1085 (
  wallet_address text not null check(wallet_address ~ '^0x[0-9a-f]{40}$' and wallet_address<>'0x0000000000000000000000000000000000000000'),
  chain_key text not null check(chain_key in ('bsc','eth')),
  scan_day date not null,
  attempts integer not null default 0 check(attempts between 0 and 3),
  lease_id uuid,
  lease_until timestamptz,
  next_attempt_at timestamptz not null default now(),
  last_success_day date,
  last_success_at timestamptz,
  balance_raw numeric(78,0) check(balance_raw>=0 and balance_raw<=115792089237316195423570985008687907853269984665640564039457584007913129639935),
  block_number bigint check(block_number>0),
  primary key(wallet_address,chain_key),
  check((last_success_day is null and last_success_at is null and balance_raw is null and block_number is null)
     or (last_success_day is not null and last_success_at is not null and balance_raw is not null and block_number is not null)),
  check((lease_id is null)=(lease_until is null))
);
create index tln_partner_vusd_due_1085 on public.tln_partner_vusd_daily_1085(scan_day,chain_key,next_attempt_at,wallet_address);
create table public.tln_partner_vusd_plan_1085 (
  id boolean primary key check(id),
  scan_day date not null,
  partner_count integer not null check(partner_count>=0),
  planned_at timestamptz not null default now()
);
alter table public.tln_partner_vusd_daily_1085 enable row level security;
alter table public.tln_partner_vusd_plan_1085 enable row level security;
revoke all on public.tln_partner_vusd_daily_1085,public.tln_partner_vusd_plan_1085 from public,anon,authenticated;
grant select,insert,update,delete on public.tln_partner_vusd_daily_1085,public.tln_partner_vusd_plan_1085 to service_role;

-- Same verified root / 20 downline levels per leader as the existing team tree.
-- UNION deduplicates paths at each depth; never follow upline or siblings.
create function public.wallettracking_tln_partner_vusd_scope_1085(p_roots text[])
returns table(wallet_address text)
language sql stable security invoker set search_path=pg_catalog,public as $$
 with recursive roots(wallet) as (
   select distinct lower(x) from unnest(coalesce(p_roots,array[]::text[])) x
   where x ~* '^0x[0-9a-f]{40}$' and lower(x)<>'0x0000000000000000000000000000000000000000'
     and exists(select 1 from public.tln_vow_identity_global_cache i
       where i.chain_key='bsc' and lower(i.wallet_address)=lower(x) and i.node_id>0 and i.verified_at is not null)
 ), candidate_edges as (
   select lower(g.child_wallet) as child,lower(g.parent_wallet) as parent,
      case when lower(g.contract_address)='0x028c911c10c9e346158206991e02d09bd0a8a35b' then 0 else 1 end as priority
   from public.tln_vow_smartnode_graph_cache g
   where g.chain_key='bsc' and lower(g.contract_address) in (
      '0x028c911c10c9e346158206991e02d09bd0a8a35b','0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c')
      and g.verified_at is not null and g.child_wallet ~* '^0x[0-9a-f]{40}$' and g.parent_wallet ~* '^0x[0-9a-f]{40}$'
      and lower(g.child_wallet)<>'0x0000000000000000000000000000000000000000'
      and lower(g.parent_wallet)<>'0x0000000000000000000000000000000000000000'
      and lower(g.child_wallet)<>lower(g.parent_wallet)
 ), preferred as (
   select child,min(priority) as priority from candidate_edges group by child
 ), canonical_edges as (
   -- Browser preserves the original registry relation. Supplemental registry
   -- may add a child only where the primary registry has no verified relation.
   -- Never choose an arbitrary parent if preferred evidence contradicts itself.
   select e.child,min(e.parent) as parent
   from candidate_edges e join preferred p using(child,priority)
   group by e.child having count(distinct e.parent)=1
 ), downline(wallet,depth) as (
   select wallet,0 from roots
   union
   select e.child,d.depth+1
   from downline d join canonical_edges e on e.parent=d.wallet
   where d.depth<20
 )
 select distinct wallet from downline where depth>0;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_scope_1085(text[]) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_scope_1085(text[]) to service_role;

create function public.wallettracking_tln_partner_vusd_state_1085()
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 select jsonb_build_object('planned',exists(select 1 from public.tln_partner_vusd_plan_1085
   where id and scan_day=(now() at time zone 'Europe/Zurich')::date),
   'day',(now() at time zone 'Europe/Zurich')::date)
$$;
revoke all on function public.wallettracking_tln_partner_vusd_state_1085() from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_state_1085() to service_role;

create function public.wallettracking_tln_partner_vusd_plan_1085(p_roots text[])
returns jsonb language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date := (now() at time zone 'Europe/Zurich')::date; n integer;
begin
 if p_roots is null or cardinality(p_roots)>10000 or exists(
    select 1 from unnest(p_roots) r where r is null or r !~ '^0x[0-9a-f]{40}$') then
    raise exception 'invalid_partner_roots';
 end if;
 -- Independent concurrent invocations may collect roots; only one seeds the day.
 perform pg_advisory_xact_lock(1085,171200);
 if exists(select 1 from public.tln_partner_vusd_plan_1085 where id and scan_day=d) then
   return jsonb_build_object('planned',true,'day',d,'new_plan',false);
 end if;
 insert into public.tln_partner_vusd_daily_1085 as q(wallet_address,chain_key,scan_day)
 select s.wallet_address,c.chain_key,d from public.wallettracking_tln_partner_vusd_scope_1085(p_roots) s
 cross join (values ('bsc'),('eth')) c(chain_key)
 on conflict(wallet_address,chain_key) do update set
   scan_day=excluded.scan_day,attempts=0,lease_id=null,lease_until=null,next_attempt_at=now()
 where q.scan_day<>excluded.scan_day;
 get diagnostics n=row_count;
 -- A completed scan survives an error the next day; not-in-scope records are pruned.
 delete from public.tln_partner_vusd_daily_1085 where scan_day<d-7;
 insert into public.tln_partner_vusd_plan_1085(id,scan_day,partner_count)
 values(true,d,n/2) on conflict(id) do update set scan_day=excluded.scan_day,partner_count=excluded.partner_count,planned_at=now();
 return jsonb_build_object('planned',true,'day',d,'new_plan',true,'partners',n/2);
end;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_plan_1085(text[]) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_plan_1085(text[]) to service_role;

-- Exactly one chain per bounded batch. Expired leases are recoverable, with 3 attempts daily.
create function public.wallettracking_tln_partner_vusd_lease_1085(p_lease uuid)
returns table(wallet_address text,chain_key text,scan_day date)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date := (now() at time zone 'Europe/Zurich')::date; c text;
begin
 if p_lease is null then raise exception 'missing_lease'; end if;
 -- Keep only one live batch globally, independent from the existing reward jobs.
 perform pg_advisory_xact_lock(1085,171201);
 if exists(select 1 from public.tln_partner_vusd_daily_1085 q
  where q.scan_day=d and q.lease_until>now()) then return; end if;
 select q.chain_key into c from public.tln_partner_vusd_daily_1085 q
 where q.scan_day=d and q.last_success_day is distinct from d and q.attempts<3
   and q.next_attempt_at<=now() and (q.lease_until is null or q.lease_until<=now())
 order by q.next_attempt_at,q.chain_key,q.wallet_address limit 1;
 if c is null then return; end if;
 return query with candidates as (
   select q.wallet_address,q.chain_key from public.tln_partner_vusd_daily_1085 q
   where q.scan_day=d and q.chain_key=c and q.last_success_day is distinct from d and q.attempts<3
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

-- Null values record failed attempts; never overwrite the last success with zero.
-- Reject a foreign, incomplete, duplicated or expired batch before any write.
create function public.wallettracking_tln_partner_vusd_finish_1085(p_lease uuid,p_chain text,p_block bigint,p_rows jsonb)
returns integer language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date := (now() at time zone 'Europe/Zurich')::date; n integer; expected integer;
begin
 if p_lease is null or p_chain is null or p_chain not in ('bsc','eth')
   or p_rows is null or jsonb_typeof(p_rows)<>'array' then raise exception 'invalid_batch'; end if;
 if jsonb_array_length(p_rows) not between 1 and 40 then raise exception 'invalid_batch_size'; end if;
 perform 1 from public.tln_partner_vusd_daily_1085 q
 where q.lease_id=p_lease and q.chain_key=p_chain and q.scan_day=d and q.lease_until>now() for update;
 get diagnostics expected=row_count;
 if expected<>jsonb_array_length(p_rows) or exists(
   select 1 from jsonb_array_elements(p_rows) x(v)
   where jsonb_typeof(v)<>'object' or coalesce(v->>'wallet_address','') !~ '^0x[0-9a-f]{40}$'
   or not (v?'balance_raw')
   or (jsonb_typeof(v->'balance_raw')<>'null' and
    (jsonb_typeof(v->'balance_raw')<>'string' or coalesce(v->>'balance_raw','') !~ '^(0|[1-9][0-9]{0,77})$'
     or p_block is null or p_block<=0))
   or not exists(select 1 from public.tln_partner_vusd_daily_1085 q
    where q.wallet_address=v->>'wallet_address' and q.chain_key=p_chain
      and q.scan_day=d and q.lease_id=p_lease and q.lease_until>now())
 ) or (select count(distinct v->>'wallet_address') from jsonb_array_elements(p_rows) x(v))<>expected
 then raise exception 'batch_scope_mismatch'; end if;
 update public.tln_partner_vusd_daily_1085 q set
   last_success_day=case when x.v->>'balance_raw' is not null then d else q.last_success_day end,
   last_success_at=case when x.v->>'balance_raw' is not null then now() else q.last_success_at end,
   balance_raw=coalesce((x.v->>'balance_raw')::numeric,q.balance_raw),
   block_number=case when x.v->>'balance_raw' is not null then p_block else q.block_number end,
   lease_id=null,lease_until=null,next_attempt_at=now()+interval '10 minutes'
 from jsonb_array_elements(p_rows) x(v)
 where q.wallet_address=x.v->>'wallet_address' and q.chain_key=p_chain and q.scan_day=d and q.lease_id=p_lease;
 get diagnostics n=row_count;
 return n;
end;
$$;
revoke all on function public.wallettracking_tln_partner_vusd_finish_1085(uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_partner_vusd_finish_1085(uuid,text,bigint,jsonb) to service_role;

-- Called only by wallet-private with server-decrypted roots and tracked wallets.
-- Returns no other user's private entities and only positive-balance partner rows.
-- The scalar JSON result avoids PostgREST's default 1000-row truncation.
create function public.wallettracking_tln_partner_vusd_read_1085(p_roots text[],p_tracked text[])
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
 with scope as (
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
   'graph_pending',exists(
      select 1 from public.tln_vow_identity_global_cache i
      where i.chain_key='bsc' and lower(i.wallet_address)=any(coalesce(p_roots,array[]::text[]))
        and i.verified_at is not null and i.node_id>0
    ) and exists(
      select 1 from (values ('0x028c911c10c9e346158206991e02d09bd0a8a35b'),('0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c')) r(contract)
      where not exists(select 1 from public.tln_vow_smartnode_graph_state g where g.chain_key='bsc'
        and lower(g.contract_address)=r.contract and g.last_verified_block>0
        and (g.verified_at at time zone 'Europe/Zurich')::date=(now() at time zone 'Europe/Zurich')::date)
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
