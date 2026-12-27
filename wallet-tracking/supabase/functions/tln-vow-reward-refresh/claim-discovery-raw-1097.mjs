// 10.97: Alchemy-only discovery; never a dual-index or historical coverage proof.
import {REWARD_CONTRACTS} from './claim-scoped-raw-1096.mjs';
import {validatePage,cutoff,samePrefix} from './claim-indexed-raw-1090.mjs';
const scope=new Set(REWARD_CONTRACTS);
const ensure=(ok,label)=>{if(!ok)throw Error(label)};
const hex=n=>"0x"+n.toString(16);
const addr=v=>typeof v==="string"&&/^0x[0-9a-f]{40}$/i.test(v);
const hash=v=>typeof v==="string"&&/^0x[0-9a-f]{64}$/i.test(v);
const num=v=>typeof v==="string"&&/^0x[0-9a-f]{1,13}$/i.test(v)?Number(BigInt(v)):NaN;
const dirs=["incoming","outgoing"],MAX_CALLS=6;
export async function discoverRewardWindow1097({wallet,cursor,head,rawEmpty=false,deadline,alchemyUrl,fetchFn,now=Date.now}){
 const from=cursor===null?0:Math.max(0,cursor-23);
 if(!addr(wallet)||wallet!==wallet.toLowerCase()||(cursor!==null&&(!Number.isSafeInteger(cursor)||cursor<0))||
    !Number.isSafeInteger(head)||head<= (cursor??-1)||!alchemyUrl)return null;
 const discoveryHead=head;
 let calls=0;
 const rpc=async(url,method,params)=>{
  const left=deadline-now();ensure(left>0&&calls<MAX_CALLS,"budget");
  const id=++calls,c=new AbortController(),timer=setTimeout(()=>c.abort(),Math.min(6500,left));
  try {
   const r=await fetchFn(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id,method,params}),signal:c.signal});
   ensure(r.ok,"rpc_http");const j=await r.json();
   ensure(j.jsonrpc==="2.0"&&j.id===id&&!j.error&&j.result!==undefined&&j.result!==null&&now()<deadline,"rpc_result");
   return j.result;
  }finally{clearTimeout(timer)}
 };
 const anchor=async url=>{
  const r=await rpc(url,"eth_getBlockByNumber",[hex(head),false]);
  ensure(hash(r.hash)&&num(r.number)===head,"anchor");
  return r.hash.toLowerCase();
 };
 const page=async(direction,to)=>{
  const q={fromBlock:hex(from),toBlock:hex(to),category:["erc20"],withMetadata:true,excludeZeroValue:false,order:"asc",maxCount:"0x7d",contractAddresses:REWARD_CONTRACTS,[direction==="incoming"?"toAddress":"fromAddress"]:wallet};
  const p=validatePage(await rpc(alchemyUrl,"alchemy_getAssetTransfers",[q]),wallet,direction,from,to);
  ensure(p.rows.every(r=>scope.has(r.compact.rawContract.address)),"alchemy_token_scope");
  // A full page without a key is not proof of exhaustion either.
  return {...p,more:p.more||p.rows.length===125};
 };
 try{
  const before=await anchor(alchemyUrl);
  const a=[];for(const d of dirs)a.push(await page(d,discoveryHead));
  if(rawEmpty&&cursor!==null&&a.some(p=>p.rows.some(r=>r.block<=cursor)))return null;
  const end=cutoff(a,discoveryHead);
  if(end<from||end<=(cursor??-1))return null;
  const b=[];for(const d of dirs)b.push(await page(d,end));
  ensure(a.every((p,k)=>samePrefix(p,b[k],end)),"range_mismatch");
  ensure(before===await anchor(alchemyUrl)&&now()<deadline,"anchor_changed");
  const rows=b.flatMap(p=>p.rows.map(r=>r.compact));
  ensure(rows.length<=250,"row_budget");
  return {head,headHash:before,from,to:end,rows,inCount:b[0].rows.length,outCount:b[1].rows.length,
   rpcCalls:calls,source:"alchemy-index-only-v1",historicalCoverageVerified:false};
 }catch{return null}
}

// Only the daily lease can select a scoped wallet. No generic-cache fallback.
export async function scanOneDiscoveryRawWindow1097({sb,head,target,leaseId,resolveWallet,probe}){
 const base={ok:false,persisted:false,status:'discovery_raw_retry',historicalCoverageVerified:false};
 try{
  if(!target?.user_id||!target.wallet_id||typeof target.ciphertext!=='string'||
    (target.raw_cursor===null)!==(target.updated_at===null))return base;
  const wallet=await resolveWallet(target);
  const result=await probe({wallet,cursor:target.raw_cursor,head,rawEmpty:target.raw_empty===true,deadline:Date.now()+14500});
  if(!result||result.source!=="alchemy-index-only-v1"||result.historicalCoverageVerified!==false||result.rpcCalls!==6)return base;
  const saved=await sb.rpc('wallettracking_tln_claim_discovery_raw_save_1097',{
    p_lease_id:leaseId,p_user:target.user_id,p_wallet:target.wallet_id,p_ciphertext:target.ciphertext,
    p_cursor:target.raw_cursor,p_updated:target.updated_at,p_from:result.from,p_to:result.to,p_head:head,
    p_head_hash:result.headHash,p_rows:result.rows,p_in_count:result.inCount,p_out_count:result.outCount,
    p_rpc_calls:result.rpcCalls
  });
  if(saved.error||saved.data!==true)return base;
  return {...base,ok:true,persisted:true,status:'raw_discovery_saved'};
 }catch{return base}
}
