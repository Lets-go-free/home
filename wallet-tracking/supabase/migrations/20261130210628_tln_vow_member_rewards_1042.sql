begin;

create table public.tln_vow_member_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  mr_date date,
  claimed_at timestamptz not null check (isfinite(claimed_at)),
  vusd numeric not null check (vusd > 0 and vusd <= 999999999999),
  vow numeric not null check (vow >= 0 and vow <= 999999999999),
  vowusd numeric check (vowusd > 0 and vowusd <= 999999999999),
  vusdusd numeric check (vusdusd > 0 and vusdusd <= 999999999999),
  tx_hash text check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  unique (user_id, wallet_id, tx_hash)
);
create index tln_vow_member_rewards_user_page_idx on public.tln_vow_member_rewards (user_id, id);
create index tln_vow_member_rewards_wallet_idx on public.tln_vow_member_rewards (wallet_id);

create function public.tln_vow_member_reward_check_wallet()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  if not exists (
    select 1 from public.wallets w
    where w.id = new.wallet_id and w.user_id = new.user_id
  ) then
    raise exception 'Wallet does not belong to this user' using errcode = '23514';
  end if;
  return new;
end;
$function$;
revoke all on function public.tln_vow_member_reward_check_wallet() from public, anon, authenticated;
create trigger tln_vow_member_reward_wallet_owner
  before insert or update of wallet_id, user_id on public.tln_vow_member_rewards
  for each row execute function public.tln_vow_member_reward_check_wallet();

alter table public.tln_vow_member_rewards enable row level security;
revoke all on public.tln_vow_member_rewards from public, anon, authenticated;
grant select, insert, update, delete on public.tln_vow_member_rewards to authenticated;
create policy tln_vow_member_rewards_owner on public.tln_vow_member_rewards
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
