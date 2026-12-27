// Global exact-block enrichment of already persisted claim evidence. No
// receipt classification, wallet writes or gas/fee guesses in this worker.
import {resolveHistoricalClaimTokenPrice,probeTlnPlusNoRoute} from './claim-price-adapter.mjs';
import {PRICE_POLICY} from './claim-price-store.mjs';
import {LEGACY_LPT,validateLegacyLptPoint} from './claim-legacy-lpt-price.mjs';
import {LEGACY_PCLP,validateLegacyPclpPoint} from './claim-legacy-pclp-price.mjs';
export const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
export const TLNX='0x3dda9ea88136ecede768cd374a2af37219da55e7';
const TOKENS=new Set(['0xc0d8daa6516bab4efce440860987e735bab44160',LEGACY_LPT,LEGACY_PCLP,TLNX,TLN,'0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',
 '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','0x9c23942ca2c35e06d1d20747f33705983a18d2ab','0xf585b5b4f22816baf7629aea55b701662630397b']);
const TABLE='tln_vow_claim_tx_time_1085';
const KIND='archive_block_tx_membership_v1';
const MIN_TIME=Date.parse('2020-08-29T00:00:00Z');
const isHash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const isBlock=x=>Number.isSafeInteger(x)&&x>0;
const quantity=x=>typeof x==='string'&&/^0x[0-9a-f]+$/i.test(x)?Number(BigInt(x)):NaN;
function exactTimestamp(value,now){
 const ms=typeof value==='string'?Date.parse(value):NaN;
 return Number.isSafeInteger(ms)&&ms>=MIN_TIME&&ms<=now()+300000&&ms%1000===0?new Date(ms).toISOString():null;
}
export function decodeClaimTxTime(row,tx,block,now=Date.now){
 if(row==null)return null;
 const time=exactTimestamp(row.block_timestamp,now);
 if(row.chain_key!=='bsc'||row.tx_hash!==tx||row.block_number!==block||!isHash(row.block_hash)||
  row.proof_kind!==KIND||!time)throw Error('historical_time_conflict');
 return {block,blockHash:row.block_hash,timestamp:time,proofKind:KIND};
}
export async function fetchClaimTxTime({tx,block,rpcUrl,fetchFn,now=Date.now}){
 let endpoint;try{endpoint=new URL(rpcUrl)}catch{throw Error('archive_rpc_invalid')}
 if(endpoint.protocol!=='https:'||!isHash(tx)||!isBlock(block))throw Error('archive_scope');
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
 try{
  const res=await fetchFn(rpcUrl,{method:'POST',headers:{'content-type':'application/json'},signal:ctl.signal,
   body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getBlockByNumber',params:['0x'+block.toString(16),false]})});
  if(!res.ok)throw Error('archive_block_http');
  const body=await res.json(),b=body?.result,seconds=quantity(b?.timestamp);
  if(body?.error||body?.id!==1||!b||quantity(b.number)!==block||!isHash(b.hash)||!Number.isSafeInteger(seconds)||
   !Array.isArray(b.transactions)||b.transactions.length>20000||!b.transactions.every(isHash)||
   b.transactions.filter(h=>h===tx).length!==1)throw Error('archive_block_tx_membership');
  const ms=seconds*1000;
  if(!Number.isSafeInteger(ms)||ms<MIN_TIME||ms>now()+300000)throw Error('archive_block_time');
  return {chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:b.hash,block_timestamp:new Date(ms).toISOString(),proof_kind:KIND};
 }finally{clearTimeout(timer);}
}
export async function getClaimTxTime({sb,tx,block,rpcUrl,fetchFn,now=Date.now}){
 if(!isHash(tx)||!isBlock(block))throw Error('archive_scope');
 const read=async()=>{
  const r=await sb.from(TABLE).select('chain_key,tx_hash,block_number,block_hash,block_timestamp,proof_kind')
   .eq('chain_key','bsc').eq('tx_hash',tx).maybeSingle();
  if(r.error)throw Error('historical_time_read_failed');
  return decodeClaimTxTime(r.data,tx,block,now);
 };
 const existing=await read();if(existing)return existing;
 const row=await fetchClaimTxTime({tx,block,rpcUrl,fetchFn,now});
 const save=await sb.from(TABLE).upsert(row,{onConflict:'chain_key,tx_hash',ignoreDuplicates:true});
 if(save.error)throw Error('historical_time_save_failed');
 const actual=await read();
 if(!actual||actual.blockHash!==row.block_hash||actual.timestamp!==row.block_timestamp)throw Error('historical_time_conflict');
 return actual;
}
export async function enrichOneHistoricalClaim({sb,leaseId,rpcUrl,ethRpcUrl,fetchFn,loadEthers,now=Date.now,
 resolvePrice=resolveHistoricalClaimTokenPrice,resolveNoRoute=probeTlnPlusNoRoute}){
 const lease=await sb.rpc('wallettracking_tln_claim_historical_lease_1085',{p_lease_id:leaseId});
 if(lease.error||!Array.isArray(lease.data)||lease.data.length>1)throw Error('historical_lease_failed');
 if(!lease.data.length)return {ok:true,status:'no_due_historical_fact',attempted:0,rpcCalls:0,historyComplete:false};
 const row=lease.data[0],tx=row.tx_hash,token=row.token_address,block=row.block_number;
 if(!isHash(tx)||!TOKENS.has(token)||!isBlock(block))throw Error('historical_lease_scope');
 const timeOnly=token===TLNX||token===TLN||row.time_only===true;
 if(timeOnly&&![TLNX,TLN].includes(token))throw Error('historical_lease_scope');
 let calls=0,time=null,point=null,noRoute=null,status='historical_time_pending';
 // Count attempted data requests, including failed ones. The existing
 // price adapter has its own 40-call / 12-second budget.
 const counted=async(...args)=>{calls++;return await fetchFn(...args)};
 try{
  time=await getClaimTxTime({sb,tx,block,rpcUrl,fetchFn:counted,now});
  status='historical_price_pending';
  if(!timeOnly){
   const r=await resolvePrice({sb,token,block,rpcUrl,ethRpcUrl,time,fetchFn:counted,loadEthers,attempt:Number(row.attempt_number)});
   point=r?.point??null;
   if(!point&&r?.rpc?.failures===0&&token==='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736')
    noRoute=await resolveNoRoute({sb,token,block,rpcUrl,fetchFn:counted});
  }
  if(timeOnly||point)status='historical_fact_ready';
 }catch(e){
  if(e?.message==='historical_time_conflict')status='historical_time_conflict';
 }
 if(time&&noRoute){
  const saved=await sb.rpc('wallettracking_tln_claim_historical_no_route_1093',{p_tx_hash:tx,p_token_address:token,
   p_block_number:block,p_lease_id:leaseId,p_factories:noRoute});
  if(!saved.error&&saved.data===true)return {ok:true,status:'historical_no_route_verified',attempted:1,
   rpcCalls:calls,timeReady:true,tokenPriceReady:false,completed:true,historyComplete:false};
  // Registry/lease conflict: the regular finish path remains retryable.
 }
 const finish=await sb.rpc('wallettracking_tln_claim_historical_finish_1085',{p_tx_hash:tx,p_token_address:token,p_block_number:block,p_lease_id:leaseId,p_time_conflict:status==='historical_time_conflict'});
 if(finish.error||!Array.isArray(finish.data)||finish.data.length!==1||typeof finish.data[0].completed!=='boolean')throw Error('historical_finish_failed');
 const completed=finish.data[0].completed;
 if(status==='historical_time_conflict'&&completed)throw Error('historical_conflict_finish_failed');
 // No claim values, tx identity or wallet identifiers leave this mode. The
 // authoritative completion state is derived from persisted data in SQL.
 // A persisted but malformed LP point must not be reported as ready merely
 // because its key/source exists in SQL. The ledger independently withholds it.
 const validated=Boolean(time&&(timeOnly||point));
 return {ok:!completed||validated,status:completed?(validated?'historical_fact_ready':'historical_fact_validation_conflict'):status==='historical_fact_ready'?'historical_fact_pending':status,
  attempted:1,rpcCalls:calls,timeReady:Boolean(time),tokenPriceReady:timeOnly?null:Boolean(point),completed:completed&&validated,historyComplete:false};
}
// Read-side conversion: fixed known token units, exact persisted price point,
// no fees/gas/net-profit assumptions or price estimates.
export function historicalTokenValue(entry,row,now=Date.now){
 if(!TOKENS.has(entry.token)||!isHash(entry.tx)||!isBlock(entry.block))throw Error('historical_entry_scope');
 if(row&&(row.tx_hash!==entry.tx||row.token_address!==entry.token||row.block_number!==entry.block))throw Error('historical_entry_scope');
 if(row?.time_conflict===true)throw Error('historical_time_conflict');
 const time=decodeClaimTxTime(row?.time_proof,entry.tx,entry.block,now);
 if(time&&entry.blockTimestamp&&Date.parse(entry.blockTimestamp)!==Date.parse(time.timestamp))throw Error('historical_time_conflict');
 const base={blockTimestamp:time?.timestamp??entry.blockTimestamp??null,blockHash:time?.blockHash??null,
  historicalTimeStatus:time?'archive_tx_membership_verified':entry.blockTimestamp?'legacy_timestamp_unconfirmed':'timestamp_pending'};
 if(entry.token===TLN||entry.status==='deferred_tln')return {...base,historicalTokenValue:null,historicalValueStatus:'deferred_tln'};
 if(entry.token===TLNX)return {...base,historicalTokenValue:null,historicalValueStatus:'deferred_tlnx'};
 const p=row?.price_point;
 if(!p)return {...base,historicalTokenValue:null,historicalValueStatus:
   time&&entry.token==='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'&&row?.price_absence_verified===true
    ?'price_route_unavailable':time?'price_pending':'timestamp_pending'};
 const price=Number(p.price_usd);
 if(p.chain_key!=='bsc'||p.token_address!==entry.token||p.block_number!==entry.block||p.price_policy!==PRICE_POLICY||
  !Number.isFinite(price)||price<=0||typeof p.price_source!=='string'||!p.price_source.trim()||
  typeof p.price_route!=='string'||!p.price_route.trim())throw Error('historical_price_conflict');
 // A dated, period-eligible value requires the same transaction membership
 // proof even if a historical token price has already been cached.
 if(!time)return {...base,historicalTokenValue:null,historicalValueStatus:'timestamp_pending'};
 if([LEGACY_LPT,LEGACY_PCLP].includes(entry.token)&&!(entry.token===LEGACY_LPT?validateLegacyLptPoint:validateLegacyPclpPoint)({block:entry.block,price,source:p.price_source,route:p.price_route},entry.block,time))
  throw Error('historical_price_conflict');
 const gross=Number(BigInt(entry.grossRaw))/1e18*price,net=entry.walletNetRaw==null?null:Number(BigInt(entry.walletNetRaw))/1e18*price;
 if(!Number.isFinite(gross)||(net!==null&&!Number.isFinite(net)))throw Error('historical_price_conflict');
 return {...base,historicalValueStatus:'token_valued',historicalTokenValue:{decimals:18,block:entry.block,priceUsd:price,
  priceSource:p.price_source,priceRoute:p.price_route,grossUsd:gross,walletNetTokenUsd:net,
  precision:'block_end',stableReference:'existing_engine_usd_approximation'}};
}
