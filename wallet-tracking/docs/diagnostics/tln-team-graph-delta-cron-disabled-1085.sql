-- Deployment draft; DEV acceptance and separate activation required.
begin;
do $install$
declare job bigint;
begin
 if exists(select 1 from cron.job where jobname='tln-team-graph-delta-1m') then
   raise exception 'TLN graph delta job already exists; review before changing it';
 end if;
 job:=cron.schedule('tln-team-graph-delta-1m','* * * * *',$job$
    select net.http_post(
      url:=regexp_replace(rtrim((select decrypted_secret from vault.decrypted_secrets
        where name='tln_vow_trade_sync_url'),'/'),'/functions/v1/.*$','') || '/functions/v1/tln-vow-reward-refresh',
      headers:=jsonb_build_object('Content-Type','application/json','x-tln-reward-secret',
        (select decrypted_secret from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth')),
      body:='{"mode":"team-graph-delta-1085"}'::jsonb,timeout_milliseconds:=45000
    )
    where (now() at time zone 'Europe/Zurich')::time>=time '03:30'
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_trade_sync_url')
      and exists(select 1 from vault.decrypted_secrets where name='tln_vow_reward_refresh_auth')
      and not exists(select 1 from public.tln_team_graph_event_cursor_1085 q where q.lease_until>now())
      and exists(select 1 from public.tln_team_graph_event_cursor_1085 q
         where q.last_caught_up_day is distinct from (now() at time zone 'Europe/Zurich')::date
           and q.next_attempt_at<=now() and (q.lease_until is null or q.lease_until<=now())
           and (q.attempt_day is distinct from (now() at time zone 'Europe/Zurich')::date or q.failure_count<3));
 $job$);
 perform cron.alter_job(job,active:=false);
end;
$install$;
commit;
