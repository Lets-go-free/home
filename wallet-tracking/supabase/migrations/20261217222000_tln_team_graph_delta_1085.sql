-- Bounded daily event catch-up, initialized only by the separately approved seed.
-- A completed event window is never a complete TLN graph.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
alter table public.tln_team_graph_event_cursor_1085
  add column lease_id uuid,
  add column lease_until timestamptz,
  add column attempt_day date,
  add column last_attempt_at timestamptz,
  add column next_attempt_at timestamptz not null default now(),
  add column failure_count integer not null default 0 check(failure_count between 0 and 3),
  add column last_caught_up_day date,
  add column scope_revision bigint not null default 0 check(scope_revision>=0),
  add constraint tln_graph_event_lease_pair_1085 check((lease_id is null)=(lease_until is null));
create table public.tln_team_graph_event_delta_1085 (
  registry_contract text not null references public.tln_team_graph_event_cursor_1085(registry_contract),
  tx_hash text not null check(tx_hash ~ '^0x[0-9a-f]{64}$'),
  log_index bigint not null check(log_index>=0),
  block_number bigint not null check(block_number>0),
  block_hash text not null check(block_hash ~ '^0x[0-9a-f]{64}$'),
  proof_block bigint not null check(proof_block>=block_number),
  proof_block_hash text not null check(proof_block_hash ~ '^0x[0-9a-f]{64}$'),
  kind text not null check(kind in ('join','review')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  primary key(registry_contract,tx_hash,log_index)
);
alter table public.tln_team_graph_event_delta_1085 enable row level security;
revoke all on public.tln_team_graph_event_delta_1085 from public,anon,authenticated,service_role;
grant select,insert on public.tln_team_graph_event_delta_1085 to service_role;

create function public.wallettracking_tln_graph_delta_lease_1085(p_lease uuid)
returns setof public.tln_team_graph_event_cursor_1085
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare d date:=(now() at time zone 'Europe/Zurich')::date;
begin
  if p_lease is null then raise exception 'invalid_graph_lease'; end if;
  if not pg_try_advisory_xact_lock(hashtext('tln-team-graph-delta-1085')::bigint) then return; end if;
  if exists(select 1 from public.tln_team_graph_event_cursor_1085 where lease_until>now()) then return; end if;
  return query
  with due as (
    select registry_contract from public.tln_team_graph_event_cursor_1085
    where last_caught_up_day is distinct from d and next_attempt_at<=now()
      and (attempt_day is distinct from d or failure_count<3)
      and (lease_until is null or lease_until<=now())
    order by last_attempt_at nulls first,registry_contract limit 1 for update skip locked
  )
  update public.tln_team_graph_event_cursor_1085 c
    set lease_id=p_lease,lease_until=now()+interval '2 minutes',attempt_day=d,
        last_attempt_at=now(),next_attempt_at=now()+interval '15 minutes',
        failure_count=case when c.attempt_day is distinct from d then 1 else least(3,c.failure_count+1) end
    from due where c.registry_contract=due.registry_contract returning c.*;
end;
$$;
create function public.wallettracking_tln_graph_delta_fail_1085(p_lease uuid)
returns boolean language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare n integer;
begin
  update public.tln_team_graph_event_cursor_1085 set lease_id=null,lease_until=null,
    next_attempt_at=now()+interval '15 minutes'
    where lease_id=p_lease;
  get diagnostics n=row_count;
  return n=1;
end;
$$;

create function public.wallettracking_tln_graph_delta_finish_1085(
  p_lease uuid,p_registry text,p_previous bigint,p_previous_hash text,
  p_to bigint,p_to_hash text,p_caught_up boolean,p_events jsonb)
returns jsonb language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare
  v_main constant text:='0x028c911c10c9e346158206991e02d09bd0a8a35b';
  v_add constant text:='0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c';
  v_join constant text:='0x51c7c8e178c8f2c6baba1d9e4a030adb8f877950319c7ba8a9d0a0eb4ff731df';
  v_review constant text[]:=array[
    '0x99800fa6e8e6d4606f4b37c07532d1d4bf0040b5b11ad75b7a50f25da2d5cbc4',
    '0x62375c88a591388a56512d7d9f28699aea356b23ff233209ecd41b7b8f96e309',
    '0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b'];
  v_hash constant text:='^0x[0-9a-f]{64}$';
  v_addr constant text:='^0x[0-9a-f]{40}$';
  v_zero constant text:='0x0000000000000000000000000000000000000000';
  v_cursor public.tln_team_graph_event_cursor_1085%rowtype;
  v_state public.tln_vow_smartnode_graph_state%rowtype;
  v_version public.cache_data_versions%rowtype;
  v_has_state boolean; v_has_version boolean; v_count bigint;
  v_joins integer; v_reviews integer; v_inserted integer:=0; v_ids integer:=0;
begin
  if p_lease is null or p_registry is null or p_registry not in(v_main,v_add)
    or p_previous is null or p_previous<=0 or p_to is null or p_to<p_previous
    or p_to-p_previous>50000 or not coalesce(p_previous_hash ~ v_hash,false)
    or not coalesce(p_to_hash ~ v_hash,false) or p_caught_up is null
    or jsonb_typeof(p_events) is distinct from 'array' or octet_length(p_events::text)>500000 then
    raise exception 'invalid_graph_window';
  end if;
  if jsonb_array_length(p_events)>40 or (p_to=p_previous and
    (jsonb_array_length(p_events)<>0 or p_to_hash<>p_previous_hash or not p_caught_up)) then
    raise exception 'invalid_graph_window_size';
  end if;
  if exists(select 1 from jsonb_array_elements(p_events) e where not coalesce(
     e->>'tx_hash' ~ v_hash and e->>'block_hash' ~ v_hash
     and e->>'block' ~ '^[1-9][0-9]{0,15}$' and e->>'log_index' ~ '^(0|[1-9][0-9]{0,9})$'
     and e->>'data' ~ '^0x([0-9a-f]{2})*$' and length(e->>'data')<=8194
     and jsonb_typeof(e->'topics')='array' and e->'topics'->>0=e->>'topic'
     and ((e->>'kind'='join' and e->>'topic'=v_join and e->'topics'=jsonb_build_array(v_join)
        and e->>'child' ~ v_addr and e->>'parent' ~ v_addr
        and e->>'child'<>v_zero and e->>'parent'<>v_zero and e->>'child'<>e->>'parent'
        and e->>'node_id' ~ '^[1-9][0-9]{0,77}$'
        and length(e->>'data')=194
        and substring(e->>'data' from 3 for 24)=repeat('0',24)
        and substring(e->>'data' from 67 for 24)=repeat('0',24)
        and '0x'||substring(e->>'data' from 27 for 40)=e->>'child'
        and '0x'||substring(e->>'data' from 91 for 40)=e->>'parent')
      or (e->>'kind'='review' and e->>'topic'=any(v_review))),false)) then
    raise exception 'invalid_graph_event';
  end if;
  if exists(select 1 from jsonb_array_elements(p_events) e
    where (e->>'block')::bigint not between p_previous+1 and p_to
       or ((e->>'block')::bigint=p_to and e->>'block_hash'<>p_to_hash))
    or exists(select 1 from jsonb_array_elements(p_events) e
      cross join lateral jsonb_array_elements_text(e->'topics') t(topic)
      where topic is null or topic !~ v_hash)
    or exists(select 1 from jsonb_array_elements(p_events) e where jsonb_array_length(e->'topics') not between 1 and 4)
    or (select count(distinct(e->>'tx_hash',e->>'log_index'))<>count(*) from jsonb_array_elements(p_events) e)
    or exists(select 1 from jsonb_array_elements(p_events) e group by e->>'block' having count(distinct e->>'block_hash')<>1)
  then raise exception 'invalid_graph_event_window'; end if;
  if exists(select 1 from jsonb_array_elements(p_events) e where e->>'kind'='join'
     and (e->>'node_id')::numeric>=115792089237316195423570985008687907853269984665640564039457584007913129639936)
  then raise exception 'invalid_graph_node_id'; end if;
  if exists(with recursive bytes(raw,expected,i,n) as (
      select decode(substring(e->>'data' from 131),'hex'),(e->>'node_id')::numeric,0,0::numeric
      from jsonb_array_elements(p_events) e where e->>'kind'='join'
      union all
      select raw,expected,i+1,n*256+get_byte(raw,i) from bytes where i<32
    ) select 1 from bytes where i=32 and n<>expected)
  then raise exception 'graph_event_node_id_mismatch'; end if;
  select count(*) filter(where e->>'kind'='join'),count(*) filter(where e->>'kind'='review')
    into v_joins,v_reviews from jsonb_array_elements(p_events) e;
  if (select count(distinct e->>'child')<>v_joins or count(distinct e->>'node_id')<>v_joins
        or count(distinct e->>'tx_hash')<>v_joins
      from jsonb_array_elements(p_events) e where e->>'kind'='join') then
    raise exception 'duplicate_join';
  end if;
  -- Same lock ordering as the seed promotion, excludes competing legacy upserts.
  -- No global-cache write locks for empty windows or review-only windows.
  if v_joins>0 then
    lock table public.tln_vow_smartnode_graph_cache,public.tln_vow_identity_global_cache,
      public.tln_vow_smartnode_graph_state,public.cache_data_versions in share row exclusive mode;
  end if;
  select * into v_cursor from public.tln_team_graph_event_cursor_1085
    where registry_contract=p_registry for update;
  if not found or v_cursor.lease_id is distinct from p_lease
    or v_cursor.lease_until<=now() or v_cursor.last_scanned_block<>p_previous
    or v_cursor.last_block_hash<>p_previous_hash then raise exception 'stale_graph_lease'; end if;

  if v_joins>0 then
    if exists(select 1 from jsonb_array_elements(p_events) e
      join public.tln_vow_smartnode_graph_cache g on g.chain_key='bsc' and g.contract_address=p_registry
        and ((g.child_wallet=e->>'child' and (g.parent_wallet<>e->>'parent'
          or (g.join_tx_hash is not null and g.join_tx_hash<>e->>'tx_hash')
          or (g.join_block is not null and g.join_block<>(e->>'block')::bigint)))
          or (g.join_tx_hash=e->>'tx_hash' and g.child_wallet<>e->>'child'))
      where e->>'kind'='join')
      or exists(select 1 from jsonb_array_elements(p_events) e
      join public.tln_vow_identity_global_cache i on i.chain_key='bsc' and i.registry_contract=p_registry
       and ((i.wallet_address=e->>'child' and i.node_id::text<>e->>'node_id')
         or (i.node_id::text=e->>'node_id' and i.wallet_address<>e->>'child'))
      where e->>'kind'='join')
    then raise exception 'graph_conflicting_existing_fact'; end if;

    select * into v_state from public.tln_vow_smartnode_graph_state where chain_key='bsc' and contract_address=v_main;
    v_has_state:=found;
    select * into v_version from public.cache_data_versions where namespace='tln-vow' and cache_key='smartnode-global-graph';
    v_has_version:=found;

    insert into public.tln_vow_smartnode_graph_cache
      (chain_key,contract_address,child_wallet,parent_wallet,join_tx_hash,join_block,source,verified_at,created_at,updated_at)
      select 'bsc',p_registry,e->>'child',e->>'parent',e->>'tx_hash',(e->>'block')::bigint,
        'SmartNodeActivated + identity and parent getter proof 1085',now(),now(),now()
      from jsonb_array_elements(p_events) e where e->>'kind'='join'
      on conflict(chain_key,contract_address,child_wallet) do nothing;
    get diagnostics v_inserted=row_count;
    insert into public.tln_vow_identity_global_cache
      (chain_key,registry_contract,wallet_address,node_id,source_method,source_block,verified_at,created_at,updated_at)
      select 'bsc',p_registry,e->>'child',(e->>'node_id')::numeric(78,0),
        'nodeIdOf(address)+nodeUserOf(uint256) 1085',p_to,now(),now(),now()
      from jsonb_array_elements(p_events) e where e->>'kind'='join'
      on conflict(chain_key,registry_contract,wallet_address) do nothing;
    get diagnostics v_ids=row_count;

    if exists(with recursive canonical as materialized (
      select distinct on(child_wallet) child_wallet,parent_wallet from public.tln_vow_smartnode_graph_cache
      where chain_key='bsc' and contract_address in(v_main,v_add)
      order by child_wallet,(contract_address=v_main) desc
    ), walk(node,path,cycle,depth) as (
      select e->>'child',array[e->>'child'],false,0 from jsonb_array_elements(p_events) e where e->>'kind'='join'
      union all
      select c.parent_wallet,w.path||c.parent_wallet,c.parent_wallet=any(w.path),w.depth+1
      from walk w join canonical c on c.child_wallet=w.node where not w.cycle and w.depth<1000
    ) select 1 from walk where cycle or depth=1000)
    then raise exception 'graph_cycle_or_depth'; end if;

    if p_registry=v_main and v_inserted>0 then
      select count(*) into v_count from public.tln_vow_smartnode_graph_cache where chain_key='bsc' and contract_address=v_main;
      if v_has_state and v_state.edge_count<>v_count then
        update public.tln_vow_smartnode_graph_state set edge_count=v_count
          where chain_key='bsc' and contract_address=v_main;
        if exists(select 1 from public.tln_vow_smartnode_graph_state where chain_key='bsc' and contract_address=v_main
          and (last_verified_block,verified_at,transfer_count) is distinct from
              (v_state.last_verified_block,v_state.verified_at,v_state.transfer_count))
        then raise exception 'legacy_graph_state_changed'; end if;
      end if;
      if v_has_version then
        update public.cache_data_versions set row_count=v_count,data_version=v_version.data_version,
          payload_schema_version=v_version.payload_schema_version,sync_cursor=v_version.sync_cursor,updated_at=v_version.updated_at
          where namespace='tln-vow' and cache_key='smartnode-global-graph';
      elsif exists(select 1 from public.cache_data_versions where namespace='tln-vow' and cache_key='smartnode-global-graph')
      then raise exception 'legacy_graph_version_missing'; end if;
    end if;
  end if;
  -- Immutable public-event evidence, including review-only migration/upgrade
  -- signals. Duplicate keys fail the entire transaction.
  insert into public.tln_team_graph_event_delta_1085
    (registry_contract,tx_hash,log_index,block_number,block_hash,proof_block,proof_block_hash,kind,payload)
    select p_registry,e->>'tx_hash',(e->>'log_index')::bigint,(e->>'block')::bigint,e->>'block_hash',
      p_to,p_to_hash,e->>'kind',e from jsonb_array_elements(p_events) e;
  update public.tln_team_graph_event_cursor_1085 set
    last_scanned_block=p_to,last_block_hash=p_to_hash,updated_at=now(),
    scope_revision=scope_revision+case when v_inserted>0 or v_ids>0 then 1 else 0 end,
    lease_id=null,lease_until=null,failure_count=0,next_attempt_at=now(),
    last_caught_up_day=case when p_caught_up then attempt_day else last_caught_up_day end
    where registry_contract=p_registry;
  return jsonb_build_object('committed',true,'inserted_joins',v_inserted,'inserted_identities',v_ids,
    'review_events',v_reviews,'coverage_complete',false);
end;
$$;

revoke all on function public.wallettracking_tln_graph_delta_lease_1085(uuid) from public,anon,authenticated;
revoke all on function public.wallettracking_tln_graph_delta_fail_1085(uuid) from public,anon,authenticated;
revoke all on function public.wallettracking_tln_graph_delta_finish_1085(uuid,text,bigint,text,bigint,text,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_graph_delta_lease_1085(uuid) to service_role;
grant execute on function public.wallettracking_tln_graph_delta_fail_1085(uuid) to service_role;
grant execute on function public.wallettracking_tln_graph_delta_finish_1085(uuid,text,bigint,text,bigint,text,boolean,jsonb) to service_role;
commit;
