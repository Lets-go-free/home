-- 10.85 bounded daily claim orchestration. No job is installed or enabled here.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create table public.tln_vow_claim_daily_1085(
 id boolean primary key default true check(id),
 scan_day date not null,
 target_head bigint check(target_head>0),
 runs integer not null default 0 check(runs between 0 and 240),
 lease_id uuid, lease_until timestamptz, lease_phase text,
 raw_user uuid, raw_wallet uuid,
 check((lease_id is null and lease_until is null and lease_phase is null)
    or (lease_id is not null and lease_until is not null and lease_phase in ('raw','replay','facts','cost'))),
 check((raw_user is null and raw_wallet is null) or
   (raw_user is not null and raw_wallet is not null and lease_phase is not distinct from 'raw'))
);
create table public.tln_vow_claim_daily_phase_1085(
 phase text primary key check(phase in ('raw','replay','facts','cost')),
 last_started timestamptz, next_due timestamptz not null default '-infinity',
 failures integer not null default 0 check(failures between 0 and 3),
 last_outcome text check(last_outcome in ('work','idle','retry','failed','leased'))
);
create table public.tln_vow_claim_raw_retry_1085(
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 scan_day date not null, failures integer not null check(failures between 0 and 3),
 next_due timestamptz not null,
 prefix_attempt_day date,
 prefix_pending boolean not null default false,
 prefix_conflict_block bigint check(prefix_conflict_block>=0),
 primary key(user_id,wallet_id)
);
alter table public.tln_vow_claim_daily_1085 enable row level security;
alter table public.tln_vow_claim_daily_phase_1085 enable row level security;
alter table public.tln_vow_claim_raw_retry_1085 enable row level security;
revoke all on public.tln_vow_claim_daily_1085,public.tln_vow_claim_daily_phase_1085,public.tln_vow_claim_raw_retry_1085 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_vow_claim_daily_1085,public.tln_vow_claim_daily_phase_1085,public.tln_vow_claim_raw_retry_1085 to service_role;
insert into public.tln_vow_claim_daily_1085(id,scan_day) values(true,(now() at time zone 'Europe/Zurich')::date);
insert into public.tln_vow_claim_daily_phase_1085(phase) values('raw'),('replay'),('facts'),('cost');

-- Cheap cron gate, no expansion of wallet caches or provider calls.
create function public.wallettracking_tln_claim_daily_due_1085()
returns boolean language sql stable security invoker set search_path=pg_catalog,public as $$
 select (now() at time zone 'Europe/Zurich')::time>=time '04:20'
  and exists(select 1 from public.tln_vow_claim_daily_1085 d where d.id
   and (d.lease_until is null or d.lease_until<=now())
   and (d.scan_day<(now() at time zone 'Europe/Zurich')::date
     or (d.scan_day=(now() at time zone 'Europe/Zurich')::date and d.runs<240
         and exists(select 1 from public.tln_vow_claim_daily_phase_1085 p where p.next_due<=now() and p.failures<3))));
$$;
create function public.wallettracking_tln_claim_daily_lease_1085(p_lease_id uuid)
returns table(phase text,target_head bigint)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; chosen text; stamp timestamptz:=clock_timestamp();
 day_ch date:=(stamp at time zone 'Europe/Zurich')::date;
begin
 if p_lease_id is null or (stamp at time zone 'Europe/Zurich')::time<time '04:20' then return; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_until>stamp or d.scan_day>day_ch then return; end if;
 if d.scan_day<day_ch then
   update public.tln_vow_claim_daily_phase_1085 p set failures=0,next_due=stamp;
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
create function public.wallettracking_tln_claim_daily_head_1085(p_lease_id uuid,p_head bigint)
returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
begin
 if p_head is null or p_head<=0 then return false; end if;
 update public.tln_vow_claim_daily_1085 d set target_head=p_head where d.id
   and d.lease_id=p_lease_id and d.lease_phase='raw' and d.lease_until>clock_timestamp() and d.target_head is null;
 return found;
end;
$$;
create function public.wallettracking_tln_claim_daily_raw_target_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,ciphertext text,raw_cursor bigint,updated_at timestamptz,raw_empty boolean,prefix_allowed boolean)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; r record; stamp timestamptz:=clock_timestamp();
begin
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or p_lease_id is null
   or d.lease_phase is distinct from 'raw' or d.lease_until<=stamp or d.target_head is null
   or d.raw_wallet is not null then raise exception 'raw daily lease unavailable'; end if;
 select w.user_id,w.id as wallet_id,w.evm_address_ciphertext as ciphertext,c.last_scanned_block as raw_cursor,c.updated_at,
   (c.wallet_id is null or c.payload='[]'::jsonb) as raw_empty,
   ((c.wallet_id is null or c.payload='[]'::jsonb) and
     d.target_head-coalesce(c.last_scanned_block,-1)>100001 and
     (q.prefix_attempt_day is distinct from d.scan_day or q.prefix_pending)) as prefix_allowed
 into r from public.wallets w
 left join public.tln_vow_staking_scan_cache c
   on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow' and c.chain_key='bsc'
   and c.cache_key='erc20-history-v1'
 left join public.tln_vow_claim_raw_retry_1085 q on q.user_id=w.user_id and q.wallet_id=w.id
 where w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null
   and w.encryption_version=1 and w.key_version=1
   and q.prefix_conflict_block is null
   and (q.wallet_id is null or q.scan_day<>d.scan_day or (q.failures<3 and q.next_due<=stamp))
   and (c.wallet_id is null or (
     c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
     and c.last_scanned_block>=0 and c.last_scanned_block<d.target_head and c.updated_at is not null
     and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end))
 -- Fresh claims before genesis backfill; oldest wallet first within each lane.
 order by case when c.last_scanned_block>=d.target_head-500000 then 0 else 1 end,
   c.updated_at asc nulls first,w.id limit 1;
 if not found then return; end if;
 insert into public.tln_vow_claim_raw_retry_1085 as q(user_id,wallet_id,scan_day,failures,next_due,prefix_attempt_day,prefix_pending)
 values(r.user_id,r.wallet_id,d.scan_day,1,stamp+interval '15 minutes',case when r.prefix_allowed then d.scan_day else null end,r.prefix_allowed)
 on conflict on constraint tln_vow_claim_raw_retry_1085_pkey do update
   set scan_day=excluded.scan_day,failures=case when q.scan_day=excluded.scan_day then q.failures+1 else 1 end,next_due=excluded.next_due,
     prefix_attempt_day=coalesce(excluded.prefix_attempt_day,q.prefix_attempt_day),
     prefix_pending=excluded.prefix_pending or q.prefix_pending;
 update public.tln_vow_claim_daily_1085 x set raw_user=r.user_id,raw_wallet=r.wallet_id where x.id;
 return query select r.user_id,r.wallet_id,r.ciphertext,r.raw_cursor,r.updated_at,r.raw_empty,r.prefix_allowed;
end;
$$;
create function public.wallettracking_tln_claim_daily_finish_1085(p_lease_id uuid,p_outcome text)
returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; stamp timestamptz:=clock_timestamp();
begin
 if p_outcome is null or p_outcome not in ('work','idle','retry','failed') then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or p_lease_id is null or d.lease_id is distinct from p_lease_id or d.lease_until<=stamp then return false; end if;
 if d.lease_phase='raw' and p_outcome='work' then
   if d.raw_wallet is null then return false; end if;
   update public.tln_vow_claim_raw_retry_1085 q set failures=0,next_due=stamp,prefix_pending=false
    where q.user_id=d.raw_user and q.wallet_id=d.raw_wallet and q.scan_day=d.scan_day;
 elsif d.lease_phase='raw' and p_outcome='retry' and d.raw_wallet is null then return false;
 end if;
 update public.tln_vow_claim_daily_phase_1085 p set last_outcome=p_outcome,
   failures=case when p_outcome='failed' then p.failures else 0 end,
   next_due=stamp+case when p_outcome in ('failed','idle') then interval '15 minutes' else interval '1 minute' end
   where p.phase=d.lease_phase;
 update public.tln_vow_claim_daily_1085 x set lease_id=null,lease_until=null,lease_phase=null,raw_user=null,raw_wallet=null where x.id;
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_daily_due_1085(),public.wallettracking_tln_claim_daily_lease_1085(uuid),public.wallettracking_tln_claim_daily_head_1085(uuid,bigint),public.wallettracking_tln_claim_daily_raw_target_1085(uuid),public.wallettracking_tln_claim_daily_finish_1085(uuid,text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_daily_due_1085(),public.wallettracking_tln_claim_daily_lease_1085(uuid),public.wallettracking_tln_claim_daily_head_1085(uuid,bigint),public.wallettracking_tln_claim_daily_raw_target_1085(uuid),public.wallettracking_tln_claim_daily_finish_1085(uuid,text) to service_role;
commit;
