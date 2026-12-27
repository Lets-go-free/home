-- DEV only. Run after all 10.85 migrations, before enabling either new cron.
-- Synthetic on-chain addresses, no network calls, transaction ROLLBACK.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local role service_role;
do $test$
declare
  d date:=(now() at time zone 'Europe/Zurich')::date;
  main constant text:='0x028c911c10c9e346158206991e02d09bd0a8a35b';
  addon constant text:='0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c';
  a constant text:='0x1085000000000000000000000000000000000001';
  b constant text:='0x1085000000000000000000000000000000000002';
  c constant text:='0x1085000000000000000000000000000000000003';
  outside constant text:='0x1085000000000000000000000000000000000004';
  v_id constant numeric:=999999999999999999999999999999999999999999999999999999;
  plan jsonb;
  n integer;
begin
  if exists(select 1 from public.tln_vow_smartnode_graph_cache
      where child_wallet in(a,b,c,outside) or parent_wallet in(a,b,c,outside))
    or exists(select 1 from public.tln_vow_identity_global_cache
      where wallet_address in(a,b,c,outside) or node_id=v_id)
    or exists(select 1 from public.tln_partner_vusd_daily_1085 where wallet_address in(a,b,c,outside) or lease_until>now())
    or exists(select 1 from public.tln_team_graph_event_cursor_1085 where lease_until>now()) then
    raise exception 'Test fixtures collide or job is active';
  end if;
  insert into public.tln_team_graph_event_cursor_1085
    (registry_contract,first_scanned_block,last_scanned_block,last_block_hash)
    values(main,1,100,'0x'||repeat('1',64)),(addon,1,100,'0x'||repeat('2',64))
    on conflict(registry_contract) do nothing;
  insert into public.tln_vow_identity_global_cache
    (chain_key,registry_contract,wallet_address,node_id,source_method,verified_at,created_at,updated_at)
    values('bsc',main,a,v_id,'DEV synthetic test',now(),now(),now());
  insert into public.tln_vow_smartnode_graph_cache
    (chain_key,contract_address,child_wallet,parent_wallet,source,verified_at,created_at,updated_at)
    values('bsc',main,b,a,'DEV synthetic test',now(),now(),now());
  update public.tln_team_graph_event_cursor_1085 set scope_revision=scope_revision+1 where registry_contract=main;
  plan:=public.wallettracking_tln_partner_vusd_plan_1085(array[a]);
  if plan->>'partners' is distinct from '1' then raise exception 'Expected one initial partner'; end if;
  update public.tln_partner_vusd_daily_1085 set attempts=1,last_success_day=d,
    last_success_at=now(),balance_raw=1000000000000000000,block_number=100
    where wallet_address=b and chain_key='bsc';
  update public.tln_partner_vusd_daily_1085 set attempts=2 where wallet_address=b and chain_key='eth';
  -- New supplemental child in the verified downline.
  insert into public.tln_vow_smartnode_graph_cache
    (chain_key,contract_address,child_wallet,parent_wallet,source,verified_at,created_at,updated_at)
    values('bsc',addon,c,b,'DEV synthetic test',now(),now(),now());
  update public.tln_team_graph_event_cursor_1085 set scope_revision=scope_revision+1 where registry_contract=addon;
  if public.wallettracking_tln_partner_vusd_state_1085()->>'planned' is distinct from 'false'
  then raise exception 'Changed scope not detected'; end if;
  select count(*) into n from public.wallettracking_tln_partner_vusd_lease_1085('10850000-0000-4000-8000-000000000001');
  if n<>0 then raise exception 'Stale plan leased wallets'; end if;
  plan:=public.wallettracking_tln_partner_vusd_plan_1085(array[a]);
  if plan->>'partners' is distinct from '2' then raise exception 'New child missing'; end if;
  if not exists(select 1 from public.tln_partner_vusd_daily_1085 where wallet_address=b and chain_key='bsc'
       and last_success_day=d and attempts=1 and balance_raw=1000000000000000000)
    or not exists(select 1 from public.tln_partner_vusd_daily_1085 where wallet_address=b and chain_key='eth' and attempts=2)
    or (select count(*) from public.tln_partner_vusd_daily_1085 where wallet_address=c and in_scope and scan_day=d and attempts=0)<>2
  then raise exception 'Prior success/attempts or new queue incorrect'; end if;
  if exists(select 1 from public.wallettracking_tln_partner_vusd_lease_1085('10850000-0000-4000-8000-000000000002') l
    where l.wallet_address=b and l.chain_key='bsc')
  then raise exception 'Already checked wallet leased again'; end if;
  -- A live batch defers re-planning, even if graph facts change.
  update public.tln_team_graph_event_cursor_1085 set scope_revision=scope_revision+1 where registry_contract=addon;
  plan:=public.wallettracking_tln_partner_vusd_plan_1085(array[a]);
  if plan->>'deferred' is distinct from 'true' then raise exception 'Active balance lease not respected'; end if;
  update public.tln_partner_vusd_daily_1085 set lease_id=null,lease_until=null
    where lease_id='10850000-0000-4000-8000-000000000002';
  -- Record a success and a failed attempt for c. A primary parent supersedes
  -- the supplemental relationship and removes c from this test root's team.
  update public.tln_partner_vusd_daily_1085 set attempts=1,last_success_day=d,
    last_success_at=now(),balance_raw=0,block_number=100 where wallet_address=c and chain_key='bsc';
  update public.tln_partner_vusd_daily_1085 set attempts=2 where wallet_address=c and chain_key='eth';
  insert into public.tln_vow_smartnode_graph_cache
    (chain_key,contract_address,child_wallet,parent_wallet,source,verified_at,created_at,updated_at)
    values('bsc',main,c,outside,'DEV synthetic test',now(),now(),now());
  update public.tln_team_graph_event_cursor_1085 set scope_revision=scope_revision+1 where registry_contract=main;
  plan:=public.wallettracking_tln_partner_vusd_plan_1085(array[a]);
  if plan->>'partners' is distinct from '1' or exists(
    select 1 from public.tln_partner_vusd_daily_1085 where wallet_address=c and in_scope)
  then raise exception 'Removed partner still in scope'; end if;
  -- Re-entry to the known tree: preserve both attempts and zero balance success.
  update public.tln_vow_smartnode_graph_cache set parent_wallet=b
    where chain_key='bsc' and contract_address=main and child_wallet=c;
  update public.tln_team_graph_event_cursor_1085 set scope_revision=scope_revision+1 where registry_contract=main;
  plan:=public.wallettracking_tln_partner_vusd_plan_1085(array[a]);
  if plan->>'partners' is distinct from '2' or not exists(
    select 1 from public.tln_partner_vusd_daily_1085 where wallet_address=c and chain_key='bsc'
      and in_scope and last_success_day=d and balance_raw=0 and attempts=1)
    or not exists(select 1 from public.tln_partner_vusd_daily_1085 where wallet_address=c and chain_key='eth'
      and in_scope and attempts=2)
  then raise exception 'Re-entry reset same-day attempts or success'; end if;
  raise notice 'TLN vUSD scope replan: PASS (synthetic, rollback)';
end;
$test$;
rollback;
