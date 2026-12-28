const OPTIONS='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd';
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
const GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
const ZERO='0x'+'0'.repeat(40);
const FUND='0x28f21ab6bfe5267031f4c540f8db085e26dca031';
const FEE='0xeed7a67c139bbdd58f2b9b1354ac366b419985ea';
const address=x=>/^0x[0-9a-f]{40}$/.test(x);
const EXT_PROCESSOR='0x68e8e7d410997d3febcaab59f0ada250ca86c40f',EXT_RESERVE='0x26365f9ad9fe1db32f91686eaa596dafb96f62bc';
// BEGIN generated Extended validator
const extRaw=x=>typeof x==='string'&&/^[1-9][0-9]{0,77}$/.test(x);
const extId=x=>extRaw(x)&&Number.isSafeInteger(Number(x));
const extIdx=x=>Number.isSafeInteger(x)&&x>=0;
function validOptionExtended(p,e){
  if(!e||!p||p.status!=='verified'||!Array.isArray(p.openings)||!Array.isArray(p.repayments)||
    !p.openings.some(o=>o.rawType==='5')||['wallet','tx','block','blockHash','date'].some(k=>p[k]!==e[k])||
    !['0xfcc36b43','0xe669c73d'].includes(e.selector)||!Array.isArray(e.links))return false;
  if(e.status==='unresolved')return e.links.length===0;
  if(e.status!=='verified'||e.links.length!==1||p.openings.length!==1||p.repayments.length!==0)return false;
  const l=e.links[0],o=p.openings[0];
  if(!l||o.rawType!=='5'||o.burnToken!==GOLD||o.mintRecipient!==OPTIONS||o.mintRaw!==o.raw||
     o.walletCreditRaw!=='0'||o.walletDebitRaw!=='0'||!extId(l.oldId)||!extId(l.newId)||l.newId!==o.creditId||
     l.newAmountRaw!==o.raw||l.goldRaw!==o.burnRaw||!extRaw(l.oldCollateralRaw)||!address(l.oldCollateralRecipient)||
     ![l.oldCollateralLogIndex,l.oldEventLogIndex,l.goldInLogIndex,o.burnLogIndex,o.mintLogIndex,l.creditLogIndex,o.eventLogIndex].every(extIdx)||
     !(l.oldCollateralLogIndex<l.oldEventLogIndex&&l.oldEventLogIndex<l.goldInLogIndex&&l.goldInLogIndex<o.burnLogIndex&&o.burnLogIndex<o.mintLogIndex&&o.mintLogIndex<l.creditLogIndex&&l.creditLogIndex<o.eventLogIndex))return false;
  return e.selector==='0xfcc36b43'?l.oldContract===OPTIONS&&l.oldId!==l.newId&&l.oldCollateralRecipient===EXT_RESERVE
    :l.oldContract===FUND&&l.oldCollateralRecipient!==ZERO&&l.oldCollateralRecipient!==p.wallet&&address(l.oldCollateralRecipient)&&
      (l.legacyRecipient===ZERO?l.oldCollateralRecipient===FEE:l.legacyRecipient===l.oldCollateralRecipient);
}
// END generated Extended validator
// BEGIN generated Original validator
function validLegacyOpening(o){
  if(!o||o.openingContract!==FUND||o.rawType!=='0'||o.burnToken!==PLUS|| (o.legacyNativeValueRaw===undefined?o.legacyInputAddress!==undefined:o.legacyNativeValueRaw!=='1000000000000000'||![ZERO,PLUS].includes(o.legacyInputAddress)||o.legacyEventAddress!==ZERO))return false;
  const positive=x=>typeof x==='string'&&/^[1-9][0-9]{0,77}$/.test(x);
  const ix=x=>Number.isSafeInteger(x)&&x>=0;
  if(!['creditId','raw','burnRaw','legacyWalletTransferRaw','legacyCollateralRaw','legacyWithheldRaw'].every(k=>positive(o[k]))||
    !Number.isSafeInteger(Number(o.creditId))||!/^0x[0-9a-f]{40}$/.test(o.legacyEventAddress??'')||
    !['burnLogIndex','legacyCollateralLogIndex','legacyWalletTransferLogIndex','eventLogIndex'].every(k=>ix(o[k])))return false;
  const nominal=BigInt(o.raw),paid=BigInt(o.legacyWalletTransferRaw);
  return o.raw===o.burnRaw&&paid===nominal*82n/100n&&BigInt(o.legacyWithheldRaw)===nominal-paid&&
    o.walletCreditRaw===o.legacyWalletTransferRaw&&o.walletDebitRaw==='0'&&o.mintRaw==='0'&&o.mintRecipient===null&&o.mintLogIndex===null&&
    o.observedVowToOptionsRaw==='0'&&o.contractTransferRaw===undefined&&o.upfrontFeeRaw===undefined&&
    o.burnLogIndex<o.legacyCollateralLogIndex&&o.legacyCollateralLogIndex<o.legacyWalletTransferLogIndex&&o.legacyWalletTransferLogIndex<o.eventLogIndex;
}
// END generated Original validator
// Reuse wallet-private auth and encryption scope, no provider calls.
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const failed=(status,code=503)=>({status,code});
export async function readOwnTlnOptions({service,userId,walletId,decryptAddress}){
 if(!uuid(userId)||!uuid(walletId))return failed('invalid_wallet_id',400);
 try{
  const {data:w,error}=await service.from('wallets').select('id,user_id,is_own_wallet,encryption_version,key_version,evm_address_ciphertext').eq('user_id',userId).eq('id',walletId).maybeSingle();
  if(error)return failed('wallet_unavailable');
  if(!w||w.id!==walletId||w.user_id!==userId||w.is_own_wallet===false)return failed('wallet_not_available',404);
  if(w.encryption_version!==1||w.key_version!==1||typeof w.evm_address_ciphertext!=='string'||!w.evm_address_ciphertext)return failed('wallet_unavailable');
  const wallet=await decryptAddress(w);
  if(!addr(wallet))return failed('wallet_unavailable');
  const {data:d,error:e}=await service.rpc('wallettracking_tln_options_sources_10110',{p_user_id:userId,p_wallet_id:walletId,p_ciphertext:w.evm_address_ciphertext,p_wallet_address:wallet});
  if(e||d?.user_id!==userId||d.wallet_id!==walletId||d.wallet!==wallet||d.historyComplete!==false||
    !Number.isSafeInteger(d.candidates)||!Number.isSafeInteger(d.reviewed)||d.candidates<0||d.reviewed<0||d.reviewed>d.candidates||
    !Array.isArray(d.proofs)||d.proofs.length>5000)return failed('option_sources_unavailable');
  const seen=new Set(),proofs=[];
  const raw=x=>typeof x==='string'&&/^(0|[1-9][0-9]{0,77})$/.test(x);
  const idx=x=>Number.isSafeInteger(x)&&x>=0;
  const id=x=>raw(x)&&x!=='0'&&Number.isSafeInteger(Number(x));
  const fields=(o,keys)=>Object.fromEntries(keys.map(k=>[k,o[k]]));
  for(const p of d.proofs){
   if(p.wallet!==wallet||!hash(p.tx)||!hash(p.blockHash)||!Number.isSafeInteger(p.block)||p.block<1||!Number.isFinite(Date.parse(p.date))||
     seen.has(p.tx)||!['verified','not_option','unresolved'].includes(p.status)||!Array.isArray(p.openings)||!Array.isArray(p.repayments)||
     p.openings.length+p.repayments.length>2000||(p.status==='verified')!==(p.openings.length+p.repayments.length>0))return failed('option_proof_invalid');
   if(['10115','10116'].includes(p.parserVersion)&&(p.repayments.length!==0||p.status==='verified'&&p.openings.length!==1||p.status==='not_option'))return failed('option_proof_invalid');
   seen.add(p.tx);
   const validFlow=o=>{
     if(o.openingContract!==undefined)return (p.parserVersion==='10115'&&o.legacyNativeValueRaw===undefined||p.parserVersion==='10116'&&o.legacyNativeValueRaw==='1000000000000000')&&p.openings.length===1&&p.repayments.length===0&&validLegacyOpening(o);
     if(['10115','10116'].includes(p.parserVersion))return false;
     if(o.contractTransferRaw===undefined)return addr(o.mintRecipient)&&idx(o.mintLogIndex)&&o.mintRaw!=='0';
     if(!raw(o.contractTransferRaw)||o.contractTransferRaw==='0'||o.contractTransferRaw!==o.raw||
       o.mintRaw!=='0'||o.mintRecipient!==null||o.mintLogIndex!==null||
       o.contractTransferFrom!=='0x28f21ab6bfe5267031f4c540f8db085e26dca031'||
       !idx(o.contractTransferLogIndex)||!idx(o.contractTransferEventLogIndex)||
       !(o.burnLogIndex<o.contractTransferLogIndex&&o.contractTransferLogIndex<o.contractTransferEventLogIndex&&o.contractTransferEventLogIndex<o.eventLogIndex)||
       o.burnToken!=='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'||o.walletCreditRaw!=='0'||!raw(o.upfrontFeeRaw)||o.walletDebitRaw!==o.upfrontFeeRaw)return false;
     const nominal=BigInt(o.raw),burn=BigInt(o.burnRaw),fee=BigInt(o.upfrontFeeRaw);
     return o.rawType==='1'?burn*2n===nominal&&fee*100n===nominal*18n&&
       o.upfrontFeeRecipient==='0xeed7a67c139bbdd58f2b9b1354ac366b419985ea'&&idx(o.upfrontFeeLogIndex)&&o.upfrontFeeLogIndex>o.contractTransferEventLogIndex&&o.upfrontFeeLogIndex<o.eventLogIndex
      :o.rawType==='2'&&burn===nominal*4n&&fee===0n&&o.upfrontFeeLogIndex===null&&o.upfrontFeeRecipient===null;
   };
   if(p.openings.some(o=>!id(o.creditId)||!['0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5'].includes(o.burnToken)||
       !['raw','rawType','burnRaw','mintRaw','observedVowToOptionsRaw','walletCreditRaw','walletDebitRaw'].every(k=>raw(o[k]))||
       !['eventLogIndex','burnLogIndex'].every(k=>idx(o[k]))||o.burnRaw==='0'||o.raw==='0'||!validFlow(o))||
      p.repayments.some(o=>!id(o.creditId)||!['principalRaw','paidRaw','vowReleasedRaw'].every(k=>raw(o[k]))||
      o.principalRaw==='0'||o.paidRaw==='0'||!idx(o.eventLogIndex)||!idx(o.paidLogIndex)))return failed('option_proof_invalid');
   if(p.extended10112!==undefined&&!validOptionExtended(p,p.extended10112))return failed('option_extended_invalid');
   proofs.push({...fields(p,['wallet','tx','block','blockHash','date','status','parserVersion']),
      openings:p.openings.map(o=>fields(o,['creditId','raw','rawType','eventLogIndex','burnToken','burnRaw','burnLogIndex','mintLogIndex','mintRecipient','mintRaw','observedVowToOptionsRaw','walletCreditRaw','walletDebitRaw','contractTransferRaw','contractTransferLogIndex','contractTransferFrom','contractTransferEventLogIndex','upfrontFeeRaw','upfrontFeeLogIndex','upfrontFeeRecipient',...(o.openingContract===FUND?['openingContract','legacyWalletTransferRaw','legacyWalletTransferLogIndex','legacyCollateralRaw','legacyCollateralLogIndex','legacyWithheldRaw','legacyEventAddress','legacyNativeValueRaw','legacyInputAddress']:[])])),
      repayments:p.repayments.map(o=>fields(o,['creditId','principalRaw','paidRaw','vowReleasedRaw','eventLogIndex','paidLogIndex'])),...(p.extended10112?{extended10112:p.extended10112}:{})});
  }
  return {status:'projected',code:200,data:{userId,walletId,wallet,historyComplete:false,candidates:d.candidates,reviewed:d.reviewed,proofs}};
 }catch{return failed('option_sources_unavailable');}
}
