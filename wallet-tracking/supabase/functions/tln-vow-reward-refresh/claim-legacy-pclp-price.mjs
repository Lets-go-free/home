// Exact confirmed BSC VOW/vUSD PCLP, using the existing project's
// VOW -> USDT and vUSD -> VOW -> USDT V2 reserve-based valuation policy.
// No token spot price, alternative pair, present-day state or ETH mirror.
export const LEGACY_PCLP='0x72dcf845ae36401e82e681b0e063d0703bac0bba';
export const PCLP_SOURCE='legacy_pclp_bsc_pool_v1';
const VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const VUSD='0xc0d8daa6516bab4efce440860987e735bab44160';
const USDT='0x55d398326f99059ff775485246999027b3197955';
const QUOTE='0xc6585bc17b53792f281a9739579dd60535c1f9fb';
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const word=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/i.test(x);
const q=x=>typeof x==='string'&&/^0x[0-9a-f]+$/i.test(x)?Number(BigInt(x)):NaN;
const addrWord=x=>word(x)&&x.slice(2,26)==='0'.repeat(24)?'0x'+x.slice(-40).toLowerCase():null;
const validTime=(t,block)=>t?.block===block&&hash(t.blockHash)&&t.proofKind==='archive_block_tx_membership_v1'&&
 Number.isSafeInteger(Date.parse(t.timestamp))&&Date.parse(t.timestamp)%1000===0&&Date.parse(t.timestamp)>0;
function compute(r){
 for(const k of ['lv','ld','qv','qu','s']){
  if(typeof r[k]!=='string'||!/^[1-9][0-9]{0,77}$/.test(r[k])||BigInt(r[k])>=(1n<<(k==='s'?256n:112n)))throw Error('pclp_invalid_reserves');
 }
 const [lv,ld,qv,qu,s]=['lv','ld','qv','qu','s'].map(k=>Number(BigInt(r[k]))/1e18);
 const vowUsd=qu/qv,vusdUsd=vowUsd/(ld/lv);
 const lpValue=lv*vowUsd+ld*vusdUsd,quoteValue=qv*vowUsd+qu;
 // Reuse the shared engine's existing minimum V2 voucher-path liquidity.
 if(!Number.isFinite(lpValue)||!Number.isFinite(quoteValue)||Math.min(lpValue,quoteValue)<100)throw Error('pclp_insufficient_path_liquidity');
 const price=lpValue/s;if(!Number.isFinite(price)||price<=0)throw Error('pclp_invalid_price');
 return price;
}
export function validateLegacyPclpPoint(point,block,time){
 if(!point||point.block!==block||point.source!==PCLP_SOURCE||!Number.isFinite(point.price)||point.price<=0||typeof point.route!=='string'||point.route.length>512)return false;
 try{
  const r=JSON.parse(point.route);
  if(r.bscBlock!==block||!hash(r.bscHash)||!pos(r.bscTime)||r.lp!==LEGACY_PCLP||r.quote!==QUOTE)return false;
  const expected=compute(r);
  return Math.abs(point.price-expected)<=expected*1e-12&&(!time||(validTime(time,block)&&time.blockHash===r.bscHash&&Date.parse(time.timestamp)/1000===r.bscTime));
 }catch{return false}
}
export async function fetchLegacyPclpPoint({block,time,rpcUrl,fetchFn,now=Date.now,maxCalls=14,timeoutMs=12000}){
 if(!pos(block)||!validTime(time,block)||Date.parse(time.timestamp)>now()+300000)throw Error('pclp_bsc_time_required');
 let url;try{url=new URL(rpcUrl)}catch{throw Error('pclp_archive_not_configured')}
 if(url.protocol!=='https:'||typeof fetchFn!=='function')throw Error('pclp_archive_not_configured');
 const deadline=now()+Math.min(12000,timeoutMs),blockHex='0x'+block.toString(16);let calls=0;
 const rpc=async(method,params)=>{
  if(calls>=Math.min(14,maxCalls)||now()>=deadline)throw Error('pclp_rpc_budget');
  const id=++calls,ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),Math.max(1,Math.min(3500,deadline-now())));
  try{
   const res=await fetchFn(rpcUrl,{method:'POST',headers:{'content-type':'application/json'},signal:ctl.signal,body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
   if(!res.ok)throw Error('pclp_rpc_http');const body=await res.json();
   if(body?.id!==id||body.error||body.result==null)throw Error('pclp_rpc_result');return body.result;
  }finally{clearTimeout(tm)}
 };
 const call=(to,data)=>rpc('eth_call',[{to,data},blockHex]);
 const checkHeader=async()=>{
  const b=await rpc('eth_getBlockByNumber',[blockHex,false]);
  if(q(b?.number)!==block||b.hash!==time.blockHash||q(b.timestamp)!==Date.parse(time.timestamp)/1000)throw Error('pclp_bsc_anchor');
 };
 if(q(await rpc('eth_chainId',[]))!==56)throw Error('pclp_wrong_chain');
 await checkHeader();
 const pair=async(address,expected,supply)=>{
  const [t0,t1,res,rawSupply]=await Promise.all([call(address,'0x0dfe1681'),call(address,'0xd21220a7'),call(address,'0x0902f1ac'),...(supply?[call(address,'0x18160ddd')]:[])]);
  const tokens=[addrWord(t0),addrWord(t1)];
  if(new Set(tokens).size!==2||!expected.every(t=>tokens.includes(t))||typeof res!=='string'||!/^0x[0-9a-f]{192}$/i.test(res)||BigInt('0x'+res.slice(130))>=(1n<<32n))throw Error('pclp_pair_identity');
  if(supply&&!word(rawSupply))throw Error('pclp_supply');
  return {res:Object.fromEntries(tokens.map((t,i)=>[t,BigInt('0x'+res.slice(2+64*i,66+64*i)).toString()])),supply:supply?BigInt(rawSupply).toString():null};
 };
 // Historical contract decimals are verified explicitly, not inferred from symbols.
 const [lp,quote,decimals]=await Promise.all([
  pair(LEGACY_PCLP,[VOW,VUSD],true),pair(QUOTE,[VOW,USDT],false),
  Promise.all([VOW,VUSD,USDT,LEGACY_PCLP].map(a=>call(a,'0x313ce567')))
 ]);
 if(decimals.some(d=>!word(d)||BigInt(d)!==18n))throw Error('pclp_decimals');
 const route={bscBlock:block,bscHash:time.blockHash,bscTime:Date.parse(time.timestamp)/1000,lp:LEGACY_PCLP,quote:QUOTE,lv:lp.res[VOW],ld:lp.res[VUSD],qv:quote.res[VOW],qu:quote.res[USDT],s:lp.supply};
 const price=compute(route);await checkHeader();
 const point={price,block,source:PCLP_SOURCE,route:JSON.stringify(route)};
 if(!validateLegacyPclpPoint(point,block,time))throw Error('pclp_price_proof');
 return {point,calls};
}
