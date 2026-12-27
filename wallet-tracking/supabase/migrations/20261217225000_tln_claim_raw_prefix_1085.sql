-- 10.85 dual-index initial ERC20 prefix. No cursor writes on install.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create table public.tln_vow_claim_raw_prefix_audit_1085(
 lease_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 wallet_id uuid not null references public.wallets(id) on delete cascade,
 old_cursor bigint, old_updated timestamptz,
 new_cursor bigint not null check(new_cursor>=0),
 new_updated timestamptz not null,
 target_head bigint not null check(target_head>0),
 head_hash text not null check(head_hash ~ '^0x[0-9a-f]{64}$'),
 first_block bigint not null check(first_block>0),
 alchemy_in bigint, alchemy_out bigint, node_in bigint, node_out bigint,
 source text not null default 'dual-index-first-boundary-v1' check(source='dual-index-first-boundary-v1'),
 verified_at timestamptz not null default clock_timestamp(),
 check(new_cursor=first_block-1 and first_block<=target_head),
 check((old_cursor is null and old_updated is null) or (old_cursor>=0 and old_updated is not null))
);
alter table public.tln_vow_claim_raw_prefix_audit_1085 enable row level security;
revoke all on public.tln_vow_claim_raw_prefix_audit_1085 from public,anon,authenticated,service_role;
grant select,insert on public.tln_vow_claim_raw_prefix_audit_1085 to service_role;
create function public.wallettracking_tln_claim_daily_raw_prefix_save_1085(
 p_lease_id uuid,p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_updated timestamptz,
 p_head bigint,p_head_hash text,p_first bigint,p_alchemy_in bigint,p_alchemy_out bigint,p_node_in bigint,p_node_out bigint
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype; stamp timestamptz; n integer;
begin
 if p_lease_id is null or p_user is null or p_wallet is null or p_ciphertext is null
    or p_head is null or p_head<=0 or p_head_hash is null or p_head_hash !~ '^0x[0-9a-f]{64}$'
    or p_first is null or p_first<=0 or p_first>p_head
    or (p_cursor is null and p_updated is not null)
    or (p_cursor is not null and (p_cursor<0 or p_updated is null))
    or p_first-1-coalesce(p_cursor,-1)<=100000
    or p_first is distinct from least(p_alchemy_in,p_alchemy_out)
    or (p_alchemy_in is not null and (p_alchemy_in<0 or p_alchemy_in>p_head))
    or (p_alchemy_out is not null and (p_alchemy_out<0 or p_alchemy_out>p_head))
    or p_node_in<0 or p_node_out<0
    or p_alchemy_in is distinct from (case when p_node_in<=p_head then p_node_in else null end)
    or p_alchemy_out is distinct from (case when p_node_out<=p_head then p_node_out else null end)
 then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or d.lease_phase is distinct from 'raw'
   or d.lease_until<=clock_timestamp() or d.target_head is distinct from p_head
   or d.raw_user is distinct from p_user or d.raw_wallet is distinct from p_wallet then return false; end if;
 perform 1 from public.wallets w where w.id=p_wallet and w.user_id=p_user
   and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1
   and w.is_own_wallet is distinct from false for share;
 if not found then return false; end if;
 stamp=greatest(clock_timestamp(),coalesce(p_updated,'-infinity'::timestamptz)+interval '1 millisecond');
 if p_cursor is null then
   insert into public.tln_vow_staking_scan_cache
     (user_id,project_key,chain_key,wallet_id,wallet_address,cache_key,scanner_version,
      complete_from_block,last_scanned_block,payload,updated_at)
     values(p_user,'tln_vow','bsc',p_wallet,null,'erc20-history-v1','erc20-raw-v1',0,p_first-1,'[]'::jsonb,stamp)
     on conflict do nothing;
 else
   update public.tln_vow_staking_scan_cache c set last_scanned_block=p_first-1,updated_at=stamp
     where c.user_id=p_user and c.wallet_id=p_wallet and c.project_key='tln_vow' and c.chain_key='bsc'
       and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
       and c.payload='[]'::jsonb and c.last_scanned_block=p_cursor and c.updated_at=p_updated;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 -- Atomic with the cache CAS: failed audit causes transaction rollback.
 insert into public.tln_vow_claim_raw_prefix_audit_1085
   (lease_id,user_id,wallet_id,old_cursor,old_updated,new_cursor,new_updated,target_head,head_hash,first_block,
    alchemy_in,alchemy_out,node_in,node_out)
   values(p_lease_id,p_user,p_wallet,p_cursor,p_updated,p_first-1,stamp,p_head,p_head_hash,p_first,
    p_alchemy_in,p_alchemy_out,p_node_in,p_node_out);
 return true;
end;
$$;
revoke all on function public.wallettracking_tln_claim_daily_raw_prefix_save_1085(uuid,uuid,uuid,text,bigint,timestamptz,bigint,text,bigint,bigint,bigint,bigint,bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_daily_raw_prefix_save_1085(uuid,uuid,uuid,text,bigint,timestamptz,bigint,text,bigint,bigint,bigint,bigint,bigint) to service_role;
-- A discovered older event in a previously empty cache is a permanent review
-- blocker, not a retry that silently continues after the suspect cursor.
create function public.wallettracking_tln_claim_daily_raw_prefix_conflict_1085(
 p_lease_id uuid,p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_observed bigint
) returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d public.tln_vow_claim_daily_1085%rowtype;
begin
 if p_lease_id is null or p_cursor is null or p_observed is null
   or p_observed<0 or p_cursor<p_observed then return false; end if;
 select * into d from public.tln_vow_claim_daily_1085 x where x.id for update;
 if not found or d.lease_id is distinct from p_lease_id or d.lease_phase is distinct from 'raw'
   or d.lease_until<=clock_timestamp() or d.raw_user is distinct from p_user
   or d.raw_wallet is distinct from p_wallet then return false; end if;
 perform 1 from public.wallets w where w.id=p_wallet and w.user_id=p_user
   and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
 if not found then return false; end if;
 update public.tln_vow_claim_raw_retry_1085 q set prefix_conflict_block=least(q.prefix_conflict_block,p_observed),prefix_pending=false
 where q.user_id=p_user and q.wallet_id=p_wallet and q.scan_day=d.scan_day;
 return found;
end;
$$;
revoke all on function public.wallettracking_tln_claim_daily_raw_prefix_conflict_1085(uuid,uuid,uuid,text,bigint,bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_daily_raw_prefix_conflict_1085(uuid,uuid,uuid,text,bigint,bigint) to service_role;

-- Manual 10.85 diagnostic/commit selection also excludes a known contradicted
-- cursor; an operator must first correct and verify the affected cache.
create or replace function public.wallettracking_tln_claim_raw_target_1085(p_head bigint)
returns table(user_id uuid,wallet_id uuid,ciphertext text,raw_cursor bigint,updated_at timestamptz)
language sql stable security invoker set search_path=pg_catalog,public as $$
  select w.user_id,w.id,w.evm_address_ciphertext,c.last_scanned_block,c.updated_at
  from public.wallets w
  left join public.tln_vow_staking_scan_cache c on c.user_id=w.user_id and c.wallet_id=w.id
    and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
  where p_head>0 and w.evm_address_ciphertext is not null
    and w.encryption_version=1 and w.key_version=1
    and not exists(select 1 from public.tln_vow_claim_raw_retry_1085 q
      where q.user_id=w.user_id and q.wallet_id=w.id and q.prefix_conflict_block is not null)
    and (c.wallet_id is null or (
      c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
      and c.last_scanned_block>=0 and c.last_scanned_block<p_head and c.updated_at is not null
      and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end))
  order by c.updated_at asc nulls first,w.id limit 1;
$$;
revoke all on function public.wallettracking_tln_claim_raw_target_1085(bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_raw_target_1085(bigint) to service_role;
commit;
