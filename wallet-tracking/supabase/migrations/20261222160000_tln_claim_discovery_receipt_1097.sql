-- 10.97: separate Alchemy candidate discovery, explicitly NOT independent coverage.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create table public.tln_vow_claim_discovery_raw_1097(
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 scope_key text not null check(scope_key='reward-bsc-1096-v1'),
 coverage_verified boolean not null default false check(not coverage_verified),
 last_scanned_block bigint not null check(last_scanned_block>=0),
 payload jsonb not null check(jsonb_typeof(payload)='array' and jsonb_array_length(payload)<=50000),
 updated_at timestamptz not null,
 primary key(user_id,wallet_id,scope_key)
);
alter table public.tln_vow_claim_discovery_raw_1097 enable row level security;
revoke all on public.tln_vow_claim_discovery_raw_1097 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_vow_claim_discovery_raw_1097 to service_role;
create table public.tln_vow_claim_discovery_raw_audit_1097(
 lease_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 old_cursor bigint check(old_cursor>=0),
 old_updated timestamptz,
 check((old_cursor is null)=(old_updated is null)),
 scan_from bigint not null check(scan_from=coalesce(greatest(0,old_cursor-23),0)),
 new_cursor bigint not null check(new_cursor>coalesce(old_cursor,-1)),
 new_updated timestamptz not null,
 target_head bigint not null check(target_head>=new_cursor),
 head_hash text not null check(head_hash ~ '^0x[0-9a-f]{64}$'),
 alchemy_in integer not null check(alchemy_in between 0 and 125),
 alchemy_out integer not null check(alchemy_out between 0 and 125),
 rpc_calls integer not null check(rpc_calls=6),
 source text not null default 'alchemy-index-only-v1' check(source='alchemy-index-only-v1'),
 coverage_verified boolean not null default false check(not coverage_verified),
 discovered_at timestamptz not null default clock_timestamp()
);
alter table public.tln_vow_claim_discovery_raw_audit_1097 enable row level security;
revoke all on public.tln_vow_claim_discovery_raw_audit_1097 from public,anon,authenticated,service_role;
grant select,insert on public.tln_vow_claim_discovery_raw_audit_1097 to service_role;

-- A discovery failure must not consume the old independent RAW retry budget.
create table public.tln_vow_claim_discovery_retry_1097(
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 scan_day date not null,
 failures integer not null check(failures between 0 and 3),
 next_due timestamptz not null,
 primary key(user_id,wallet_id)
);
alter table public.tln_vow_claim_discovery_retry_1097 enable row level security;
revoke all on public.tln_vow_claim_discovery_retry_1097 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_vow_claim_discovery_retry_1097 to service_role;
alter table public.tln_vow_claim_daily_1085 add column discovery_lease_1097 uuid;

create function public.wallettracking_tln_claim_daily_discovery_target_1097(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,ciphertext text,raw_cursor bigint,updated_at timestamptz,raw_empty boolean,bounded boolean)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; r record; stamp timestamptz:=clock_timestamp();
begin
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or p_lease_id is null
   or d.lease_phase is distinct from 'raw' or d.lease_until<=stamp or d.target_head is null
   or d.raw_wallet is not null then raise exception 'raw daily lease unavailable'; end if;
 select w.user_id,w.id as wallet_id,w.evm_address_ciphertext as ciphertext,c.last_scanned_block as raw_cursor,c.updated_at,
   (c.wallet_id is null or c.payload='[]'::jsonb) as raw_empty,
   false as bounded
 into r from public.wallets w
 left join public.tln_vow_claim_discovery_raw_1097 c
   on c.user_id=w.user_id and c.wallet_id=w.id and c.scope_key='reward-bsc-1096-v1'
 left join public.tln_vow_claim_discovery_retry_1097 q on q.user_id=w.user_id and q.wallet_id=w.id
 where w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
   and w.encryption_version=1 and w.key_version=1
   and (q.wallet_id is null or q.scan_day<>d.scan_day or (q.failures<3 and q.next_due<=stamp))
   and (c.wallet_id is null or (
     c.last_scanned_block>=0 and c.last_scanned_block<d.target_head and c.updated_at is not null
     and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end))
 -- Fresh claims before genesis backfill; oldest wallet first within each lane.
 order by case when c.last_scanned_block>=d.target_head-500000 then 0 else 1 end,
   c.updated_at asc nulls first,w.id limit 1;
 if not found then return; end if;
 insert into public.tln_vow_claim_discovery_retry_1097 as q(user_id,wallet_id,scan_day,failures,next_due)
 values(r.user_id,r.wallet_id,d.scan_day,1,stamp+interval '15 minutes')
 on conflict on constraint tln_vow_claim_discovery_retry_1097_pkey do update
   set scan_day=excluded.scan_day,failures=case when q.scan_day=excluded.scan_day then q.failures+1 else 1 end,next_due=excluded.next_due;
 update public.tln_vow_claim_daily_1085 x set raw_user=r.user_id,raw_wallet=r.wallet_id,discovery_lease_1097=p_lease_id where x.id;
 return query select r.user_id,r.wallet_id,r.ciphertext,r.raw_cursor,r.updated_at,r.raw_empty,r.bounded;
end;
$$;

revoke all on function public.wallettracking_tln_claim_daily_discovery_target_1097(uuid) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_daily_discovery_target_1097(uuid) to service_role;
create function public.wallettracking_tln_claim_discovery_raw_save_1097(
 p_lease_id uuid,p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_updated timestamptz,
 p_from bigint,p_to bigint,p_head bigint,p_head_hash text,p_rows jsonb,
 p_in_count integer,p_out_count integer,p_rpc_calls integer
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; old_payload jsonb; merged jsonb; stamp timestamptz; n integer;
begin
 if p_lease_id is null or p_user is null or p_wallet is null or p_ciphertext is null
    or (p_cursor is null) is distinct from (p_updated is null) or p_cursor<0 or p_from is distinct from coalesce(greatest(0,p_cursor-23),0)
    or p_to is null or p_to<=coalesce(p_cursor,-1) or p_head is null or p_head<=0 or p_to>p_head or p_head_hash is null
    or p_head_hash !~ '^0x[0-9a-f]{64}$'
    or p_in_count is null or p_in_count not between 0 and 125
    or p_out_count is null or p_out_count not between 0 and 125
    or p_rpc_calls is distinct from 6
    or p_rows is null or jsonb_typeof(p_rows)<>'array' then return false; end if;
 if jsonb_array_length(p_rows)<>p_in_count+p_out_count or jsonb_array_length(p_rows)>250
    or (select count(*) from jsonb_array_elements(p_rows) e(v) where v->>'_direction'='in')<>p_in_count
    or (select count(*) from jsonb_array_elements(p_rows) e(v) where v->>'_direction'='out')<>p_out_count
    or exists(select 1 from jsonb_array_elements(p_rows) e(v)
     where jsonb_typeof(v)<>'object' or coalesce(v->>'uniqueId','')='' or length(v->>'uniqueId')>300
      or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$'
      or coalesce(v->>'blockNum','') !~ '^0x[0-9a-f]{1,13}$'
      or coalesce(v->>'from','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(v->>'to','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(v->'rawContract'->>'address','') not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0x3dda9ea88136ecede768cd374a2af37219da55e7','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab')
      or coalesce(v->'rawContract'->>'value','') !~ '^0x[0-9a-f]{1,64}$')
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint not between p_from and p_to)
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    group by v->>'uniqueId',v->>'_direction' having count(*)>1) then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or d.lease_phase is distinct from 'raw'
    or d.discovery_lease_1097 is distinct from p_lease_id
    or d.lease_until is null or d.lease_until<=clock_timestamp() or d.raw_user is distinct from p_user
    or d.raw_wallet is distinct from p_wallet or d.target_head is distinct from p_head then return false; end if;
 perform 1 from public.wallets w where w.id=p_wallet and w.user_id=p_user
    and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> ''
    and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
    and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
 if not found then return false; end if;
 perform 1 from public.tln_vow_claim_discovery_retry_1097 q where q.user_id=p_user and q.wallet_id=p_wallet
   and q.scan_day=d.scan_day for update;
 if not found then return false; end if;
 if exists(select 1 from public.tln_vow_claim_discovery_raw_audit_1097 a where a.lease_id=p_lease_id) then return false; end if;
 if p_cursor is null then
   old_payload='[]'::jsonb;
 else
   select c.payload into old_payload from public.tln_vow_claim_discovery_raw_1097 c
   where c.user_id=p_user and c.wallet_id=p_wallet and c.scope_key='reward-bsc-1096-v1'
   and c.last_scanned_block=p_cursor and c.updated_at=p_updated for update;
   if not found or jsonb_typeof(old_payload) is distinct from 'array' then return false; end if;
 end if;
 if jsonb_array_length(old_payload)>49750 then return false; end if;
 if old_payload='[]'::jsonb and exists(select 1 from jsonb_array_elements(p_rows) e(v)
   where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint<=p_cursor)
 then return false; end if;
 if exists(select 1 from jsonb_array_elements(old_payload) e(v)
   where jsonb_typeof(v) is distinct from 'object' or coalesce(v->>'uniqueId','')=''
    or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$' or coalesce(v->>'blockNum','') !~ '^0x[0-9a-fA-F]{1,13}$'
    or coalesce(v->'rawContract'->>'address','') not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0x3dda9ea88136ecede768cd374a2af37219da55e7','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab')) then return false; end if;
 if exists(select 1 from jsonb_array_elements(old_payload||p_rows) e(v)
    group by v->>'uniqueId' having count(distinct jsonb_build_array(
      lower(v->>'hash'),lower(v->>'blockNum'),lower(v->>'from'),lower(v->>'to'),
      lower(v->'rawContract'->>'address'),lower(v->'rawContract'->>'value'))) > 1) then return false; end if;
 -- Never drop a previously observed overlap event on an indexed jump.
 if exists(select 1 from jsonb_array_elements(old_payload) e(v)
   where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint between p_from and p_cursor
     and not exists(select 1 from jsonb_array_elements(p_rows) r(t) where t->>'uniqueId'=v->>'uniqueId' and t->>'_direction'=v->>'_direction'))
 then return false; end if;
 select coalesce(jsonb_agg(dedup.v order by dedup.ord),'[]'::jsonb) into merged
 from (select distinct on (v->>'uniqueId',v->>'_direction') v,ord
   from jsonb_array_elements(old_payload||p_rows) with ordinality e(v,ord)
   order by v->>'uniqueId',v->>'_direction',ord) dedup;
 stamp=greatest(clock_timestamp(),coalesce(p_updated,'-infinity'::timestamptz)+interval '1 millisecond');
 if p_cursor is null then
   insert into public.tln_vow_claim_discovery_raw_1097
    (user_id,wallet_id,scope_key,last_scanned_block,payload,updated_at)
   values(p_user,p_wallet,'reward-bsc-1096-v1',p_to,merged,stamp)
   on conflict do nothing;
 else
   update public.tln_vow_claim_discovery_raw_1097 c set payload=merged,last_scanned_block=p_to,updated_at=stamp
    where c.user_id=p_user and c.wallet_id=p_wallet and c.scope_key='reward-bsc-1096-v1'
    and c.last_scanned_block=p_cursor and c.updated_at=p_updated;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.tln_vow_claim_discovery_raw_audit_1097(lease_id,user_id,wallet_id,old_cursor,old_updated,scan_from,new_cursor,new_updated,target_head,head_hash,alchemy_in,alchemy_out,rpc_calls)
 values(p_lease_id,p_user,p_wallet,p_cursor,p_updated,p_from,p_to,stamp,p_head,p_head_hash,p_in_count,p_out_count,p_rpc_calls);
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_discovery_raw_save_1097(uuid,uuid,uuid,text,bigint,timestamptz,bigint,bigint,bigint,text,jsonb,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_discovery_raw_save_1097(uuid,uuid,uuid,text,bigint,timestamptz,bigint,bigint,bigint,text,jsonb,integer,integer,integer) to service_role;
create or replace function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidates as (
    select c.user_id,c.wallet_id,lower(e.v->>'hash') as tx_hash,e.v as event,
      coalesce(r.next_attempt_at,'-infinity'::timestamptz) as due, r.attempts as prior_attempts, coalesce((s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)),false) as reproof
    from (
      select user_id,wallet_id,payload from public.tln_vow_staking_scan_cache
      where project_key='tln_vow' and chain_key='bsc' and cache_key='erc20-history-v1' and scanner_version='erc20-raw-v1'
      union all
      select user_id,wallet_id,payload from public.tln_vow_claim_scoped_raw_1096
      where scope_key='reward-bsc-1096-v1'
      union all
      select user_id,wallet_id,payload from public.tln_vow_claim_discovery_raw_1097
      where scope_key='reward-bsc-1096-v1' and not coverage_verified
    ) c
    join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(c.payload)='array' then
      case when jsonb_array_length(c.payload)<=50000 then c.payload else '[]'::jsonb end else '[]'::jsonb end) e(v)
    left join public.tln_vow_reward_receipt_stage s on s.user_id=c.user_id and s.wallet_id=c.wallet_id and s.chain_key='bsc' and s.tx_hash=lower(e.v->>'hash')
    left join public.tln_vow_claim_history_retry_1085 r on r.user_id=c.user_id and r.wallet_id=c.wallet_id and r.tx_hash=lower(e.v->>'hash')
    where p_lease_id is not null
      and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.encryption_version=1 and w.key_version=1
      and lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
      and lower(e.v->>'blockNum') ~ '^0x[0-9a-f]{1,13}$'
      and lower(e.v->'rawContract'->>'value') ~ '^0x[0-9a-f]{1,64}$'
      and lower(e.v->'rawContract'->>'value') !~ '^0x0+$'
      and ((e.v->>'_direction'='in' and lower(e.v->'rawContract'->>'address') in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab'))
        or (e.v->>'_direction'='out' and lower(e.v->'rawContract'->>'address')='0x3dda9ea88136ecede768cd374a2af37219da55e7'))
      and coalesce(s.evidence->'claimProof1085'->>'status','')<>'proven'
      and ((coalesce(s.evidence->'claimPayments1085'->>'status','')<>'observed'
        and not coalesce(s.evidence ? 'claimHistory1085',false)) or (s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false)))
      and (r.state is null or (r.state='reviewed' and (s.evidence->'receiptVerified'='true'::jsonb
         and s.evidence->'claimProof1085'->>'status'='unverified'
         and s.evidence->'claimProof1085'->>'reason'='unsupported_native_value'
         and s.evidence->>'calledContract'='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8'
         and s.evidence->>'selector'='0xa7d545db'
         and s.evidence->'claimPayments1085'->>'status'='observed'
         and not coalesce(s.evidence ? 'claimReproof1092',false))) or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by reproof desc,due,c.user_id,c.wallet_id,lower(e.v->>'hash'),e.v->>'uniqueId' limit 1
  ), claimed as (
    insert into public.tln_vow_claim_history_retry_1085 as r(user_id,wallet_id,tx_hash,state,lease_id,lease_until,attempts)
    select c.user_id,c.wallet_id,c.tx_hash,'leased',p_lease_id,now()+interval '3 minutes',1 from candidates c
    on conflict (user_id,wallet_id,tx_hash) do update set state='leased',lease_id=p_lease_id,lease_until=now()+interval '3 minutes',attempts=r.attempts+1
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
      or (r.state='reviewed' and exists(select 1 from candidates c
        where c.user_id=r.user_id and c.wallet_id=r.wallet_id and c.tx_hash=r.tx_hash and c.reproof and c.prior_attempts=r.attempts))
    returning r.user_id,r.wallet_id,r.tx_hash
  ) select c.user_id,c.wallet_id,c.tx_hash,c.event from candidates c join claimed q using(user_id,wallet_id,tx_hash);
$$;

create or replace function public.wallettracking_tln_claim_scoped_raw_save_1096(
 p_lease_id uuid,p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_updated timestamptz,
 p_from bigint,p_to bigint,p_head bigint,p_head_hash text,p_rows jsonb,
 p_in_count integer,p_out_count integer,p_node_in integer,p_node_out integer,p_node_pages integer,p_rpc_calls integer
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; old_payload jsonb; merged jsonb; stamp timestamptz; n integer;
begin
 if p_lease_id is null or p_user is null or p_wallet is null or p_ciphertext is null
    or (p_cursor is null) is distinct from (p_updated is null) or p_cursor<0 or p_from is distinct from coalesce(greatest(0,p_cursor-23),0)
    or p_to is null or p_to<=coalesce(p_cursor,-1) or p_head is null or p_head<=0 or p_to>p_head or p_head_hash is null
    or p_head_hash !~ '^0x[0-9a-f]{64}$'
    or p_in_count is null or p_in_count not between 0 and 125
    or p_out_count is null or p_out_count not between 0 and 125
    or p_node_in is distinct from p_in_count or p_node_out is distinct from p_out_count
    or p_node_pages is null or p_node_pages not between 2 and 12 or p_rpc_calls is null or p_rpc_calls not between 10 and 20 or p_rpc_calls<>8+p_node_pages
    or p_rows is null or jsonb_typeof(p_rows)<>'array' then return false; end if;
 if jsonb_array_length(p_rows)<>p_in_count+p_out_count or jsonb_array_length(p_rows)>250
    or (select count(*) from jsonb_array_elements(p_rows) e(v) where v->>'_direction'='in')<>p_in_count
    or (select count(*) from jsonb_array_elements(p_rows) e(v) where v->>'_direction'='out')<>p_out_count
    or exists(select 1 from jsonb_array_elements(p_rows) e(v)
     where jsonb_typeof(v)<>'object' or coalesce(v->>'uniqueId','')='' or length(v->>'uniqueId')>300
      or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$'
      or coalesce(v->>'blockNum','') !~ '^0x[0-9a-f]{1,13}$'
      or coalesce(v->>'from','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(v->>'to','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(v->'rawContract'->>'address','') not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0x3dda9ea88136ecede768cd374a2af37219da55e7','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab')
      or coalesce(v->'rawContract'->>'value','') !~ '^0x[0-9a-f]{1,64}$')
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint not between p_from and p_to)
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    group by v->>'uniqueId',v->>'_direction' having count(*)>1) then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or d.lease_phase is distinct from 'raw'
    or d.discovery_lease_1097 is not distinct from p_lease_id
    or d.lease_until is null or d.lease_until<=clock_timestamp() or d.raw_user is distinct from p_user
    or d.raw_wallet is distinct from p_wallet or d.target_head is distinct from p_head then return false; end if;
 perform 1 from public.wallets w where w.id=p_wallet and w.user_id=p_user
    and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> ''
    and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
    and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
 if not found then return false; end if;
 perform 1 from public.tln_vow_claim_raw_retry_1085 q where q.user_id=p_user and q.wallet_id=p_wallet
   and q.scan_day=d.scan_day and q.prefix_conflict_block is null for update;
 if not found then return false; end if;
 if exists(select 1 from public.tln_vow_claim_scoped_raw_audit_1096 a where a.lease_id=p_lease_id) then return false; end if;
 if p_cursor is null then
   old_payload='[]'::jsonb;
 else
   select c.payload into old_payload from public.tln_vow_claim_scoped_raw_1096 c
   where c.user_id=p_user and c.wallet_id=p_wallet and c.scope_key='reward-bsc-1096-v1'
   and c.last_scanned_block=p_cursor and c.updated_at=p_updated for update;
   if not found or jsonb_typeof(old_payload) is distinct from 'array' then return false; end if;
 end if;
 if jsonb_array_length(old_payload)>49750 then return false; end if;
 if old_payload='[]'::jsonb and exists(select 1 from jsonb_array_elements(p_rows) e(v)
   where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint<=p_cursor)
 then return false; end if;
 if exists(select 1 from jsonb_array_elements(old_payload) e(v)
   where jsonb_typeof(v) is distinct from 'object' or coalesce(v->>'uniqueId','')=''
    or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$' or coalesce(v->>'blockNum','') !~ '^0x[0-9a-fA-F]{1,13}$'
    or coalesce(v->'rawContract'->>'address','') not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0x3dda9ea88136ecede768cd374a2af37219da55e7','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab')) then return false; end if;
 if exists(select 1 from jsonb_array_elements(old_payload||p_rows) e(v)
    group by v->>'uniqueId' having count(distinct jsonb_build_array(
      lower(v->>'hash'),lower(v->>'blockNum'),lower(v->>'from'),lower(v->>'to'),
      lower(v->'rawContract'->>'address'),lower(v->'rawContract'->>'value'))) > 1) then return false; end if;
 -- Never drop a previously observed overlap event on an indexed jump.
 if exists(select 1 from jsonb_array_elements(old_payload) e(v)
   where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint between p_from and p_cursor
     and not exists(select 1 from jsonb_array_elements(p_rows) r(t) where t->>'uniqueId'=v->>'uniqueId'))
 then return false; end if;
 select coalesce(jsonb_agg(dedup.v order by dedup.ord),'[]'::jsonb) into merged
 from (select distinct on (v->>'uniqueId') v,ord
   from jsonb_array_elements(old_payload||p_rows) with ordinality e(v,ord)
   order by v->>'uniqueId',ord) dedup;
 stamp=greatest(clock_timestamp(),coalesce(p_updated,'-infinity'::timestamptz)+interval '1 millisecond');
 if p_cursor is null then
   insert into public.tln_vow_claim_scoped_raw_1096
    (user_id,wallet_id,scope_key,last_scanned_block,payload,updated_at)
   values(p_user,p_wallet,'reward-bsc-1096-v1',p_to,merged,stamp)
   on conflict do nothing;
 else
   update public.tln_vow_claim_scoped_raw_1096 c set payload=merged,last_scanned_block=p_to,updated_at=stamp
    where c.user_id=p_user and c.wallet_id=p_wallet and c.scope_key='reward-bsc-1096-v1'
    and c.last_scanned_block=p_cursor and c.updated_at=p_updated;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.tln_vow_claim_scoped_raw_audit_1096(lease_id,user_id,wallet_id,old_cursor,old_updated,scan_from,new_cursor,new_updated,target_head,head_hash,alchemy_in,alchemy_out,node_in,node_out,node_pages,rpc_calls)
 values(p_lease_id,p_user,p_wallet,p_cursor,p_updated,p_from,p_to,stamp,p_head,p_head_hash,p_in_count,p_out_count,p_node_in,p_node_out,p_node_pages,p_rpc_calls);
 return true;
end;
$$;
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
     lease_id=null,lease_until=null,lease_phase=null,raw_user=null,raw_wallet=null,discovery_lease_1097=null where x.id;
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
   lease_phase=chosen,runs=x.runs+1,raw_user=null,raw_wallet=null,discovery_lease_1097=null where x.id;
 return query select chosen,d.target_head;
end;
$$;
create or replace function public.wallettracking_tln_claim_daily_finish_1085(p_lease_id uuid,p_outcome text)
returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; stamp timestamptz:=clock_timestamp();
begin
 if p_outcome is null or p_outcome not in ('work','idle','retry','failed') then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or p_lease_id is null or d.lease_id is distinct from p_lease_id or d.lease_until<=stamp then return false; end if;
 if d.lease_phase='raw' and p_outcome='work' then
   if d.raw_wallet is null then return false; end if;
   if d.discovery_lease_1097 is not distinct from p_lease_id then
     if not exists(select 1 from public.tln_vow_claim_discovery_raw_audit_1097 a
       where a.lease_id=p_lease_id and a.user_id=d.raw_user and a.wallet_id=d.raw_wallet) then return false; end if;
     update public.tln_vow_claim_discovery_retry_1097 q set failures=0,next_due=stamp
       where q.user_id=d.raw_user and q.wallet_id=d.raw_wallet and q.scan_day=d.scan_day;
   else
     update public.tln_vow_claim_raw_retry_1085 q set failures=0,next_due=stamp,prefix_pending=false
       where q.user_id=d.raw_user and q.wallet_id=d.raw_wallet and q.scan_day=d.scan_day;
   end if;
 elsif d.lease_phase='raw' and p_outcome='retry' and d.raw_wallet is null then return false;
 end if;
 update public.tln_vow_claim_daily_phase_1085 p set last_outcome=p_outcome,
   failures=case when p_outcome='failed' then p.failures else 0 end,
   next_due=stamp+case when p_outcome in ('failed','idle') then interval '15 minutes' else interval '1 minute' end
   where p.phase=d.lease_phase;
 update public.tln_vow_claim_daily_1085 x set lease_id=null,lease_until=null,lease_phase=null,raw_user=null,raw_wallet=null,discovery_lease_1097=null where x.id;
 return true;
end;
$$;
create function public.wallettracking_tln_claim_history_finish_1097(
 p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
begin
 if p_evidence is not null and (
   p_evidence->>'claimReceiptSource1097' is distinct from 'nodereal-bsc-canonical-block'
   or coalesce(p_evidence->>'claimReceiptBlockHash1097','') !~ '^0x[0-9a-f]{64}$'
   or coalesce(p_evidence->>'transferLogsMatched','') !~ '^[1-9][0-9]*$'
 ) then return false; end if;
 if not public.wallettracking_tln_claim_history_finish_1085(p_user_id,p_wallet_id,p_tx_hash,p_lease_id,p_ciphertext,p_block,p_evidence) then return false; end if;
 if p_evidence is not null then
   update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||jsonb_build_object(
     'claimReceiptSource1097',p_evidence->>'claimReceiptSource1097','claimReceiptBlockHash1097',p_evidence->>'claimReceiptBlockHash1097')
   where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash and s.block_number=p_block;
   if not found then raise exception 'independent receipt stage missing'; end if;
 end if;
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_history_finish_1097(uuid,uuid,text,uuid,text,bigint,jsonb) to service_role;

commit;
