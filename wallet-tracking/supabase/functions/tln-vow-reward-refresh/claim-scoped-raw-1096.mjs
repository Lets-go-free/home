// 10.96: immutable BSC token scope, not a staking-contract allowlist.
// New token addresses require a new scope/cache version and genesis backfill.
import {validatePage,validateNodePage,cutoff,samePrefix,compareIndependent} from './claim-indexed-raw-1090.mjs';
export const REWARD_CONTRACTS=Object.freeze([
 '0xf7d142a354322c7560250caa0e2a06c89649e4c2', // TLN
 '0x29280091fa7f3abe4739ad5f1f7c5287feaf7736', // TLN+
 '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5', // TLNGold
 '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995', // LPT
 '0x72dcf845ae36401e82e681b0e063d0703bac0bba', // PCLP
 '0x3dda9ea88136ecede768cd374a2af37219da55e7', // TLNx
 '0xc51c99af9d5c31d0c37d028500b2b344debdf188', // existing legacy proof candidate
 '0x9c23942ca2c35e06d1d20747f33705983a18d2ab' // v$ (TLNx redemption)
]);
const scope=new Set(REWARD_CONTRACTS);
const ensure=(ok,label)=>{if(!ok)throw Error(label)};
const hex=n=>"0x"+n.toString(16);
const addr=v=>typeof v==="string"&&/^0x[0-9a-f]{40}$/i.test(v);
const hash=v=>typeof v==="string"&&/^0x[0-9a-f]{64}$/i.test(v);
const num=v=>typeof v==="string"&&/^0x[0-9a-f]{1,13}$/i.test(v)?Number(BigInt(v)):NaN;
const dirs=["incoming","outgoing"],MAX_NODE_PAGES=6,MAX_CALLS=20,NODE_PAGE_SIZE=1000;
export async function verifyScopedRawWindow({wallet,cursor,head,rawEmpty=false,bounded=false,deadline,alchemyUrl,nodeUrl,fetchFn,now=Date.now}){
 const from=cursor===null?0:Math.max(0,cursor-23);
 if(!addr(wallet)||wallet!==wallet.toLowerCase()||(cursor!==null&&(!Number.isSafeInteger(cursor)||cursor<0))||
    !Number.isSafeInteger(head)||head<= (cursor??-1)||!alchemyUrl||!nodeUrl)return null;
 const discoveryHead=bounded?Math.min(head,from+99999):head;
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
 const nodeWindow=async(direction,end)=>{
  let key=null,previous=-1,rows=[],more=true,pages=0,seen=new Set();
  for(;pages<MAX_NODE_PAGES;){
   const q={category:["20"],order:"asc",maxCount:hex(NODE_PAGE_SIZE),contractAddresses:REWARD_CONTRACTS,
    ...(end-from<=100000?{fromBlock:hex(from),toBlock:hex(end)}:{}),excludeZeroValue:false,[direction==="incoming"?"toAddress":"fromAddress"]:wallet,...(key?{pageKey:key}:{})};
   const p=validateNodePage(await rpc(nodeUrl,"nr_getAssetTransfers",[q]),wallet,direction);pages++;
   ensure(p.rows.every(r=>scope.has(JSON.parse(r.signature)[4])),"node_token_scope");
   if(end-from<=100000)ensure(p.rows.every(r=>r.block>=from&&r.block<=end),"node_bounded_scope");
   // Ascending pages must not regress. An opaque continuation is never fabricated.
   ensure(!p.rows.length||p.rows[0].block>=previous,"node_page_order");
   if(p.rows.length)previous=p.rows.at(-1).block;
   rows.push(...p.rows);more=p.more;
   if(previous>end||!more)return {rows,more,pages};
   if(!p.key||seen.has(p.key))return {rows,more:true,pages};
   seen.add(p.key);key=p.key;
  }
  return {rows,more:true,pages};
 };
 try{
  const before=await anchor(alchemyUrl);
  ensure(before===await anchor(nodeUrl),"anchor_disagreement");
  const a=[];for(const d of dirs)a.push(await page(d,discoveryHead));
  if(rawEmpty&&cursor!==null&&a.some(p=>p.rows.some(r=>r.block<=cursor)))return null;
  const end=cutoff(a,discoveryHead);
  if(end<from||end<=(cursor??-1))return null;
  const b=[];for(const d of dirs)b.push(await page(d,end));
  ensure(a.every((p,k)=>samePrefix(p,b[k],end)),"range_mismatch");
  const proofs=[];
  for(const [k,d] of dirs.entries()){
   const n=await nodeWindow(d,end);
   if(rawEmpty&&cursor!==null&&n.rows.some(r=>r.block<=cursor))return null;
   const c=compareIndependent(b[k],n,from,end);
   // A demonstrable disagreement cannot be turned into a wide commit.
   if(!c.complete)return null;
   if(!c.matched)return null;
   proofs.push({...c,pages:n.pages});
  }
  ensure(before===await anchor(alchemyUrl)&&before===await anchor(nodeUrl)&&now()<deadline,"anchor_changed");
  const rows=b.flatMap(p=>p.rows.map(r=>r.compact));
  ensure(rows.length<=250,"row_budget");
  return {head,headHash:before,from,to:end,rows,inCount:b[0].rows.length,outCount:b[1].rows.length,
   nodeInCount:proofs[0].nodeRows,nodeOutCount:proofs[1].nodeRows,nodePages:proofs.reduce((n,p)=>n+p.pages,0),rpcCalls:calls};
 }catch{return null}
}

// Only the daily lease can select a scoped wallet. No generic-cache fallback.
export async function scanOneScopedRawWindow({sb,head,target,leaseId,resolveWallet,probe}){
 const base={ok:false,persisted:false,status:'scoped_raw_retry',historicalCoverageVerified:false};
 try{
  if(!target?.user_id||!target.wallet_id||typeof target.ciphertext!=='string'||
    (target.raw_cursor===null)!==(target.updated_at===null))return base;
  const wallet=await resolveWallet(target);
  const result=await probe({wallet,cursor:target.raw_cursor,head,rawEmpty:target.raw_empty===true,bounded:target.bounded===true,deadline:Date.now()+14500});
  if(!result)return base;
  const saved=await sb.rpc('wallettracking_tln_claim_scoped_raw_save_1096',{
    p_lease_id:leaseId,p_user:target.user_id,p_wallet:target.wallet_id,p_ciphertext:target.ciphertext,
    p_cursor:target.raw_cursor,p_updated:target.updated_at,p_from:result.from,p_to:result.to,p_head:head,
    p_head_hash:result.headHash,p_rows:result.rows,p_in_count:result.inCount,p_out_count:result.outCount,
    p_node_in:result.nodeInCount,p_node_out:result.nodeOutCount,p_node_pages:result.nodePages,p_rpc_calls:result.rpcCalls
  });
  if(saved.error||saved.data!==true)return base;
  return {...base,ok:true,persisted:true,status:'raw_window_saved'};
 }catch{return base}
}
