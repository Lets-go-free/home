-- Release 10.85: controlled, immutable staging of the checked 17 Dec evidence.
-- Does not insert into either live cache, set graph coverage, or start a scan.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

create table public.tln_team_evidence_stage_1085 (
  batch_sha text primary key check(batch_sha ~ '^[0-9a-f]{64}$'),
  anchor_block bigint not null check(anchor_block>0),
  anchor_hash text not null check(anchor_hash ~ '^0x[0-9a-f]{64}$'),
  raw_evidence text not null check(encode(sha256(convert_to(raw_evidence,'UTF8')),'hex')=batch_sha),
  evidence jsonb not null check(evidence=raw_evidence::jsonb),
  join_count integer not null check(join_count>=0),
  getter_count integer not null check(getter_count>=0),
  coverage_complete boolean not null check(not coverage_complete),
  open_upline_count integer not null check(open_upline_count>=0),
  created_at timestamptz not null default now()
);
alter table public.tln_team_evidence_stage_1085 enable row level security;
revoke all on public.tln_team_evidence_stage_1085 from public,anon,authenticated,service_role;
grant select,insert on public.tln_team_evidence_stage_1085 to service_role;

create function public.wallettracking_tln_graph_stage_evidence_1085(p_raw text)
returns jsonb language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare
  v_sha constant text := '67b5a44486ce5dfdf38fef51e8e88b1cdb1979c2141e51da2a9cdd4327d7b08e';
  v_main constant text := '0x028c911c10c9e346158206991e02d09bd0a8a35b';
  v_add constant text := '0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c';
  v_zero constant text := '0x0000000000000000000000000000000000000000';
  v_addr constant text := '^0x[0-9a-f]{40}$';
  v_hash constant text := '^0x[0-9a-f]{64}$';
  v_id constant text := '^[1-9][0-9]{0,77}$';
  v_anchor constant bigint := 139928931;
  v_doc jsonb;
  v_conflicts integer;
  v_rows integer;
begin
  if p_raw is null or octet_length(p_raw)>4000000
     or encode(sha256(convert_to(p_raw,'UTF8')),'hex') is distinct from v_sha then
    raise exception 'TLN evidence digest mismatch';
  end if;
  v_doc := p_raw::jsonb;
  if v_doc->>'format' is distinct from 'tln-team-evidence-1085-v1'
     or v_doc->>'chain' is distinct from 'bsc'
     or v_doc->>'anchor_block' is distinct from v_anchor::text
     or not coalesce(v_doc->>'anchor_hash' ~ v_hash,false)
     or v_doc->>'event_topic' is distinct from '0x51c7c8e178c8f2c6baba1d9e4a030adb8f877950319c7ba8a9d0a0eb4ff731df'
     or v_doc->>'additional_registry' is distinct from v_add
     or v_doc->'coverage_complete' is distinct from 'false'::jsonb
     or v_doc->>'open_upline_addresses' is distinct from '55'
     or jsonb_typeof(v_doc->'join_events') is distinct from 'array'
     or jsonb_typeof(v_doc->'getter_relationships') is distinct from 'array' then
    raise exception 'TLN evidence metadata mismatch';
  end if;
  if jsonb_array_length(v_doc->'join_events')<>1892
     or jsonb_array_length(v_doc->'getter_relationships')<>141 then
    raise exception 'TLN evidence count mismatch';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_doc->'join_events') e
    where not coalesce(
      e->>'child' ~ v_addr and e->>'parent' ~ v_addr
      and e->>'child'<>v_zero and e->>'parent'<>v_zero
      and e->>'child'<>e->>'parent' and e->>'node_id' ~ v_id
      and e->>'tx_hash' ~ v_hash and e->>'block_hash' ~ v_hash
      and e->>'block' ~ '^[1-9][0-9]{0,8}$'
      and e->>'log_index' ~ '^(0|[1-9][0-9]{0,9})$',
      false)
  ) or exists (
    select 1 from jsonb_array_elements(v_doc->'getter_relationships') e
    where not coalesce(
      e->>'registry' in (v_main,v_add)
      and e->>'wallet' ~ v_addr and e->>'parent' ~ v_addr
      and e->>'wallet'<>v_zero and e->>'parent'<>v_zero
      and e->>'wallet'<>e->>'parent' and e->>'node_id' ~ v_id
      and e->>'block'=v_anchor::text
      and e->>'block_hash'=v_doc->>'anchor_hash'
      and (e->>'registry'=v_main or e->>'referer_id' ~ v_id),
      false)
  ) then
    raise exception 'TLN evidence invalid row';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_doc->'join_events') e
    where (e->>'block')::bigint not between 55973694 and v_anchor
  ) or (
    select count(distinct e->>'child')<>1892 or count(distinct e->>'node_id')<>1892
      or count(distinct (e->>'tx_hash',e->>'log_index'))<>1892
    from jsonb_array_elements(v_doc->'join_events') e
  ) or (
    select count(*) filter(where e->>'registry'=v_main)<>32
      or count(*) filter(where e->>'registry'=v_add)<>109
      or count(distinct (e->>'registry',e->>'wallet'))<>141
      -- 141 registry-specific proofs for 109 unique wallets.
      or count(distinct e->>'wallet')<>109
    from jsonb_array_elements(v_doc->'getter_relationships') e
  ) then
    raise exception 'TLN evidence uniqueness, window or registry count mismatch';
  end if;

  -- Report same-registry conflicts, never resolve them by overwriting.
  -- Cross-registry differences are legitimate distinct facts.
  with facts as (
    select v_add as registry,e->>'child' as wallet,e->>'parent' as parent,
           e->>'node_id' as node_id,e->>'tx_hash' as tx_hash,(e->>'block')::bigint as join_block
    from jsonb_array_elements(v_doc->'join_events') e
    union all
    select e->>'registry', e->>'wallet',e->>'parent',e->>'node_id',null::text,null::bigint
    from jsonb_array_elements(v_doc->'getter_relationships') e
  ), conflicts as (
    select f.registry,f.wallet from facts f
    join public.tln_vow_smartnode_graph_cache g
      on g.chain_key='bsc' and g.contract_address=f.registry
     and ((g.child_wallet=f.wallet and
          (g.parent_wallet<>f.parent or
           (g.join_tx_hash is not null and f.tx_hash is not null and g.join_tx_hash<>f.tx_hash) or
           (g.join_block is not null and f.join_block is not null and g.join_block<>f.join_block)))
          or (f.tx_hash is not null and g.join_tx_hash=f.tx_hash and g.child_wallet<>f.wallet))
    union
    select f.registry,f.wallet from facts f
    join public.tln_vow_identity_global_cache i
      on i.chain_key='bsc' and i.registry_contract=f.registry
     and ((i.wallet_address=f.wallet and i.node_id::text<>f.node_id)
          or (i.node_id::text=f.node_id and i.wallet_address<>f.wallet))
    union
    select f.registry,f.wallet from facts f join facts x on x.registry=f.registry
     and ((x.wallet=f.wallet and (x.parent<>f.parent or x.node_id<>f.node_id))
          or (x.wallet<>f.wallet and (x.node_id=f.node_id
              or (x.tx_hash is not null and x.tx_hash=f.tx_hash))))
  )
  select count(*) into v_conflicts from conflicts;

  insert into public.tln_team_evidence_stage_1085
    (batch_sha,anchor_block,anchor_hash,raw_evidence,evidence,join_count,getter_count,coverage_complete,open_upline_count)
    values(v_sha,v_anchor,v_doc->>'anchor_hash',p_raw,v_doc,1892,141,false,55)
    on conflict(batch_sha) do nothing;
  get diagnostics v_rows = row_count;
  -- No write to graph state or cache-data versions; current comparison only.
  return jsonb_build_object('batch_sha',v_sha,'inserted',v_rows=1,
    'join_events',1892,'getter_relationships',141,'conflicting_registry_wallets',v_conflicts,
    'coverage_complete',false,'open_upline_addresses',55,'promoted',false);
end;
$$;
revoke all on function public.wallettracking_tln_graph_stage_evidence_1085(text) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_graph_stage_evidence_1085(text) to service_role;
commit;
