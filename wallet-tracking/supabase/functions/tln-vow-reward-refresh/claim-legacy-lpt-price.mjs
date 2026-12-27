// Legacy LPT on BSC mirrors the old Ethereum Uniswap VOW/vUSD LP.
// Port of the established browser policy: value both pool reserves via the
// contemporaneous VOW/USDT and VOW/vUSD reserve ratios, divide by LP supply.
// No direct LPT/USDT pool (the historical reference contained only $0.00549
// in liquidity), ordinary BSC token quote, current-state call or provider fallback.
export const LEGACY_LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995';
export const LPT_SOURCE='legacy_lpt_eth_mirror_v1';
const LP='0x97be09f2523b39b835da9ea3857cfa1d3c660cbb';
const PX='0x1e49768714e438e789047f48fd386686a5707db2';
const VOW='0x1bbf25e71ec48b84d773809b4ba55b6f4be946fb';
const VUSD='0x0fc6c0465c9739d4a42daca22eb3b2cb0eb9937a';
const USDT='0xdac17f958d2ee523a2206206994597c13d831ec7';
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const q=x=>typeof x==='string'&&/^0x[0-9a-f]+$/i.test(x)?Number(BigInt(x)):NaN;
const hex=x=>'0x'+x.toString(16);
const word=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/i.test(x);
const topicAddress=x=>word(x)&&x.slice(2,26)==='0'.repeat(24)?'0x'+x.slice(-40).toLowerCase():null;
const validTime=(t,block)=>t?.block===block&&hash(t.blockHash)&&t.proofKind==='archive_block_tx_membership_v1'&&
 Number.isSafeInteger(Date.parse(t.timestamp))&&Date.parse(t.timestamp)%1000===0&&Date.parse(t.timestamp)>0;
export function validateLegacyLptPoint(point,block,time){
 if(!point||point.block!==block||point.source!==LPT_SOURCE||!Number.isFinite(point.price)||point.price<=0||
  typeof point.route!=='string'||point.route.length>512)return false;
 try{
  const r=JSON.parse(point.route);
  if(r.bscBlock!==block||!hash(r.bscHash)||!pos(r.bscTime)||!pos(r.ethBlock)||!hash(r.ethHash)||
   !pos(r.ethTime)||!pos(r.ethNextTime)||r.ethTime>r.bscTime||r.ethNextTime<=r.bscTime||
   r.ethNextBlock!==r.ethBlock+1||!hash(r.ethNextHash)||r.ethNextHash===r.ethHash)return false;
  return !time||(validTime(time,block)&&time.blockHash===r.bscHash&&Date.parse(time.timestamp)/1000===r.bscTime);
 }catch{return false}
}
export async function fetchLegacyLptPoint({block,time,ethRpcUrl,fetchFn,now=Date.now,maxCalls=40,timeoutMs=16000}){
 if(!pos(block)||!validTime(time,block)||Date.parse(time.timestamp)>now()+300000)throw Error('lpt_bsc_time_required');
 let url;try{url=new URL(ethRpcUrl)}catch{throw Error('lpt_eth_archive_not_configured')}
 if(url.protocol!=='https:'||typeof fetchFn!=='function')throw Error('lpt_eth_archive_not_configured');
 const target=Date.parse(time.timestamp)/1000,deadline=now()+Math.min(16000,timeoutMs);
 let calls=0;
 const rpc=async(method,params)=>{
  if(calls>=Math.min(40,maxCalls)||now()>=deadline)throw Error('lpt_rpc_budget');
  const id=++calls,ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),Math.max(1,Math.min(3500,deadline-now())));
  try{
   const r=await fetchFn(ethRpcUrl,{method:'POST',headers:{'content-type':'application/json'},signal:ctl.signal,body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
   if(!r.ok)throw Error('lpt_rpc_http');
   const j=await r.json();if(j?.id!==id||j.error||j.result==null)throw Error('lpt_rpc_result');return j.result;
  }finally{clearTimeout(tm)}
 };
 // Explicitly validate the ETH network; no alternate endpoint or chain.
 if(q(await rpc('eth_chainId',[]))!==1)throw Error('lpt_origin_chain');
 const latest=q(await rpc('eth_blockNumber',[]));
 if(!pos(latest)||latest<2)throw Error('lpt_eth_height');
 const headers=new Map();
 const header=async n=>{
  if(!pos(n)||n>latest)throw Error('lpt_eth_block');
  if(!headers.has(n)){
   const result=await rpc('eth_getBlockByNumber',[hex(n),false]),seconds=q(result?.timestamp);
   if(q(result?.number)!==n||!pos(seconds)||!hash(result?.hash)||seconds>now()/1000+300)throw Error('lpt_eth_header');
   headers.set(n,{number:n,hash:result.hash,time:seconds,parentHash:result.parentHash});
  }
  return headers.get(n);
 };
 // Timestamp of redemption, not the original reward or current timestamp.
 // Require a verified adjacent bracketing pair, never extrapolate using latest.
 const tip=await header(latest);
 if(tip.time<=target)throw Error('lpt_eth_upper_bound');
 let lo=1,hi=latest;
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2),b=await header(mid);
  if(b.time<=target)lo=mid;else hi=mid-1;
 }
 const a=await header(lo),b=await header(lo+1);
 if(a.time>target||b.time<=target||b.parentHash!==a.hash||b.hash===a.hash)throw Error('lpt_eth_timestamp_bracket');
 // Match the same historical ETH block for each contract state. Recheck the
 // block hash after all reads. Exact fixed addresses and ABI lengths.
 const call=(to,data)=>rpc('eth_call',[{to,data},hex(a.number)]);
 const pair=async(address,tokens,supply)=>{
  const values=await Promise.all([
   call(address,'0x0dfe1681'),call(address,'0xd21220a7'),call(address,'0x0902f1ac'),
   ...(supply?[call(address,'0x18160ddd')]:[])
  ]);
  const [t0,t1,res,rawSupply]=values,tokensFound=[topicAddress(t0),topicAddress(t1)];
  if(tokensFound.some(t=>!t)||new Set(tokensFound).size!==2||!tokens.every(t=>tokensFound.includes(t))||
   typeof res!=='string'||!/^0x[0-9a-f]{192}$/i.test(res))throw Error('lpt_pair_identity');
  const reserveRaw=[BigInt('0x'+res.slice(2,66)),BigInt('0x'+res.slice(66,130))],reserveTimestamp=BigInt('0x'+res.slice(130));
  if(reserveRaw.some(n=>n<=0n||n>=(1n<<112n))||reserveTimestamp>=(1n<<32n))throw Error('lpt_empty_or_invalid_reserves');
  const reserves=Object.fromEntries(tokensFound.map((t,i)=>[t,Number(reserveRaw[i])/10**(t===USDT?6:18)]));
  if(supply&&(!word(rawSupply)||BigInt(rawSupply)<=0n))throw Error('lpt_supply');
  return {reserves,total:supply?Number(BigInt(rawSupply))/1e18:null};
 };
 const [lp,px]=await Promise.all([pair(LP,[VOW,VUSD],true),pair(PX,[VOW,USDT],false)]);
 const vowUsd=px.reserves[USDT]/px.reserves[VOW],vusdUsd=vowUsd/(lp.reserves[VUSD]/lp.reserves[VOW]);
 const lpValue=lp.reserves[VOW]*vowUsd+lp.reserves[VUSD]*vusdUsd;
 const quoteValue=px.reserves[VOW]*vowUsd+px.reserves[USDT];
 // Apply the same minimum historical V2 path liquidity as PCLP. A positive
 // reserve ratio by itself does not establish a usable historical USD value.
 if(!Number.isFinite(lpValue)||!Number.isFinite(quoteValue)||Math.min(lpValue,quoteValue)<100)throw Error('lpt_insufficient_path_liquidity');
 const price=lpValue/lp.total;
 if(!Number.isFinite(price)||price<=0)throw Error('lpt_invalid_price');
 const again=await rpc('eth_getBlockByNumber',[hex(a.number),false]);
 if(q(again?.number)!==a.number||again?.hash!==a.hash||q(again.timestamp)!==a.time)throw Error('lpt_eth_reorg');
 const point={price,block,source:LPT_SOURCE,route:JSON.stringify({bscBlock:block,bscHash:time.blockHash,bscTime:target,
   ethBlock:a.number,ethHash:a.hash,ethTime:a.time,ethNextBlock:b.number,ethNextHash:b.hash,ethNextTime:b.time})};
 if(!validateLegacyLptPoint(point,block,time))throw Error('lpt_price_proof');
 return {point,calls};
}
