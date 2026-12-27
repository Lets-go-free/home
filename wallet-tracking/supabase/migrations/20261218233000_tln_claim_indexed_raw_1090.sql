-- 10.90: separately audited wide indexed history window; no changes on install.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
create table public.tln_vow_claim_indexed_raw_audit_1090(
 lease_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 old_cursor bigint not null check(old_cursor>=0),
 old_updated timestamptz not null,
 scan_from bigint not null check(scan_from=greatest(0,old_cursor-23)),
 new_cursor bigint not null check(new_cursor-old_cursor>100000),
 new_updated timestamptz not null,
 target_head bigint not null check(target_head>=new_cursor),
 head_hash text not null check(head_hash ~ '^0x[0-9a-f]{64}$'),
 alchemy_in integer not null check(alchemy_in between 0 and 125),
 alchemy_out integer not null check(alchemy_out between 0 and 125),
 node_in integer not null check(node_in=alchemy_in),
 node_out integer not null check(node_out=alchemy_out),
 node_pages integer not null check(node_pages between 2 and 12),
 rpc_calls integer not null check(rpc_calls between 10 and 20),
 source text not null default 'dual-index-bounded-window-v1' check(source='dual-index-bounded-window-v1'),
 verified_at timestamptz not null default clock_timestamp()
);
alter table public.tln_vow_claim_indexed_raw_audit_1090 enable row level security;
revoke all on public.tln_vow_claim_indexed_raw_audit_1090 from public,anon,authenticated,service_role;
grant select,insert on public.tln_vow_claim_indexed_raw_audit_1090 to service_role;

create function public.wallettracking_tln_claim_indexed_raw_save_1090(
 p_lease_id uuid,p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_updated timestamptz,
 p_from bigint,p_to bigint,p_head bigint,p_head_hash text,p_rows jsonb,
 p_in_count integer,p_out_count integer,p_node_in integer,p_node_out integer,p_node_pages integer,p_rpc_calls integer
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; old_payload jsonb; merged jsonb; stamp timestamptz; n integer;
begin
 if p_lease_id is null or p_user is null or p_wallet is null or p_ciphertext is null
    or p_cursor is null or p_cursor<0 or p_updated is null or p_from is distinct from greatest(0,p_cursor-23)
    or p_to is null or p_to-p_cursor<=100000 or p_head is null or p_to>p_head or p_head_hash is null
    or p_head_hash !~ '^0x[0-9a-f]{64}$'
    or p_in_count is null or p_in_count not between 0 and 125
    or p_out_count is null or p_out_count not between 0 and 125
    or p_node_in is distinct from p_in_count or p_node_out is distinct from p_out_count
    or p_node_pages is null or p_node_pages not between 2 and 12 or p_rpc_calls is null or p_rpc_calls not between 10 and 20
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
      or coalesce(v->'rawContract'->>'address','') !~ '^0x[0-9a-f]{40}$'
      or coalesce(v->'rawContract'->>'value','') !~ '^0x[0-9a-f]{1,64}$')
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint not between p_from and p_to)
    then return false; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) e(v)
    group by v->>'uniqueId',v->>'_direction' having count(*)>1) then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or d.lease_phase is distinct from 'raw'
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
 if exists(select 1 from public.tln_vow_claim_indexed_raw_audit_1090 a where a.lease_id=p_lease_id) then return false; end if;
 select c.payload into old_payload from public.tln_vow_staking_scan_cache c
    where c.user_id=p_user and c.wallet_id=p_wallet and c.project_key='tln_vow' and c.chain_key='bsc'
    and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
    and c.complete_from_block=0 and c.last_scanned_block=p_cursor and c.updated_at=p_updated for update;
 if not found or jsonb_typeof(old_payload) is distinct from 'array' then return false; end if;
 if jsonb_array_length(old_payload)>49750 then return false; end if;
 if old_payload='[]'::jsonb and exists(select 1 from jsonb_array_elements(p_rows) e(v)
   where ('x'||lpad(substr(v->>'blockNum',3),16,'0'))::bit(64)::bigint<=p_cursor)
 then return false; end if;
 if exists(select 1 from jsonb_array_elements(old_payload) e(v)
   where jsonb_typeof(v) is distinct from 'object' or coalesce(v->>'uniqueId','')=''
    or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$' or coalesce(v->>'blockNum','') !~ '^0x[0-9a-fA-F]{1,13}$'
    or coalesce(v->'rawContract'->>'address','') !~ '^0x[0-9a-fA-F]{40}$') then return false; end if;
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
 stamp=greatest(clock_timestamp(),p_updated+interval '1 millisecond');
 update public.tln_vow_staking_scan_cache c set payload=merged,last_scanned_block=p_to,updated_at=stamp
    where c.user_id=p_user and c.wallet_id=p_wallet and c.project_key='tln_vow' and c.chain_key='bsc'
    and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
    and c.complete_from_block=0 and c.last_scanned_block=p_cursor and c.updated_at=p_updated;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.tln_vow_claim_indexed_raw_audit_1090(lease_id,user_id,wallet_id,old_cursor,old_updated,scan_from,new_cursor,new_updated,target_head,head_hash,alchemy_in,alchemy_out,node_in,node_out,node_pages,rpc_calls)
 values(p_lease_id,p_user,p_wallet,p_cursor,p_updated,p_from,p_to,stamp,p_head,p_head_hash,p_in_count,p_out_count,p_node_in,p_node_out,p_node_pages,p_rpc_calls);
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_indexed_raw_save_1090(uuid,uuid,uuid,text,bigint,timestamptz,bigint,bigint,bigint,text,jsonb,integer,integer,integer,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_indexed_raw_save_1090(uuid,uuid,uuid,text,bigint,timestamptz,bigint,bigint,bigint,text,jsonb,integer,integer,integer,integer,integer,integer) to service_role;
commit;
