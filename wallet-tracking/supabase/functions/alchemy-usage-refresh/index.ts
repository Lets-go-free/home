import { createClient } from 'npm:@supabase/supabase-js@^2';
const url=Deno.env.get('SUPABASE_URL')||'',key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const secret=Deno.env.get('TLN_REWARD_CRON_SECRET')||'',access=Deno.env.get('ALCHEMY_USAGE_ACCESS_KEY')||'';
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
function authorized(value:string){if(!secret||value.length!==secret.length)return false;let d=0;for(let i=0;i<secret.length;i++)d|=secret.charCodeAt(i)^value.charCodeAt(i);return d===0;}
// Only known usage fields may leave the function; never echo provider bodies or credentials.
const number=(v:unknown)=>typeof v==='number'||(typeof v==='string'&&/^\d+(?:\.\d+)?$/.test(v))?Number(v):NaN;
const kind=(v:unknown)=>v===undefined?'missing':v===null?'null':Array.isArray(v)?'array':typeof v;
function describe(v:unknown,field:'number'|'unit'|'date'){
 const valid=field==='number'?Number.isFinite(number(v)):field==='unit'?v==='CU':typeof v==='string'&&v.length>0;
 const safeValue=field==='number'?(Number.isFinite(number(v))?number(v):null):field==='unit'?(v==='CU'||v==='ALCHEMY_COMPUTE_UNIT'?v:null):typeof v==='string'&&/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2}))?$/.test(v)&&Number.isFinite(Date.parse(v))?v:null;
 return {type:kind(v),passesLegacyValidation:valid,value:safeValue};
}
Deno.serve(async req=>{
 if(req.method!=='POST'||!authorized(req.headers.get('x-tln-reward-secret')||''))return reply({ok:false,error:'unauthorized'},403);
 let diagnostic=false;
 try{const body=await req.json(); diagnostic=body?.mode==='usage-diagnostic-preview';}catch{/* preserve existing empty-body behavior */}
 if(!url||!key)return reply({ok:false,error:'usage-access-not-configured'},503);
 const sb=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 let lease;
 try{const {data,error}=await sb.rpc('wallettracking_alchemy_usage_begin_1072');if(error||!data)return reply({ok:false,error:'usage-reservation-failed'},503);lease=data;}catch{return reply({ok:false,error:'usage-reservation-failed'},503);}
 if(!lease.allowed)return reply({ok:true,skipped:true,reason:lease.reason,retryAt:lease.retryAt});
 if(!lease.token)return reply({ok:false,error:'usage-reservation-failed'},503);
 const token=lease.token;
 async function finish(errorCode:string|null,providerStatus:number|null=null,retryAt:string|null=null){
  try{const {data,error}=await sb.rpc('wallettracking_alchemy_usage_finish_1072',{p_token:token,p_error:errorCode,p_provider_status:providerStatus,p_retry_at:retryAt});return error||!data?null:data;}catch{return null;}
 }
 async function fail(errorCode:string,status=503,providerStatus:number|null=null,retryAt:string|null=null){
  const recorded=await finish(errorCode,providerStatus,retryAt);
  return reply({ok:false,error:errorCode,...(providerStatus===null?{}:{providerStatus}),recorded:!!recorded,...(recorded||{})},status);
 }
 if(!access)return await fail('usage-access-not-configured');
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);
 try{
  const res=await fetch('https://admin-api.alchemy.com/v1/usage/summary',{headers:{Authorization:`Bearer ${access}`},signal:c.signal});
  if(!res.ok){
   const raw=res.headers.get('retry-after');
   const retry=raw&&/^\d+$/.test(raw.trim())?Date.now()+Number(raw.trim())*1000:raw?Date.parse(raw):NaN;
   const retryAt=Number.isFinite(retry)&&retry>Date.now()&&retry<=8640000000000000?new Date(retry).toISOString():null;
   return await fail('usage-provider-unavailable',503,res.status,retryAt);
  }
  let payload;
  try{payload=await res.json();}catch{return await fail('usage-provider-invalid-json',502,res.status);}
  const data=payload?.data; const u=data?.usageLimit,p=data?.billingPeriod,f=data?.freshness;
  if(diagnostic){
   const fields={unit:describe(u?.unit,'unit'),limit:describe(u?.limit,'number'),used:describe(u?.used,'number'),remaining:describe(u?.remaining,'number'),percentUsed:describe(u?.percentUsed,'number'),startTime:describe(p?.startTime,'date'),endTime:describe(p?.endTime,'date'),dataThrough:describe(f?.dataThrough,'date')};
   if(!await finish(null))return reply({ok:false,error:'usage-diagnostic-release-failed'},503);
   return reply({ok:true,mode:'usage-diagnostic-preview',dryRun:true,persisted:false,providerStatus:res.status,structure:{root:kind(payload),data:kind(data),usageLimit:kind(u),billingPeriod:kind(p),freshness:kind(f),rootUsageLimit:kind(payload?.usageLimit),rootBillingPeriod:kind(payload?.billingPeriod)},fields,invalidFields:Object.entries(fields).filter(([,v])=>!v.passesLegacyValidation).map(([k])=>k),monthToDate:{amount:describe(data?.totals?.monthToDate?.amount,'number'),unit:describe(data?.totals?.monthToDate?.unit,'unit')}});
  }
  const unitOk=(v:unknown)=>v==='CU'||v==='ALCHEMY_COMPUTE_UNIT';
  const month=data?.totals?.monthToDate;
  let limit:number,used:number,limitSource:string;
  if(u!==undefined && u!==null){
   limit=number(u?.limit); used=number(u?.used); limitSource='provider';
   if(!unitOk(u?.unit)||!Number.isFinite(limit)||!Number.isFinite(used))return await fail('invalid-usage-summary',502);
  }else{
   used=number(month?.amount); limitSource='configured-free-tier';
   if(!unitOk(month?.unit)||!Number.isFinite(used)||used<0)return await fail('invalid-usage-summary',502);
   const {data:configured,error:configError}=await sb.rpc('wallettracking_alchemy_limit_1030');
   if(configError)return await fail('usage-limit-config-unavailable',503);
   limit=number(configured);
  }
  const start=Date.parse(p?.startTime),end=Date.parse(p?.endTime),through=Date.parse(f?.dataThrough),now=Date.now();
  if(!Number.isFinite(limit)||limit<=0||!Number.isFinite(used)||used<0||![start,end,through].every(Number.isFinite)||start>now||end<=now||start>=end||through<start||through>end||through>now+300000||now-through>3600000)return await fail('invalid-or-stale-usage-summary',502);
  const remaining=Math.max(0,limit-used),percent=used/limit*100;
  if(!Number.isFinite(percent))return await fail('invalid-usage-summary',502);
  const {data:result,error}=await sb.rpc('wallettracking_alchemy_usage_commit_1072',{p_token:token,p_start:p.startTime,p_end:p.endTime,p_through:f.dataThrough,p_limit:limit,p_used:used,p_remaining:remaining,p_percent:percent,p_source:limitSource});
  if(error||!result)return await fail('usage-persistence-failed',503);
  return reply({ok:true,...result});
 }catch{return await fail('usage-check-failed',503)}finally{clearTimeout(timer)}
});
