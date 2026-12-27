// One bounded phase per request. No client parameters, provider work only after SQL lease.
const prefix='wallettracking_tln_claim_daily_';
const base={historicalCoverageVerified:false,historyComplete:false,canEnableWritingCron:false};
const integer=n=>Number.isSafeInteger(n)&&n>0;
export async function runClaimDailyStep({sb,leaseId,headFn,scanRaw,runReplay,runFacts,runCost,rawTargetRpc=prefix+'raw_target_1085'}){
 const rpc=async(name,params={})=>{
   const r=await sb.rpc(prefix+name+'_1085',{p_lease_id:leaseId,...params});
   if(r.error)throw Error('daily_control_unavailable');
   return r.data;
 };
 const lease=await rpc('lease');
 if(!Array.isArray(lease)||lease.length>1)throw Error('invalid_daily_lease');
 if(!lease.length)return {...base,ok:true,status:'no_due_daily_phase',attempted:0};
 const {phase,target_head:stored}=lease[0];
 let outcome='failed',rawSelected=false,result;
 try{
   if(phase==='raw'){
     let head=stored;
     if(head===null){
       const tip=await headFn();
       if(!integer(tip)||tip<=12)throw Error('invalid_head');
       head=tip-12;
       if(await rpc('head',{p_head:head})!==true)throw Error('head_conflict');
     }
     if(!integer(head))throw Error('invalid_head');
     const selected=await sb.rpc(rawTargetRpc,{p_lease_id:leaseId});
     if(selected.error)throw Error('daily_control_unavailable');
     const target=selected.data;
     if(!Array.isArray(target)||target.length>1)throw Error('invalid_daily_target');
     if(!target.length)outcome='idle';
     else{
       rawSelected=true;
       result=await scanRaw(head,target[0],leaseId);
       if(result?.ok!==true||result?.persisted!==true||!['raw_window_saved','raw_prefix_saved','raw_discovery_saved'].includes(result?.status))throw Error('raw_not_saved');
       outcome='work';
     }
   }else{
     const worker={replay:runReplay,facts:runFacts,cost:runCost}[phase];
     if(!worker)throw Error('invalid_phase');
     result=await worker();
     if(result?.attempted===0&&result.ok===true)outcome='idle';
     else if(result?.attempted===1)outcome=result.ok!==true||
       /pending|conflict|unavailable/i.test(result.status??'')?'retry':'work';
     else throw Error('invalid_phase_result');
   }
 }catch{outcome=rawSelected?'retry':'failed';}
 if(await rpc('finish',{p_outcome:outcome})!==true)throw Error('daily_finish_conflict');
 // Aggregate only: no ciphertext, wallet, tx, provider URL or raw error.
 return {...base,ok:outcome!=='failed',status:outcome==='retry'?'daily_retry_pending':'daily_'+outcome,
   phase,attempted:1};
}
