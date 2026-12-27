// 10.85 canonical read projection. Existing persisted ledgers remain intact.
// No manual/rounded quantities, RPC calls, or writes are used in the totals.
import {valueProvenClaim,verifiedCollateralDeposits,verifiedNativeCallValue,deferredLegacyTln,isLegacyLpRedemption,mixedStakeReward,verifiedMixedStakeReward,isVusdRedemption,directPlusRedemption,verifiedNewRedemption} from './claim-valuation.mjs';
import {summarizeClaimTransactions} from './claim-accounting.mjs';
import {historicalTokenValue} from './claim-historical-facts.mjs';
import {validateLegacyLptPoint} from './claim-legacy-lpt-price.mjs';
import {LEGACY_PCLP,validateLegacyPclpPoint} from './claim-legacy-pclp-price.mjs';
const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2', PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',
 GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5', TLNX='0x3dda9ea88136ecede768cd374a2af37219da55e7',
 VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab', VOW='0xf585b5b4f22816baf7629aea55b701662630397b', WBNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995';
const VUSD='0xc0d8daa6516bab4efce440860987e735bab44160';
const TOKENS=new Set([TLN,PLUS,GOLD,TLNX,VS,VOW,LPT,LEGACY_PCLP]);
const rules={tln_vusd_redemption:[VUSD,'redemption'],tln_vusd_collateral_redemption:[VUSD,'redemption'],tln_plus_redemption:[PLUS,'redemption'],tln_pclp_redemption:[LEGACY_PCLP,'redemption'],tln_lpt_redemption:[LPT,'redemption'],tln_legacy_lpt_yield_mint:[TLN,'staking'],tln_legacy_pclp_yield_mint:[TLN,'staking'],cave_gold_payout:[GOLD,'claim'],tln_plus_yield_mint:[PLUS,'staking'],
 tln_plus_direct_staking_claim:[PLUS,'staking'],tln_plus_bonus_mint:[PLUS,'bonus'],tln_plus_stake_bonus_mint:[PLUS,'bonus'],tlnx_redemption:[VS,'redemption']};
const raw=x=>typeof x==='string'&&/^[1-9][0-9]{0,77}$/.test(x)&&BigInt(x)<(1n<<256n);
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
const idx=x=>Number.isSafeInteger(x)&&x>=0;
const block=x=>Number.isSafeInteger(x)&&x>0;
const array=x=>Array.isArray(x)&&x.length<=5000;
const key=(tx,token)=>tx+'|'+token;
const lower=x=>typeof x==='string'?x.toLowerCase():'';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(Math.abs(b)*1e-12,1e-15);
const rowScope=(r,s)=>r&&r.user_id===s.user_id&&r.wallet_id===s.wallet_id&&r.chain_key==='bsc'&&hash(r.tx_hash)&&block(r.block_number);
const sum=rows=>rows.reduce((n,r)=>n+BigInt(r.amount_raw),0n).toString();
const cleanIndexes=x=>Array.isArray(x)&&x.length>0&&x.length<=1000&&x.every(idx)&&new Set(x).size===x.length?[...x].sort((a,b)=>a-b):null;
const timestamp=x=>x==null?null:typeof x==='string'&&Number.isFinite(Date.parse(x))?new Date(x).toISOString():false;
function legacyRow(name,rows){
 const first=rows[0],single=name==='direct'||name==='indirect';
 const logs=cleanIndexes(single?rows.map(r=>r.log_index):first[name==='referral'?'mint_log_indexes':'log_indexes']);
 if(!logs||(!single&&rows.length!==1)||rows.some(r=>r.block_number!==first.block_number||!raw(r.amount_raw)))return null;
 const gross=sum(rows),net=single?gross:first.wallet_net_raw??null;
 if(!raw(gross)||(net!==null&&(!raw(net)||BigInt(net)>BigInt(gross))))return null;
 const times=[...new Set(rows.map(r=>timestamp(r.block_timestamp)).filter(x=>x!==null))];
 if(times.includes(false)||times.length>1)return null;
 // Different lots on different log indexes are allowed; incompatible
 // assignments for the same log in two sources are caught during merge.
 const lots=single?Object.fromEntries(rows.map(r=>[r.log_index,r.lot_stake_tx])):null;
 if(lots&&Object.values(lots).some(x=>!hash(x)))return null;
 return {source:name,category:single?'staking':name,block:first.block_number,logs,gross,net,time:times[0]??null,lots,perLog:single?Object.fromEntries(rows.map(r=>[r.log_index,r.amount_raw])):null};
}
async function validatedValuation(proof,v){
 if(!v||v.status!=='valued'||v.precision!=='block_end'||v.stableReference!=='existing_engine_usd_approximation')return null;
 try{
  const expected=[proof.reward,...proof.fees,{...proof.gas,token:WBNB},...(proof.nativeCallValue?[proof.nativeCallValue]:[]),...(proof.collateralDeposits??[])];
  const observed=[v.reward,...v.fees,v.gas,...(v.nativeCallValue?[v.nativeCallValue]:[]),...v.collateralDeposits];
  if(expected.length!==observed.length||v.fees.length!==proof.fees.length||
    v.collateralDeposits.length!==(proof.collateralDeposits??[]).length||Boolean(v.nativeCallValue)!==Boolean(proof.nativeCallValue))return null;
  const points=new Map();
  for(let i=0;i<expected.length;i++){
   const e=expected[i],o=observed[i];
   if(!o||['token','raw','decimals','logIndex','payer','role','block','proof','status','recipient','accountingPolicy'].some(k=>e[k]!==o[k])||
    o.priceBlock!==proof.block||!Number.isFinite(o.priceUsd)||o.priceUsd<=0||
    typeof o.priceSource!=='string'||!o.priceSource||typeof o.priceRoute!=='string'||!o.priceRoute)return null;
   const p={price:o.priceUsd,source:o.priceSource,route:o.priceRoute,block:o.priceBlock};
   if(points.has(e.token)&&!eq(points.get(e.token),p))return null;
   points.set(e.token,p);
  }
  if(isLegacyLpRedemption(proof)&&!(proof.kind==='tln_lpt_redemption'?validateLegacyLptPoint:validateLegacyPclpPoint)(points.get(proof.reward.token),proof.block))return null;
  const checked=await valueProvenClaim(proof,async t=>points.get(t));
  const values=[checked.reward,...checked.fees,checked.gas,...(checked.nativeCallValue?[checked.nativeCallValue]:[]),...checked.collateralDeposits];
  if(values.some((x,i)=>!near(x.valueUsd,observed[i].valueUsd))||
    ['feeUsd','netBeforeGas','gasTotalUsd','netUsd','collateralDepositUsd'].some(k=>checked[k]===null?v[k]!==null:!near(checked[k],v[k]))||
    checked.gasTotalRaw!==v.gasTotalRaw)return null;
  return {...checked,precision:v.precision,stableReference:v.stableReference};
 }catch{return null;}
}
// Recompute cost-only values from scoped exact-block price points, never from
// pending retry JSON. Reward absence and verified time are checked separately.
async function noRouteCosts(proof,rows){
 if(!Array.isArray(rows)||rows.length>65||mixedStakeReward(proof)||proof.reward.token!==PLUS)return null;
 try{
  const tokens=new Set([WBNB,...proof.fees.map(f=>f.token),...(proof.collateralDeposits??[]).map(f=>f.token)]);
  const points=new Map();
  for(const p of rows){
   const price=Number(p?.price_usd);
   if(!tokens.has(p?.token_address)||p.token_address===PLUS||points.has(p.token_address)||p.chain_key!=='bsc'||
      p.block_number!==proof.block||p.price_policy!=='tln-vow-1085-v1'||!Number.isFinite(price)||price<=0||
      typeof p.price_source!=='string'||!p.price_source.trim()||typeof p.price_route!=='string'||!p.price_route.trim())return null;
   points.set(p.token_address,{price,block:p.block_number,source:p.price_source,route:p.price_route});
  }
  const v=await valueProvenClaim(proof,async t=>points.get(t));
  if(v.reward.valueUsd!==null||v.netUsd!==null)return null;
  return {...v,precision:'block_end',stableReference:'existing_engine_usd_approximation'};
 }catch{return null;}
}
export async function projectClaimLedger(s){
 if(!s||typeof s.user_id!=='string'||typeof s.wallet_id!=='string'||!addr(s.wallet)||
  !['direct','indirect','bonus','referral','staged','manual'].every(k=>array(s[k]))||s.manual.length>2)
  return {status:'incomplete_source',entries:[]};
 const groups=new Map(),warnings={},warn=x=>warnings[x]=(warnings[x]||0)+1;
 const get=(tx,token)=>{const k=key(tx,token);if(!groups.has(k))groups.set(k,{tx,token,candidates:[],manual:new Set(),issues:new Set()});return groups.get(k)};
 for(const name of ['direct','indirect','bonus','referral']){
  const rows=new Map();
  for(const r of s[name]){
   if(!rowScope(r,s)||!addr(r.token_address))return {status:'invalid_legacy_scope',entries:[]};
   if(!TOKENS.has(r.token_address)){warn('legacy_token_outside_projection');continue;}
   const k=key(r.tx_hash,r.token_address);if(!rows.has(k))rows.set(k,[]);rows.get(k).push(r);
  }
  for(const rs of rows.values()){
   const g=get(rs[0].tx_hash,rs[0].token_address),c=legacyRow(name,rs);
   if(c)g.candidates.push(c);else g.issues.add('invalid_'+name);
  }
 }
 const stages=new Set();
 for(const r of s.staged){
  if(!rowScope(r,s)||stages.has(r.tx_hash))return {status:'invalid_stage_scope',entries:[]};
  stages.add(r.tx_hash);
  const p=r.claim_proof;
  if(p==null)continue;
  if(p.status!=='proven'){
   warn(p.status==='not_claim'?'excluded_non_claim':'unverified_stage');
   // A verified contradictory receipt must not be silently ignored.
   const token=p.kind==='tln_to_plus_conversion'?PLUS:p.kind==='tln_gold_processing'?GOLD:null;
   if(token&&r.receipt_verified===true&&p.chain==='bsc'&&p.hash===r.tx_hash&&p.block===r.block_number){
    const g=groups.get(key(r.tx_hash,token));if(g)g.issues.add('stage_contradicts_legacy_reward');
   }
   continue;
  }
  const rule=Object.hasOwn(rules,p.kind)?rules[p.kind]:null;
  if(!rule||r.receipt_verified!==true||r.reward_classification_verified!==false||p.chain!=='bsc'||p.hash!==r.tx_hash||p.block!==r.block_number||
   p.reward?.token!==rule[0]||p.reward.decimals!==18||!raw(p.reward.raw)||!idx(p.reward.logIndex)||
   p.gas?.payer!==s.wallet||!Array.isArray(p.fees)||
   (p.kind==='tlnx_redemption'&&(p.redeemed?.token!==TLNX||p.redeemed?.raw!==p.reward.raw||p.redeemed?.decimals!==18||!idx(p.redeemed?.logIndex)||p.redeemed.logIndex>=p.reward.logIndex)))
   return {status:'invalid_proven_stage',entries:[]};
  if(p.kind==='tln_lpt_redemption'&&(p.redeemed?.token!==TLN||p.redeemed?.raw!==p.reward.raw||p.redeemed?.decimals!==18||
    !idx(p.redeemed?.logIndex)||p.redeemed.logIndex>=p.reward.logIndex||p.proof?.contract!=='0x695d4d5a2f2f456742664f3ca7d34840c91f4f67'||
    p.proof?.selector!=='0x53556559'||!idx(p.proof?.burnLogIndex)||!(p.redeemed.logIndex<p.proof.burnLogIndex&&p.proof.burnLogIndex<p.reward.logIndex)))
    return {status:'invalid_proven_stage',entries:[]};
  if(p.kind==='tln_plus_redemption'&&!directPlusRedemption(p)&&(p.redeemed?.token!==TLN||p.redeemed?.raw!==p.reward.raw||p.redeemed?.decimals!==18||
    !idx(p.redeemed?.logIndex)||p.proof?.contract!=='0x6ffd09c80d845de1616f76b4ff3354258a2c6958'||p.proof?.selector!=='0x94b918de'||
    p.proof?.eventTopic!=='0x405426d39d8e779e767431271111e0c0410a44f0775f32656a11194427cfbeeb'||
    p.proof?.wrapperEventTopic!=='0x3485e3e847a747abda684200722ce53a12e2cec8bd6c324854357552aa7f491e'||
    !idx(p.proof?.burnLogIndex)||!idx(p.proof?.eventLogIndex)||!idx(p.proof?.wrapperEventLogIndex)||
    !(p.redeemed.logIndex<p.proof.burnLogIndex&&p.proof.burnLogIndex<p.reward.logIndex&&p.reward.logIndex<p.proof.eventLogIndex&&p.proof.eventLogIndex<p.proof.wrapperEventLogIndex)||
    !p.nativeCallValue||p.fees.length!==0))return {status:'invalid_proven_stage',entries:[]};
  if(p.kind==='tln_pclp_redemption'&&(p.redeemed?.token!==TLN||p.redeemed?.raw!==p.reward.raw||p.redeemed?.decimals!==18||
    !idx(p.redeemed?.logIndex)||p.proof?.contract!=='0x6ffd09c80d845de1616f76b4ff3354258a2c6958'||
    p.proof?.selector!=='0x220c70ad'||p.proof?.eventTopic!=='0xcc99e7bd3421ecb9085bc66850f45a2ab5807e79fb1c8a4ebdd4e1f68fb81573'||
    !idx(p.proof?.burnLogIndex)||!idx(p.proof?.eventLogIndex)||!(p.reward.logIndex<p.redeemed.logIndex&&p.redeemed.logIndex<p.proof.burnLogIndex&&p.proof.burnLogIndex<p.proof.eventLogIndex)||
    !p.nativeCallValue||p.fees.length!==0))
    return {status:'invalid_proven_stage',entries:[]};
  try{
   if((p.gas.raw!=='0'&&!raw(p.gas.raw))||p.gas.decimals!==18||p.fees.length>32||
    p.fees.some(f=>!addr(f.token)||!raw(f.raw)||!idx(f.logIndex)||!Number.isInteger(f.decimals)||f.decimals<0||f.decimals>255))throw Error('invalid_proof');
   const logs=[p.reward,...p.fees,...(p.redeemed?[p.redeemed]:[])].map(x=>x.logIndex);
   if(new Set(logs).size!==logs.length)throw Error('duplicate_log');
   verifiedCollateralDeposits(p);verifiedNativeCallValue(p);
   if(mixedStakeReward(p))verifiedMixedStakeReward(p);
   if(isVusdRedemption(p)||directPlusRedemption(p))verifiedNewRedemption(p);
  }catch{return {status:'invalid_proven_stage',entries:[]};}
  const g=get(r.tx_hash,rule[0]);
  const v=r.retry_state==='valued'?r.retry_valuation:r.retry_state==null?r.initial_valuation:null;
  const valuation=deferredLegacyTln(p)||mixedStakeReward(p)?null:await validatedValuation(p,v);
  if(v?.status==='valued'&&!valuation)warn('invalid_or_stale_valuation');
  g.candidates.push({source:'stage',category:rule[1],block:p.block,logs:[p.reward.logIndex],gross:p.reward.raw,net:p.reward.raw,time:null,
   perLog:{[p.reward.logIndex]:p.reward.raw},lots:p.proof?.lotStakeTx?{[p.reward.logIndex]:p.proof.lotStakeTx}:null,valuation,kind:p.kind,costAllocationStatus:p.costAllocationStatus,proof:p,noRouteCostPoints:r.no_route_cost_points});
 }
 const manualSeen=new Set();
 for(const m of s.manual){
  const p=m?.payload;
  if(!['private','global'].includes(m?.source)||manualSeen.has(m.source)||!p||lower(p.wallet)!==s.wallet||
   p.kind!==(m.source==='private'?'verified_discovery_results':'global_onchain_detail_snapshot'))return {status:'incomplete_manual_scope',entries:[]};
  manualSeen.add(m.source);
  const add=(tx,token)=>{
   tx=lower(tx);token=lower(token);
   if(!hash(tx)||!TOKENS.has(token)){warn('manual_missing_identity');return;}
   get(tx,token).manual.add(m.source);
  };
  const each=(x,fn)=>{if(x==null)return;if(!array(x))throw Error('manual_limit');for(const r of x)fn(r);};
  try{
   let n=0;const addBounded=(tx,t)=>{if(++n>5000)throw Error('manual_limit');add(tx,t)};
   each(p.process?.lots,l=>each(l?.rewardClaims,c=>addBounded(c?.hash,c?.token)));
   each(p.globals?.provenRewardRows,c=>addBounded(c?.hash,c?.token));
   const ref=p.globals?.claimReferenceResult;
   each(ref?.strong,r=>each(r?.mints,mint=>addBounded(r?.hash,mint?.token)));
   if(ref?.tokenTotals&&Object.keys(ref.tokenTotals).length&&!ref?.strong?.length)warn('manual_aggregate_without_identity');
  }catch{return {status:'incomplete_manual_scope',entries:[]};}
 }
 // Scoped SQL supplies time and price facts from the same read snapshot.
 const history=new Map();
 if(s.history!==undefined){
  if(!Array.isArray(s.history)||s.history.length>25005)return {status:'incomplete_history_source',entries:[]};
  for(const r of s.history){
   if(!r||!hash(r.tx_hash)||!addr(r.token_address)||!block(r.block_number))return {status:'invalid_history_source',entries:[]};
   const k=key(r.tx_hash,r.token_address)+'|'+r.block_number;
   if(history.has(k))return {status:'invalid_history_source',entries:[]};
   history.set(k,r);
  }
 }
 // A receipt-backed TLN mint is visible even if the archive path is pending.
 // Do not promote it to a referral or create a second row alongside a saved claim.
 if(!array(s.legacyMints??[]))return {status:'invalid_mint_scope',entries:[]};
 const pendingKeys=new Set();
 for(const m of s.legacyMints??[]){
  if(!rowScope(m,s)||m.recipient!==s.wallet||!addr(m.sender)||m.sender===s.wallet||
     !raw(m.amount_raw)||!idx(m.log_index)||!/^0x[0-9a-f]{1,64}$/i.test(m.raw_hex)||
     BigInt(m.raw_hex)!==BigInt(m.amount_raw))return {status:'invalid_mint_scope',entries:[]};
  const g=get(m.tx_hash,TLN),k=key(m.tx_hash,TLN);
  if(pendingKeys.has(k)){g.issues.add('duplicate_pending_mint');continue;}
  pendingKeys.add(k);
  if(g.candidates.length)continue;
  g.candidates.push({source:'receipt_mint',category:'mint_pending',block:m.block_number,logs:[m.log_index],
   gross:m.amount_raw,net:m.amount_raw,time:null,perLog:{[m.log_index]:m.amount_raw}});
  const hk=k+'|'+m.block_number;
  if(m.time&&!history.has(hk))history.set(hk,{time_proof:m.time,tx_hash:m.tx_hash,block_number:m.block_number,token_address:TLN});
 }
 const entries=[];
 // A log index is unique within a transaction, including across token groups.
 const logOwners=new Map();
 for(const g of groups.values())for(const c of g.candidates)for(const i of c.logs){
  const k=g.tx+'|'+i,other=logOwners.get(k);
  if(other&&other!==g){g.issues.add('cross_token_log_conflict');other.issues.add('cross_token_log_conflict');}
  logOwners.set(k,g);
 }
 for(const [k,g] of [...groups.entries()].sort(([a],[b])=>a.localeCompare(b))){
  const cs=g.candidates,f=cs[0],sources=cs.map(c=>c.source),manual=[...g.manual].sort();
  const common={key:k,tx:g.tx,token:g.token,sources,manual};
  if([LPT,LEGACY_PCLP].includes(g.token)&&!cs.some(c=>c.kind===(g.token===LPT?'tln_lpt_redemption':'tln_pclp_redemption'))){entries.push({...common,status:'manual_only_needs_proof',issues:['legacy_lp_redemption_not_verified']});continue;}
  if(!f){entries.push({...common,status:g.issues.size?'conflict':'manual_only_needs_proof',issues:[...g.issues].sort()});continue;}
  const nets=[...new Set(cs.map(c=>c.net).filter(x=>x!==null))],times=[...new Set(cs.map(c=>c.time).filter(x=>x!==null))];
  const lots=new Map(),amounts=new Map();
  for(const c of cs)for(const [i,a] of Object.entries(c.perLog??{})){if(amounts.has(i)&&amounts.get(i)!==a)g.issues.add('log_amount_conflict');amounts.set(i,a);}
  for(const c of cs)for(const [i,l] of Object.entries(c.lots??{})){
   if(!hash(l)||(lots.has(i)&&lots.get(i)!==l))g.issues.add('lot_conflict');
   lots.set(i,l);
  }
  if(cs.some(c=>c.category!==f.category||c.block!==f.block||!eq(c.logs,f.logs)||c.gross!==f.gross)||nets.length>1||times.length>1)
   g.issues.add('incompatible_evidence');
  // Only a single authoritative exact payout may contribute. No union of
  // disjoint or partially overlapping aggregates without per-log proof.
  if(g.issues.size){entries.push({...common,status:'conflict',issues:[...g.issues].sort()});continue;}
  const deferredTln=g.token===TLN||cs.some(c=>deferredLegacyTln(c));
  const valuation=cs.find(c=>c.source==='stage')?.valuation??null;
  const entry={...common,status:g.token===TLNX?'deferred_tlnx':deferredTln?'deferred_tln':'canonical',category:f.category,block:f.block,
   logIndexes:f.logs,grossRaw:f.gross,walletNetRaw:nets[0]??null,blockTimestamp:times[0]??null,
   // Label TLN separately by verified source and pending receipt status.
   claimType:cs.find(c=>c.source==='stage')?.kind??(f.category==='mint_pending'?'tln_mint_pending':
    f.category==='referral'&&g.token===TLN?'tln_referral_mint':null),
   ...(f.category==='referral'&&g.token===TLN&&Number.isInteger(s.tlnLevels?.[g.tx])&&s.tlnLevels[g.tx]>=1&&
    s.tlnLevels[g.tx]<=20?{referralLevel:s.tlnLevels[g.tx]}:{}),
   valuation:g.token===TLNX||deferredTln?null:valuation,lotAssignments:Object.fromEntries(lots),
   ...(f.category==='redemption'?{rewardOriginStatus:'not_verified'}:{}),
   ...(cs.some(c=>mixedStakeReward(c))?{costAllocationStatus:'mixed_transaction_unallocated'}:{})};
  try{
   const h=historicalTokenValue(entry,history.get(k+'|'+f.block));
   if(h.historicalValueStatus==='price_route_unavailable'&&entry.status==='canonical'){
    const stage=cs.find(c=>c.source==='stage');
    if(stage&&!mixedStakeReward(stage.proof))entry.valuation=await noRouteCosts(stage.proof,stage.noRouteCostPoints);
   }
   if(entry.valuation&&h.historicalTokenValue&&!near(entry.valuation.reward.priceUsd,h.historicalTokenValue.priceUsd))
    throw Error('historical_price_conflict');
   // A cross-chain LP stage valuation may only enter totals with the
   // matching independently stored BSC time/price fact.
   if([LPT,LEGACY_PCLP].includes(entry.token)&&entry.valuation){
    if(!h.historicalTokenValue)entry.valuation=null;
    else if(entry.valuation.reward.priceSource!==h.historicalTokenValue.priceSource||entry.valuation.reward.priceRoute!==h.historicalTokenValue.priceRoute)
      throw Error('historical_price_conflict');
   }
   entries.push({...entry,...h});
  }catch(e){
   // A contradicted historical timestamp must not enter period totals. A
   // price conflict also withholds the whole entry until reconciliation.
   entries.push({...common,status:'conflict',issues:[e?.message==='historical_time_conflict'?'historical_time_conflict':'historical_price_conflict']});
  }
 }
 // Partition before any transaction, gas or period sum. Preserve staking
 // events at their original hashes and never infer reward provenance.
 const closes=s.loanReturns??[];
 if(!Array.isArray(closes)||closes.length>5000)return {status:'invalid_loan_inventory',entries:[]};
 const loans=[],excluded=new Set(),ids=new Set();
 for(const r of s.staged){
  const p=r.claim_proof;
  if(p?.status!=='proven'||p.kind!=='tln_vusd_collateral_redemption')continue;
  const contract=p.proof.contract,id=p.proof.eventIdRaw,k=contract+'|'+id;
  if(!/^[0-9]{1,78}$/.test(id)||ids.has(k))return {status:'invalid_loan_identity',entries:[]};
  ids.add(k);excluded.add(p.hash);
  const e=entries.find(x=>x.tx===p.hash&&x.token===p.reward.token);
  const timed=e?.historicalTimeStatus==='archive_tx_membership_verified';
  const v=timed?e.valuation:null;
  const principal=p.reward.raw,collateral=p.collateralDeposits[0].raw;
  const matches=closes.filter(c=>c.contract===contract&&c.id===id);
  const c=matches[0];
  const paid=matches.length===1&&hash(c.tx)&&hash(c.blockHash)&&block(c.block)&&c.block>p.block&&
   Number.isFinite(Date.parse(c.date))&&(!timed||Date.parse(c.date)>=Date.parse(e.blockTimestamp))&&
   c.principal===principal&&c.collateral===collateral&&raw(c.gas)&&raw(c.credit)&&raw(c.reduction)&&
   BigInt(c.credit)+BigInt(c.reduction)===BigInt(principal)&&BigInt(c.reduction)===BigInt(principal)*16n/1000n;
  loans.push({tx:p.hash,block:p.block,date:timed?e.blockTimestamp:null,contract,id,principal,collateral,
   gas:p.gas.raw,nonWalletReduction:p.nonWalletDeflationTransfer.raw,tln:p.redeemed.raw,
   prices:{vusd:timed?e.historicalTokenValue?.priceUsd:null,vow:v?.collateralDeposits[0]?.priceUsd,bnb:v?.gas.priceUsd},
   status:paid?'paid':matches.length?'conflict':'open',close:paid?c:null});
 }
 for(const c of closes)if(hash(c.tx))excluded.add(c.tx);
 const claims=entries.filter(e=>!excluded.has(e.tx));
 return {status:'projected',entries:claims,loans,...summarizeClaimTransactions(claims),warnings,historyComplete:false};
}
// Aggregate-only internal preview: never return addresses, transaction hashes,
// raw rows or USD totals across unrelated users.
export async function previewClaimLedgers({sb,resolveWallet,now=Date.now}){
 const start=now();
 const result={mode:'claim-ledger-preview-1085',dryRun:true,persisted:false,blockchainRpcCalls:0,historyComplete:false,wallets:0,projected:0,statuses:{},warnings:{}};
 const inc=(obj,k,n=1)=>obj[k]=(obj[k]||0)+n;
 // Same own-wallet scope as the daily lease and authenticated Claims view.
 // Apply scope before the inventory limit, including legacy NULL ownership.
 // AES-GCM v1 empty plaintext has just a 16-byte tag (22 b64url chars).
 const emptyCipherPattern='^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$';
 const {data,error}=await sb.from('wallets').select('id,user_id,is_own_wallet,evm_address_ciphertext,encryption_version,key_version')
  .not('evm_address_ciphertext','is',null).neq('evm_address_ciphertext','')
  .not('evm_address_ciphertext','match',emptyCipherPattern)
  .or('is_own_wallet.is.null,is_own_wallet.eq.true').order('id').limit(51);
 if(error||!Array.isArray(data)||data.length>50)return {...result,ok:false,status:'wallet_inventory_unavailable_or_truncated'};
 result.wallets=data.length;
 const seen=new Set();
 for(const w of data){
  if(now()-start>=25000){inc(result.statuses,'wallets_not_attempted_time_budget');continue;}
  if((w.is_own_wallet!==true&&w.is_own_wallet!==null)||!w.id||!w.user_id||typeof w.evm_address_ciphertext!=='string'||!w.evm_address_ciphertext||new RegExp(emptyCipherPattern).test(w.evm_address_ciphertext)||seen.has(w.id)){inc(result.statuses,'invalid_wallet_scope');continue;}seen.add(w.id);
  if(w.encryption_version!==1||w.key_version!==1){inc(result.statuses,'unsupported_wallet_encryption');continue;}
  try{
   const address=await resolveWallet(w);
   if(!addr(address))throw Error('scope');
   const r=await sb.rpc('wallettracking_tln_claim_sources_10105',{p_user_id:w.user_id,p_wallet_id:w.id,p_ciphertext:w.evm_address_ciphertext,p_wallet_address:address});
   if(r.error||r.data?.user_id!==w.user_id||r.data?.wallet_id!==w.id||r.data?.wallet!==address)throw Error('scope');
   const p=await projectClaimLedger(r.data);
   if(p.status!=='projected'){inc(result.statuses,p.status);continue;}
   result.projected++;
   for(const e of p.entries){inc(result.statuses,e.status);if(e.status==='deferred_tlnx')inc(result.statuses,e.historicalTimeStatus==='archive_tx_membership_verified'?'deferred_tlnx_time_verified':'deferred_tlnx_time_pending');if(e.status==='canonical'){inc(result.statuses,e.valuation?.netUsd!=null?'canonical_valued':'canonical_price_pending');if(!e.blockTimestamp)inc(result.statuses,'canonical_missing_block_timestamp');
     if(e.historicalTimeStatus==='archive_tx_membership_verified')inc(result.statuses,'canonical_historical_time_verified');
     else inc(result.statuses,'canonical_historical_time_pending');
     if(e.historicalValueStatus==='token_valued')inc(result.statuses,'canonical_historical_token_valued');
     else inc(result.statuses,'canonical_historical_token_pending');}}
   for(const t of p.transactions){inc(result.statuses,'transaction_gross_'+t.grossStatus);inc(result.statuses,'transaction_cost_'+t.costStatus);}
   for(const [k,n] of Object.entries(p.warnings))inc(result.warnings,k,n);
  }catch{inc(result.statuses,'wallet_projection_unavailable');}
 }
 return {...result,ok:result.projected===result.wallets,status:result.projected===result.wallets?'projected':'partial_projection'};
}
