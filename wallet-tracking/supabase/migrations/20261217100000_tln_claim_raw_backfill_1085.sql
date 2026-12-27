-- 10.85: all-current-EVM-wallet raw catch-up using the existing ERC20 cache.
-- Installs functions only. No history writes, job creation, or cursor activation.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
create function public.wallettracking_tln_claim_raw_target_1085(p_head bigint)
returns table(user_id uuid,wallet_id uuid,ciphertext text,raw_cursor bigint,updated_at timestamptz)
language sql stable security invoker set search_path = pg_catalog, public as $$
  select w.user_id,w.id,w.evm_address_ciphertext,c.last_scanned_block,c.updated_at
  from public.wallets w
  left join public.tln_vow_staking_scan_cache c
    on c.user_id=w.user_id and c.wallet_id=w.id and c.project_key='tln_vow'
    and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
  where p_head>0 and w.evm_address_ciphertext is not null
    and w.encryption_version=1 and w.key_version=1
    and (c.wallet_id is null or (
      c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
      and c.last_scanned_block>=0 and c.last_scanned_block<p_head and c.updated_at is not null
      and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end))
  order by c.updated_at asc nulls first,w.id
  limit 1;
$$;
revoke all on function public.wallettracking_tln_claim_raw_target_1085(bigint) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_raw_target_1085(bigint) to service_role;

-- Cooperate with the existing browser/worker updated_at CAS. Lock the wallet
-- to ensure the address we decrypted is still the same at the time of writing.
create function public.wallettracking_tln_claim_raw_save_1085(
  p_user uuid,p_wallet uuid,p_ciphertext text,p_cursor bigint,p_updated timestamptz,
  p_from bigint,p_to bigint,p_rows jsonb)
returns boolean language plpgsql volatile security invoker set search_path = pg_catalog, public as $$
declare old_payload jsonb; merged jsonb; stamp timestamptz; n integer;
begin
  if p_from is null or p_to is null or p_from<0 or p_to<p_from or p_to-p_from>=100000
     or p_rows is null or jsonb_typeof(p_rows)<>'array' then return false; end if;
  if jsonb_array_length(p_rows)>250 then return false; end if;
  if (p_cursor is null and (p_updated is not null or p_from<>0))
     or (p_cursor is not null and (p_cursor<0 or p_updated is null or p_from<>greatest(0,p_cursor-23) or p_to<=p_cursor))
     then return false; end if;
  perform 1 from public.wallets w where w.id=p_wallet and w.user_id=p_user
    and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
  if not found then return false; end if;
  if p_cursor is null then
    old_payload='[]'::jsonb;
  else
    select c.payload into old_payload from public.tln_vow_staking_scan_cache c
      where c.user_id=p_user and c.wallet_id=p_wallet and c.project_key='tln_vow'
      and c.chain_key='bsc' and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
      and c.complete_from_block=0 and c.last_scanned_block=p_cursor and c.updated_at=p_updated for update;
    if not found or jsonb_typeof(old_payload) is distinct from 'array' then return false; end if;
  end if;
  if jsonb_array_length(old_payload)>49750 then return false; end if;
  -- Fail closed on unidentified entries rather than losing an older event.
  if exists (select 1 from jsonb_array_elements(old_payload||p_rows) e(v)
    where jsonb_typeof(v) is distinct from 'object' or coalesce(v->>'uniqueId','')=''
      or coalesce(v->>'hash','') !~ '^0x[0-9a-f]{64}$'
      or coalesce(v->>'blockNum','') !~ '^0x[0-9a-fA-F]{1,13}$'
      or coalesce(v->'rawContract'->>'address','') !~ '^0x[0-9a-fA-F]{40}$')
    then return false; end if;
  -- Preserve existing identities and order. Overlap may add missing events,
  -- but never silently replace the identity of a stored event.
  if exists (select 1 from jsonb_array_elements(old_payload||p_rows) e(v)
    group by v->>'uniqueId' having count(distinct jsonb_build_array(
      lower(v->>'hash'),lower(v->>'blockNum'),lower(v->>'from'),lower(v->>'to'),
      lower(v->'rawContract'->>'address'),lower(v->'rawContract'->>'value'))) > 1)
    then return false; end if;
  select coalesce(jsonb_agg(d.v order by d.ord),'[]'::jsonb) into merged
    from (select distinct on (v->>'uniqueId') v,ord
      from jsonb_array_elements(old_payload||p_rows) with ordinality e(v,ord)
      order by v->>'uniqueId',ord) d;
  stamp=greatest(clock_timestamp(),coalesce(p_updated,'-infinity'::timestamptz)+interval '1 millisecond');
  if p_cursor is null then
    insert into public.tln_vow_staking_scan_cache
      (user_id,project_key,chain_key,wallet_id,wallet_address,cache_key,scanner_version,
       complete_from_block,last_scanned_block,payload,updated_at)
      values(p_user,'tln_vow','bsc',p_wallet,null,'erc20-history-v1','erc20-raw-v1',0,p_to,merged,stamp)
      on conflict do nothing;
  else
    update public.tln_vow_staking_scan_cache c set payload=merged,last_scanned_block=p_to,updated_at=stamp
      where c.user_id=p_user and c.wallet_id=p_wallet and c.project_key='tln_vow'
      and c.chain_key='bsc' and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
      and c.complete_from_block=0 and c.last_scanned_block=p_cursor and c.updated_at=p_updated;
  end if;
  get diagnostics n=row_count;
  return n=1;
end;
$$;
revoke all on function public.wallettracking_tln_claim_raw_save_1085(uuid,uuid,text,bigint,timestamptz,bigint,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.wallettracking_tln_claim_raw_save_1085(uuid,uuid,text,bigint,timestamptz,bigint,bigint,jsonb) to service_role;
commit;
