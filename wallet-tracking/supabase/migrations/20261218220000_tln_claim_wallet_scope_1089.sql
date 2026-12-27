-- 10.89: own EVM wallets only. Matches the existing DAO prefilter for AES-GCM v1
-- encrypted empty plaintext (16-byte authentication tag = 22 base64url chars).
-- Other malformed nonempty values are NOT silently discarded by the selectors;
-- actual decryption is still required. No data rewrite and no cron changes.
-- CREATE OR REPLACE preserves the existing service-only function ACLs.
begin;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

create or replace function public.wallettracking_tln_claim_daily_raw_target_1085(p_lease_id uuid)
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
 where w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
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

create or replace function public.wallettracking_tln_claim_raw_target_1085(p_head bigint)
returns table(user_id uuid,wallet_id uuid,ciphertext text,raw_cursor bigint,updated_at timestamptz)
language sql stable security invoker set search_path=pg_catalog,public as $$
  select w.user_id,w.id,w.evm_address_ciphertext,c.last_scanned_block,c.updated_at
  from public.wallets w
  left join public.tln_vow_staking_scan_cache c on c.user_id=w.user_id and c.wallet_id=w.id
    and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1'
  where p_head>0 and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'
    and w.encryption_version=1 and w.key_version=1
    and not exists(select 1 from public.tln_vow_claim_raw_retry_1085 q
      where q.user_id=w.user_id and q.wallet_id=w.id and q.prefix_conflict_block is not null)
    and (c.wallet_id is null or (
      c.scanner_version='erc20-raw-v1' and c.complete_from_block=0
      and c.last_scanned_block>=0 and c.last_scanned_block<p_head and c.updated_at is not null
      and case when jsonb_typeof(c.payload)='array' then jsonb_array_length(c.payload)<=49750 else false end))
  order by c.updated_at asc nulls first,w.id limit 1;
$$;

create or replace function public.wallettracking_tln_claim_raw_save_1085(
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
    and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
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

create or replace function public.wallettracking_tln_claim_daily_raw_prefix_save_1085(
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
   and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1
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

create or replace function public.wallettracking_tln_claim_daily_raw_prefix_conflict_1085(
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
   and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext and w.encryption_version=1 and w.key_version=1 for share;
 if not found then return false; end if;
 update public.tln_vow_claim_raw_retry_1085 q set prefix_conflict_block=least(q.prefix_conflict_block,p_observed),prefix_pending=false
 where q.user_id=p_user and q.wallet_id=p_wallet and q.scan_day=d.scan_day;
 return found;
end;
$$;

create or replace function public.wallettracking_tln_claim_history_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,event jsonb)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidates as (
    select c.user_id,c.wallet_id,lower(e.v->>'hash') as tx_hash,e.v as event,
      coalesce(r.next_attempt_at,'-infinity'::timestamptz) as due
    from public.tln_vow_staking_scan_cache c
    join public.wallets w on w.id=c.wallet_id and w.user_id=c.user_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(c.payload)='array' then
      case when jsonb_array_length(c.payload)<=50000 then c.payload else '[]'::jsonb end else '[]'::jsonb end) e(v)
    left join public.tln_vow_reward_receipt_stage s on s.user_id=c.user_id and s.wallet_id=c.wallet_id and s.chain_key='bsc' and s.tx_hash=lower(e.v->>'hash')
    left join public.tln_vow_claim_history_retry_1085 r on r.user_id=c.user_id and r.wallet_id=c.wallet_id and r.tx_hash=lower(e.v->>'hash')
    where p_lease_id is not null and c.project_key='tln_vow' and c.chain_key='bsc' and c.cache_key='erc20-history-v1' and c.scanner_version='erc20-raw-v1'
      and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.encryption_version=1 and w.key_version=1
      and lower(e.v->>'hash') ~ '^0x[0-9a-f]{64}$'
      and lower(e.v->>'blockNum') ~ '^0x[0-9a-f]{1,13}$'
      and lower(e.v->'rawContract'->>'value') ~ '^0x[0-9a-f]{1,64}$'
      and lower(e.v->'rawContract'->>'value') !~ '^0x0+$'
      and ((e.v->>'_direction'='in' and lower(e.v->'rawContract'->>'address') in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7','0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc51c99af9d5c31d0c37d028500b2b344debdf188'))
        or (e.v->>'_direction'='out' and lower(e.v->'rawContract'->>'address')='0x3dda9ea88136ecede768cd374a2af37219da55e7'))
      and coalesce(s.evidence->'claimProof1085'->>'status','')<>'proven'
      and coalesce(s.evidence->'claimPayments1085'->>'status','')<>'observed'
      and not coalesce(s.evidence ? 'claimHistory1085',false)
      and (r.state is null or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by due,c.user_id,c.wallet_id,lower(e.v->>'hash'),e.v->>'uniqueId' limit 1
  ), claimed as (
    insert into public.tln_vow_claim_history_retry_1085 as r(user_id,wallet_id,tx_hash,state,lease_id,lease_until,attempts)
    select c.user_id,c.wallet_id,c.tx_hash,'leased',p_lease_id,now()+interval '3 minutes',1 from candidates c
    on conflict (user_id,wallet_id,tx_hash) do update set state='leased',lease_id=p_lease_id,lease_until=now()+interval '3 minutes',attempts=r.attempts+1
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.user_id,r.wallet_id,r.tx_hash
  ) select c.user_id,c.wallet_id,c.tx_hash,c.event from candidates c join claimed q using(user_id,wallet_id,tx_hash);
$$;

create or replace function public.wallettracking_tln_claim_history_finish_1085(p_user_id uuid,p_wallet_id uuid,p_tx_hash text,p_lease_id uuid,p_ciphertext text,p_block bigint,p_evidence jsonb)
returns boolean language plpgsql volatile security invoker set search_path = pg_catalog, public as $$
declare n bigint; saved_block bigint; saved_evidence jsonb; optional_fields jsonb;
begin
  select r.attempts into n from public.tln_vow_claim_history_retry_1085 r
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash and r.state='leased' and r.lease_id=p_lease_id and r.lease_until>now() for update;
  if not found then return false; end if;
  if p_evidence is not null then
    if p_block is null or p_block<1 or jsonb_typeof(p_evidence)<>'object' or p_evidence->'receiptVerified' is distinct from 'true'::jsonb or p_evidence->'classificationVerified' is distinct from 'false'::jsonb then return false; end if;
    -- Bind the just-decrypted address to the unchanged wallet before persisting.
    perform 1 from public.wallets w where w.id=p_wallet_id and w.user_id=p_user_id and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext and w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1 for share;
    if not found then return false; end if;
    insert into public.tln_vow_reward_receipt_stage(user_id,wallet_id,chain_key,tx_hash,block_number,evidence,reward_classification_verified)
      values(p_user_id,p_wallet_id,'bsc',p_tx_hash,p_block,p_evidence||jsonb_build_object('claimHistory1085','reviewed'),false)
      on conflict (user_id,wallet_id,chain_key,tx_hash) do nothing;
    select s.block_number,s.evidence into saved_block,saved_evidence from public.tln_vow_reward_receipt_stage s
      where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash for update;
    if not found or saved_block<>p_block or saved_evidence->'receiptVerified' is distinct from 'true'::jsonb then raise exception 'historical receipt conflict'; end if;
    -- Never replace legacy evidence or an existing proven claim/payment review.
    optional_fields=jsonb_build_object('claimHistory1085','reviewed');
    if p_evidence ? 'claimProof1085' and coalesce(saved_evidence->'claimProof1085'->>'status','')<>'proven' then
      optional_fields=optional_fields||jsonb_build_object('claimProof1085',p_evidence->'claimProof1085');
    end if;
    if p_evidence ? 'claimPayments1085' and coalesce(saved_evidence->'claimPayments1085'->>'status','')<>'observed' then
      optional_fields=optional_fields||jsonb_build_object('claimPayments1085',p_evidence->'claimPayments1085');
    end if;
    update public.tln_vow_reward_receipt_stage s set evidence=s.evidence||optional_fields
      where s.user_id=p_user_id and s.wallet_id=p_wallet_id and s.chain_key='bsc' and s.tx_hash=p_tx_hash;
  end if;
  update public.tln_vow_claim_history_retry_1085 r set state=case when p_evidence is null then 'pending' else 'reviewed' end,
    lease_id=null,lease_until=null,next_attempt_at=now()+case when n>=5 then interval '24 hours' else interval '1 hour' end
    where r.user_id=p_user_id and r.wallet_id=p_wallet_id and r.tx_hash=p_tx_hash;
  return true;
end;
$$;

create or replace function public.wallettracking_tln_claim_historical_lease_1085(p_lease_id uuid)
returns table(tx_hash text,token_address text,block_number bigint,attempt_number bigint,time_only boolean)
language sql volatile security invoker set search_path = pg_catalog,public as $$
  with persisted as (
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_direct_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_indirect_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_bonus_claims r
    union all
    select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number from public.tln_vow_reward_referral_claims r
    union all
    select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.evidence->'claimProof1085'->'reward'->>'token',s.block_number
      from public.tln_vow_reward_receipt_stage s
      where s.evidence->'claimProof1085'->>'status'='proven'
        and s.evidence->'claimProof1085'->>'kind' in ('cave_gold_payout','tln_plus_yield_mint','tln_plus_direct_staking_claim','tln_plus_bonus_mint','tln_plus_redemption','tlnx_redemption','tln_lpt_redemption','tln_pclp_redemption','tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
        and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
        and s.evidence->'claimProof1085'->>'hash'=s.tx_hash and s.evidence->'claimProof1085'->>'chain'='bsc'
        and s.evidence->'claimProof1085'->'block'=to_jsonb(s.block_number)
  ), scoped as (
    select p.chain_key,p.tx_hash,p.token_address,p.block_number,
      (p.token_address in ('0x3dda9ea88136ecede768cd374a2af37219da55e7','0xf7d142a354322c7560250caa0e2a06c89649e4c2')) as time_only
      from persisted p join public.wallets w on w.user_id=p.user_id and w.id=p.wallet_id
      where p.chain_key='bsc' and w.is_own_wallet is distinct from false and w.evm_address_ciphertext is not null and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.encryption_version=1 and w.key_version=1
      and p.block_number>0 and p.tx_hash ~ '^0x[0-9a-f]{64}$'
      and p.token_address in (
        '0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',
        '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x3dda9ea88136ecede768cd374a2af37219da55e7',
        '0x9c23942ca2c35e06d1d20747f33705983a18d2ab','0xf585b5b4f22816baf7629aea55b701662630397b',
        '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba')
      -- LP history must come from the matched, proven redemption stage:
      -- old LP ledger rows or liquidity transfers alone never create work.
      and (p.token_address not in ('0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba') or exists(
        select 1 from public.tln_vow_reward_receipt_stage s
        where s.user_id=p.user_id and s.wallet_id=p.wallet_id and s.chain_key=p.chain_key and s.tx_hash=p.tx_hash
          and s.block_number=p.block_number and s.evidence->'receiptVerified'='true'::jsonb and s.reward_classification_verified=false
          and s.evidence->'claimProof1085'->>'status'='proven'
          and ((p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption')
            or (p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption'))
          and s.evidence->'claimProof1085'->'reward'->>'token'=p.token_address
          and s.evidence->'claimProof1085'->>'hash'=p.tx_hash
          and s.evidence->'claimProof1085'->'block'=to_jsonb(p.block_number)))
  ), targets as (
    select q.chain_key,q.tx_hash,q.token_address,q.block_number,bool_or(q.time_only) as time_only
    from scoped q group by q.chain_key,q.tx_hash,q.token_address,q.block_number
  ), candidate as (
    select c.chain_key,c.tx_hash,c.token_address,c.block_number,c.time_only
    from targets c
    left join public.tln_vow_claim_tx_time_1085 t using(chain_key,tx_hash)
    left join public.tln_vow_token_price_points_1085 p
      on p.chain_key=c.chain_key and p.token_address=c.token_address and p.block_number=c.block_number and p.price_policy='tln-vow-1085-v1'
      and (c.token_address<>'0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' or p.price_source='legacy_lpt_eth_mirror_v1')
      and (c.token_address<>'0x72dcf845ae36401e82e681b0e063d0703bac0bba' or p.price_source='legacy_pclp_bsc_pool_v1')
    left join public.tln_vow_claim_historical_retry_1085 r
      on r.chain_key=c.chain_key and r.tx_hash=c.tx_hash and r.token_address=c.token_address and r.block_number=c.block_number
    where p_lease_id is not null
      and not exists (select 1 from public.tln_vow_claim_historical_retry_1085 x where x.chain_key=c.chain_key and x.tx_hash=c.tx_hash and x.state='conflict')
      and (t.tx_hash is null or t.block_number<>c.block_number or
        (not c.time_only and p.token_address is null))
      and (r.state is null or r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,'-infinity'::timestamptz),c.block_number,c.tx_hash,c.token_address
    limit 1
  ), claimed as (
    insert into public.tln_vow_claim_historical_retry_1085 as r(chain_key,tx_hash,token_address,block_number,time_only,state,lease_id,lease_until,attempts)
    select c.chain_key,c.tx_hash,c.token_address,c.block_number,c.time_only,'leased',p_lease_id,now()+interval '2 minutes',1 from candidate c
    on conflict(chain_key,tx_hash,token_address,block_number) do update set
      state='leased',time_only=excluded.time_only,lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where r.state='done' or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.tx_hash,r.token_address,r.block_number,r.attempts,r.time_only
  )
  select q.tx_hash,q.token_address,q.block_number,q.attempts,q.time_only from claimed q;
$$;

create or replace function public.wallettracking_tln_claim_price_lease_1085(p_lease_id uuid)
returns table(user_id uuid,wallet_id uuid,tx_hash text,block_number bigint,claim_proof jsonb,attempt_number bigint)
language sql volatile security invoker set search_path = pg_catalog, public as $$
  with candidate as (
    select s.user_id,s.wallet_id,s.chain_key,s.tx_hash,s.block_number,s.evidence->'claimProof1085' as claim_proof
    from public.tln_vow_reward_receipt_stage s
    left join public.tln_vow_claim_price_retry_1085 r using(user_id,wallet_id,chain_key,tx_hash)
    where p_lease_id is not null and s.chain_key='bsc'
      and exists(select 1 from public.wallets w where w.user_id=s.user_id and w.id=s.wallet_id and w.is_own_wallet is distinct from false and w.encryption_version=1 and w.key_version=1 and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$')
      and s.evidence->'claimProof1085'->>'status'='proven'
      and coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint')
      and s.evidence->'claimProof1085'->'reward'->>'token' not in ('0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7')
      and (coalesce(s.evidence->'claimProof1085'->>'kind','') not in ('tln_lpt_redemption','tln_pclp_redemption') or exists(
        select 1 from public.tln_vow_token_price_points_1085 p
          where p.chain_key=s.chain_key and p.block_number=s.block_number
            and p.price_policy='tln-vow-1085-v1'
            and ((s.evidence->'claimProof1085'->>'kind'='tln_lpt_redemption'
                  and p.token_address='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995' and p.price_source='legacy_lpt_eth_mirror_v1')
              or (s.evidence->'claimProof1085'->>'kind'='tln_pclp_redemption'
                  and p.token_address='0x72dcf845ae36401e82e681b0e063d0703bac0bba' and p.price_source='legacy_pclp_bsc_pool_v1'))))
      and (r.state is null or (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now()))
    order by coalesce(r.next_attempt_at,s.created_at),s.created_at,s.user_id,s.wallet_id,s.tx_hash limit 1
  ), claimed as (
    insert into public.tln_vow_claim_price_retry_1085 as r(user_id,wallet_id,chain_key,tx_hash,state,lease_id,lease_until,next_attempt_at,attempts)
    select c.user_id,c.wallet_id,c.chain_key,c.tx_hash,'leased',p_lease_id,now()+interval '2 minutes',now(),1 from candidate c
    on conflict (user_id,wallet_id,chain_key,tx_hash) do update set
      state='leased',lease_id=p_lease_id,lease_until=now()+interval '2 minutes',attempts=r.attempts+1,updated_at=now()
    where (r.state='pending' and r.next_attempt_at<=now()) or (r.state='leased' and r.lease_until<=now())
    returning r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.attempts
  )
  select c.user_id,c.wallet_id,c.tx_hash,c.block_number,c.claim_proof,q.attempts from candidate c join claimed q using(user_id,wallet_id,chain_key,tx_hash);
$$;

create or replace function public.wallettracking_tln_claim_sources_1085(
  p_user_id uuid,p_wallet_id uuid,p_ciphertext text,p_wallet_address text
) returns jsonb
language sql stable security invoker set search_path = pg_catalog, public as $$
  with source as (select jsonb_build_object(
    'user_id',w.user_id,'wallet_id',w.id,'wallet',p_wallet_address,
    'direct', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_index,r.lot_stake_tx
      from public.tln_vow_reward_direct_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'indirect', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_index,r.lot_stake_tx,r.block_timestamp
      from public.tln_vow_reward_indirect_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'bonus', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.log_indexes,r.wallet_net_raw,r.block_timestamp
      from public.tln_vow_reward_bonus_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'referral', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.token_address,r.block_number,r.amount_raw,r.mint_log_indexes,r.wallet_net_raw,r.block_timestamp
      from public.tln_vow_reward_referral_claims r where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' limit 5001
    ) x),
    'staged', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      select r.user_id,r.wallet_id,r.chain_key,r.tx_hash,r.block_number,r.reward_classification_verified,
        r.evidence->'receiptVerified' as receipt_verified,r.evidence->'claimProof1085' as claim_proof,
        r.evidence->'claimValuation1085' as initial_valuation,q.state as retry_state,q.valuation as retry_valuation
      from public.tln_vow_reward_receipt_stage r
      left join public.tln_vow_claim_price_retry_1085 q
        on q.user_id=r.user_id and q.wallet_id=r.wallet_id and q.chain_key=r.chain_key and q.tx_hash=r.tx_hash
      where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc' and r.evidence ? 'claimProof1085' limit 5001
    ) x),
    'manual', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
      (select 'private'::text as source,case when octet_length(r.payload::text)<=5000000 then r.payload else null end as payload
        from public.tln_vow_staking_scan_cache r
        where r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc'
          and r.project_key='tln_vow' and r.cache_key='verified-discovery-results' limit 2)
      union all
      (select 'global'::text as source,case when octet_length(r.payload::text)<=5000000 then r.payload else null end as payload
        from public.tln_vow_technical_global_cache r
        where r.chain_key='bsc' and r.scope_address=p_wallet_address and r.cache_key='global-onchain-detail' limit 2)
    ) x)
  ) as data
  from public.wallets w
  where w.user_id=p_user_id and w.id=p_wallet_id and w.is_own_wallet is distinct from false and w.evm_address_ciphertext <> '' and w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$' and w.evm_address_ciphertext=p_ciphertext
    and w.encryption_version=1 and w.key_version=1
    and p_wallet_address ~ '^0x[0-9a-f]{40}$'
  ), targets as (
    select distinct r->>'tx_hash' as tx_hash,r->>'token_address' as token_address,(r->>'block_number')::bigint as block_number
    from source s cross join lateral jsonb_array_elements((s.data->'direct')||(s.data->'indirect')||(s.data->'bonus')||(s.data->'referral')) r
    union
    select distinct r->>'tx_hash',r->'claim_proof'->'reward'->>'token',(r->>'block_number')::bigint
    from source s cross join lateral jsonb_array_elements(s.data->'staged') r
    where r->'claim_proof'->>'status'='proven'
  ), facts as (
    select c.tx_hash,c.token_address,c.block_number,
      exists(select 1 from public.tln_vow_claim_historical_retry_1085 r
        where r.chain_key='bsc' and r.tx_hash=c.tx_hash and r.state='conflict') as time_conflict,
      case when t.tx_hash is not null then to_jsonb(t)-'created_at' else null end as time_proof,
      case when p.token_address is not null then to_jsonb(p)-'created_at' else null end as price_point
    from targets c
    left join public.tln_vow_claim_tx_time_1085 t on t.chain_key='bsc' and t.tx_hash=c.tx_hash
    left join public.tln_vow_token_price_points_1085 p on p.chain_key='bsc' and p.token_address=c.token_address
      and p.block_number=c.block_number and p.price_policy='tln-vow-1085-v1'
    where c.token_address is not null and (t.tx_hash is not null or p.token_address is not null or exists(
      select 1 from public.tln_vow_claim_historical_retry_1085 r where r.chain_key='bsc' and r.tx_hash=c.tx_hash and r.state='conflict'))
  )
  select s.data||jsonb_build_object('history',(select coalesce(jsonb_agg(to_jsonb(f)),'[]'::jsonb) from facts f))
    from source s;
$$;

commit;
