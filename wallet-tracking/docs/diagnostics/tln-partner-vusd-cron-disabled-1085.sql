-- Deployment draft; only after SQL/Edge DEV acceptance. New job stays inactive.
-- Not an installation or activation instruction. Existing cron jobs untouched.
begin;
do $install$
declare job bigint;
begin
 if exists(select 1 from cron.job where jobname='tln-vow-partner-vusd-daily-1m') then
   raise exception 'Partner vUSD job already exists; review before changing it';
 end if;
 job:=cron.schedule('tln-vow-partner-vusd-daily-1m','* * * * *',$job$
    select net.http_post(
      url:=regexp_replace(rtrim((select decrypted_secret from vault.decrypted_secrets
        where name='tln_vow_trade_sync_url'),'/'),'/functions/v1/.*$','') || '/functions/v1/tln-vow-reward-refresh',
      headers:=jsonb_build_object('Content-Type','application/json','x-tln-reward-secret',
        (select decrypted_secret from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth')),
      body:='{"mode":"partner-vusd-daily-1085"}'::jsonb,timeout_milliseconds:=45000
    )
    where (now() at time zone 'Europe/Zurich')::time>=time '04:10'
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_trade_sync_url')
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth')
      and not exists(select 1 from public.tln_partner_vusd_daily_1085 q
        where q.scan_day=(now() at time zone 'Europe/Zurich')::date and q.lease_until>now())
      and (not exists(select 1 from public.tln_partner_vusd_plan_1085
        where id and scan_day=(now() at time zone 'Europe/Zurich')::date
          and scope_revision=public.wallettracking_tln_partner_vusd_scope_revision_1085())
        or exists(select 1 from public.tln_partner_vusd_daily_1085 q
          where q.scan_day=(now() at time zone 'Europe/Zurich')::date
            and q.in_scope and q.last_success_day is distinct from q.scan_day and q.attempts<3
            and q.next_attempt_at<=now() and (q.lease_until is null or q.lease_until<=now())));
 $job$);
 perform cron.alter_job(job,active:=false);
end;
$install$;
commit;
