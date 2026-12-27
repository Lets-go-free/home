-- Draft, only after DEV acceptance. No writing cron activated.
begin;
do $install$
declare job bigint;
begin
 if exists(select 1 from cron.job where jobname='tln-vow-claim-daily-1m') then
   raise exception 'TLN claim daily job already exists; review before changing it';
 end if;
 job:=cron.schedule('tln-vow-claim-daily-1m','* * * * *',$job$
    select net.http_post(
      url:=regexp_replace(rtrim((select decrypted_secret from vault.decrypted_secrets
        where name='tln_vow_trade_sync_url'),'/'),'/functions/v1/.*$','') || '/functions/v1/tln-vow-reward-refresh',
      headers:=jsonb_build_object('Content-Type','application/json','x-tln-reward-secret',
        (select decrypted_secret from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth')),
      body:='{"mode":"claim-daily-1085"}'::jsonb,timeout_milliseconds:=60000
    )
    where public.wallettracking_tln_claim_daily_due_1085()
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_trade_sync_url')
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth');
 $job$);
 perform cron.alter_job(job,active:=false);
end;
$install$;
commit;
