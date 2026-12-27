-- Read-only DEV diagnosis. Discovery index does not prove independent history coverage.
begin read only;
with candidates as (
 select distinct c.user_id,c.wallet_id,lower(t->>'hash') tx_hash
 from public.tln_vow_claim_discovery_raw_1097 c
 cross join lateral jsonb_array_elements(c.payload) t
 where c.scope_key='reward-bsc-1096-v1'
 and lower(t->'rawContract'->>'address')='0xf7d142a354322c7560250caa0e2a06c89649e4c2'
 and t->>'_direction'='out'
)
select left(c.wallet_id::text,8) wallet,
 coalesce(r.state,'nicht_vorgemerkt') pruefstatus,
 coalesce(s.evidence->>'receiptVerified','kein_receipt') receipt,
 coalesce(s.evidence->'claimProof1085'->>'status','kein_claim_nachweis') nachweis,
 coalesce(s.evidence->'claimProof1085'->>'kind','-') claim_typ,
 s.evidence->>'calledContract' smartcontract,s.evidence->>'selector' selector,
 count(*) anzahl
from candidates c
left join public.tln_vow_claim_history_retry_1085 r using(user_id,wallet_id,tx_hash)
left join public.tln_vow_reward_receipt_stage s on s.user_id=c.user_id and s.wallet_id=c.wallet_id
 and s.chain_key='bsc' and s.tx_hash=c.tx_hash
group by 1,2,3,4,5,6,7 order by 1,2,3,8 desc;
select state,count(*) anzahl,min(next_attempt_at at time zone 'Europe/Zurich') filter(where state='pending') next_retry_ch
from public.tln_vow_claim_history_retry_1085 group by state;
select count(*) aktive_cron_jobs from cron.job where active;
rollback;
