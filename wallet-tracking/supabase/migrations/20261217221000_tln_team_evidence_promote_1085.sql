-- Seed the existing caches only on a separately invoked, explicit service RPC.
-- Event cursor is NOT the graph-completeness cursor.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

create table public.tln_team_graph_event_cursor_1085 (
  registry_contract text primary key check(registry_contract in (
    '0x028c911c10c9e346158206991e02d09bd0a8a35b','0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c')),
  first_scanned_block bigint not null check(first_scanned_block>0),
  last_scanned_block bigint not null check(last_scanned_block>=first_scanned_block),
  last_block_hash text not null check(last_block_hash ~ '^0x[0-9a-f]{64}$'),
  coverage_complete boolean not null default false check(not coverage_complete),
  updated_at timestamptz not null default now()
);
create table public.tln_team_evidence_promoted_1085 (
  batch_sha text primary key references public.tln_team_evidence_stage_1085(batch_sha),
  result jsonb not null,
  promoted_at timestamptz not null default now()
);
alter table public.tln_team_graph_event_cursor_1085 enable row level security;
alter table public.tln_team_evidence_promoted_1085 enable row level security;
revoke all on public.tln_team_graph_event_cursor_1085,public.tln_team_evidence_promoted_1085 from public,anon,authenticated,service_role;
grant select,insert,update on public.tln_team_graph_event_cursor_1085 to service_role;
grant select,insert on public.tln_team_evidence_promoted_1085 to service_role;

create function public.wallettracking_tln_graph_promote_evidence_1085(p_batch_sha text)
returns jsonb language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare
  v_main constant text := '0x028c911c10c9e346158206991e02d09bd0a8a35b';
  v_add constant text := '0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c';
  v_sha constant text := '67b5a44486ce5dfdf38fef51e8e88b1cdb1979c2141e51da2a9cdd4327d7b08e';
  v_seed public.tln_team_evidence_stage_1085%rowtype;
  v_existing jsonb; v_check jsonb; v_report jsonb;
  v_main_state public.tln_vow_smartnode_graph_state%rowtype;
  v_version public.cache_data_versions%rowtype;
  v_edges integer; v_ids integer; v_main_count bigint;
  v_cycle boolean; v_had_state boolean; v_had_version boolean;
begin
  if p_batch_sha is distinct from v_sha then raise exception 'Unknown TLN evidence batch'; end if;
  -- Exclude legacy browser upserts during this one-time merge, not just our RPCs.
  lock table public.tln_vow_smartnode_graph_cache,public.tln_vow_identity_global_cache,
    public.tln_vow_smartnode_graph_state,public.cache_data_versions,
    public.tln_team_graph_event_cursor_1085 in share row exclusive mode;
  select result into v_existing from public.tln_team_evidence_promoted_1085 where batch_sha=v_sha;
  if found then return v_existing||jsonb_build_object('already_promoted',true); end if;
  select * into v_seed from public.tln_team_evidence_stage_1085 where batch_sha=v_sha;
  if not found then raise exception 'TLN evidence not staged'; end if;
  if v_seed.anchor_block<>139928931 or v_seed.anchor_hash is distinct from v_seed.evidence->>'anchor_hash'
     or v_seed.join_count<>1892 or v_seed.getter_count<>141 or v_seed.coverage_complete
     or v_seed.open_upline_count<>55 then raise exception 'TLN staged metadata mismatch'; end if;
  if exists(select 1 from public.tln_team_graph_event_cursor_1085) then
    raise exception 'TLN event cursor already initialized';
  end if;
  -- Re-run the exact byte digest, structural checks and live conflict comparison
  -- under the lock. Never trust the earlier staging result.
  v_check:=public.wallettracking_tln_graph_stage_evidence_1085(v_seed.raw_evidence);
  if (v_check->>'conflicting_registry_wallets')::integer<>0 then
    raise exception 'TLN evidence conflicts with existing cache (% registry-wallets)',v_check->>'conflicting_registry_wallets';
  end if;
  select * into v_main_state from public.tln_vow_smartnode_graph_state where chain_key='bsc' and contract_address=v_main;
  v_had_state:=found;
  select * into v_version from public.cache_data_versions where namespace='tln-vow' and cache_key='smartnode-global-graph';
  v_had_version:=found;

  with facts as (
    select v_add as registry,e->>'child' as wallet,e->>'parent' as parent,
      e->>'tx_hash' as tx_hash,(e->>'block')::bigint as join_block,
      'SmartNodeActivated(address,address,uint256) + verified identity 1085'::text as source
    from jsonb_array_elements(v_seed.evidence->'join_events') e
    union all
    select e->>'registry',e->>'wallet',e->>'parent',null::text,null::bigint,
      'nodeRefererOf(address)+nodeUserReferrerOf(uint256) 1085'
    from jsonb_array_elements(v_seed.evidence->'getter_relationships') e
  ), preferred as (
    select distinct on(registry,wallet) * from facts order by registry,wallet,tx_hash nulls last
  )
  insert into public.tln_vow_smartnode_graph_cache
    (chain_key,contract_address,child_wallet,parent_wallet,join_tx_hash,join_block,source,verified_at,created_at,updated_at)
    select 'bsc',registry,wallet,parent,tx_hash,join_block,source,now(),now(),now() from preferred
    on conflict(chain_key,contract_address,child_wallet) do nothing;
  get diagnostics v_edges=row_count;

  with facts as (
    select v_add as registry,e->>'child' as wallet,(e->>'node_id')::numeric(78,0) as node_id
    from jsonb_array_elements(v_seed.evidence->'join_events') e
    union
    select e->>'registry',e->>'wallet',(e->>'node_id')::numeric(78,0)
    from jsonb_array_elements(v_seed.evidence->'getter_relationships') e
  )
  insert into public.tln_vow_identity_global_cache
    (chain_key,registry_contract,wallet_address,node_id,source_method,source_tx_hash,source_block,verified_at,created_at,updated_at)
    select 'bsc',registry,wallet,node_id,'nodeIdOf(address)+nodeUserOf(uint256) 1085',null,v_seed.anchor_block,now(),now(),now() from facts
    on conflict(chain_key,registry_contract,wallet_address) do nothing;
  get diagnostics v_ids=row_count;

  -- An imported edge must not create a cycle in the primary-preferred combined graph.
  -- The path cap fails closed instead of claiming an unchecked deep path is valid.
  with recursive canonical as materialized (
    select distinct on(child_wallet) child_wallet,parent_wallet
    from public.tln_vow_smartnode_graph_cache
    where chain_key='bsc' and contract_address in(v_main,v_add)
    order by child_wallet,(contract_address=v_main) desc
  ), touched as (
    select e->>'child' as wallet from jsonb_array_elements(v_seed.evidence->'join_events') e
    union select e->>'wallet' from jsonb_array_elements(v_seed.evidence->'getter_relationships') e
  ), walk(node,path,cycle,depth) as (
    select wallet,array[wallet],false,0 from touched
    union all
    select c.parent_wallet,w.path||c.parent_wallet,c.parent_wallet=any(w.path),w.depth+1
    from walk w join canonical c on c.child_wallet=w.node
    where not w.cycle and w.depth<1000
  )
  select exists(select 1 from walk where cycle or depth=1000) into v_cycle;
  if v_cycle then raise exception 'TLN merged graph has cycle or unresolved path depth'; end if;

  select count(*) into v_main_count from public.tln_vow_smartnode_graph_cache
    where chain_key='bsc' and contract_address=v_main;
  -- Keep the count consistent for the legacy global-cache loader. Preserve all
  -- legacy scan dates and block numbers, even if the old trigger writes a version row.
  if v_had_state and v_main_state.edge_count<>v_main_count then
    update public.tln_vow_smartnode_graph_state set edge_count=v_main_count
      where chain_key='bsc' and contract_address=v_main;
    if exists(select 1 from public.tln_vow_smartnode_graph_state
      where chain_key='bsc' and contract_address=v_main and
      (last_verified_block,verified_at,transfer_count) is distinct from
      (v_main_state.last_verified_block,v_main_state.verified_at,v_main_state.transfer_count)) then
      raise exception 'TLN legacy scan state unexpectedly changed';
    end if;
  end if;
  -- A new row count invalidates the browser slice without advancing its block.
  -- Refuse an unexpected version creation rather than inventing a freshness time.
  if v_had_version then
    update public.cache_data_versions set row_count=v_main_count,
      data_version=v_version.data_version,payload_schema_version=v_version.payload_schema_version,
      sync_cursor=v_version.sync_cursor,updated_at=v_version.updated_at
      where namespace='tln-vow' and cache_key='smartnode-global-graph';
  elsif exists(select 1 from public.cache_data_versions where namespace='tln-vow' and cache_key='smartnode-global-graph') then
    raise exception 'TLN legacy version missing before merge';
  end if;

  insert into public.tln_team_graph_event_cursor_1085
    (registry_contract,first_scanned_block,last_scanned_block,last_block_hash,coverage_complete)
    values(v_main,121153599,v_seed.anchor_block,v_seed.anchor_hash,false),
          (v_add,55973694,v_seed.anchor_block,v_seed.anchor_hash,false);

  v_report:=jsonb_build_object('promoted',true,'already_promoted',false,
    'inserted_graph_edges',v_edges,'inserted_identities',v_ids,
    'event_cursor_block',v_seed.anchor_block,'coverage_complete',false,
    'open_upline_addresses',v_seed.open_upline_count);
  insert into public.tln_team_evidence_promoted_1085(batch_sha,result) values(v_sha,v_report);
  return v_report;
end;
$$;
revoke all on function public.wallettracking_tln_graph_promote_evidence_1085(text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_graph_promote_evidence_1085(text) to service_role;
commit;
