// 10.85 development candidate: narrow, evidence-based Cave payout proof.
// No DB writes, network calls or wallet discovery in this module.
const GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
const VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const CAVE='0x8ab468a067983e617c37f2ee15419395caba73fb';
const FEE='0x26365f9ad9fe1db32f91686eaa596dafb96f62bc';
const ZERO='0x'+'0'.repeat(40);
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const PAYOUT='0x36fb6035bb065831067d504e2ed7232779d11cb2c95162622d241d536713a657';
const norm=x=>String(x??'').toLowerCase();
const addr=x=>/^0x[0-9a-f]{40}$/.test(norm(x));
const word=x=>/^0x[0-9a-f]{64}$/.test(norm(x));
const topicAddr=x=>word(x)&&norm(x).slice(2,26)==='0'.repeat(24)?'0x'+norm(x).slice(-40):null;
const missing=reason=>({status:'unverified',reason});
export function classifyCaveGoldPayout({wallet,tx,receipt}){
  wallet=norm(wallet);
  if(!addr(wallet)||norm(tx?.from)!==wallet||norm(tx?.to)!==CAVE) return missing('scope_or_contract');
  // 10.88: both reference Cave payouts carry 0.001 BNB on-chain;
  // accept only the observed amount or zero, with all original receipt checks.
  if(!/^0x[0-9a-f]{1,64}$/.test(norm(tx?.value))||
    ![0n,1000000000000000n].includes(BigInt(tx.value)))return missing('unsupported_native_value');
  const input=norm(tx.input),hash=norm(tx.hash);
  if(!/^0xdb3367ed[0-9a-f]{128}$/.test(input)||BigInt('0x'+input.slice(74))!==0n) return missing('unsupported_call');
  if(!word(hash)||norm(receipt?.transactionHash)!==hash||receipt?.status!=='0x1'||!Array.isArray(receipt.logs))return missing('receipt');
  try {
    const block=Number(BigInt(tx.blockNumber));
    if(!Number.isSafeInteger(block)||block<1||BigInt(receipt.blockNumber)!==BigInt(block))return missing('block');
    const position=BigInt('0x'+input.slice(10,74));
    const events=receipt.logs.filter(l=>norm(l.address)===CAVE&&norm(l.topics?.[0])===PAYOUT);
    if(events.length!==1)return missing('payout_event_count');
    const event=events[0],data=norm(event.data);
    if(event.topics.length!==2||topicAddr(event.topics[1])!==wallet||!/^0x[0-9a-f]{192}$/.test(data))return missing('payout_event_shape');
    const amount=BigInt('0x'+data.slice(2,66));
    if(amount<=0n||BigInt('0x'+data.slice(66,130))!==position||BigInt('0x'+data.slice(130))!==0n)return missing('payout_event_value');
    const transfers=[];const indexes=new Set();
    for(const l of receipt.logs){
      if(l.removed===true||norm(l.transactionHash)!==hash||BigInt(l.blockNumber)!==BigInt(block))return missing('log_scope');
      const index=Number(BigInt(l.logIndex));
      if(!Number.isSafeInteger(index)||index<0||indexes.has(index))return missing('log_index');
      indexes.add(index);
      if(norm(l.topics?.[0])!==TRANSFER)continue;
      if(l.topics.length!==3||!word(l.data)||!topicAddr(l.topics[1])||!topicAddr(l.topics[2])||!addr(l.address))return missing('transfer_shape');
      transfers.push({token:norm(l.address),from:topicAddr(l.topics[1]),to:topicAddr(l.topics[2]),raw:BigInt(l.data),logIndex:index});
    }
    const flows=transfers.filter(t=>t.from===wallet||t.to===wallet);
    const mints=flows.filter(t=>t.token===GOLD&&t.from===ZERO&&t.to===wallet&&t.raw===amount);
    const fees=flows.filter(t=>t.token===VOW&&t.from===wallet&&t.to===FEE&&t.raw>0n);
    // Deliberately narrow: no inference from a different fee recipient, missing fee,
    // additional wallet transfers, multiple mints or an unrecognised payout variant.
    if(mints.length!==1||fees.length!==1||flows.length!==2)return missing('unsupported_wallet_flows');
    if(fees[0].logIndex>=mints[0].logIndex||mints[0].logIndex>=Number(BigInt(event.logIndex)))return missing('log_order');
    const gas=BigInt(receipt.gasUsed)*BigInt(receipt.effectiveGasPrice);
    if(gas<0n)return missing('gas');
    const native=observedNativeValue(tx,wallet);
    return {status:'proven',kind:'cave_gold_payout',chain:'bsc',hash,block,positionId:position.toString(),
      reward:{token:GOLD,raw:amount.toString(),decimals:18,logIndex:mints[0].logIndex},
      fees:[{token:VOW,raw:fees[0].raw.toString(),decimals:18,logIndex:fees[0].logIndex}],
      gas:{raw:gas.toString(),decimals:18,payer:wallet},
      ...(native?{nativeCallValue:native}:{}),collateralStatus:'no_additional_erc20_flow_observed',
      proof:{contract:CAVE,selector:'0xdb3367ed',eventTopic:PAYOUT,eventLogIndex:Number(BigInt(event.logIndex))}};
  }catch{return missing('invalid_evidence');}
}
// Price lookup uses the existing engine via injected dependency. Missing prices
// remain missing; no 20% back-calculation, present-day fallback or net estimate.
export function verifiedCollateralDeposits(claim){
  if(claim?.status!=='proven'||!Number.isSafeInteger(claim.block)||claim.block<1)throw Error('unverified_claim');
  const deposits=claim.collateralDeposits??[];
  // Future classifiers must supply proven new deposits, not balances carried
  // forward from a loan or an unknown outgoing transfer. Only same-block
  // deposits are supported by this price adapter.
  if(!Array.isArray(deposits)||deposits.length>32)throw Error('invalid_collateral_deposits');
  const used=new Set([claim.reward,...claim.fees,...(claim.redeemed?[claim.redeemed]:[])].map(l=>l.logIndex).filter(Number.isSafeInteger));
  for(const leg of deposits){
    if(leg?.status!=='proven'||leg.role!=='collateral_deposit'||leg.block!==claim.block||!addr(leg.token)||
       typeof leg.raw!=='string'||!/^[1-9][0-9]{0,77}$/.test(leg.raw)||BigInt(leg.raw)>=(1n<<256n)||!Number.isInteger(leg.decimals)||leg.decimals<0||leg.decimals>255||
       !Number.isSafeInteger(leg.logIndex)||leg.logIndex<0||used.has(leg.logIndex)||typeof leg.proof!=='string'||!leg.proof.trim())throw Error('invalid_collateral_deposit');
    used.add(leg.logIndex);
  }
  return deposits;
}
export function deferredLegacyTln(claim){
  // All original TLN rewards, regardless of category, are valued only on redemption.
  return claim?.reward?.token===TLN||['tln_legacy_lpt_yield_mint','tln_legacy_pclp_yield_mint'].includes(claim?.kind);
}
export function isLegacyLptRedemption(claim){
  return claim?.kind==='tln_lpt_redemption';
}
export function isLegacyLpRedemption(claim){
  return isLegacyLptRedemption(claim)||claim?.kind==='tln_pclp_redemption';
}
export async function valueProvenClaim(claim,resolvePrice){
  if(mixedStakeReward(claim))throw Error('mixed_transaction_cost_unallocated');
  if(deferredLegacyTln(claim))throw Error('deferred_tln_until_redemption');
  if(claim?.reward?.token===TLNX)throw Error('deferred_tlnx_until_redemption');
  if(isVusdRedemption(claim)||directPlusRedemption(claim))verifiedNewRedemption(claim);
  const deposits=verifiedCollateralDeposits(claim);
  const native=verifiedNativeCallValue(claim);
  const cache=new Map();
  const value=async leg=>{
    if(!cache.has(leg.token)) cache.set(leg.token,Promise.resolve().then(()=>resolvePrice(leg.token,claim.block)).catch(()=>null));
    const point=await cache.get(leg.token);
    const price=point?.price;
    const amount=Number(BigInt(leg.raw))/10**leg.decimals;
    if(point?.block!==claim.block||!Number.isFinite(price)||price<=0||!Number.isFinite(amount)||!point.source||!point.route)return {...leg,priceUsd:null,valueUsd:null};
    if(!Number.isFinite(amount*price))return {...leg,priceUsd:null,valueUsd:null};
    return {...leg,priceUsd:price,valueUsd:amount*price,priceSource:point.source,priceRoute:point.route,priceBlock:claim.block};
  };
  const reward=await value(claim.reward),fees=await Promise.all(claim.fees.map(value));
  const gas=await value({...claim.gas,token:WBNB});
  const nativeCallValue=native?await value(native):null;
  const feeUsd=fees.every(f=>f.valueUsd!==null)?fees.reduce((s,f)=>s+f.valueUsd,0):null;
  const netBeforeGas=reward.valueUsd!==null&&feeUsd!==null?reward.valueUsd-feeUsd:null;
  const collateralDeposits=await Promise.all(deposits.map(value));
  // Empty array means no proven deposit in this proof, not absence of collateral.
  const collateralDepositUsd=collateralDeposits.length&&collateralDeposits.every(l=>l.valueUsd!==null)?collateralDeposits.reduce((sum,l)=>sum+l.valueUsd,0):null;
  // Accounting convention confirmed by the user: the separately observed
  // native call charge is grouped with gas, not with token claim fees.
  const gasTotalRaw=(BigInt(gas.raw)+BigInt(native?.raw??'0')).toString();
  const gasTotalUsd=gas.valueUsd!==null&&(!native||nativeCallValue.valueUsd!==null)
    ?gas.valueUsd+(nativeCallValue?.valueUsd??0):null;
  return {reward,fees,gas,feeUsd,netBeforeGas,nativeCallValue,gasTotalRaw,gasTotalUsd,
    netUsd:netBeforeGas!==null&&gasTotalUsd!==null?netBeforeGas-gasTotalUsd:null,collateralDeposits,collateralDepositUsd};
}

// Adapter contract for an already configured instance of the shared engine.
// The production RPC and registry adapters must be supplied by the worker.
export function historicalPriceResolver(engine){
  if(typeof engine?.getTokenPrice!=='function')throw Error('missing_price_engine');
  return async(token,block)=>{
    if(!addr(token)||!Number.isSafeInteger(block)||block<1)return null;
    const point=await engine.getTokenPrice({projectKey:'tln_vow',chain:'bsc',address:token,block});
    return point?{...point,block}:null;
  };
}

const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
const TLNX='0x3dda9ea88136ecede768cd374a2af37219da55e7';
const VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const REDEEM_PAYER='0x586905514a093a6573a1fc4abb0e3d385afc4e15';
// 20.28: exact contract/event/transfer patterns from independently retrieved
// reference receipts. A selector or token mint alone is never enough.
const YIELD_CONTRACT='0x43e457164eff66d1f975dcb9d2504ab29e36264e';
const PLUS_DISTRIBUTOR='0xaf03c42c949499d1c61afd08217b68de1b11b2f0';
const CONVERSION_WRAPPER='0x6ffd09c80d845de1616f76b4ff3354258a2c6958';
const GOLD_PROCESSOR='0x68e8e7d410997d3febcaab59f0ada250ca86c40f';
const VOUCHER_CREDIT_CONTRACT='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd';
const YIELD_EVENT='0xf09b3678dd1b265d3e2d9f681481c92d1cdd81b6e19fa43651707dedf99263a8';
const PLUS_MINT_EVENT='0x403e818eaaeaad703fc8315968f8096f5c683683ee2c90d3ae51c029f89c152f';
const BONUS_EVENT='0x171b1aa87e9cfb826b988ae011898a4200581bcbbb1b02949674272fe5c2519a';
const CONVERSION_EVENT='0x405426d39d8e779e767431271111e0c0410a44f0775f32656a11194427cfbeeb';
const WRAPPER_EVENT='0x3485e3e847a747abda684200722ce53a12e2cec8bd6c324854357552aa7f491e';
const CREDIT_EVENT='0x10cebb184e9ed518f9b6155f4844e0b5057695ca0ad20470253cab1ea916de2c';
// Historical BSC LP staking, observed full transaction/receipt patterns.
const LEGACY_LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995';
const LEGACY_PCLP='0x72dcf845ae36401e82e681b0e063d0703bac0bba';
const OTHER_PCLP='0xc51c99af9d5c31d0c37d028500b2b344debdf188';
const LEGACY_LPT_STAKING='0x9a9e97a015ca65f48973835b45d4e28a99f89191';
const LEGACY_PCLP_STAKING='0x4a050fa27861ae2f0d63fb5da986e56ac510b201';
const LEGACY_PCLP_CLAIM='0xeae7ed373a00fae1dd8b88f1b97033938e0d0cdf';
const LPT_CONVERTER='0x695d4d5a2f2f456742664f3ca7d34840c91f4f67';
const PCLP_CONVERSION_EVENT='0xcc99e7bd3421ecb9085bc66850f45a2ab5807e79fb1c8a4ebdd4e1f68fb81573';
const LPT_CONVERSION_EVENT='0x5988e4c12f4844b895de0739f562558435dca9602fd8b970720ee3cf8dff39be';
const UNSTAKE_EVENT='0x85082129d87b2fe11527cb1b3b7a520aeb5aa6913f88a3d8757fe40d1db02fdd';
const LP_ROUTER='0x10ed43c718714eb63d5aa57b78b54704e256024e';
const LP_VUSD='0xc0d8daa6516bab4efce440860987e735bab44160';
const LP_VUSD_FEE='0x9d4f0572b1e470f7d0a742b06cbf72a04a188414';
// 10.102: observed historical TLN voucher conversions.
const VUSD_EVENT='0x879451c60e9ddcb41448873b457d551b937b37c27b255ee152d9f62907fd22fb';
const COLLATERAL_EVENT='0x0e31f07bae79135368ff475cf6c7f6abb31e0fd731e03c18ad425bd9406cf0c0';
const COLLATERAL_CONTRACTS=new Set(['0xf343195dfe90059ed9124620ac6f274e48788881','0x19b3f588bdc9a6f9ecb8255919b02f9adf053363','0x76a6047586084d9ec069d2fcfe53b571f73946f5']);
const TLN_DISTRIBUTION='0xa7e636b4d2321f11be1f05722ab3e25f2d60f8f7';
export const isVusdRedemption=p=>['tln_vusd_redemption','tln_vusd_collateral_redemption'].includes(p?.kind);
export const directPlusRedemption=p=>p?.kind==='tln_plus_redemption'&&p.proof?.kind==='exact_wrapper_tln_burn_and_plus_payout';
export function verifiedNewRedemption(p){
  const q=p.proof,r=p.reward,d=p.redeemed;
  const index=x=>Number.isSafeInteger(x)&&x>=0;
  const valid=(l,t)=>l?.token===t&&l.decimals===18&&typeof l.raw==='string'&&/^[1-9][0-9]{0,77}$/.test(l.raw)&&BigInt(l.raw)<(1n<<256n)&&index(l.logIndex);
  const order=(...x)=>x.every(index)&&x.every((n,i)=>i===0||n>x[i-1]);
  if(p.status!=='proven'||!valid(d,TLN)||!valid(r,directPlusRedemption(p)?PLUS:LP_VUSD)||!Array.isArray(p.fees)||p.fees.length||p.rewardOriginStatus!=='not_verified')throw Error('invalid_redemption');
  const deposits=verifiedCollateralDeposits(p);
  if(directPlusRedemption(p)){
    if(q.contract!==CONVERSION_WRAPPER||q.selector!=='0x94b918de'||q.eventTopic!==WRAPPER_EVENT||d.raw!==r.raw||!p.nativeCallValue||deposits.length||
      !order(d.logIndex,q.burnLogIndex,r.logIndex,q.eventLogIndex))throw Error('invalid_direct_plus_redemption');
  }else if(p.kind==='tln_vusd_redemption'){
    const s=p.deflationReduction;
    if(q.contract!==CONVERSION_WRAPPER||q.selector!=='0xaa59575f'||q.eventTopic!==VUSD_EVENT||q.kind!=='exact_tln_burn_and_vusd_net_payout'||!valid(s,LP_VUSD)||s.recipient!==LP_VUSD_FEE||s.role!=='token_transfer_reduction'||
      BigInt(r.raw)+BigInt(s.raw)!==BigInt(d.raw)||!p.nativeCallValue||deposits.length||!order(s.logIndex,r.logIndex,d.logIndex,q.burnLogIndex,q.eventLogIndex))throw Error('invalid_vusd_redemption');
  }else if(p.kind==='tln_vusd_collateral_redemption'){
    const s=p.nonWalletDeflationTransfer;
    if(!COLLATERAL_CONTRACTS.has(q.contract)||q.selector!=='0xdd467064'||q.eventTopic!==COLLATERAL_EVENT||q.kind!=='exact_tln_vusd_conversion_and_vow_collateral'||p.nativeCallValue||r.raw!==d.raw||
      deposits.length!==1||deposits[0].token!==VOW||deposits[0].decimals!==18||p.collateralStatus!=='proven_deposit'||!valid(s,LP_VUSD)||s.recipient!==LP_VUSD_FEE||s.role!=='non_wallet_transfer_reduction'||
      !order(d.logIndex,q.burnLogIndex,q.distributionLogIndex,deposits[0].logIndex,s.logIndex,r.logIndex,q.eventLogIndex))throw Error('invalid_collateral_redemption');
  }else throw Error('unknown_redemption');
  verifiedNativeCallValue(p);
  return true;
}
const LP_MINT_EVENT='0x4c209b5fc8ad50758f13e2e1088ba56a560dff690a1c6fef26394f4c03821c4f';
const WBNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const STAKE_WRAPPER='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8';
const STAKE_POOL='0x4857d369e18aba003ff6ec934cf046148df5d590';
const STAKE_USDT='0x55d398326f99059ff775485246999027b3197955';
const STAKE_EVENT='0x5af417134f72a9d41143ace85b0a26dce6f550f894f2cbc1eeee8810603d91b6';
export const mixedStakeReward=claim=>claim?.kind==='tln_plus_stake_bonus_mint';
export function verifiedMixedStakeReward(p){
  const s=p?.stakePrincipal,proof=p?.proof,reward=p?.reward;
  const positive=x=>typeof x==='string'&&/^[1-9][0-9]{0,77}$/.test(x)&&BigInt(x)<(1n<<256n);
  const valid=(x,token)=>x?.token===token&&positive(x.raw)&&x.decimals===18&&Number.isSafeInteger(x.logIndex)&&x.logIndex>=0;
  const eventIndex=proof?.eventLogIndex,wrapperIndex=proof?.wrapperEventLogIndex;
  if(!mixedStakeReward(p)||p.status!=='proven'||reward?.token!==PLUS||!valid(reward,PLUS)||!Array.isArray(p.fees)||p.fees.length||
    p.costAllocationStatus!=='mixed_transaction_unallocated'||p.nativeCallValue!=null||(p.collateralDeposits??[]).length!==0||
    p.observedMixedNativeValueRaw!=='1000000000000000'||
    !valid(s?.payment,STAKE_USDT)||!valid(s?.received,OTHER_PCLP)||!valid(s?.staked,OTHER_PCLP)||
    s.received.raw!==s.staked.raw||BigInt(s.payment.raw)!==2n*BigInt(reward.raw)||
    !addr(s.paymentRecipient)||s.paymentRecipient===ZERO||s.paymentRecipient===p.gas?.payer||
    proof?.contract!==STAKE_WRAPPER||proof.selector!=='0xa7d545db'||proof.stakingContract!==STAKE_POOL||proof.eventTopic!==STAKE_EVENT||
    !Number.isSafeInteger(eventIndex)||!Number.isSafeInteger(wrapperIndex)||
    !(s.payment.logIndex<s.received.logIndex&&s.received.logIndex<s.staked.logIndex&&s.staked.logIndex<reward.logIndex&&reward.logIndex<eventIndex&&eventIndex<wrapperIndex))
    throw Error('invalid_mixed_stake_reward');
  return true;
}
const encodeWord=x=>BigInt(x).toString(16).padStart(64,'0');
const indexOf=l=>Number(BigInt(l.logIndex));
function exactEvent(logs,contract,topic,indexedAddresses,values){
  const matching=logs.filter(l=>norm(l.address)===contract&&norm(l.topics?.[0])===topic);
  if(matching.length!==1)return null;
  const l=matching[0];
  if(l.topics.length!==indexedAddresses.length+1||
    !indexedAddresses.every((a,i)=>topicAddr(l.topics[i+1])===a)||
    norm(l.data)!=='0x'+values.map(encodeWord).join(''))return null;
  return indexOf(l);
}
function observedNativeValue(tx,wallet){
  const raw=BigInt(tx.value);
  if(raw===0n)return null;
  // User confirmation 17.12.2026: "geht unter gas". This is an accounting
  // convention, not a claim that tx.value is part of protocol network gas.
  return {token:WBNB,raw:raw.toString(),decimals:18,payer:wallet,recipient:norm(tx.to),
    role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'};
}
export function verifiedNativeCallValue(claim){
  const n=claim.nativeCallValue;
  if(n==null)return null;
  const contract={'cave_gold_payout':CAVE,'tln_plus_yield_mint':YIELD_CONTRACT,'tln_plus_bonus_mint':PLUS_DISTRIBUTOR,'tlnx_redemption':REDEEM_PAYER,'tln_legacy_pclp_yield_mint':LEGACY_PCLP_CLAIM,'tln_pclp_redemption':CONVERSION_WRAPPER,'tln_plus_redemption':CONVERSION_WRAPPER,'tln_vusd_redemption':CONVERSION_WRAPPER}[claim.kind];
  if((claim.kind==='cave_gold_payout'&&(claim.proof?.selector!=='0xdb3367ed'||claim.proof?.eventTopic!==PAYOUT))||
    !contract||n.token!==WBNB||n.decimals!==18||!addr(n.payer)||n.recipient!==contract||n.recipient!==claim.proof?.contract||n.payer!==claim.gas?.payer||
    n.role!=='gas_grouped_call_value'||n.status!=='observed'||n.accountingPolicy!=='user_confirmed_gas_grouping'||
    n.raw!=='1000000000000000')throw Error('invalid_native_call_value');
  return n;
}
// The legacy shared direct-claim verifier owns the staking decision. This
// adapter independently checks raw receipt scope and amounts, and never
// treats a transfer-only history row as a verified reward.
export function classifyAdditionalClaim({wallet,tx,receipt,core,lots,stakingContracts,receiptEvidence}){
  wallet=norm(wallet);
  const hash=norm(tx?.hash),callTo=norm(tx?.to),input=norm(tx?.input);
  if(!addr(wallet)||!addr(callTo)||norm(tx?.from)!==wallet||!word(hash)||
     !/^0x[0-9a-f]{8,}$/.test(input)||input.length%2!==0||norm(receipt?.transactionHash)!==hash||
     receipt?.status!=='0x1'||!Array.isArray(receipt.logs)||receipt.logs.length>1000||
     !/^0x[0-9a-f]+$/.test(norm(tx?.value)))return missing('scope_or_native_value');
  try{
    const block=Number(BigInt(tx.blockNumber));
    if(!Number.isSafeInteger(block)||block<1||BigInt(receipt.blockNumber)!==BigInt(block))return missing('block');
    const flows=[],allTransfers=[],indexes=new Set();
    for(const l of receipt.logs){
      if(l.removed===true||norm(l.transactionHash)!==hash||BigInt(l.blockNumber)!==BigInt(block))return missing('log_scope');
      const index=Number(BigInt(l.logIndex));
      if(!Number.isSafeInteger(index)||index<0||indexes.has(index))return missing('log_index');
      indexes.add(index);
      if(norm(l.topics?.[0])!==TRANSFER)continue;
      if(l.topics.length!==3||!word(l.data)||!topicAddr(l.topics[1])||!topicAddr(l.topics[2])||!addr(l.address))return missing('transfer_shape');
      const t={token:norm(l.address),from:topicAddr(l.topics[1]),to:topicAddr(l.topics[2]),raw:BigInt(l.data),logIndex:index};
      allTransfers.push(t);
      if(t.from===wallet||t.to===wallet)flows.push(t);
    }
    if(!/^0x[0-9a-f]+$/.test(norm(receipt.gasUsed))||!/^0x[0-9a-f]+$/.test(norm(receipt.effectiveGasPrice)))return missing('gas');
    const gas=BigInt(receipt.gasUsed)*BigInt(receipt.effectiveGasPrice);
    const native=observedNativeValue(tx,wallet);
    // Only the zero-value and 0.001 BNB variants were observed. Generic
    // legacy direct claim remains strictly zero-value below.
    if(native&&native.raw!=='1000000000000000')return missing('unsupported_native_value');
    const base={status:'proven',chain:'bsc',hash,block,fees:[],gas:{raw:gas.toString(),decimals:18,payer:wallet},
      ...(native?{nativeCallValue:native}:{}),
      collateralStatus:'no_additional_erc20_flow_observed'};
    const leg=t=>({token:t.token,raw:t.raw.toString(),decimals:18,logIndex:t.logIndex});
    if(receiptEvidence?.receiptVerified!==true||receiptEvidence.knownBridge!==false||
      receiptEvidence.transactionSender!==wallet||receiptEvidence.calledContract!==callTo||receiptEvidence.selector!==input.slice(0,10))return missing('receipt_evidence');
    // 10.92: exact dual Stake events, equal LP in/out, USDT principal,
    // and a separate actual TLN+ wallet payout. Other recipients' mints
    // never enter this wallet's claim. Mixed costs have no agreed allocation.
    if(callTo===STAKE_WRAPPER&&input.startsWith('0xa7d545db')){
      const args=input.slice(10).match(/.{64}/g)??[];
      if(!native||!word(tx.blockHash)||norm(receipt.blockHash)!==norm(tx.blockHash)||receipt.logs.some(l=>norm(l.blockHash)!==norm(tx.blockHash))||
        input.length!==202||args.length!==3||topicAddr('0x'+args[2])!==STAKE_USDT)
        return missing('unsupported_mixed_stake_call');
      const paymentRecipient=topicAddr('0x'+args[1]),amount=BigInt('0x'+args[0]);
      if(!paymentRecipient||paymentRecipient===ZERO||paymentRecipient===wallet||amount<=0n)
        return missing('unsupported_mixed_stake_call');
      const payment=flows.find(t=>t.token===STAKE_USDT&&t.from===wallet&&t.to===paymentRecipient&&t.raw===amount);
      const received=flows.find(t=>t.token===OTHER_PCLP&&t.from===STAKE_WRAPPER&&t.to===wallet&&t.raw>0n);
      const staked=flows.find(t=>t.token===OTHER_PCLP&&t.from===wallet&&t.to===STAKE_POOL&&t.raw>0n);
      const mint=flows.find(t=>t.token===PLUS&&t.from===ZERO&&t.to===wallet&&t.raw>0n);
      if(flows.length!==4||!payment||!received||!staked||!mint||received.raw!==staked.raw||2n*mint.raw!==amount||
        allTransfers.some(t=>!flows.includes(t)&&!([PLUS,TLNX].includes(t.token)&&t.from===ZERO&&t.to!==ZERO&&t.to!==wallet&&t.raw>0n)))
        return missing('unsupported_mixed_stake_flows');
      const eventIndex=exactEvent(receipt.logs,STAKE_POOL,STAKE_EVENT,[wallet],[received.raw,amount]);
      const wrapperIndex=exactEvent(receipt.logs,STAKE_WRAPPER,STAKE_EVENT,[wallet],[amount,received.raw]);
      if(eventIndex===null||wrapperIndex===null||
        !(payment.logIndex<received.logIndex&&received.logIndex<staked.logIndex&&staked.logIndex<mint.logIndex&&mint.logIndex<eventIndex&&eventIndex<wrapperIndex))
        return missing('unsupported_mixed_stake_event');
      const {nativeCallValue:unallocated,...mixedBase}=base;
      const proof={...mixedBase,kind:'tln_plus_stake_bonus_mint',reward:leg(mint),
        stakePrincipal:{payment:leg(payment),received:leg(received),staked:leg(staked),paymentRecipient},
        observedMixedNativeValueRaw:native.raw,costAllocationStatus:'mixed_transaction_unallocated',
        collateralStatus:'mixed_transaction_principal_separated',
        proof:{contract:callTo,selector:'0xa7d545db',stakingContract:STAKE_POOL,eventTopic:STAKE_EVENT,
          eventLogIndex:eventIndex,wrapperEventLogIndex:wrapperIndex,kind:'exact_dual_stake_and_wallet_bonus_mint'}};
      verifiedMixedStakeReward(proof);
      return proof;
    }
    // An unstake receipt is lifecycle evidence, not proof of profit or even
    // of the original principal amount. Keep it unresolved pending lot matching.
    if(input==='0x2def6620'&&[LEGACY_LPT_STAKING,LEGACY_PCLP_STAKING].includes(callTo)){
      const expected=callTo===LEGACY_LPT_STAKING?LEGACY_LPT:LEGACY_PCLP;
      const t=flows[0];
      if((callTo===LEGACY_LPT_STAKING&&native)||flows.length!==1||t.token!==expected||t.from!==callTo||t.to!==wallet||t.raw<=0n)
        return missing('unsupported_lp_unstake_flows');
      const eventIndex=exactEvent(receipt.logs,callTo,UNSTAKE_EVENT,[wallet],[t.raw]);
      if(eventIndex===null||eventIndex<=t.logIndex)return missing('unsupported_lp_unstake_event');
      return {status:'unverified',kind:'legacy_lp_unstake',reason:'unstake_payout_requires_lot_reconciliation',chain:'bsc',hash,block,
        positionReturn:leg(t),principalStatus:'not_verified',
        ...(native?{nativeCallValue:{...native,role:'unclassified_native_call_value',accountingPolicy:'not_applied_to_unverified_processing'}}:{}),
        proof:{contract:callTo,selector:input,eventTopic:UNSTAKE_EVENT,eventLogIndex:eventIndex}};
    }
    if(receiptEvidence.lifecycleLotMatches!==0)return missing('receipt_evidence');
    if(input==='0xe507a8a4'&&[LEGACY_LPT_STAKING,LEGACY_PCLP_CLAIM].includes(callTo)){
      const mint=flows[0],lpt=callTo===LEGACY_LPT_STAKING;
      if((lpt&&native)||flows.length!==1||allTransfers.length!==1||mint.token!==TLN||mint.from!==ZERO||mint.to!==wallet||mint.raw<=0n)
        return missing('unsupported_legacy_yield_flows');
      const eventIndex=exactEvent(receipt.logs,callTo,YIELD_EVENT,[wallet],[mint.raw]);
      if(eventIndex===null||eventIndex<=mint.logIndex)return missing('unsupported_legacy_yield_event');
      return {...base,kind:lpt?'tln_legacy_lpt_yield_mint':'tln_legacy_pclp_yield_mint',reward:leg(mint),
        lotAssignmentStatus:'not_verified',accountingStatus:'deferred_tln_until_redemption',proof:{contract:callTo,selector:input,eventTopic:YIELD_EVENT,eventLogIndex:eventIndex,
          kind:'explicit_payout_event_and_exact_wallet_mint'}};
    }
    const selector=input.slice(0,10);
    if((callTo===CONVERSION_WRAPPER&&selector==='0xaa59575f')||
      (COLLATERAL_CONTRACTS.has(callTo)&&selector==='0xdd467064')){
      const collateralVariant=selector==='0xdd467064';
      if(!word(tx.blockHash)||norm(receipt.blockHash)!==norm(tx.blockHash)||receipt.logs.some(l=>norm(l.blockHash)!==norm(tx.blockHash)))return missing('canonical_block_required');
      const sent=flows.find(t=>t.token===TLN&&t.from===wallet&&t.to===callTo&&t.raw>0n);
      const paid=flows.find(t=>t.token===LP_VUSD&&t.from===callTo&&t.to===wallet&&t.raw>0n);
      const split=allTransfers.find(t=>t.token===LP_VUSD&&t.from===callTo&&t.to===LP_VUSD_FEE&&t.raw>0n);
      const burn=allTransfers.find(t=>t.token===TLN&&t.from===callTo&&t.to===ZERO&&t.raw>0n);
      if(!sent||!paid||!split||!burn||input!==selector+encodeWord(sent.raw))return missing('unsupported_vusd_flows');
      let p;
      if(!collateralVariant){
        const eventIndex=exactEvent(receipt.logs,callTo,VUSD_EVENT,[wallet],[sent.raw]);
        if(!native||flows.length!==2||allTransfers.length!==4||burn.raw!==sent.raw||eventIndex===null)return missing('unsupported_vusd_conversion');
        p={...base,kind:'tln_vusd_redemption',reward:leg(paid),redeemed:leg(sent),rewardOriginStatus:'not_verified',
          deflationReduction:{...leg(split),recipient:LP_VUSD_FEE,role:'token_transfer_reduction'},
          proof:{contract:callTo,selector,eventTopic:VUSD_EVENT,eventLogIndex:eventIndex,burnLogIndex:burn.logIndex,kind:'exact_tln_burn_and_vusd_net_payout'}};
      }else{
        const collateral=flows.find(t=>t.token===VOW&&t.from===wallet&&t.to===callTo&&t.raw>0n);
        const distribution=allTransfers.find(t=>t.token===TLN&&t.from===callTo&&t.to===TLN_DISTRIBUTION&&t.raw>0n);
        const event=receipt.logs.find(l=>norm(l.address)===callTo&&norm(l.topics?.[0])===COLLATERAL_EVENT);
        if(native||flows.length!==3||allTransfers.length!==6||!collateral||!distribution||!/^0x[0-9a-f]{192}$/.test(norm(event?.data))||
          burn.raw!==sent.raw*70n/100n||distribution.raw!==sent.raw*10n/100n)return missing('unsupported_vusd_collateral_flows');
        const eventId=BigInt('0x'+event.data.slice(2,66));
        const eventIndex=exactEvent(receipt.logs,callTo,COLLATERAL_EVENT,[wallet],[eventId,sent.raw,collateral.raw]);
        if(eventIndex===null)return missing('unsupported_vusd_collateral_event');
        p={...base,kind:'tln_vusd_collateral_redemption',reward:leg(paid),redeemed:leg(sent),rewardOriginStatus:'not_verified',
          collateralStatus:'proven_deposit',collateralDeposits:[{...leg(collateral),status:'proven',role:'collateral_deposit',block,proof:'exact_vow_deposit_and_conversion_event_user_confirmed_collateral'}],
          nonWalletDeflationTransfer:{...leg(split),recipient:LP_VUSD_FEE,role:'non_wallet_transfer_reduction'},
          proof:{contract:callTo,selector,eventTopic:COLLATERAL_EVENT,eventLogIndex:eventIndex,burnLogIndex:burn.logIndex,
            distributionLogIndex:distribution.logIndex,eventIdRaw:eventId.toString(),kind:'exact_tln_vusd_conversion_and_vow_collateral'}};
      }
      verifiedNewRedemption(p);
      return p;
    }
    if(callTo===LPT_CONVERTER&&input.startsWith('0x53556559')){
      const sent=flows.find(t=>t.token===TLN&&t.from===wallet&&t.to===callTo&&t.raw>0n);
      const paid=flows.find(t=>t.token===LEGACY_LPT&&t.from===callTo&&t.to===wallet&&t.raw>0n);
      if(native||flows.length!==2||allTransfers.length!==3||!sent||!paid||sent.raw!==paid.raw||input!=='0x53556559'+encodeWord(sent.raw))
        return missing('unsupported_lpt_conversion_flows');
      const burns=allTransfers.filter(t=>t.token===TLN&&t.from===callTo&&t.to===ZERO&&t.raw===sent.raw);
      if(burns.length!==1||!(sent.logIndex<burns[0].logIndex&&burns[0].logIndex<paid.logIndex))return missing('unsupported_lpt_conversion_burn');
      const eventIndex=exactEvent(receipt.logs,callTo,LPT_CONVERSION_EVENT,[wallet],[sent.raw]);
      if(eventIndex===null||eventIndex<=paid.logIndex)return missing('unsupported_lpt_conversion_event');
      return {...base,kind:'tln_lpt_redemption',reward:leg(paid),redeemed:leg(sent),rewardOriginStatus:'not_verified',
        proof:{contract:callTo,selector:'0x53556559',eventTopic:LPT_CONVERSION_EVENT,eventLogIndex:eventIndex,burnLogIndex:burns[0].logIndex,
          kind:'exact_tln_transfer_burn_and_lpt_payout'}};
    }
    // PCLP redemption uses a different wrapper and event order: payout first,
    // then matching TLN transfer and burn, followed by the wrapper event.
    if(callTo===CONVERSION_WRAPPER&&input.startsWith('0x220c70ad')){
      const sent=flows.find(t=>t.token===TLN&&t.from===wallet&&t.to===callTo&&t.raw>0n);
      const paid=flows.find(t=>t.token===LEGACY_PCLP&&t.from===callTo&&t.to===wallet&&t.raw>0n);
      if(!native||flows.length!==2||allTransfers.length!==3||!sent||!paid||sent.raw!==paid.raw||input!=='0x220c70ad'+encodeWord(sent.raw))
        return missing('unsupported_pclp_redemption_flows');
      const burns=allTransfers.filter(t=>t.token===TLN&&t.from===callTo&&t.to===ZERO&&t.raw===sent.raw);
      if(burns.length!==1||!(paid.logIndex<sent.logIndex&&sent.logIndex<burns[0].logIndex))return missing('unsupported_pclp_redemption_burn');
      const eventIndex=exactEvent(receipt.logs,callTo,PCLP_CONVERSION_EVENT,[wallet],[sent.raw]);
      if(eventIndex===null||eventIndex<=burns[0].logIndex)return missing('unsupported_pclp_redemption_event');
      return {...base,kind:'tln_pclp_redemption',reward:leg(paid),redeemed:leg(sent),rewardOriginStatus:'not_verified',
        proof:{contract:callTo,selector:'0x220c70ad',eventTopic:PCLP_CONVERSION_EVENT,eventLogIndex:eventIndex,burnLogIndex:burns[0].logIndex,
          kind:'exact_pclp_payout_and_tln_transfer_burn'}};
    }
    // Narrow observed addLiquidity(vUSD,VOW,...,wallet,deadline) path.
    // A mint alone is not proof of liquidity provision.
    if(callTo===LP_ROUTER&&input.startsWith('0xe8e33700')){
      const args=input.slice(10).match(/.{64}/g)??[];
      if(native||input.length!==522||args.length!==8||topicAddr('0x'+args[0])!==LP_VUSD||topicAddr('0x'+args[1])!==VOW||topicAddr('0x'+args[6])!==wallet)
        return missing('unsupported_lp_add_call');
      const a=flows.find(t=>t.token===LP_VUSD&&t.from===wallet&&t.to===LEGACY_PCLP&&t.raw>0n);
      const b=flows.find(t=>t.token===VOW&&t.from===wallet&&t.to===LEGACY_PCLP&&t.raw>0n);
      const mint=flows.find(t=>t.token===LEGACY_PCLP&&t.from===ZERO&&t.to===wallet&&t.raw>0n);
      const fee=flows.filter(t=>t.token===LP_VUSD&&t.from===wallet&&t.to===LP_VUSD_FEE&&t.raw>0n);
      if(!a||!b||!mint||fee.length>1||flows.length!==3+fee.length||
        !(a.logIndex<mint.logIndex&&b.logIndex<mint.logIndex)||
        a.raw<BigInt('0x'+args[4])||b.raw<BigInt('0x'+args[5])||
        a.raw+(fee[0]?.raw??0n)>BigInt('0x'+args[2])||b.raw>BigInt('0x'+args[3]))return missing('unsupported_lp_add_flows');
      const eventIndex=exactEvent(receipt.logs,LEGACY_PCLP,LP_MINT_EVENT,[callTo],[a.raw,b.raw]);
      if(eventIndex===null||eventIndex<=mint.logIndex)return missing('unsupported_lp_add_event');
      return {status:'not_claim',kind:'legacy_lp_liquidity_add',chain:'bsc',hash,block,received:leg(mint),
        deposits:[leg(a),leg(b)],relatedPayments:fee.map(leg),proof:{contract:callTo,selector:'0xe8e33700',eventTopic:LP_MINT_EVENT,eventLogIndex:eventIndex}};
    }
    if(callTo===REDEEM_PAYER){
      const burn=flows.find(t=>t.token===TLNX&&t.from===wallet&&t.to===ZERO&&t.raw>0n);
      const payout=flows.find(t=>t.token===VS&&t.from===REDEEM_PAYER&&t.to===wallet&&t.raw>0n);
      if(flows.length!==2||!burn||!payout||burn.raw!==payout.raw||burn.logIndex>=payout.logIndex)return missing('unsupported_redemption_flows');
      if(input!=='0x236e06f6'+encodeWord(TLNX)+encodeWord(burn.raw)+encodeWord(0))return missing('unsupported_redemption_call');
      const eventIndex=exactEvent(receipt.logs,REDEEM_PAYER,CONVERSION_EVENT,[TLNX,wallet],[burn.raw,payout.raw]);
      if(eventIndex===null||eventIndex<=payout.logIndex)return missing('unsupported_redemption_event');
      return {...base,kind:'tlnx_redemption',reward:leg(payout),redeemed:leg(burn),
        rewardOriginStatus:'not_verified',proof:{contract:callTo,selector:'0x236e06f6',eventTopic:CONVERSION_EVENT,eventLogIndex:eventIndex,
          kind:'direct_burn_and_voucher_payout'}};
    }
    if((callTo===YIELD_CONTRACT&&input==='0xe507a8a4')||
      (callTo===PLUS_DISTRIBUTOR&&input==='0x0e99f5e6'+encodeWord(wallet))){
      const mint=flows[0];
      if(flows.length!==1||mint.token!==PLUS||mint.from!==ZERO||mint.to!==wallet||mint.raw<=0n)return missing('unsupported_plus_mint_flows');
      const yieldClaim=callTo===YIELD_CONTRACT;
      const eventTopic=yieldClaim?YIELD_EVENT:BONUS_EVENT;
      const eventIndex=exactEvent(receipt.logs,callTo,eventTopic,[wallet],[mint.raw]);
      if(eventIndex===null||eventIndex<=mint.logIndex)return missing('unsupported_plus_payout_event');
      if(yieldClaim){
        const distributorIndex=exactEvent(receipt.logs,PLUS_DISTRIBUTOR,PLUS_MINT_EVENT,[wallet],[mint.raw]);
        if(distributorIndex===null||distributorIndex<=mint.logIndex||distributorIndex>=eventIndex)return missing('unsupported_plus_distributor_event');
      }
      return {...base,kind:yieldClaim?'tln_plus_yield_mint':'tln_plus_bonus_mint',reward:leg(mint),
        ...(yieldClaim?{lotAssignmentStatus:'not_verified'}:{}),
        proof:{contract:callTo,selector:input.slice(0,10),eventTopic,eventLogIndex:eventIndex,kind:'explicit_payout_event_and_exact_wallet_mint'}};
    }
    if(callTo===CONVERSION_WRAPPER&&input.startsWith('0x94b918de')){
      const direct=flows.find(t=>t.token===TLN&&t.from===wallet&&t.to===callTo&&t.raw>0n);
      if(direct){
        const paid=flows.find(t=>t.token===PLUS&&t.from===callTo&&t.to===wallet&&t.raw>0n);
        const burn=allTransfers.find(t=>t.token===TLN&&t.from===callTo&&t.to===ZERO&&t.raw===direct.raw);
        if(!native||!word(tx.blockHash)||norm(receipt.blockHash)!==norm(tx.blockHash)||receipt.logs.some(l=>norm(l.blockHash)!==norm(tx.blockHash))||
          !paid||!burn||flows.length!==2||allTransfers.length!==3||input!=='0x94b918de'+encodeWord(direct.raw))return missing('unsupported_direct_plus_conversion');
        const eventIndex=exactEvent(receipt.logs,callTo,WRAPPER_EVENT,[wallet],[paid.raw]);
        if(eventIndex===null)return missing('unsupported_direct_plus_event');
        const p={...base,kind:'tln_plus_redemption',reward:leg(paid),redeemed:leg(direct),rewardOriginStatus:'not_verified',
          proof:{contract:callTo,selector:'0x94b918de',eventTopic:WRAPPER_EVENT,eventLogIndex:eventIndex,burnLogIndex:burn.logIndex,kind:'exact_wrapper_tln_burn_and_plus_payout'}};
        verifiedNewRedemption(p);
        return p;
      }
      const sent=flows.find(t=>t.token===TLN&&t.from===wallet&&t.to===REDEEM_PAYER&&t.raw>0n);
      const paid=flows.find(t=>t.token===PLUS&&t.from===REDEEM_PAYER&&t.to===wallet&&t.raw>0n);
      if(!native||flows.length!==2||allTransfers.length!==3||!sent||!paid||sent.raw!==paid.raw||input!=='0x94b918de'+encodeWord(sent.raw))return missing('unsupported_tln_conversion_flows');
      const burns=allTransfers.filter(t=>t.token===TLN&&t.from===REDEEM_PAYER&&t.to===ZERO&&t.raw===sent.raw);
      if(burns.length!==1||!(sent.logIndex<burns[0].logIndex&&burns[0].logIndex<paid.logIndex))return missing('unsupported_tln_conversion_burn');
      const eventIndex=exactEvent(receipt.logs,REDEEM_PAYER,CONVERSION_EVENT,[TLN,wallet],[sent.raw,paid.raw]);
      const wrapperIndex=exactEvent(receipt.logs,CONVERSION_WRAPPER,WRAPPER_EVENT,[wallet],[paid.raw]);
      if(eventIndex===null||wrapperIndex===null||!(paid.logIndex<eventIndex&&eventIndex<wrapperIndex))return missing('unsupported_tln_conversion_event');
      // User-confirmed accounting rule: actual TLN redemption into TLN+ is
      // the claim; its received TLN+ is valued at this historical block.
      return {...base,kind:'tln_plus_redemption',reward:leg(paid),redeemed:leg(sent),rewardOriginStatus:'not_verified',
        proof:{contract:callTo,selector:'0x94b918de',eventTopic:CONVERSION_EVENT,eventLogIndex:eventIndex,
          wrapperEventTopic:WRAPPER_EVENT,wrapperEventLogIndex:wrapperIndex,burnLogIndex:burns[0].logIndex,
          kind:'exact_tln_burn_and_plus_payout'}};
    }
    if(callTo===GOLD_PROCESSOR&&['0xe669c73d','0xc50a74a6','0xfcc36b43'].includes(input.slice(0,10))){
      const incoming=flows.filter(t=>t.token===GOLD&&t.from===GOLD_PROCESSOR&&t.to===wallet&&t.raw>0n);
      const burns=flows.filter(t=>t.token===GOLD&&t.from===wallet&&t.to===ZERO&&t.raw>0n);
      const sum=rows=>rows.reduce((n,t)=>n+t.raw,0n);
      const otherGold=flows.filter(t=>t.token===GOLD&&!incoming.includes(t)&&!burns.includes(t));
      if(incoming.length!==1||!burns.length||otherGold.length||
        burns.some(t=>t.logIndex<=incoming[0].logIndex))return missing('unsupported_gold_processing_flows');
      // v$ may have been credited to a contract on behalf of the wallet.
      // Record only a wallet-beneficiary event, never a wallet payout or
      // valuation; its accounting/position semantics still require proof.
      const credits=[],usedMints=new Set();
      for(const l of receipt.logs.filter(l=>norm(l.address)===VOUCHER_CREDIT_CONTRACT&&norm(l.topics?.[0])===CREDIT_EVENT&&
        l.topics.length===2&&topicAddr(l.topics[1])===wallet&&/^0x[0-9a-f]{192}$/i.test(l.data)).sort((a,b)=>indexOf(a)-indexOf(b))){
        const raw=BigInt('0x'+l.data.slice(66,130));
        if(raw<=0n)continue;
        const mints=allTransfers.filter(t=>t.token===VS&&t.from===ZERO&&t.to===VOUCHER_CREDIT_CONTRACT&&
          t.raw===raw&&t.logIndex<indexOf(l)&&!usedMints.has(t.logIndex));
        if(mints.length!==1)continue;
        usedMints.add(mints[0].logIndex);
        credits.push({creditId:BigInt('0x'+l.data.slice(2,66)).toString(),raw:raw.toString(),eventLogIndex:indexOf(l),
          mintLogIndex:mints[0].logIndex,token:VS,recipient:VOUCHER_CREDIT_CONTRACT});
      }
      const netGold=sum(incoming)-sum(burns);
      return {status:'unverified',reason:netGold===0n?'gold_received_and_fully_burned_not_wallet_payout':'gold_processing_residual_not_proven_reward',
        kind:'tln_gold_processing',chain:'bsc',hash,block,
        goldReceived:incoming.map(leg),goldBurned:burns.map(leg),netGoldRaw:netGold.toString(),observedContractCreditEvents:credits,
        creditAccountingStatus:'unresolved',...(native?{nativeCallValue:{...native,role:'unclassified_native_call_value',accountingPolicy:'not_applied_to_unverified_processing'}}:{})};
    }
    if(native)return missing('unsupported_native_value');
    if(flows.length!==1||flows[0].token!==PLUS||flows[0].from!==callTo||flows[0].to!==wallet||flows[0].raw<=0n)return missing('unsupported_plus_flows');
    const verdict=core?.verifiedDirectStakingClaim({wallet,hash,receipt:receiptEvidence,lots,stakingContracts});
    const t=flows[0];
    if(!verdict||verdict.hash!==hash||verdict.token!==PLUS||verdict.calledContract!==callTo||
       verdict.amountRaw!==t.raw.toString()||verdict.logIndex!==t.logIndex||!word(verdict.lotStakeTx))return missing('direct_staking_proof');
    return {...base,kind:'tln_plus_direct_staking_claim',reward:leg(t),proof:{contract:callTo,selector:input.slice(0,10),lotStakeTx:verdict.lotStakeTx,kind:verdict.proof}};
  }catch{return missing('invalid_evidence');}
}

// 20.21: evidence inventory, not a new reward classifier. Every relevant
// wallet flow is retained with exact raw amount and receipt identity. Only the
// already proven narrow payout/redemption rules may assign a payment role.
const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
const REWARD_TOKENS=new Set([TLN,PLUS,GOLD,TLNX,LEGACY_LPT,LEGACY_PCLP,OTHER_PCLP]);
export function reviewClaimPayments({wallet,tx,receipt,claim}){
  wallet=norm(wallet);
  const hash=norm(tx?.hash);
  if(!addr(wallet)||!word(hash)||norm(receipt?.transactionHash)!==hash||receipt?.status!=='0x1'||
    !Array.isArray(receipt.logs)||receipt.logs.length>1000)return missing('payment_receipt_scope');
  try{
    const block=Number(BigInt(tx.blockNumber));
    if(!Number.isSafeInteger(block)||block<1||BigInt(receipt.blockNumber)!==BigInt(block))return missing('payment_block');
    const flows=[],indexes=new Set();
    for(const l of receipt.logs){
      if(l.removed===true||norm(l.transactionHash)!==hash||BigInt(l.blockNumber)!==BigInt(block))return missing('payment_log_scope');
      const index=Number(BigInt(l.logIndex));
      if(!Number.isSafeInteger(index)||index<0||indexes.has(index))return missing('payment_log_index');
      indexes.add(index);
      if(norm(l.topics?.[0])!==TRANSFER)continue;
      // ERC721 uses the same topic but four topics and an empty data field.
      // Do not silently treat other shapes as ERC20 amounts.
      if(l.topics.length===4&&norm(l.data)==='0x')continue;
      if(l.topics.length!==3||!word(l.data)||!topicAddr(l.topics[1])||!topicAddr(l.topics[2])||!addr(l.address))return missing('payment_transfer_shape');
      const from=topicAddr(l.topics[1]),to=topicAddr(l.topics[2]),raw=BigInt(l.data);
      if(raw===0n||from===to||(from!==wallet&&to!==wallet))continue;
      flows.push({token:norm(l.address),from,to,raw:raw.toString(),logIndex:index,block,direction:from===wallet?'out':'in'});
    }
    if(!flows.some(f=>REWARD_TOKENS.has(f.token)&&(f.direction==='in'||[TLN,TLNX].includes(f.token))))return null;
    const proven=claim?.status==='proven'&&claim.hash===hash&&claim.block===block&&claim.chain==='bsc'&&norm(tx.from)===wallet;
    const nonClaim=claim?.status==='not_claim'&&['tln_to_plus_conversion','tln_to_lpt_conversion','legacy_lp_liquidity_add'].includes(claim.kind)&&claim.hash===hash&&claim.block===block&&claim.chain==='bsc'&&norm(tx.from)===wallet;
    const same=(leg,f)=>leg?.token===f.token&&leg?.raw===f.raw&&leg?.logIndex===f.logIndex;
    const outgoing=flows.filter(f=>f.direction==='out').map(f=>{
      let role='unclassified';
      if(proven&&claim.kind==='cave_gold_payout'&&f.token===VOW&&f.to===FEE&&claim.fees?.some(leg=>same(leg,f)))role='claim_fee';
      if(proven&&mixedStakeReward(claim)&&verifiedMixedStakeReward(claim)){
        if(same(claim.stakePrincipal.payment,f)&&f.to===claim.stakePrincipal.paymentRecipient)role='stake_principal_payment';
        if(same(claim.stakePrincipal.staked,f)&&f.to===STAKE_POOL)role='stake_principal_lp';
      }
      if(proven&&claim.kind==='tlnx_redemption'&&f.token===TLNX&&f.to===ZERO&&same(claim.redeemed,f))role='redemption_burn';
      if(proven&&claim.kind==='tln_lpt_redemption'&&f.token===TLN&&f.to===LPT_CONVERTER&&same(claim.redeemed,f))role='redemption_input';
      if(proven&&claim.kind==='tln_pclp_redemption'&&f.token===TLN&&f.to===CONVERSION_WRAPPER&&same(claim.redeemed,f))role='redemption_input';
      if(proven&&claim.kind==='tln_plus_redemption'&&f.token===TLN&&f.to===(directPlusRedemption(claim)?CONVERSION_WRAPPER:REDEEM_PAYER)&&same(claim.redeemed,f))role='redemption_input';
      if(proven&&isVusdRedemption(claim)&&verifiedNewRedemption(claim)){
        if(f.to===claim.proof.contract&&same(claim.redeemed,f))role='redemption_input';
        if(f.to===claim.proof.contract&&claim.collateralDeposits?.some(l=>same(l,f)))role='collateral_deposit';
      }
      if(nonClaim&&same(claim.converted,f))role='conversion_input';
      if(nonClaim&&claim.kind==='legacy_lp_liquidity_add'&&claim.deposits?.some(l=>same(l,f)))role='liquidity_input';
      if(nonClaim&&claim.kind==='legacy_lp_liquidity_add'&&claim.relatedPayments?.some(l=>same(l,f)))role='liquidity_related_transfer';
      return {...f,role};
    });
    const nativeRaw=norm(tx.from)===wallet&&/^0x[0-9a-f]+$/.test(norm(tx.value))?BigInt(tx.value).toString():null;
    let caveNativeMatches=true;
    if(proven&&claim.kind==='cave_gold_payout'&&nativeRaw!=='0'){
      try{
        const n=verifiedNativeCallValue(claim);
        caveNativeMatches=!!n&&n.payer===wallet&&n.recipient===norm(tx.to)&&norm(tx.input).slice(0,10)==='0xdb3367ed';
      }catch{caveNativeMatches=false;}
    }
    const nativeUnderGas=!!(caveNativeMatches&&nativeRaw&&nativeRaw!=='0'&&(proven||
      (claim?.status==='not_claim'&&claim.kind==='tln_to_plus_conversion'&&claim.hash===hash&&claim.block===block&&claim.chain==='bsc'))&&
      claim.nativeCallValue?.raw===nativeRaw&&claim.nativeCallValue?.role==='gas_grouped_call_value');
    const mixed=proven&&mixedStakeReward(claim)&&verifiedMixedStakeReward(claim)&&nativeRaw===claim.observedMixedNativeValueRaw;
    return {status:'observed',hash,block,contract:addr(tx.to)?norm(tx.to):null,
      selector:/^0x[0-9a-f]{8}/.test(norm(tx.input))?norm(tx.input).slice(0,10):null,
      incoming:flows.filter(f=>f.direction==='in'),outgoing,
      nativeValueRaw:nativeRaw,nativeValueRole:mixed?'mixed_transaction_unallocated':nativeUnderGas?'gas_grouped_call_value':nativeRaw==='0'?'none':'unclassified',unclassifiedOutgoing:outgoing.filter(f=>f.role==='unclassified').length,
      collateralStatus:mixed&&outgoing.every(f=>f.role!=='unclassified')?'mixed_transaction_principal_separated':outgoing.some(f=>f.role==='unclassified')||(nativeRaw!=='0'&&!nativeUnderGas)?'unresolved':proven&&isVusdRedemption(claim)&&claim.collateralDeposits?.length?'proven_deposit':'no_additional_transfer_observed',
      claimStatus:proven?(deferredLegacyTln(claim)?'deferred_tln':'proven'):nonClaim?'not_claim':'not_proven'};
  }catch{return missing('payment_invalid_evidence');}
}
