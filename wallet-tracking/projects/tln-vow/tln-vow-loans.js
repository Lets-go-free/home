/* TLN/VOW Loans central engine · Phase 7.29 · 04.10.2026 03:53:51 CEST · Normaler Tab lädt inkrementell/Lifecycle automatisch; manueller Voll-Neulauf bleibt eindeutig Admin-Retry. Build 20261004-035351 */
/* TLN/VOW Loans central engine · Phase 6.62 · 28.09.2026 13:35:30 CEST · Force-Refresh-Button nur Admin; normaler Tab-Ladevorgang bleibt inkrementell. Build 20260928-133530 */
(function(global){
'use strict';
// BEGIN generated Options core (option-receipt-10110.mjs)
const OPTIONS='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd';
const GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
const VUSD='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const ZERO='0x'+'0'.repeat(40);
const OPEN='0x10cebb184e9ed518f9b6155f4844e0b5057695ca0ad20470253cab1ea916de2c';
const FUND='0x28f21ab6bfe5267031f4c540f8db085e26dca031';
const FEE='0xeed7a67c139bbdd58f2b9b1354ac366b419985ea';
const FUND_EVENT='0x8c773b6000b20307e3da5e144d9c730c4a79fb1512bfa18cfee722a332b0dc94';
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const LEGACY_COLLATERAL=new Set(['0xf343195dfe90059ed9124620ac6f274e48788881','0x19b3f588bdc9a6f9ecb8255919b02f9adf053363','0x76a6047586084d9ec069d2fcfe53b571f73946f5']);
const lower=x=>String(x??'').toLowerCase();
const address=x=>/^0x[0-9a-f]{40}$/.test(x);
const word=x=>/^0x[0-9a-f]{64}$/.test(lower(x));
const topicAddr=x=>word(x)&&lower(x).slice(2,26)==='0'.repeat(24)?'0x'+lower(x).slice(-40):null;
const logIndex=x=>{const n=Number(BigInt(x));if(!Number.isSafeInteger(n)||n<0)throw Error('Ungültiger Log-Index');return n;};
// Pair each Options event with its own burn and mint in receipt order. No
// aggregate max(), proportional splitting or inference from another position.
function pairOptionEvents(wallet,transfers,events,funds=[]){
  wallet=lower(wallet);
  if(!address(wallet))throw Error('Ungültiges Wallet');
  const seen=new Set(),ids=new Set(),out=[];
  const indexed=transfers.map(t=>({...t,logIndex:logIndex(t.logIndex),raw:BigInt(t.raw??t.amountRaw??t.valueRaw)}));
  for(const t of indexed){
    if(seen.has(t.logIndex)||t.raw<0n)throw Error('Doppelte Transfer-Identität');
    seen.add(t.logIndex);
  }
  let boundary=-1;
  for(const e of [...events].sort((a,b)=>a.eventLogIndex-b.eventLogIndex)){
    const idx=logIndex(e.eventLogIndex),id=String(e.creditId),raw=BigInt(e.raw);
    if(!/^[1-9][0-9]{0,15}$/.test(id)||!Number.isSafeInteger(Number(id))||raw<=0n||
       ids.has(id)||seen.has(idx)||(e.token??VUSD)!==VUSD||(e.recipient??OPTIONS)!==OPTIONS||idx<=boundary)throw Error('Widersprüchliche Options-Identität');
    ids.add(id);seen.add(idx);
    const section=indexed.filter(t=>t.logIndex>boundary&&t.logIndex<idx);
    const burns=section.filter(t=>[GOLD,PLUS].includes(t.token)&&t.from===wallet&&t.to===ZERO&&t.raw>0n);
    const mints=section.filter(t=>t.token===VUSD&&t.from===ZERO&&[OPTIONS,wallet].includes(t.to)&&t.raw>0n);
    const routes=section.filter(t=>t.token===VUSD&&t.from===FUND&&t.to===OPTIONS&&t.raw>0n);
    const fundEvents=funds.filter(f=>f.logIndex>boundary&&f.logIndex<idx);
    const walletCredits=section.filter(t=>t.token===VUSD&&t.to===wallet&&[ZERO,OPTIONS].includes(t.from));
    const walletDebits=section.filter(t=>t.token===VUSD&&t.from===wallet&&t.to===OPTIONS);
    const collateral=section.filter(t=>t.token===VOW&&t.from===wallet&&t.to===OPTIONS&&t.raw>0n);
    if(burns.length!==1)throw Error('Options-Burn nicht eindeutig');
    const burn=burns[0],type=String(e.rawType);
    let flow,fee=null;
    if(routes.length||fundEvents.length){
      // Contract funding is not a mint. Require the exact funding transfer, matching
      // event, recipient, beneficiary, amount, sequence and known TLN+ type.
      const f=fundEvents[0],t=routes[0];
      const walletFlows=section.filter(t=>t.token===VUSD&&(t.from===wallet||t.to===wallet));
      if(mints.length||routes.length!==1||fundEvents.length!==1||!f||!t||
         f.wallet!==wallet||f.recipient!==OPTIONS||f.raw!==raw||t.raw!==raw||
         !(burn.logIndex<t.logIndex&&t.logIndex<f.logIndex&&f.logIndex<idx)||
         burn.token!==PLUS||e.mintLogIndex!=null||
         !((type==='1'&&burn.raw*2n===raw)||(type==='2'&&burn.raw===raw*4n)))throw Error('Options-Contract-Transfer nicht eindeutig');
      if(type==='1'){
        fee=walletFlows[0];
        if(walletFlows.length!==1||fee.from!==wallet||fee.to!==FEE||fee.raw*100n!==raw*18n||
           fee.logIndex<=f.logIndex||fee.logIndex>=idx)throw Error('Options-Vorauszahlung nicht eindeutig');
      }else if(walletFlows.length)throw Error('Unerwarteter Wallet-Fluss');
      flow={mintLogIndex:null,mintRecipient:null,mintRaw:'0',contractTransferRaw:String(t.raw),
        contractTransferLogIndex:t.logIndex,contractTransferFrom:FUND,contractTransferEventLogIndex:f.logIndex,
        upfrontFeeRaw:String(fee?.raw??0n),upfrontFeeLogIndex:fee?.logIndex??null,upfrontFeeRecipient:fee?FEE:null};
    }else{
      // Legacy upfront interest: actual 82% mint, separate from the nominal event amount.
      const reduced=mints.length===1&&['0','1'].includes(type)&&mints[0].raw===raw*82n/100n;
      if(mints.length!==1||(!reduced&&mints[0].raw!==raw)||burn.logIndex>=mints[0].logIndex||
         (e.mintLogIndex!=null&&mints[0].logIndex!==logIndex(e.mintLogIndex)))throw Error('Options-Burn und Mint nicht eindeutig zugeordnet');
      flow={mintLogIndex:mints[0].logIndex,mintRecipient:mints[0].to,mintRaw:String(mints[0].raw)};
    }
    out.push({...e,creditId:id,raw:raw.toString(),eventLogIndex:idx,
      burnToken:burn.token,burnRaw:burn.raw.toString(),burnLogIndex:burn.logIndex,...flow,
      observedVowToOptionsRaw:collateral.reduce((n,t)=>n+t.raw,0n).toString(),
      walletCreditRaw:walletCredits.reduce((n,t)=>n+t.raw,0n).toString(),
      walletDebitRaw:(walletDebits.reduce((n,t)=>n+t.raw,0n)+(fee?.raw??0n)).toString()});
    boundary=idx;
  }
  return out;
}
function optionReceipt(wallet,hash,receipt){
  wallet=lower(wallet);hash=lower(hash);
  if(!word(hash)||!address(wallet)||receipt?.status!=='0x1'||lower(receipt.transactionHash)!==hash||!Array.isArray(receipt.logs))throw Error('Options-Receipt nicht bestätigt');
  if(LEGACY_COLLATERAL.has(lower(receipt.to)))return [];
  const block=BigInt(receipt.blockNumber),events=[],transfers=[],funds=[],seen=new Set();
  for(const l of receipt.logs){
    const idx=logIndex(l.logIndex),contract=lower(l.address),topic=lower(l.topics?.[0]);
    if(l.removed===true||lower(l.transactionHash)!==hash||BigInt(l.blockNumber)!==block||seen.has(idx))throw Error('Widersprüchlicher Receipt-Log');
    seen.add(idx);
    if(LEGACY_COLLATERAL.has(contract))return [];
    if(contract===OPTIONS&&topic===OPEN){
      if(l.topics.length!==2||!topicAddr(l.topics[1])||!/^0x[0-9a-f]{192}$/.test(lower(l.data)))throw Error('Ungültiges Options-Event');
      if(topicAddr(l.topics[1])!==wallet)continue;
      const words=lower(l.data).slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x));
      events.push({creditId:String(words[0]),raw:String(words[1]),rawType:String(words[2]),eventLogIndex:idx,recipient:OPTIONS});
    }
    if(contract===FUND&&topic===FUND_EVENT){
      if(l.topics.length!==1||!/^0x[0-9a-f]{192}$/.test(lower(l.data)))throw Error('Ungültiges Options-Funding-Event');
      const [recipient,raw,beneficiary]=lower(l.data).slice(2).match(/.{64}/g).map(x=>'0x'+x);
      if(!topicAddr(recipient)||!topicAddr(beneficiary))throw Error('Ungültige Funding-Adresse');
      funds.push({logIndex:idx,recipient:topicAddr(recipient),raw:BigInt(raw),wallet:topicAddr(beneficiary)});
    }
    if(topic!==TRANSFER)continue;
    // ERC721 transfers and unrelated contracts are irrelevant.
    if(![PLUS,GOLD,VUSD,VOW].includes(contract))continue;
    if(l.topics.length!==3||!word(l.data)||!topicAddr(l.topics[1])||!topicAddr(l.topics[2]))throw Error('Ungültiger Token-Transfer');
    transfers.push({token:contract,from:topicAddr(l.topics[1]),to:topicAddr(l.topics[2]),raw:BigInt(l.data).toString(),logIndex:idx});
  }
  if(funds.length&&(lower(receipt.to)!==OPTIONS||lower(receipt.from)!==wallet))throw Error("Options-Funding Scope");
  return pairOptionEvents(wallet,transfers,events,funds);
}
const REPAY='0x702d8dab7fa48802b56e7047ccf8a2ff71842f9c39c22a64cb1da40d913a9c23';

function optionCandidate(event){
  const token=lower(event?.rawContract?.address),to=lower(event?.to),from=lower(event?.from);
  return event?._direction!=='in'&&address(from)&&from!==ZERO&&
    (([PLUS,GOLD].includes(token)&&to===ZERO)||(token===VUSD&&to===OPTIONS));
}
function optionRepayReceipt(wallet,hash,receipt,repayTopic=REPAY){
  const w=lower(wallet), tx=lower(hash), block=BigInt(receipt.blockNumber);
  if(!address(w)||!word(tx)||receipt.status!=='0x1'||lower(receipt.transactionHash)!==tx||!Array.isArray(receipt.logs))throw Error('invalid_repayment_receipt');
  const seen=new Set(),used=new Set(),rows=[];
  for(const l of receipt.logs){
    const i=logIndex(l.logIndex);
    if(l.removed===true||lower(l.transactionHash)!==tx||BigInt(l.blockNumber)!==block||seen.has(i))throw Error('invalid_repayment_log');
    seen.add(i);
  }
  let boundary=-1;
  const logs=receipt.logs.filter(l=>lower(l.address)===OPTIONS&&lower(l.topics?.[0])===repayTopic&&topicAddr(l.topics?.[1])===w).sort((a,b)=>logIndex(a.logIndex)-logIndex(b.logIndex));
  for(const l of logs){
    const idx=logIndex(l.logIndex);
    if(l.topics.length!==2||!/^0x[0-9a-f]{192}$/.test(lower(l.data)))throw Error('invalid_repayment_event');
    const [id,principal,release]=lower(l.data).slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x));
    if(id<=0n||id>BigInt(Number.MAX_SAFE_INTEGER)||principal<=0n||used.has(String(id)))throw Error('invalid_repayment_identity');
    used.add(String(id));
    const paid=receipt.logs.filter(t=>logIndex(t.logIndex)>boundary&&logIndex(t.logIndex)<idx&&lower(t.address)===VUSD&&lower(t.topics?.[0])===TRANSFER&&t.topics.length===3&&topicAddr(t.topics[1])===w&&topicAddr(t.topics[2])===OPTIONS&&word(t.data));
    if(paid.length!==1||BigInt(paid[0].data)<=0n)throw Error('unmatched_repayment_transfer');
    rows.push({creditId:String(id),principalRaw:String(principal),paidRaw:String(BigInt(paid[0].data)),vowReleasedRaw:String(release),eventLogIndex:idx,paidLogIndex:logIndex(paid[0].logIndex)});
    boundary=idx;
  }
  return rows;
}
// 10.115: original FUND loan; a transfer to the wallet, NOT a mint.
const LEGACY_OPEN='0x346e09a2b7929eb0ce0dcb6e25d2e323cfdd4f35e61323a6ae6a1e9a18e066be';
const LEGACY_SELECTOR='0x66dfbfb4';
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
function legacyOpeningProof(wallet,event,pair){
  const tx=pair.tx,r=pair.receipt,hash=event.hash,block=event.block;
  const check=b=>{if(!b)throw Error('legacy_opening_incomplete');};
  const input=lower(tx?.input);
  check(/^0x66dfbfb4[0-9a-f]{128}$/.test(input)&&lower(tx.from)===wallet&&lower(tx.to)===FUND&&
    lower(r.from)===wallet&&lower(r.to)===FUND&&lower(tx.hash)===hash&&lower(r.transactionHash)===hash&&
    [0n,1000000000000000n].includes(BigInt(tx.value))&&r.status==='0x1'&&Number(BigInt(tx.blockNumber))===block&&Number(BigInt(r.blockNumber))===block&&
    lower(tx.blockHash)===pair.blockHash&&lower(r.blockHash)===pair.blockHash&&Array.isArray(r.logs)&&r.logs.length===4);
  const [burn,collateral,payout,opening]=r.logs;
  let previous=-1;
  for(const l of r.logs){
    const i=logIndex(l.logIndex);
    check(i>previous&&l.removed===false&&lower(l.transactionHash)===hash&&Number(BigInt(l.blockNumber))===block&&lower(l.blockHash)===pair.blockHash);
    previous=i;
  }
  const transfer=(l,token,from,to)=>{
    check(lower(l.address)===token&&l.topics?.length===3&&lower(l.topics[0])===TRANSFER&&topicAddr(l.topics[1])===from&&topicAddr(l.topics[2])===to&&word(l.data));
    return BigInt(l.data);
  };
  const principal=transfer(burn,PLUS,wallet,ZERO),vow=transfer(collateral,VOW,wallet,FUND),received=transfer(payout,VUSD,FUND,wallet);
  const recipient=topicAddr('0x'+input.slice(74)),eventAddress=topicAddr(opening.topics?.[2]),native=BigInt(tx.value);
  check(principal===BigInt('0x'+input.slice(10,74))&&principal>0n&&recipient!==null&&lower(opening.address)===FUND&&
    opening.topics?.length===3&&lower(opening.topics[0])===LEGACY_OPEN&&topicAddr(opening.topics[1])===wallet&&(native===0n?eventAddress===recipient:[ZERO,PLUS].includes(recipient)&&eventAddress===ZERO)&&
    /^0x[0-9a-f]{192}$/.test(lower(opening.data)));
  const [id,paid,security]=lower(opening.data).slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x));
  check(paid===received&&security===vow);
  const o={openingContract:FUND,creditId:String(id),raw:String(principal),rawType:'0',eventLogIndex:logIndex(opening.logIndex),
    burnToken:PLUS,burnRaw:String(principal),burnLogIndex:logIndex(burn.logIndex),mintRaw:'0',mintRecipient:null,mintLogIndex:null,
    observedVowToOptionsRaw:'0',walletCreditRaw:String(received),walletDebitRaw:'0',legacyWalletTransferRaw:String(received),
    legacyWalletTransferLogIndex:logIndex(payout.logIndex),legacyCollateralRaw:String(vow),legacyCollateralLogIndex:logIndex(collateral.logIndex),
    legacyWithheldRaw:String(principal-received),legacyEventAddress:eventAddress,...(native===1000000000000000n?{legacyNativeValueRaw:'1000000000000000',legacyInputAddress:recipient}:{})};
  check(validLegacyOpening(o));return o;
}

function optionProof(wallet,event,pair){
  const r=pair.receipt,tx=event.hash,block=event.block;
  const target=optionCandidate({from:event.from,to:event.to,rawContract:{address:event.token},_direction:event.direction==='incoming'?'in':'out'});
  const observed=r.logs.some(l=>lower(l.address)===OPTIONS&&[OPEN,REPAY].includes(lower(l.topics?.[0]))&&topicAddr(l.topics?.[1])===wallet);
  const legacy=lower(pair.tx?.to)===FUND&&lower(pair.tx?.from)===wallet&&lower(pair.tx?.input).slice(0,10)===LEGACY_SELECTOR;
  if(!target&&!observed&&!legacy)return null;
  if(!word(pair.blockHash)||!Number.isFinite(Date.parse(pair.blockTimestamp)))throw Error('option_block_time_missing');
  const base={wallet,tx,block,blockHash:pair.blockHash,date:pair.blockTimestamp};
  if(legacy){
    let parserVersion='10116';try{if(BigInt(pair.tx?.value)===0n)parserVersion='10115';}catch{}
    try{return {...base,parserVersion,status:'verified',openings:[legacyOpeningProof(wallet,event,pair)],repayments:[]};}
    catch{return {...base,parserVersion:'10116',status:'unresolved',openings:[],repayments:[]};}
  }
  const input=lower(pair.tx?.input),direct=lower(pair.tx?.to)===OPTIONS&&lower(pair.tx?.from)===wallet&&/^0x281e9649[0-9a-f]{128}$/.test(input);
  try{
    const openings=optionReceipt(wallet,tx,r),repayments=optionRepayReceipt(wallet,tx,r);
    if(observed&&!openings.length&&!repayments.length)throw Error('option_event_unmatched');
    const routed=openings.filter(o=>o.contractTransferRaw!==undefined);
    if(routed.length&&(openings.length!==1||!direct||BigInt('0x'+input.slice(10,74))!==BigInt(routed[0].raw)||BigInt('0x'+input.slice(74))!==BigInt(routed[0].rawType)))throw Error('option_funding_input_mismatch');
    // No own Options event is not an opening or repayment.
    return {...base,...(routed.length?{parserVersion:'10111'}:{}),status:openings.length||repayments.length?'verified':'not_option',openings,repayments};
  }catch{return {...base,...(direct?{parserVersion:'10111'}:{}),status:'unresolved',openings:[],repayments:[]};}
}

// 10.112: independent Extended predecessor evidence, never a repayment.
const EXT_PROCESSOR='0x68e8e7d410997d3febcaab59f0ada250ca86c40f',EXT_RESERVE='0x26365f9ad9fe1db32f91686eaa596dafb96f62bc';
const EXT_CLOSE='0x0647908505048913072204196c628dd9a447261a5d87e35590f72634a835e739',EXT_LEGACY_CLOSE='0xd8990a8cd1a44921e4c2ac4f4dda95b3d7e0459d28f9d6eba95549ce67ffff5a',EXT_CREDIT='0xf3c7434a1e8cf1dff16d4f653a2722d38bfd82f3ae0c0fb372870b7af1560ce9';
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
function optionExtendedProof(p,pair){
  if(p?.status!=='verified'||!p.openings.some(o=>o.rawType==='5'))return null;
  const input=lower(pair.tx?.input),selector=input.slice(0,10);
  if(!['0xfcc36b43','0xe669c73d'].includes(selector))return null;
  const base={wallet:p.wallet,tx:p.tx,block:p.block,blockHash:p.blockHash,date:p.date,selector};
  const check=(ok)=>{if(!ok)throw Error('extended_route');};
  const one=a=>{check(a.length===1);return a[0];};
  const logs=pair.receipt.logs,idx=l=>logIndex(l.logIndex),w=p.wallet;
  const event=(l,c,t)=>lower(l.address)===c&&lower(l.topics?.[0])===t;
  const words=(l,n)=>{check(new RegExp('^0x[0-9a-f]{'+64*n+'}$').test(lower(l.data)));return lower(l.data).slice(2).match(/.{64}/g).map(x=>'0x'+x);};
  const transfers=(token,from,to)=>logs.filter(l=>event(l,token,TRANSFER)&&l.topics.length===3&&topicAddr(l.topics[1])===from&&topicAddr(l.topics[2])===to&&word(l.data));
  const move=(token,from,to,raw)=>{const l=one(transfers(token,from,to));check(BigInt(l.data)===raw);return l;};
  try{
    check(lower(pair.tx.from)===w&&lower(pair.tx.to)===EXT_PROCESSOR&&lower(pair.receipt.from)===w&&lower(pair.receipt.to)===EXT_PROCESSOR&&p.openings.length===1&&p.repayments.length===0);
    const o=p.openings[0],raw=BigInt(o.raw),gold=BigInt(o.burnRaw);
    const gi=move(GOLD,EXT_PROCESSOR,w,gold),gb=move(GOLD,w,ZERO,gold),mint=move(VUSD,ZERO,OPTIONS,raw);
    check(idx(gb)===o.burnLogIndex&&idx(mint)===o.mintLogIndex);
    const cr=one(logs.filter(l=>event(l,EXT_RESERVE,EXT_CREDIT)&&l.topics.length===1));
    const [beneficiary,credit]=words(cr,2);check(topicAddr(beneficiary)===w&&BigInt(credit)===raw);
    let oldId,oldCollateral,oldContract,oldRecipient,legacyRecipient,close;
    if(selector==='0xfcc36b43'){
      check(/^0xfcc36b43[0-9a-f]{128}$/.test(input));
      close=one(logs.filter(l=>event(l,OPTIONS,EXT_CLOSE)&&l.topics.length===2&&topicAddr(l.topics[1])===w));
      [oldId,oldCollateral]=words(close,2).map(BigInt);
      check(BigInt('0x'+input.slice(10,74))===oldId);
      oldContract=OPTIONS;oldRecipient=EXT_RESERVE;
    }else{
      check(/^0xe669c73d[0-9a-f]{64}$/.test(input));
      close=one(logs.filter(l=>event(l,FUND,EXT_LEGACY_CLOSE)&&l.topics.length===1));
      const [owner,recipient,id,amount,vow]=words(close,5);
      legacyRecipient=topicAddr(recipient);
      check(topicAddr(owner)===w&&legacyRecipient!==null&&BigInt(amount)===raw);
      // Nonzero recipient is explicitly emitted by the Legacy event; zero uses the known reserve.
      oldId=BigInt(id);oldCollateral=BigInt(vow);oldContract=FUND;oldRecipient=legacyRecipient===ZERO?FEE:legacyRecipient;
    }
    const prior=move(VOW,oldContract,oldRecipient,oldCollateral);
    check(logs.filter(l=>event(l,VOW,TRANSFER)).length===1&&logs.filter(l=>event(l,VUSD,TRANSFER)).length===1&&
      logs.filter(l=>event(l,GOLD,TRANSFER)).length===2);
    const e={...base,status:'verified',links:[{oldId:String(oldId),oldContract,oldCollateralRaw:String(oldCollateral),oldCollateralRecipient:oldRecipient,
      ...(legacyRecipient!==undefined?{legacyRecipient}:{}),oldCollateralLogIndex:idx(prior),oldEventLogIndex:idx(close),goldInLogIndex:idx(gi),creditLogIndex:idx(cr),
      newId:o.creditId,newAmountRaw:o.raw,goldRaw:o.burnRaw}]};
    check(validOptionExtended(p,e));return e;
  }catch{return {...base,status:'unresolved',links:[]};}
}
// END generated Options core
function optionRowKey(r){
  return lower(r.wallet)+'|'+(r.openingProof?.openingContract??OPTIONS)+'|'+String(r.eventId??'');
}
function mergeOptionRows(rows,newRows){
  const map=new Map();
  for(const r of [...rows,...newRows]){
    if(!r.openingProof||!Number.isSafeInteger(r.eventId)||r.eventId<=0)throw Error('Options-ID fehlt');
    const key=optionRowKey(r),old=map.get(key);
    if(old&&(lower(old.tx)!==lower(r.tx)||old.openingEventLogIndex!==r.openingEventLogIndex||['raw','rawType','burnRaw','burnLogIndex','mintRaw','mintLogIndex','contractTransferRaw','contractTransferLogIndex','upfrontFeeRaw','upfrontFeeLogIndex','legacyWalletTransferRaw','legacyWalletTransferLogIndex','legacyCollateralRaw','legacyCollateralLogIndex','legacyWithheldRaw','legacyEventAddress','legacyNativeValueRaw','legacyInputAddress'].some(k=>old.openingProof[k]!==r.openingProof[k])))throw Error('Widersprüchliche Options-Eröffnung');
    // Preserve lifecycle evidence on an overlapping opening.
    map.set(key,old?{...r,...(old.repaymentDate?Object.fromEntries(['repayment','repaymentDate','interest','interestRate','interestModel','repaymentSource','collateralReturnedVow','collateralStatus','status','link','repaymentTx','repaymentProof'].map(k=>[k,old[k]])):{}),...(old.swapDate?{swapDate:old.swapDate,maturityDate:old.maturityDate,maturitySource:old.maturitySource}:{})}:r);
  }
  return [...map.values()];
}
function createLoanEngine(ctx={}){
  const ethers=ctx.ethers||global.ethers;
  const rpc=ctx.rpc;
  const alchemy=ctx.alchemy;
  const norm=ctx.norm;
  const esc=ctx.esc||((v)=>String(v??''));
  const short=ctx.short||((v)=>String(v||''));
  const tokenMeta=ctx.tokenMeta;
  const log=ctx.log||(()=>{});
  const projectOwnWalletLabel=ctx.projectOwnWalletLabel||(()=> '');
  const getWallets=ctx.getWallets||(()=>[]);
  const getProjectRows=ctx.getProjectRows||(()=>[]);
  const hasAlchemy=ctx.hasAlchemy||(()=>true);
  const loadCache=ctx.loadCache||null;
  const saveCache=ctx.saveCache||null;
  if(!ethers||typeof rpc!=='function'||typeof alchemy!=='function'||typeof norm!=='function'||typeof tokenMeta!=='function'){
    throw new Error('TLNVOWLoanEngine: unvollständiger Adapter.');
  }
// Loans · On-Chain Discovery
// -----------------------------------------------------------------------------
let LOAN_DISCOVERY_ROWS=[];
let LOAN_DISCOVERY_LOADING=false;
let LOAN_DISCOVERY_LOADED=false;
const LOAN_RECEIPT_CACHE=new Map();
const LOAN_TX_CACHE=new Map();
const LOAN_META_CACHE=new Map();
const LOAN_CACHE_KEY='loan-openings-lifecycle';
const LOAN_CACHE_VERSION='loan-engine-v4-position-proof';
const LOAN_CACHE_PREVIOUS='loan-engine-v3-cashflow-collateral';
const LOAN_CACHE_OVERLAP_BLOCKS=24;
const LOAN_TOKEN_CANONICAL=Object.freeze({'0x29280091fa7f3abe4739ad5f1f7c5287feaf7736':{symbol:'TLN+'},'0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5':{symbol:'TLNGOLD'}});
const LOAN_TRANSFER_TOPIC=ethers.id('Transfer(address,address,uint256)').toLowerCase();
const LOAN_ZERO='0x0000000000000000000000000000000000000000';
const LOAN_OPTIONS_CONTRACT='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd';
const LOAN_VUSD_ADDRESS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const LOAN_REPAY_TOPIC=ethers.id('LoanRepay(address,uint256,uint256,uint256)').toLowerCase();
const LOAN_DURATION_DAYS=372;
const LOAN_BOOSTER_BY_EVENT_VALUE3=Object.freeze({
  '0':'TLN Gold Booster ×4',
  '1':'TLN Plus 2x',
  '2':'TLN Plus 0.25x',
  '3':'TLN Gold Booster ×2',
  '4':'TLN Gold Rebound',
  '5':'TLN Gold Extended'
});

function loanNum(v,max=8){return v==null?'–':Number(v).toLocaleString('de-CH',{maximumFractionDigits:max});}
function loanExact(raw){
  const n=BigInt(raw),unit=10n**18n,dec=(n%unit).toString().padStart(18,'0').replace(/0+$/,'');
  return (n/unit).toLocaleString('de-CH')+(dec?'.'+dec:'');
}
function loanWalletShort(addr){const a=String(addr||'').trim();return /^0x[0-9a-fA-F]{40}$/.test(a)?`${a.slice(0,6)}…${a.slice(-4)}`:a;}
function loanDate(v){if(!v)return '–';return new Date(v).toLocaleDateString('de-CH',{day:'2-digit',month:'2-digit',year:'numeric'});}
function loanEvidence(v){return v==='verified'?'<span class="loan-evidence-ok">on-chain bestätigt</span>':v==='likely'?'<span class="loan-evidence-likely">wahrscheinlich</span>':'<span class="loan-evidence-open">offen</span>';}
function loanSetState(text,kind='muted'){
  const el=document.getElementById('loanDiscoveryState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';el.textContent=text;
}
function loanNormSymbol(v){return String(v||'').trim().replace(/\s+/g,'').toUpperCase();}
function loanTopicAddress(topic){const h=String(topic||'').toLowerCase().replace(/^0x/,'').padStart(64,'0');return norm('0x'+h.slice(-40));}
function loanDataWords(data){const h=String(data||'').replace(/^0x/,'');const out=[];for(let i=0;i+64<=h.length;i+=64){try{out.push(BigInt('0x'+h.slice(i,i+64)))}catch{}}return out;}
function loanRawWord(v){
  try{
    const n=BigInt(v);
    if(n<=1000000000000n)return n.toString();
    const scaled=Number(ethers.formatUnits(n,18));
    if(Number.isFinite(scaled)&&Math.abs(scaled)<1e15)return `${scaled.toLocaleString('de-CH',{maximumFractionDigits:12})} (18d)`;
    return n.toString();
  }catch{return String(v??'–')}
}
function loanExpiryFrom(date){if(!date)return null;const d=new Date(date);if(Number.isNaN(d.getTime()))return null;d.setUTCDate(d.getUTCDate()+LOAN_DURATION_DAYS);return d.toISOString();}
function loanClose(a,b,tol=1e-7){return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(tol,Math.abs(b)*1e-6);}
function loanAddressLabel(address){const a=norm(address||'');const row=(getProjectRows()||[]).find(x=>norm(x?.address||x?.contract_address||'')===a);return row?.symbol||row?.label||'';}
async function loanMeta(address){
  const a=norm(address);if(!a)return {symbol:'',decimals:18};if(LOAN_META_CACHE.has(a))return LOAN_META_CACHE.get(a);
  const local=(getProjectRows()||[]).find(x=>norm(x?.address||x?.contract_address||'')===a),canonical=LOAN_TOKEN_CANONICAL[a]||null;
  const validDecimals=v=>v!==null&&v!==undefined&&v!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=36;
  let meta={symbol:canonical?.symbol||local?.symbol||local?.label||'',decimals:validDecimals(local?.decimals)?Number(local.decimals):null};
  try{const m=await tokenMeta(a);if(m?.symbol&&!meta.symbol)meta.symbol=m.symbol;if(validDecimals(m?.decimals))meta.decimals=Number(m.decimals)}catch{}
  if(!validDecimals(meta.decimals))meta.decimals=18;LOAN_META_CACHE.set(a,meta);return meta;
}
async function loanDecodeTransfers(receipt){
  const raw=[];
  for(const [index,l] of (receipt?.logs||[]).entries()){
    if(String(l?.topics?.[0]||'').toLowerCase()!==LOAN_TRANSFER_TOPIC||!l?.topics?.[1]||!l?.topics?.[2])continue;
    const token=norm(l.address),from=loanTopicAddress(l.topics[1]),to=loanTopicAddress(l.topics[2]);
    let valueRaw=0n;try{valueRaw=BigInt(l.data||'0x0')}catch{}
    raw.push({index,token,from,to,valueRaw});
  }
  const addresses=[...new Set(raw.map(x=>x.token))];
  await Promise.all(addresses.map(a=>loanMeta(a)));
  return raw.map(x=>{const m=LOAN_META_CACHE.get(x.token)||{symbol:'',decimals:18};let amount=0;try{amount=Number(ethers.formatUnits(x.valueRaw,m.decimals))}catch{}return {...x,symbol:m.symbol,amount};});
}
function loanFindEvent(receipt,wallet){
  const wt='0x'+norm(wallet).slice(2).padStart(64,'0');const candidates=[];
  for(const [index,l] of (receipt?.logs||[]).entries()){
    if(String(l?.topics?.[0]||'').toLowerCase()===LOAN_TRANSFER_TOPIC)continue;
    if(!(l?.topics||[]).some(t=>String(t||'').toLowerCase()===wt))continue;
    const words=loanDataWords(l.data);if(!words.length)continue;
    let score=0;const first=words[0],last=words.at(-1);
    if(first>0n&&first<1000000000n)score+=5;
    if(words.length>=3)score+=2;
    if(last>=0n&&last<=50n)score+=3;
    candidates.push({index,address:norm(l.address),words,score,topic0:String(l?.topics?.[0]||'')});
  }
  candidates.sort((a,b)=>b.score-a.score||b.words.length-a.words.length||b.index-a.index);
  return candidates[0]||null;
}
function loanClassify({tlnPlus,tlnGold,vusd,interest,rawType,eventAmount18}){
  const eventValue3=String(rawType??'').trim();
  const booster=LOAN_BOOSTER_BY_EVENT_VALUE3[eventValue3];
  if(booster)return booster;

  // Unbekannte TLN-GOLD-Varianten werden NICHT nach Namen geraten.
  // Wir kennzeichnen nur belastbare Mengenmuster als Arbeitsnamen.
  if((tlnGold||0)>0&&(vusd||0)>0){
    const nominal2=(eventAmount18>0)?eventAmount18:tlnGold*2;
    const isGold2=(eventAmount18>0&&loanClose(eventAmount18,tlnGold*2,.01)&&loanClose(vusd,eventAmount18*.82,.01))
      ||(!(eventAmount18>0)&&loanClose(vusd,tlnGold*2*.82,.01));
    if(isGold2)return 'TLN GOLD ×2 · Arbeitsname';

    const nominal4=(eventAmount18>0)?eventAmount18:vusd;
    const isGold4=((eventAmount18>0&&loanClose(eventAmount18,tlnGold*4,.01))||loanClose(vusd,tlnGold*4,.01))
      && interest>0 && loanClose(interest,nominal4*.18,.01);
    if(isGold4)return 'TLN GOLD ×4 · Arbeitsname';

    if(eventValue3&&eventValue3!=='–')return `TLN GOLD · Event-Wert 3 = ${eventValue3} · noch offen`;
    return 'TLN GOLD · Booster noch offen';
  }

  if(eventValue3&&eventValue3!=='–')return `Unbekannt · Event-Wert 3 = ${eventValue3}`;
  if(!(tlnPlus>0)||!(vusd>0))return 'Loan · Typ offen';

  const mintedPerTln=vusd/tlnPlus;
  let base='TLN+ Loan';
  if(loanClose(mintedPerTln,2))base='TLN Plus 2x';
  else if(loanClose(mintedPerTln,.5))base='2 TLN+ → 1 v$';
  else if(loanClose(mintedPerTln,.25))base='TLN Plus 0.25x';
  else if(loanClose(mintedPerTln,.82))base='Original · 18 % vom Mint abgezogen';
  else base=`TLN+ Loan · ${loanNum(tlnPlus/vusd,4)} TLN+ / v$`;

  if(interest>0&&loanClose(interest,vusd*.18,.01))base+=' · 18 % vorausbezahlt';
  return base;
}

function loanInterestModel({tlnPlus,tlnGold,vusd,interest,rawType,eventAmount18}){
  const ev3=String(rawType??'').trim();
  if(ev3==='0'||ev3==='1')return 'Modell: im Voraus bezahlt · 18 %';
  if(ev3==='2'||ev3==='3')return 'Modell: fällig bei Rückzahlung · 18 %';
  if(ev3==='4')return 'keine eigene Rückzahlung · TLN Gold Rebound';
  if(ev3==='5')return 'eigener Extended-Zins bei Rückzahlung · Betrag ausschließlich on-chain ermitteln';
  if(tlnPlus>0&&vusd>0&&loanClose(vusd,tlnPlus*.82,.01))
    return 'vom geminteten v$-Betrag abgezogen · 18 %';
  if(interest>0&&vusd>0&&loanClose(interest,vusd*.18,.01))
    return 'im Voraus bezahlt · 18 %';
  return 'noch zu bestimmen';
}

function loanDebtFields({tlnPlus,tlnGold,vusd,interest,rawType,eventAmount18}){
  const ev3=String(rawType??'').trim();
  if(ev3==='4')
    return {principal:null,repayment:null,interestDue:null,interestRate:null,repaymentSource:'keine eigene Rückzahlung · TLN Gold Rebound'};

  if(ev3==='5'){
    const principal=(eventAmount18>0)?eventAmount18:(vusd||null);
    // TLN Gold Extended / Second Chance ist ein neuer, eigenständiger Loan.
    // Weder Zins noch Schuld des verfallenen Alt-Loans werden übernommen.
    // Rückzahlungsbetrag und eigener Extended-Zins dürfen NICHT rechnerisch abgeleitet werden:
    // beide erst anzeigen, wenn sie für die neue Position on-chain belegt sind.
    return {principal,repayment:null,interestDue:null,interestRate:null,
      repaymentSource:'TLN Gold Extended · neuer eigenständiger Second-Chance-Loan · Rückzahlungsbetrag und eigener Zins ausschließlich positionsbezogen on-chain ermitteln'};
  }

  if(['0','1','2','3'].includes(ev3)){
    const principal=(eventAmount18>0)?eventAmount18:(vusd||null);
    const interestDue=principal!=null?principal*.18:null;
    const upfront=(ev3==='0'||ev3==='1');
    return {
      principal,
      repayment:principal!=null?(upfront?principal:principal*1.18):null,
      interestDue,
      interestRate:18,
      repaymentSource:upfront
        ?'Principal on-chain aus Options-Event · Modell: 18 % bei Eröffnung · erwartete Rückzahlung 100 % Principal'
        :'Principal on-chain aus Options-Event · Modell: 18 % bei Rückzahlung · erwartete Rückzahlung 118 % Principal'
    };
  }

  if(tlnPlus>0&&vusd>0&&loanClose(vusd,tlnPlus*.82,.01)){
    const principal=tlnPlus,interestDue=principal-vusd;
    return {principal,repayment:principal,interestDue,interestRate:18,
      repaymentSource:'Legacy-Modell · Principal aus TLN+ Burn · 18 % vom geminteten v$-Betrag abgezogen'};
  }

  return {principal:(eventAmount18>0?eventAmount18:(vusd||null)),repayment:null,interestDue:null,interestRate:null,
    repaymentSource:'Rückzahlung on-chain noch zu bestimmen'};
}
async function loanReceipt(hash){
  const h=String(hash||'').toLowerCase();if(LOAN_RECEIPT_CACHE.has(h))return LOAN_RECEIPT_CACHE.get(h);
  const r=await rpc('eth_getTransactionReceipt',[h]);if(r)LOAN_RECEIPT_CACHE.set(h,r);return r;
}
async function loanBurnCandidatesForWallet(wallet,{fromBlock=0}={}){
  const out=[];
  const run=async qBase=>{let pageKey=null,pages=0;do{const q={fromBlock:'0x'+Math.max(0,Number(fromBlock||0)).toString(16),toBlock:'latest',fromAddress:wallet,category:['erc20'],excludeZeroValue:false,withMetadata:true,maxCount:'0x3e8',order:'asc',contractAddresses:[PLUS,GOLD],...qBase,...(pageKey?{pageKey}:{})};const r=await alchemy('alchemy_getAssetTransfers',[q]);pages++;for(const tr of (r?.transfers||[]))out.push(tr);pageKey=r?.pageKey||null;if(pages>250)throw new Error(`Loan-Transfer-Scan ${short(wallet)}: Pagination >250 Seiten abgebrochen.`)}while(pageKey)};
  // Direkter Burn-Scan plus breiter ausgehender Scan: Second-Chance-Burns dürfen nicht vom Zero-Address-Index abhängen.
  await run({toAddress:LOAN_ZERO});await run({});
  const dedup=new Map();for(const tr of out){const k=`${String(tr?.hash||'').toLowerCase()}|${String(tr?.uniqueId||tr?.logIndex||'')}|${norm(tr?.rawContract?.address||'')}`;if(!dedup.has(k))dedup.set(k,tr)}
  return [...dedup.values()].filter(tr=>[PLUS,GOLD].includes(norm(tr?.rawContract?.address||'')))
    .map(tr=>({...tr,_loanSymbol:LOAN_TOKEN_CANONICAL[norm(tr.rawContract.address)].symbol}));
}
async function loanRepayCandidatesForWallet(wallet,{fromBlock=0}={}){
  const out=[];let pageKey=null,pages=0;
  do{
    const q={fromBlock:'0x'+Math.max(0,Number(fromBlock||0)).toString(16),toBlock:'latest',fromAddress:wallet,contractAddresses:[LOAN_VUSD_ADDRESS],category:['erc20'],excludeZeroValue:false,withMetadata:true,maxCount:'0x3e8',order:'asc',...(pageKey?{pageKey}:{})};
    const r=await alchemy('alchemy_getAssetTransfers',[q]);pages++;
    for(const tr of (r?.transfers||[]))if(norm(tr?.to||'')===LOAN_OPTIONS_CONTRACT)out.push(tr);
    pageKey=r?.pageKey||null;if(pages>250)throw new Error(`Loan-Repay-Scan ${short(wallet)}: Pagination >250 Seiten abgebrochen.`)
  }while(pageKey);
  return out;
}
async function loanBuildRepayments(wallet,tr){
  const hash=String(tr?.hash||'').toLowerCase();if(!hash)return [];
  const receipt=await loanReceipt(hash);if(!receipt||receipt.status!=='0x1'||norm(receipt.transactionHash)!==hash||!Array.isArray(receipt.logs))throw Error('Rückzahlungs-Receipt nicht bestätigt');
  const proofs=optionRepayReceipt(norm(wallet),hash,receipt,LOAN_REPAY_TOPIC);
  let date=tr?.metadata?.blockTimestamp||null;
  if(!date&&receipt.blockNumber){try{const b=await rpc('eth_getBlockByNumber',[receipt.blockNumber,false]);if(b?.timestamp)date=new Date(Number(BigInt(b.timestamp))*1000).toISOString()}catch{}}
  if(!date&&proofs.length)throw Error('Rückzahlungsdatum fehlt');
  return proofs.map(p=>{
    const amount=raw=>Number(ethers.formatUnits(BigInt(raw),18));
    const principal=amount(p.principalRaw),paid=amount(p.paidRaw),interest=paid-principal;
    return {wallet:norm(wallet),tx:hash,date,positionRef:Number(p.creditId),principal,principalRaw:p.principalRaw,paid,paidRaw:p.paidRaw,interest,interestRate:principal>0?interest/principal*100:null,vowReleased:amount(p.vowReleasedRaw)};
  });
}
function loanApplyRepayments(rows,repayments){
  for(const rp of repayments){
    if(rp.principal==null||rp.paidRaw==null||BigInt(rp.paidRaw)<=0n)continue;
    let candidates=rows.filter(r=>norm(r.wallet)===rp.wallet&&Number(r.eventId)===Number(rp.positionRef)&&(r.openingProof?.openingContract??OPTIONS)===OPTIONS&&!r.repaymentDate);
    if(candidates.length!==1)continue;
    const r=candidates[0],ev3=String(r.rawType??'').trim();
    if(ev3==='4'||!r.openingProof||r.openingProof.raw!==rp.principalRaw)continue;
    r.repayment=rp.paid;r.repaymentDate=rp.date||null;r.repaymentTx=rp.tx;r.repaymentProof=rp;
    r.interest=null;
    r.interestRate=null;
    r.interestModel='Contract-Gutschrift belegt · Zins und Transferreduktion nicht separat belegt';
    r.repaymentSource=`LoanRepay on-chain · Position ${rp.positionRef} · Principal ${loanNum(rp.principal,8)} v$ · beim Options-Contract ${rp.paid==null?'–':loanNum(rp.paid,8)+' v$'}`;
    r.collateralReturnedVow=rp.vowReleased??r.collateralReturnedVow??null;
    if(rp.vowReleased!=null&&rp.vowReleased>0){
      r.collateralStatus=`zurückgegeben · ${loanNum(rp.vowReleased,8)} VOW · LoanRepay on-chain`;
    }else if(r.collateralSource==='eigene VOW aus Wallet'){
      r.collateralStatus='Repay bestätigt · Collateral-Rückgabe im Lifecycle noch separat prüfen';
    }
    r.status='Zurückbezahlt · on-chain bestätigt';
    r.link=`Repay-Position ${rp.positionRef}`;
    r.evidence='verified';
  }
}
async function loanResolveExtendedRelations(rows){
  // Use only receipt-proven contract-scoped links. Never guess IDs from event words.
  const groups=new Map(),successors=new Map();
  for(const r of rows){
    r.replacedByPositionId=null;r.replacedByDate=null;r.replacesPositionId=null;r.replacesDate=null;r.replacesContract=null;
    const k=norm(r.wallet)+'|'+(r.openingProof?.openingContract??OPTIONS)+'|'+r.eventId;
    groups.set(k,[...(groups.get(k)||[]),r]);
    if(r.rawType!=='5')continue;
    const l=r.extendedLink;
    if(l){r.replacesPositionId=Number(l.oldId);r.replacesContract=l.oldContract;
      r.link='Vorgängerbeleg · '+(l.oldContract===OPTIONS?'Options':'Legacy')+' #'+l.oldId;
      r.collateralStatus='Vorgänger: '+loanExact(l.oldCollateralRaw)+' VOW an '+l.oldCollateralRecipient;
      const k=norm(r.wallet)+'|'+l.oldContract+'|'+l.oldId;
      successors.set(k,[...(successors.get(k)||[]),r]);
    }
    if(!r.repaymentDate){
      r.interest=null;r.interestRate=null;r.repayment=null;
      r.interestModel='Eigener Extended-Zins · on-chain ungeklärt';
      r.repaymentSource='Neue eigenständige Position · kein übertragener Altzins';
    }
  }
  for(const [key,links] of successors){
    const old=groups.get(key),next=links[0];
    if(links.length!==1||old?.length!==1)continue;
    const r=old[0];
    if(r===next||!r.openingProof||(r.openingProof.openingContract===FUND&&r.openingProof.legacyCollateralRaw!==next.extendedLink?.oldCollateralRaw)||r.rawType==='4'||r.repaymentDate||!(Number(r.blockNumber)<Number(next.blockNumber))||!(Date.parse(r.date)<=Date.parse(next.date)))continue;
    r.replacedByPositionId=next.eventId;r.replacedByDate=next.date;
    next.replacesDate=r.date;
    r.status='Abgelöst durch Extended · on-chain bestätigt';
    r.repayment=null;
    // Preserve amounts actually paid on opening, not estimated interest due.
    if(r.openingProof.openingContract!==FUND&&(!r.openingProof.upfrontFeeRaw||r.openingProof.upfrontFeeRaw==='0')){
      if(!String(r.interestModel||'').includes('vom geminteten'))r.interest=null;
    }
    r.repaymentSource='Ablösung belegt, keine Rückzahlung durch Wallet belegt';
    r.link='Abgelöst durch #'+next.eventId;
  }
}
function loanOptionCellHtml(r){
  const parts=[`<b>${esc(r.idLabel)}</b>`];
  if(r.replacesPositionId){
    parts.push(`<span class="team-lifecycle-sub">↳ ersetzt ${r.replacesContract===FUND?"Legacy ":""}#${esc(String(r.replacesPositionId))}</span>`);
    if(r.replacesDate)parts.push(`<span class="team-lifecycle-sub">Loan vom ${loanDate(r.replacesDate)}</span>`);
  }
  if(r.replacedByPositionId){
    parts.push(`<span class="team-lifecycle-sub">↳ ersetzt durch #${esc(String(r.replacedByPositionId))}</span>`);
    if(r.replacedByDate)parts.push(`<span class="team-lifecycle-sub">Extended am ${loanDate(r.replacedByDate)}</span>`);
  }
  return parts.join('');
}

async function loanBuildRows(wallet,burns){
  const hash=String(burns?.[0]?.hash||'').toLowerCase();if(!hash)return [];
  const receipt=await loanReceipt(hash);
  const options=optionReceipt(wallet,hash,receipt);
  if(!options.length)return [];
  let date=burns.find(x=>x?.metadata?.blockTimestamp)?.metadata?.blockTimestamp||null;
  if(!date&&receipt.blockNumber){try{const b=await rpc('eth_getBlockByNumber',[receipt.blockNumber,false]);if(b?.timestamp)date=new Date(Number(BigInt(b.timestamp))*1000).toISOString()}catch{}}
  return loanRowsFromProof(wallet,hash,date,receipt.blockNumber,options,receipt);
}
function loanRowsFromProof(wallet,hash,date,block,options,receipt=null,extended=null){
  const w=norm(wallet),amount=raw=>Number(ethers.formatUnits(BigInt(raw),18));
  if(!date||!Number.isFinite(Date.parse(date)))throw Error('Options-Datum fehlt');
  return options.map(pos=>{
    if(pos.openingContract!==undefined){
      if(!validLegacyOpening(pos))throw Error('Original-Loan-Beleg');
      const id=Number(pos.creditId),principal=amount(pos.raw),received=amount(pos.legacyWalletTransferRaw),interest=amount(pos.legacyWithheldRaw);
      return {date,wallet:w,idLabel:'Original #'+id,eventId:id,type:'Original · 18 % vom Transfer einbehalten',tlnPlus:principal,tlnGold:null,
        vusd:received,grossMintVusd:0,contractTransferVusd:received,netVusdToWallet:received,principal,repayment:principal,interest,interestRate:18,
        interestModel:'Belegt: 18 % vom Contract-Transfer einbehalten'+(pos.legacyNativeValueRaw?' · zusätzlich 0.001 BNB Transaktionswert (Zweck ungeklärt)':''),repaymentSource:'Nominalbetrag · keine tatsächliche Rückzahlung belegt',
        collateralVow:amount(pos.legacyCollateralRaw),collateralSource:'eigene VOW aus Wallet an Original-Contract',
        collateralStatus:'Einlage belegt · Rückgabe offen',collateralReturnedVow:null,status:'Original-Eröffnung belegt · Lifecycle offen',
        swapDate:null,maturityDate:null,repaymentDate:null,maturitySource:'offen',link:'Lifecycle-Verknüpfung noch zu ermitteln',tx:hash,
        evidence:'verified',rawType:'–',rawParams:'w1='+pos.creditId+' · w2='+pos.legacyWalletTransferRaw+' · w3='+pos.legacyCollateralRaw+(pos.legacyNativeValueRaw?' · Transaktionswert: 0.001 BNB':''),
        rawContract:FUND+' · log '+pos.eventLogIndex,openingEventLogIndex:pos.eventLogIndex,openingProof:pos,
        extendedLink:null,replacesPositionId:null,replacesDate:null,replacedByPositionId:null,replacedByDate:null,
        blockNumber:block||null,receiptTo:FUND,transferCount:receipt?.logs?.length??null};
    }
    const tlnPlus=pos.burnToken===PLUS?amount(pos.burnRaw):null,tlnGold=pos.burnToken===GOLD?amount(pos.burnRaw):null,
      grossMintVusd=amount(pos.mintRaw),contractTransferVusd=amount(pos.contractTransferRaw??"0"),fundingVusd=grossMintVusd+contractTransferVusd,eventAmount18=amount(pos.raw),eventId=Number(pos.creditId),rawType=pos.rawType;
    const netVusdToWallet=amount(pos.walletCreditRaw),explicitInterest=pos.upfrontFeeRaw!=null&&BigInt(pos.upfrontFeeRaw)>0n?amount(pos.upfrontFeeRaw):null;
    const deductedInterest=grossMintVusd>0&&netVusdToWallet>0&&grossMintVusd>netVusdToWallet&&loanClose(netVusdToWallet,grossMintVusd*.82,.01)
      ?grossMintVusd-netVusdToWallet:null;
    const interest=explicitInterest??deductedInterest;
    const type=loanClassify({tlnPlus,tlnGold,vusd:fundingVusd,interest,rawType,eventAmount18});
    const interestModel=explicitInterest!=null?"Belegt: im Voraus bezahlt · 18 %":loanInterestModel({tlnPlus,tlnGold,vusd:fundingVusd,interest,rawType,eventAmount18});
    const debt=loanDebtFields({tlnPlus,tlnGold,vusd:fundingVusd,interest,rawType,eventAmount18});
    return {date,wallet:w,idLabel:`Option #${eventId}`,eventId,type,tlnPlus,tlnGold,
      vusd:fundingVusd,grossMintVusd,contractTransferVusd,netVusdToWallet,principal:debt.principal,repayment:debt.repayment,interest:explicitInterest??deductedInterest??debt.interestDue??interest,
      interestRate:debt.interestRate,interestModel,repaymentSource:debt.repaymentSource,
      collateralVow:null,collateralSource:BigInt(pos.observedVowToOptionsRaw)>0n?'VOW-Abgang an Options beobachtet':'Zuordnung offen',collateralStatus:'Sicherheitenzuordnung nicht belegt',collateralReturnedVow:null,
      status:rawType==='4'?'Rebound · keine eigene Rückzahlung':'Options-Eröffnung belegt · Lifecycle offen',swapDate:null,maturityDate:null,repaymentDate:null,
      maturitySource:'offen · Fälligkeit aus positionsbezogenem Marktstart',link:'Lifecycle-Verknüpfung noch zu ermitteln',
      tx:hash,evidence:'verified',rawType,rawParams:`w1=${pos.creditId} · w2=${pos.raw} · w3=${rawType}`,
      rawContract:`${OPTIONS} · log ${pos.eventLogIndex}`,openingEventLogIndex:pos.eventLogIndex,
      openingProof:pos,extendedLink:extended?.status==='verified'?extended.links.find(l=>l.newId===pos.creditId)??null:null,replacesPositionId:null,replacesDate:null,replacedByPositionId:null,replacedByDate:null,
      blockNumber:block||null,receiptTo:norm(receipt?.to||''),transferCount:receipt?.logs?.length??null};
  });
}



const LOAN_TLNGOLD_ADDRESS=Object.keys(LOAN_TOKEN_CANONICAL).find(a=>loanNormSymbol(LOAN_TOKEN_CANONICAL[a]?.symbol)==='TLNGOLD')||'0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5';
const LOAN_TLNPLUS_ADDRESS=Object.keys(LOAN_TOKEN_CANONICAL).find(a=>loanNormSymbol(LOAN_TOKEN_CANONICAL[a]?.symbol)==='TLN+')||'0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';

function loanGoldGlobalSetState(text,kind='muted'){
  const el=document.getElementById('loanGoldGlobalState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';
  el.textContent=text;
}

async function loanGoldGlobalBurns(limit=250){
  // Der konfigurierte BSC-RPC lehnt historische eth_getLogs-Abfragen selbst
  // bei sehr kleinen Blockfenstern mit -32005 ab. Deshalb nutzen wir hier
  // alchemy_getAssetTransfers in begrenzten Blockfenstern.
  const latestHex=await rpc('eth_blockNumber',[]);
  const latest=Number(BigInt(latestHex));
  if(!Number.isFinite(latest)||latest<=0)throw new Error('Aktuellen BSC-Block konnte nicht ermittelt werden.');

  const out=[];
  const seen=new Set();
  let toBlock=latest;
  let window=250000;
  let windowsChecked=0;

  while(toBlock>=0 && out.length<limit){
    const fromBlock=Math.max(0,toBlock-window+1);
    let pageKey=null;
    let windowOk=false;
    let windowTransfers=[];

    try{
      do{
        const q={
          fromBlock:'0x'+fromBlock.toString(16),
          toBlock:'0x'+toBlock.toString(16),
          contractAddresses:[LOAN_TLNGOLD_ADDRESS],
          category:['erc20'],
          excludeZeroValue:false,
          withMetadata:true,
          maxCount:'0x3e8',
          order:'desc',
          ...(pageKey?{pageKey}:{})
        };
        const r=await alchemy('alchemy_getAssetTransfers',[q]);
        for(const tr of (r?.transfers||[])){
          if(norm(tr?.to||'')!==LOAN_ZERO)continue;
          const from=norm(tr?.from||'');
          if(!/^0x[0-9a-f]{40}$/.test(from)||from===LOAN_ZERO)continue;
          const hash=String(tr?.hash||'').toLowerCase();
          const key=`${hash}|${String(tr?.uniqueId||tr?.logIndex||'')}`;
          if(seen.has(key))continue;
          seen.add(key);
          windowTransfers.push(tr);
        }
        pageKey=r?.pageKey||null;
        if(windowTransfers.length+out.length>=limit)break;
      }while(pageKey);

      windowOk=true;
    }catch(e){
      // Bei Provider-/Backend-Limits Fenster verkleinern und denselben Bereich erneut versuchen.
      if(window>1000){
        window=Math.max(1000,Math.floor(window/2));
        continue;
      }
      throw new Error(`TLN-GOLD Transfer-Scan fehlgeschlagen bei Block ${fromBlock}–${toBlock}: ${e?.message||e}`);
    }

    if(windowOk){
      windowTransfers.sort((a,b)=>{
        const ad=String(a?.metadata?.blockTimestamp||'');
        const bd=String(b?.metadata?.blockTimestamp||'');
        return bd.localeCompare(ad);
      });
      for(const tr of windowTransfers){
        out.push(tr);
        if(out.length>=limit)break;
      }

      windowsChecked++;
      if(fromBlock===0)break;
      toBlock=fromBlock-1;

      // Nach mehreren erfolgreichen Fenstern vorsichtig wieder größer werden,
      // aber nicht über 250k Blöcke.
      if(windowsChecked%5===0 && window<250000)window=Math.min(250000,window*2);
      if(windowsChecked>5000)throw new Error('TLN-GOLD Transfer-Scan nach 5000 Blockfenstern abgebrochen.');
    }
  }

  out.sort((a,b)=>String(b?.metadata?.blockTimestamp||'').localeCompare(String(a?.metadata?.blockTimestamp||'')));
  return out.slice(0,limit);
}

async function loanGoldAnalyzeBurnTransfer(tr){
  const wallet=norm(tr?.from||'');
  const rows=await loanBuildRows(wallet,[tr]);
  return rows.filter(r=>r.openingProof.burnToken===GOLD).map(r=>{
    const p=r.openingProof,nominal=Number(ethers.formatUnits(BigInt(p.raw),18));
    return {date:r.date,wallet,hash:r.tx,optionId:r.eventId,eventValue3:r.rawType,eventAmount18:nominal,
      eventContract:OPTIONS,logIndex:p.eventLogIndex,raw:r.rawParams,goldBurn:r.tlnGold,vusd:r.grossMintVusd,
      interest:null,ratioMint:r.grossMintVusd/r.tlnGold,ratioEvent:nominal/r.tlnGold,
      candidate:r.type,confidence:'Options-Event / Burn / Mint belegt',knownBooster:LOAN_BOOSTER_BY_EVENT_VALUE3[r.rawType]||null,
      blockNumber:r.blockNumber};
  });
}

async function loanSearchGoldVariantsGlobal(){
  const btn=document.getElementById('loanGoldGlobalRun');
  const result=document.getElementById('loanGoldGlobalResult');
  const limit=Math.max(10,Math.min(1000,Number(document.getElementById('loanGoldGlobalLimit')?.value||250)));
  const unknownOnly=!!document.getElementById('loanGoldUnknownOnly')?.checked;
  if(btn)btn.disabled=true;
  if(result)result.innerHTML='';
  loanGoldGlobalSetState(`Suche bis zu ${limit} TLN-GOLD-Burns chainweit …`);

  try{
    if(!hasAlchemy())throw new Error('Keine Alchemy Discovery-API für BSC konfiguriert.');
    const burns=await loanGoldGlobalBurns(limit);
    const analyzed=[];
    for(let i=0;i<burns.length;i++){
      if(i===0||i%10===0)loanGoldGlobalSetState(`Analysiere ${i+1}/${burns.length} TLN-GOLD-Burn-Txs …`);
      try{
        const rows=await loanGoldAnalyzeBurnTransfer(burns[i]);
        analyzed.push(...rows);
      }catch(e){console.warn('[TLN GOLD global candidate]',e)}
    }

    const knownValues=new Set(Object.keys(LOAN_BOOSTER_BY_EVENT_VALUE3));
    let rows=[...new Map(analyzed.map(r=>[r.wallet+'|'+r.optionId,r])).values()];
    if(unknownOnly){
      rows=rows.filter(r=>!knownValues.has(String(r.eventValue3)));
    }
    rows.sort((a,b)=>{
      const ac=a.candidate==='offen'?1:0,bc=b.candidate==='offen'?1:0;
      if(ac!==bc)return ac-bc;
      return String(b.date||'').localeCompare(String(a.date||''));
    });

    const unknownCount=rows.filter(r=>!knownValues.has(String(r.eventValue3))).length;
    const x2=rows.filter(r=>r.candidate.includes('×2')).length;
    const x4=rows.filter(r=>r.candidate.includes('×4')).length;

    const trs=rows.map(r=>{
      const ev3=loanDiagEsc(r.eventValue3??'–');
      const booster=r.knownBooster||'–';
      const option=r.optionId?`#${r.optionId}`:'–';
      const ratioMint=r.ratioMint==null?'–':loanNum(r.ratioMint,6);
      const ratioEvent=r.ratioEvent==null?'–':loanNum(r.ratioEvent,6);
      return `<tr>
        <td>${loanDate(r.date)}</td>
        <td><span>${loanDiagEsc(short(r.wallet))}</span></td>
        <td>${option}</td>
        <td><b>${loanDiagEsc(r.candidate)}</b><div class="muted">${loanDiagEsc(r.confidence)}</div></td>
        <td>${loanNum(r.goldBurn,8)}</td>
        <td>${r.vusd==null?'–':loanNum(r.vusd,8)}</td>
        <td>${r.eventAmount18==null?'–':loanNum(r.eventAmount18,8)}</td>
        <td>${r.interest==null?'–':loanNum(r.interest,8)}</td>
        <td>${ratioMint}</td>
        <td>${ratioEvent}</td>
        <td>${ev3}</td>
        <td>${loanDiagEsc(booster)}</td>
        <td><a target="_blank" href="https://bscscan.com/tx/${r.hash}">${short(r.hash)}</a></td>
        <td class="loan-raw">${loanDiagEsc(r.raw)}</td>
      </tr>`;
    }).join('');

    result.innerHTML=`
      <div class="loan-summary">
        <div class="metric"><b>${rows.length}</b><span>analysierte Burns</span></div>
        <div class="metric"><b>${unknownCount}</b><span>unbekannte Event-Werte</span></div>
        <div class="metric"><b>${x2}</b><span>×2-Kandidaten</span></div>
        <div class="metric"><b>${x4}</b><span>×4-Kandidaten</span></div>
      </div>
      <div class="wrap">
        <table class="project-data-table" style="min-width:2200px">
          <thead><tr>
            <th>Datum</th><th>Wallet</th><th>Option #</th><th>Kandidat</th>
            <th>TLN GOLD Burn</th><th>v$ Mint / Flow</th><th>Event-Wert 2</th><th>v$ Zinsflow</th>
            <th>v$/GOLD</th><th>Event2/GOLD</th><th>Event-Wert 3</th><th>bekannter Booster</th><th>Tx</th><th>Rohwerte</th>
          </tr></thead>
          <tbody>${trs||'<tr><td colspan="14">Keine Kandidaten gefunden.</td></tr>'}</tbody>
        </table>
      </div>`;
    loanGoldGlobalSetState(`Fertig: ${analyzed.length} TLN-GOLD-Burn-Txs analysiert · ${rows.length} nach Filter sichtbar · ${x2} ×2-Kandidat(en) · ${x4} ×4-Kandidat(en).`,(rows.length||x2||x4)?'ok':'warn');
  }catch(e){
    console.error('[TLN GOLD global scan]',e);
    loanGoldGlobalSetState(`Fehler: ${e?.message||e}`,'err');
  }finally{
    if(btn)btn.disabled=false;
  }
}


function loanRepayVerifySetState(text,kind='muted'){
  const el=document.getElementById('loanRepayVerifyState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';el.textContent=text;
}

let LOAN_REPAY_VERIFY_CONTINUATION=null;
function loanRepayTransferBlock(tr){
  try{return Number(BigInt(tr?.blockNum??tr?.blockNumber??0))}catch{return 0}
}

async function loanGlobalRepayTransfers(limit=25,startToBlock=null){
  const latestHex=startToBlock==null?await rpc('eth_blockNumber',[]):null;
  const latest=startToBlock==null?Number(BigInt(latestHex)):Math.max(0,Number(startToBlock));
  if(!Number.isFinite(latest)||latest<=0)throw new Error('Aktuellen BSC-Block konnte nicht ermittelt werden.');
  const out=[],seen=new Set();
  let toBlock=latest,window=250000,windows=0;
  while(toBlock>=0&&out.length<limit){
    const fromBlock=Math.max(0,toBlock-window+1);
    let pageKey=null,ok=false,tmp=[];
    try{
      do{
        const q={
          fromBlock:'0x'+fromBlock.toString(16),toBlock:'0x'+toBlock.toString(16),
          contractAddresses:[LOAN_VUSD_ADDRESS],category:['erc20'],excludeZeroValue:false,
          withMetadata:true,maxCount:'0x3e8',order:'desc',...(pageKey?{pageKey}:{})
        };
        const r=await alchemy('alchemy_getAssetTransfers',[q]);
        for(const tr of (r?.transfers||[])){
          if(norm(tr?.to||'')!==LOAN_OPTIONS_CONTRACT)continue;
          const h=String(tr?.hash||'').toLowerCase(),key=`${h}|${String(tr?.uniqueId||tr?.logIndex||'')}`;
          if(seen.has(key))continue;seen.add(key);tmp.push(tr);
        }
        pageKey=r?.pageKey||null;
        if(tmp.length+out.length>=limit)break;
      }while(pageKey);
      ok=true;
    }catch(e){
      if(window>1000){window=Math.max(1000,Math.floor(window/2));continue}
      throw e;
    }
    if(ok){
      tmp.sort((a,b)=>String(b?.metadata?.blockTimestamp||'').localeCompare(String(a?.metadata?.blockTimestamp||'')));
      for(const tr of tmp){out.push(tr);if(out.length>=limit)break}
      if(fromBlock===0)break;
      toBlock=fromBlock-1;windows++;
      if(windows%5===0&&window<250000)window=Math.min(250000,window*2);
      if(windows>5000)break;
    }
  }
  const blocks=out.map(loanRepayTransferBlock).filter(x=>Number.isFinite(x)&&x>0);
  const oldestBlock=blocks.length?Math.min(...blocks):null;
  const newestBlock=blocks.length?Math.max(...blocks):null;
  return {transfers:out,newestBlock,oldestBlock,nextToBlock:oldestBlock!=null&&oldestBlock>0?oldestBlock-1:null};
}

async function loanFindOpeningByPosition(wallet,positionRef){
  const burns=await loanBurnCandidatesForWallet(wallet),hits=[];
  for(const tr of new Map(burns.map(t=>[norm(t.hash),t])).values()){
    const rows=await loanBuildRows(wallet,[tr]);
    for(const r of rows)if(r.eventId===Number(positionRef))hits.push({hash:r.tx,date:r.date,
      logIndex:r.openingEventLogIndex,eventValue3:r.rawType,principal:Number(ethers.formatUnits(BigInt(r.openingProof.raw),18)),
      eventContract:OPTIONS,raw:r.rawParams});
  }
  return hits.length===1?hits[0]:null;
}

async function loanVerifyRepaymentModels(continueOlder=false){
  const btn=document.getElementById('loanRepayVerifyRun'),olderBtn=document.getElementById('loanRepayVerifyOlder'),result=document.getElementById('loanRepayVerifyResult');
  const requestedScanLimit=Math.max(50,Math.min(10000,Number(document.getElementById('loanRepayVerifyLimit')?.value||500)));
  const target=String(document.getElementById('loanRepayVerifyType')?.value||'all');
  const autoExtendedDepth=target==='5'&&document.getElementById('loanRepayVerifyAutoExtended')?.checked!==false;
  // Typ 5 ist selten. Im automatischen historischen Prüfmodus wird deshalb der dokumentierte
  // Vollscan bis 10'000 Repay-Transfers verwendet, ohne irgendein Zinsmodell vorauszusetzen.
  const scanLimit=autoExtendedDepth?10000:requestedScanLimit;
  if(btn)btn.disabled=true;if(olderBtn)olderBtn.disabled=true;if(result)result.innerHTML='';
  try{
    if(continueOlder&&(!LOAN_REPAY_VERIFY_CONTINUATION||LOAN_REPAY_VERIFY_CONTINUATION.target!==target)){
      loanRepayVerifySetState('Ermittle zuerst den Fortsetzungspunkt nach den bereits geprüften neuesten 10’000 Repays …');
      const firstRange=await loanGlobalRepayTransfers(10000);
      LOAN_REPAY_VERIFY_CONTINUATION={target,totalChecked:firstRange.transfers.length,batch:1,nextToBlock:firstRange.nextToBlock};
    }
    const continuation=continueOlder?LOAN_REPAY_VERIFY_CONTINUATION:null;
    const startToBlock=continuation?.nextToBlock??null;
    if(continueOlder&&startToBlock==null)throw new Error('Kein älterer Blockbereich mehr verfügbar.');
    const effectiveLimit=continueOlder?10000:scanLimit;
    loanRepayVerifySetState(continueOlder
      ? `Suche weitere ${effectiveLimit} ältere Repays vor Block ${startToBlock} …`
      : (autoExtendedDepth
        ? `Historische Typ-5-Suche: prüfe automatisch bis zu ${effectiveLimit} globale v$→Loan-Contract Repay-Txs …`
        : `Suche bis zu ${effectiveLimit} globale v$→Loan-Contract Repay-Txs …`));
    const range=await loanGlobalRepayTransfers(effectiveLimit,startToBlock);
    const trs=range.transfers;
    const rows=[];let checked=0;
    const typeStats=new Map(),unknownStats=new Map();
    const KNOWN_REPAY_TYPES=new Set(['0','1','2','3','4','5']);
    const maxRows=(target==='all'||target==='unknown')?100:5;
    for(const tr of trs){
      checked++;if(checked===1||checked%25===0)loanRepayVerifySetState(`Prüfe Repay ${checked}/${trs.length} · ${rows.length} Treffer …`);
      for(const rp of await loanBuildRepayments(norm(tr?.from||''),tr)){
      loanRepayVerifySetState(`Repay Position ${rp.positionRef}: suche Eröffnung …`);
      let opening=null;
      try{opening=await loanFindOpeningByPosition(rp.wallet,rp.positionRef)}catch(e){console.warn('[Repay opening lookup]',e)}
      const resolvedType=String(opening?.eventValue3??'–');
      typeStats.set(resolvedType,(typeStats.get(resolvedType)||0)+1);
      if(!KNOWN_REPAY_TYPES.has(resolvedType))unknownStats.set(resolvedType,(unknownStats.get(resolvedType)||0)+1);
      if(target==='unknown'){
        if(KNOWN_REPAY_TYPES.has(resolvedType))continue;
      }else if(target!=='all'){
        const allowed=new Set(target.split(',').map(x=>x.trim()).filter(Boolean));
        if(!allowed.has(resolvedType))continue;
      }
      if(rows.length<maxRows)rows.push({rp,opening});
      }
    }

    const html=rows.map(({rp,opening})=>{
      const typ=opening?.eventValue3||'–',booster=LOAN_BOOSTER_BY_EVENT_VALUE3[String(typ)]||'–';
      const paidVsPrincipal=(rp.paid!=null&&rp.principal>0)?rp.paid/rp.principal:null;
      let modelCheck='–';
      if(String(typ)==='0'||String(typ)==='1'){
        if(paidVsPrincipal!=null&&loanClose(paidVsPrincipal,1,.001))modelCheck='100 % Principal · bestätigt';
        else if(paidVsPrincipal!=null)modelCheck=`${loanNum(paidVsPrincipal*100,4)} % des Principal`;
      }else if(String(typ)==='2'||String(typ)==='3'){
        if(paidVsPrincipal!=null&&loanClose(paidVsPrincipal,1.18,.001))modelCheck='118 % Principal · bestätigt';
        else if(paidVsPrincipal!=null)modelCheck=`${loanNum(paidVsPrincipal*100,4)} % des Principal`;
      }else if(String(typ)==='5'){
        // Extended / Second Chance: keine 18-%-Annahme. Nur reale Repay-Daten auswerten.
        if(rp.paid!=null&&rp.principal!=null&&rp.principal>0){
          modelCheck=`Extended on-chain · bezahlt ${loanNum(rp.paid,8)} v$ / Principal ${loanNum(rp.principal,8)} v$ · Differenz ${loanNum(rp.paid-rp.principal,8)} v$ (${loanNum((rp.paid/rp.principal-1)*100,4)} %)`;
        }else modelCheck='Extended · Repay-Daten unvollständig';
      }
      return `<tr>
        <td>${loanDate(rp.date)}</td><td>${loanDiagEsc(short(rp.wallet))}</td><td>${rp.positionRef}</td>
        <td>${loanDiagEsc(typ)}</td><td>${loanDiagEsc(booster)}</td>
        <td style="text-align:right">${rp.principal==null?'–':loanNum(rp.principal,8)+' v$'}</td>
        <td style="text-align:right">${rp.paid==null?'–':loanNum(rp.paid,8)+' v$'}</td>
        <td style="text-align:right">${rp.interest==null?'–':loanNum(rp.interest,8)+' v$'}</td>
        <td style="text-align:right">${rp.interestRate==null?'–':loanNum(rp.interestRate,4)+' %'}</td>
        <td>${loanDiagEsc(modelCheck)}</td>
        <td>${opening?loanDate(opening.date):'–'}</td>
        <td><a target="_blank" href="https://bscscan.com/tx/${rp.tx}">Repay</a>${opening?` · <a target="_blank" href="https://bscscan.com/tx/${opening.hash}">Eröffnung</a>`:''}</td>
      </tr>`;
    }).join('');

    const statRows=[...typeStats.entries()].sort((a,b)=>b[1]-a[1]).map(([typ,n])=>{
      const known=KNOWN_REPAY_TYPES.has(String(typ));
      return `<tr><td>${loanDiagEsc(typ)}</td><td style="text-align:right">${n}</td><td>${known?'bekannt':'UNBEKANNT · prüfen'}</td><td>${loanDiagEsc(LOAN_BOOSTER_BY_EVENT_VALUE3[String(typ)]||'–')}</td></tr>`;
    }).join('');
    const unknownTotal=[...unknownStats.values()].reduce((a,b)=>a+b,0);
    const previousChecked=continueOlder?Number(continuation?.totalChecked||0):0;
    const cumulativeChecked=previousChecked+checked;
    const batchNumber=continueOlder?Number(continuation?.batch||1)+1:1;
    LOAN_REPAY_VERIFY_CONTINUATION={target,totalChecked:cumulativeChecked,batch:batchNumber,nextToBlock:range.nextToBlock};
    result.innerHTML=`
      <div class="loan-summary">
        <div class="metric"><b>${checked}</b><span>Repay-Txs in Batch ${batchNumber}</span></div>
        <div class="metric"><b>${cumulativeChecked}</b><span>kumuliert geprüft</span></div>
        <div class="metric"><b>${typeStats.size}</b><span>Event-Werte gefunden</span></div>
        <div class="metric"><b>${unknownTotal}</b><span>unbekannte Typ-Fälle</span></div>
        <div class="metric"><b>${rows.length}</b><span>angezeigte Treffer</span></div>
      </div>
      <div class="muted" style="margin:8px 0">Blockbereich Batch ${batchNumber}: ${range.newestBlock??'–'} bis ${range.oldestBlock??'–'} · nächste Fortsetzung vor Block ${range.nextToBlock??'–'}</div>
      <div class="wrap"><table class="project-data-table" style="min-width:720px"><thead><tr>
        <th>Event-Wert 3</th><th>Anzahl</th><th>Status</th><th>bekannter Booster</th>
      </tr></thead><tbody>${statRows||'<tr><td colspan="4">Keine Eröffnungs-Typen aufgelöst.</td></tr>'}</tbody></table></div>
      <div class="wrap" style="margin-top:10px"><table class="project-data-table" style="min-width:1500px"><thead><tr>
        <th>Repay-Datum</th><th>Wallet</th><th>Position</th><th>Event-Wert 3</th><th>Booster</th>
        <th>Principal</th><th>bezahlt</th><th>Zins</th><th>Zinssatz</th><th>Modell-Check</th><th>Eröffnung</th><th>Tx</th>
      </tr></thead><tbody>${html||'<tr><td colspan="12">Keine passenden Repay-Fälle gefunden.</td></tr>'}</tbody></table></div>`;
    const extendedExhausted=target==='5'&&rows.length===0&&checked===trs.length;
    loanRepayVerifySetState(extendedExhausted
      ? `Kein Typ-5-Repay in Batch ${batchNumber}: ${checked} Repays geprüft · kumuliert ${cumulativeChecked}. Mit „Weitere 10’000 ältere Repays prüfen“ kann die Suche vor Block ${range.nextToBlock??'–'} fortgesetzt werden.`
      : `Fertig: ${checked} Repay-Txs geprüft · ${typeStats.size} Event-Wert(e) · ${unknownTotal} unbekannte Typ-Fälle · ${rows.length} Treffer angezeigt.`,
      extendedExhausted?'warn':((rows.length||typeStats.size)?'ok':'warn'));
  }catch(e){
    console.error('[Loan repay model verify]',e);loanRepayVerifySetState(`Fehler: ${e?.message||e}`,'err');
  }finally{if(btn)btn.disabled=false;if(olderBtn)olderBtn.disabled=!Number.isFinite(LOAN_REPAY_VERIFY_CONTINUATION?.nextToBlock)}
}

function loanDiagSetState(text,kind='muted'){
  const el=document.getElementById('loanDiagState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';el.textContent=text;
}
function loanDiagEsc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function loanDiagTxDate(receipt,transfer){
  let d=transfer?.metadata?.blockTimestamp||null;
  if(!d&&receipt?.blockNumber){
    try{const b=await rpc('eth_getBlockByNumber',[receipt.blockNumber,false]);if(b?.timestamp)d=new Date(Number(BigInt(b.timestamp))*1000).toISOString()}catch{}
  }
  return d;
}
async function loanDiagTransaction(hash){
  const h=String(hash||'').toLowerCase();if(!h)return null;if(LOAN_TX_CACHE.has(h))return LOAN_TX_CACHE.get(h);
  const tx=await rpc('eth_getTransactionByHash',[h]);LOAN_TX_CACHE.set(h,tx||null);return tx||null;
}
function loanDiagInputWords(input){
  const h=String(input||'').replace(/^0x/,'');if(h.length<=8)return [];
  const payload=h.slice(8),out=[];for(let i=0;i+64<=payload.length;i+=64){try{out.push(BigInt('0x'+payload.slice(i,i+64)))}catch{}}return out;
}
function loanDiagSmallPositionCandidates(tx,receipt,currentPosition){
  const cur=BigInt(currentPosition);const hits=[];
  const add=(value,source)=>{try{const n=BigInt(value);if(n===cur||n<=50n||n>=1000000000n)return;hits.push({n,source})}catch{}};
  loanDiagInputWords(tx?.input).forEach((n,i)=>add(n,`Tx-Input Wort ${i+1}`));
  for(const [logIndex,l] of (receipt?.logs||[]).entries()){
    if(String(l?.topics?.[0]||'').toLowerCase()===LOAN_TRANSFER_TOPIC)continue;
    loanDataWords(l?.data).forEach((n,i)=>add(n,`Log ${logIndex} Data-Wort ${i+1}`));
    (l?.topics||[]).slice(1).forEach((t,i)=>{try{add(BigInt(t),`Log ${logIndex} Topic ${i+1}`)}catch{}});
  }
  const seen=new Set();return hits.filter(x=>{const k=x.n.toString();if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>Number(a.n-b.n));
}
function loanDiagTxDetailsHtml(tx,receipt,currentPosition){
  if(!tx&&!receipt)return '<div class="warn">Transaktionsdetails nicht verfügbar.</div>';
  const input=String(tx?.input||'0x'),selector=input.length>=10?input.slice(0,10):'–',inputWords=loanDiagInputWords(input);
  const candidateRows=loanDiagSmallPositionCandidates(tx,receipt,currentPosition).map(x=>`<tr><td><b>${loanDiagEsc(x.n.toString())}</b></td><td>${loanDiagEsc(x.source)}</td></tr>`).join('');
  const logRows=(receipt?.logs||[]).map((l,logIndex)=>{
    if(String(l?.topics?.[0]||'').toLowerCase()===LOAN_TRANSFER_TOPIC)return '';
    const words=loanDataWords(l?.data),topics=(l?.topics||[]).map((t,i)=>`t${i}=${t}`).join(' | ');
    return `<tr><td>${logIndex}</td><td class="loan-link">${loanDiagEsc(norm(l?.address||''))}</td><td class="loan-raw">${loanDiagEsc(topics||'–')}</td><td class="loan-raw">${loanDiagEsc(words.length?words.map((w,i)=>`w${i+1}=${w.toString()}`).join(' | '):String(l?.data||'–'))}</td></tr>`;
  }).filter(Boolean).join('');
  return `<details open style="margin-top:10px"><summary><b>Typ-5-Diagnose · Tx-Input + Non-Transfer-Events</b></summary>
    <div class="muted" style="margin:8px 0">Gesucht wird insbesondere eine zweite kleine Positionsnummer neben der neuen Position ${loanDiagEsc(currentPosition.toString())}. Keine automatische Alt→Neu-Zuordnung ohne eindeutigen Beleg.</div>
    <div class="wrap"><table class="project-data-table" style="min-width:900px"><tbody>
      <tr><th>Tx von</th><td class="loan-link">${loanDiagEsc(norm(tx?.from||''))}</td></tr><tr><th>Tx an</th><td class="loan-link">${loanDiagEsc(norm(tx?.to||''))}</td></tr>
      <tr><th>Function Selector</th><td class="loan-raw">${loanDiagEsc(selector)}</td></tr><tr><th>Input-Wörter dezimal</th><td class="loan-raw">${loanDiagEsc(inputWords.length?inputWords.map((w,i)=>`w${i+1}=${w.toString()}`).join(' | '):'–')}</td></tr>
      <tr><th>Tx-Input roh</th><td class="loan-raw">${loanDiagEsc(input)}</td></tr>
    </tbody></table></div>
    <div style="margin-top:10px"><b>Mögliche weitere Positionsnummern</b></div><div class="wrap"><table class="project-data-table" style="min-width:520px"><thead><tr><th>Wert</th><th>Fundstelle</th></tr></thead><tbody>${candidateRows||'<tr><td colspan="2">Keine weitere kleine Ganzzahl &gt; 50 und &lt; 1 Mrd. gefunden.</td></tr>'}</tbody></table></div>
    <div style="margin-top:10px"><b>Alle Non-Transfer-Events der Transaktion</b></div><div class="wrap"><table class="project-data-table" style="min-width:1250px"><thead><tr><th>Log</th><th>Contract</th><th>Topics</th><th>Data / Wörter dezimal</th></tr></thead><tbody>${logRows||'<tr><td colspan="4">Keine Non-Transfer-Events gefunden.</td></tr>'}</tbody></table></div>
  </details>`;
}
async function loanSearchPositionBackwards(){
  const wallet=norm(document.getElementById('loanDiagWallet')?.value||'');
  let position;
  try{position=BigInt(String(document.getElementById('loanDiagPosition')?.value||'').trim())}catch{loanDiagSetState('Ungültige Position / Referenz.','err');return}
  if(!/^0x[0-9a-f]{40}$/.test(wallet)){loanDiagSetState('Ungültige EVM-Wallet-Adresse.','err');return}
  const out=document.getElementById('loanDiagResult');if(out)out.innerHTML='';
  loanDiagSetState(`Suche ${short(wallet)} · Referenz ${position.toString()} …`);
  try{
    const trs=await loanBurnCandidatesForWallet(wallet);
    const byHash=new Map();
    for(const tr of trs){const h=String(tr?.hash||'').toLowerCase();if(!h)continue;if(!byHash.has(h))byHash.set(h,[]);byHash.get(h).push(tr)}
    const direct=[],candidates=[];let done=0;
    for(const [hash,items] of byHash){
      done++;if(done===1||done%10===0)loanDiagSetState(`Prüfe ${done}/${byHash.size} mögliche Eröffnungs-Txs …`);
      const receipt=await loanReceipt(hash);if(!receipt||receipt.status==='0x0')continue;
      const wt='0x'+wallet.slice(2).padStart(64,'0');
      for(const [logIndex,l] of (receipt.logs||[]).entries()){
        if(String(l?.topics?.[0]||'').toLowerCase()===LOAN_TRANSFER_TOPIC)continue;
        if(!(l?.topics||[]).some(t=>String(t||'').toLowerCase()===wt))continue;
        const words=loanDataWords(l.data);if(!words.length)continue;
        if(words.some(w=>w===position))direct.push({hash,items,receipt,event:{logIndex,address:norm(l.address),words}});
      }
      const best=loanFindEvent(receipt,wallet);
      if(best)candidates.push({hash,date:await loanDiagTxDate(receipt,items[0]),event:best});
    }
    candidates.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    if(direct.length){
      const rows=[];
      for(const hit of direct){
        const date=await loanDiagTxDate(hit.receipt,hit.items[0]),ev=hit.event;
        const ev3=ev.words.length>=3?ev.words[2].toString():'';
        const booster=LOAN_BOOSTER_BY_EVENT_VALUE3[ev3]||'–';
        rows.push(`<tr><td>${loanDate(date)}</td><td><a target="_blank" href="https://bscscan.com/tx/${hit.hash}">${short(hit.hash)}</a></td><td>${ev.logIndex}</td><td class="loan-link">${loanDiagEsc(ev.address)}</td><td class="loan-raw">${loanDiagEsc(ev.words.map(x=>x.toString()).join(' | '))}</td><td>${loanDiagEsc(ev3||'–')}</td><td>${loanDiagEsc(booster)}</td></tr>`);
      }
      const detailHtml=[];
      for(const hit of direct){
        const tx=await loanDiagTransaction(hit.hash).catch(()=>null);
        detailHtml.push(loanDiagTxDetailsHtml(tx,hit.receipt,position));
      }
      out.innerHTML=`<div class="ok"><b>${direct.length} direkter Treffer</b> für Referenz ${position.toString()}.</div><div class="wrap" style="margin-top:8px"><table class="project-data-table"><thead><tr><th>Datum</th><th>Tx</th><th>Log</th><th>Event-Contract</th><th>Data-Werte dezimal</th><th>Event-Wert 3</th><th>Booster</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>${detailHtml.join('')}`;
      loanDiagSetState(`Fertig: ${direct.length} direkter Treffer · Tx-Input und Non-Transfer-Events eingeblendet.`, 'ok');
    }else{
      const rows=candidates.slice(0,40).map(c=>{
        const ev=c.event,ev3=ev.words.length>=3?ev.words[2].toString():'',booster=LOAN_BOOSTER_BY_EVENT_VALUE3[ev3]||'–';
        return `<tr><td>${loanDate(c.date)}</td><td><a target="_blank" href="https://bscscan.com/tx/${c.hash}">${short(c.hash)}</a></td><td>${ev.index}</td><td>${ev.words.length?loanDiagEsc(ev.words[0].toString()):'–'}</td><td>${loanDiagEsc(ev3||'–')}</td><td>${loanDiagEsc(booster)}</td><td class="loan-raw">${loanDiagEsc(ev.words.map(x=>x.toString()).join(' | '))}</td></tr>`;
      }).join('');
      out.innerHTML=`<div class="warn"><b>Kein direkter Datenwert ${position.toString()} gefunden.</b> Unten stehen die bis zu 40 jüngsten erkannten Options-/Loan-Events dieses Wallets zum Abgleich.</div><div class="wrap" style="margin-top:8px"><table class="project-data-table"><thead><tr><th>Datum</th><th>Tx</th><th>Log</th><th>Event-Wert 1 / Option-Kandidat</th><th>Event-Wert 3</th><th>Booster</th><th>Rohwerte</th></tr></thead><tbody>${rows||'<tr><td colspan="7">Keine Kandidaten gefunden.</td></tr>'}</tbody></table></div>`;
      loanDiagSetState(`Fertig: kein direkter Treffer; ${byHash.size} mögliche Eröffnungs-Txs geprüft.`, 'warn');
    }
  }catch(e){console.error('[Loans position diagnostic]',e);loanDiagSetState(`Fehler: ${e?.message||e}`,'err')}
}


const LOAN_EIP1967_IMPLEMENTATION_SLOT='0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc';

function loanStateSetState(text,kind='muted'){
  const el=document.getElementById('loanStateState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';el.textContent=text;
}
function loanStateHexWord(v){
  try{return BigInt(v).toString(16).padStart(64,'0')}catch{return ''}
}
function loanStateDecodeAddressWord(wordHex){
  const h=String(wordHex||'').replace(/^0x/,'').padStart(64,'0');
  const lead=h.slice(0,24);
  if(!/^0+$/.test(lead))return null;
  const addr='0x'+h.slice(-40);
  return /^0x0{40}$/i.test(addr)?null:norm(addr);
}
function loanStateReturnWords(data){
  const h=String(data||'').replace(/^0x/,'');
  if(!h||h.length%64!==0)return [];
  const out=[];
  for(let i=0;i<h.length;i+=64){
    const raw=h.slice(i,i+64);
    try{
      const n=BigInt('0x'+raw);
      const addr=loanStateDecodeAddressWord(raw);
      let as18='–';
      if(n>0n){
        const whole=n/1000000000000000000n, frac=n%1000000000000000000n;
        if(whole<1000000000000n){
          const fs=frac.toString().padStart(18,'0').replace(/0+$/,'').slice(0,8);
          as18=whole.toString()+(fs?'.'+fs:'');
        }
      }
      let time='–';
      if(n>=946684800n&&n<=4102444800n){
        try{time=new Date(Number(n)*1000).toISOString()}catch{}
      }
      out.push({index:out.length+1,raw:'0x'+raw,uint:n.toString(),as18,address:addr||'–',timestamp:time});
    }catch{}
  }
  return out;
}
function loanStateExtractSelectors(bytecode){
  const h=String(bytecode||'').replace(/^0x/,'').toLowerCase(),set=new Set();
  // PUSH4 <selector>. Solidity/Vyper dispatcher selectors appear this way in runtime bytecode.
  for(const m of h.matchAll(/63([0-9a-f]{8})/g))set.add('0x'+m[1]);
  return [...set];
}
function loanStateCallData(selector,types,values){
  const enc=types.length?ethers.AbiCoder.defaultAbiCoder().encode(types,values).slice(2):'';
  return selector+enc;
}
async function loanStateEthCall(to,data){
  try{
    const r=await rpc('eth_call',[{to,data},'latest']);
    if(!r||r==='0x'||/^0x0*$/.test(r))return null;
    return r;
  }catch{return null}
}
async function loanReadPositionState(){
  const wallet=norm(document.getElementById('loanStateWallet')?.value||'');
  let position;
  try{position=BigInt(String(document.getElementById('loanStatePosition')?.value||'').trim())}catch{loanStateSetState('Ungültige Position.','err');return}
  if(!/^0x[0-9a-f]{40}$/.test(wallet)){loanStateSetState('Ungültige EVM-Wallet-Adresse.','err');return}
  const btn=document.getElementById('loanStateRun'),out=document.getElementById('loanStateResult');
  if(btn)btn.disabled=true;if(out)out.innerHTML='';
  loanStateSetState(`Lese Proxy/Implementation und prüfe Position ${position.toString()} …`);
  try{
    const storage=await rpc('eth_getStorageAt',[LOAN_OPTIONS_CONTRACT,LOAN_EIP1967_IMPLEMENTATION_SLOT,'latest']);
    const impl=storage&&storage!=='0x'?norm('0x'+String(storage).replace(/^0x/,'').slice(-40)):null;
    if(!impl||!/^0x[0-9a-f]{40}$/.test(impl))throw new Error('Implementation-Adresse aus EIP-1967-Slot nicht lesbar.');
    const bytecode=await rpc('eth_getCode',[impl,'latest']);
    const extracted=loanStateExtractSelectors(bytecode);
    const namedSignatures=[
      'loan(uint256)','loans(uint256)','getLoan(uint256)','position(uint256)','positions(uint256)','getPosition(uint256)',
      'option(uint256)','options(uint256)','getOption(uint256)','debt(uint256)','debts(uint256)',
      'loan(address,uint256)','loans(address,uint256)','position(address,uint256)','positions(address,uint256)',
      'getLoan(address,uint256)','getPosition(address,uint256)'
    ];
    const named=new Map(namedSignatures.map(sig=>['0x'+ethers.id(sig).slice(2,10),sig]));
    const selectors=[...new Set([...extracted,...named.keys()])];
    const positionHex=loanStateHexWord(position);
    const walletHex=wallet.slice(2).padStart(64,'0');
    const probes=[];
    for(const selector of selectors){
      const known=named.get(selector)||'';
      probes.push({selector,signature:known,form:'(uint256 position)',data:selector+positionHex});
      probes.push({selector,signature:known,form:'(address wallet, uint256 position)',data:selector+walletHex+positionHex});
      probes.push({selector,signature:known,form:'(uint256 position, address wallet)',data:selector+positionHex+walletHex});
      // no-arg is useful for selectors that reveal global config/rate/status constants.
      probes.push({selector,signature:known,form:'()',data:selector});
    }
    const successes=[];
    const concurrency=8;
    let cursor=0,done=0;
    const worker=async()=>{
      while(cursor<probes.length){
        const idx=cursor++,p=probes[idx];
        const ret=await loanStateEthCall(LOAN_OPTIONS_CONTRACT,p.data);
        done++;
        if(done===1||done%40===0)loanStateSetState(`State-Probe ${done}/${probes.length} · ${successes.length} nichtleere Treffer …`);
        if(ret){
          const words=loanStateReturnWords(ret);
          successes.push({...p,ret,words});
        }
      }
    };
    await Promise.all(Array.from({length:Math.min(concurrency,probes.length)},worker));

    // Deduplicate identical selector/form/results and prioritize results that contain position-like / v$-like values.
    const seen=new Set(),rows=[];
    for(const hit of successes){
      const k=hit.selector+'|'+hit.form+'|'+hit.ret;if(seen.has(k))continue;seen.add(k);
      let score=0;
      for(const w of hit.words){
        try{
          const n=BigInt(w.uint);
          if(n===position)score+=8;
          if(n>=1000000000000000000n&&n<=1000000000000000000000000n)score+=3;
          if(n===820000000000000000000n||n===967600000000000000000n)score+=20;
          if(n>=946684800n&&n<=4102444800n)score+=2;
        }catch{}
      }
      rows.push({...hit,score});
    }
    rows.sort((a,b)=>b.score-a.score||a.selector.localeCompare(b.selector));

    const resultRows=rows.map(hit=>{
      const wordHtml=hit.words.length?hit.words.map(w=>`<div style="margin:2px 0"><b>w${w.index}</b> · uint ${loanDiagEsc(w.uint)} · /1e18 ${loanDiagEsc(w.as18)} · addr ${loanDiagEsc(w.address)} · time ${loanDiagEsc(w.timestamp)}</div>`).join(''):`<span class="loan-raw">${loanDiagEsc(hit.ret)}</span>`;
      return `<tr><td class="loan-raw">${loanDiagEsc(hit.selector)}</td><td>${loanDiagEsc(hit.signature||'unbekannter Selector')}</td><td>${loanDiagEsc(hit.form)}</td><td style="text-align:right">${hit.score}</td><td class="loan-raw">${wordHtml}<details><summary>Rohantwort</summary>${loanDiagEsc(hit.ret)}</details></td></tr>`;
    }).join('');

    const extractedNamed=extracted.map(s=>`${s}${named.has(s)?` = ${named.get(s)}`:''}`).join(' · ');
    out.innerHTML=`
      <div class="wrap"><table class="project-data-table" style="min-width:900px"><tbody>
        <tr><th>Options-Proxy</th><td class="loan-link">${loanDiagEsc(LOAN_OPTIONS_CONTRACT)}</td></tr>
        <tr><th>EIP-1967 Implementation</th><td class="loan-link">${loanDiagEsc(impl)}</td></tr>
        <tr><th>Runtime-Bytecode</th><td>${String(bytecode||'0x').length>2?Math.floor((String(bytecode).length-2)/2).toLocaleString('de-CH')+' Bytes':'–'}</td></tr>
        <tr><th>PUSH4-Selectoren</th><td>${extracted.length}</td></tr>
        <tr><th>Position</th><td>${loanDiagEsc(position.toString())}</td></tr>
        <tr><th>Wallet</th><td class="loan-link">${loanDiagEsc(wallet)}</td></tr>
      </tbody></table></div>
      <details style="margin-top:8px"><summary><b>Gefundene Runtime-Selectoren (${extracted.length})</b></summary><div class="loan-raw" style="word-break:break-all">${loanDiagEsc(extractedNamed||'keine')}</div></details>
      <div class="muted" style="margin:10px 0">
        Treffer werden nur als Roh-State angezeigt. „/1e18“ ist lediglich eine technische Dezimalansicht für mögliche 18-Decimal-Werte, keine fachliche Interpretation.
        Score dient nur zum Sortieren auffälliger Antworten; er ist kein Beweis.
      </div>
      <div class="wrap"><table class="project-data-table" style="min-width:1450px"><thead><tr>
        <th>Selector</th><th>bekannte Signatur</th><th>Probeform</th><th style="text-align:right">Score</th><th>Return-Wörter</th>
      </tr></thead><tbody>${resultRows||'<tr><td colspan="5">Keine nichtleeren eth_call-Antworten gefunden.</td></tr>'}</tbody></table></div>`;
    loanStateSetState(`Fertig: ${selectors.length} Selectoren · ${probes.length} eth_call-Proben · ${rows.length} nichtleere Treffer.`,rows.length?'ok':'warn');
  }catch(e){
    console.error('[Loan contract state diagnostic]',e);
    loanStateSetState(`Fehler: ${e?.message||e}`,'err');
  }finally{if(btn)btn.disabled=false}
}


const LOAN_POSITION_STRUCT_SELECTOR='0xe4ba13c7';

function loanStatusCompareSetState(text,kind='muted'){
  const el=document.getElementById('loanStatusCompareState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';el.textContent=text;
}
function loanStatusKnownLifecycleLabel(r){
  if(r?.repaymentDate)return 'zurückbezahlt';
  if(r?.swapDate)return 'Swap erkannt';
  if(String(r?.rawType??'').trim()==='5'||r?.type==='TLN Gold Extended')return 'Extended · Wait to Swap (fachlich bekannt)';
  if(/Rebound/i.test(String(r?.type||'')))return 'Rebound · Wait to Swap (fachlich bekannt)';
  return 'älterer Kontrollfall / Lifecycle prüfen';
}
async function loanReadPositionStructRaw(position,wallet){
  const posHex=loanStateHexWord(BigInt(position));
  const walletHex=String(wallet||'').replace(/^0x/,'').toLowerCase().padStart(64,'0');
  const forms=[
    {form:'(uint256 position)',data:LOAN_POSITION_STRUCT_SELECTOR+posHex},
    {form:'(uint256 position, address wallet)',data:LOAN_POSITION_STRUCT_SELECTOR+posHex+walletHex},
    {form:'(address wallet, uint256 position)',data:LOAN_POSITION_STRUCT_SELECTOR+walletHex+posHex}
  ];
  for(const f of forms){
    const ret=await loanStateEthCall(LOAN_OPTIONS_CONTRACT,f.data);
    if(ret){
      const words=loanStateReturnWords(ret);
      if(words.length>=2)return {form:f.form,ret,words};
    }
  }
  return null;
}
async function loanComparePositionStatusFields(){
  const out=document.getElementById('loanStatusCompareResult');
  const btn=document.getElementById('loanStatusCompareRun');
  const limit=Math.max(5,Math.min(200,Number(document.getElementById('loanStatusCompareLimit')?.value||40)));
  if(btn)btn.disabled=true;if(out)out.innerHTML='';
  try{
    const mode=document.getElementById('loanStatusCompareMode')?.value||'mixed';
    const allRows=(LOAN_DISCOVERY_ROWS||[]).filter(r=>r?.eventId&&r?.wallet);
    const isWaitType=r=>{
      const raw=String(r?.rawType??'').trim(),typ=String(r?.type||'');
      return raw==='5'||typ==='TLN Gold Extended'||/Rebound/i.test(typ);
    };
    const newest=(arr,n)=>[...arr].sort((a,b)=>Number(b?.eventId||0)-Number(a?.eventId||0)).slice(0,n);
    const oldest=(arr,n)=>[...arr].sort((a,b)=>Number(a?.eventId||0)-Number(b?.eventId||0)).slice(0,n);
    let rows;
    if(mode==='old'){
      rows=oldest(allRows.filter(r=>!isWaitType(r)),limit);
    }else if(mode==='all'){
      rows=newest(allRows,limit);
    }else if(mode==='collateral'){
      const waitRows=newest(allRows.filter(isWaitType),Math.max(5,Math.floor(limit/3)));
      const controlPool=oldest(allRows.filter(r=>!isWaitType(r)),Math.max(limit*3,80));
      rows=[...waitRows,...controlPool];
    }else{
      const waitCount=Math.max(3,Math.floor(limit/3));
      const controlCount=Math.max(3,limit-waitCount);
      rows=[...newest(allRows.filter(isWaitType),waitCount),...oldest(allRows.filter(r=>!isWaitType(r)),controlCount)];
    }

    if(!rows.length){
      loanStatusCompareSetState('Keine geladenen Loan-Positionen vorhanden. Zuerst Loans on-chain neu laden.','warn');
      return;
    }

    const result=[];
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      if(i===0||i%5===0)loanStatusCompareSetState(`Lese Struct ${i+1}/${rows.length} …`);
      const state=await loanReadPositionStructRaw(r.eventId,r.wallet);
      if(!state)continue;
      const words=state.words;
      const last=words.at(-1)?.uint??'–';
      const w5=BigInt(words[4]?.uint||0),w6=BigInt(words[5]?.uint||0);
      const collateralCandidate=(w5>0n||w6>0n);
      result.push({r,state,last,collateralCandidate});
    }

    let shown=result;
    if(mode==='collateral'){
      const waits=result.filter(v=>isWaitType(v.r)).slice(0,Math.max(5,Math.floor(limit/3)));
      const controls=result.filter(v=>!isWaitType(v.r)&&v.collateralCandidate).slice(0,Math.max(5,limit-waits.length));
      shown=[...waits,...controls];
    }
    const counts=new Map();
    for(const x of shown)counts.set(x.last,(counts.get(x.last)||0)+1);

    const summary=[...counts.entries()].sort((a,b)=>b[1]-a[1]).map(([v,n])=>
      `<tr><td>${loanDiagEsc(v)}</td><td style="text-align:right">${n}</td></tr>`).join('');

    const html=shown.map(({r,state,last,collateralCandidate})=>{
      const words=state.words;
      const wordText=words.map(w=>`w${w.index}=${w.uint}${w.as18!=='–'?` (/1e18 ${w.as18})`:''}${w.timestamp!=='–'?` (${w.timestamp})`:''}`).join(' · ');
      return `<tr>
        <td>${loanDate(r.date)}</td>
        <td>${loanDiagEsc(r.idLabel||('#'+r.eventId))}</td>
        <td>${loanDiagEsc(r.type||'–')}</td>
        <td>${loanDiagEsc(loanStatusKnownLifecycleLabel(r))}</td>
        <td>${r.repaymentDate?loanDate(r.repaymentDate):'–'}</td>
        <td>${collateralCandidate?'<b>positiver w5/w6-Kandidat</b>':'–'}</td>
        <td style="text-align:right"><b>${loanDiagEsc(last)}</b></td>
        <td>${loanDiagEsc(state.form)}</td>
        <td class="loan-raw">${loanDiagEsc(wordText)}</td>
      </tr>`;
    }).join('');

    out.innerHTML=`
      <div class="muted" style="margin-bottom:8px">
        Wichtig: Das letzte Feld wird nur als Rohwert verglichen. Erst wenn derselbe Wert konsistent mit einem bekannten Lifecycle-Zustand korreliert, darf eine fachliche Bezeichnung vergeben werden.
      </div>
      <div style="margin-bottom:10px"><b>Verteilung letztes Struct-Feld</b></div>
      <div class="wrap"><table class="project-data-table" style="min-width:420px"><thead><tr><th>Rohwert</th><th style="text-align:right">Anzahl</th></tr></thead><tbody>${summary||'<tr><td colspan="2">Keine Werte.</td></tr>'}</tbody></table></div>
      <div class="wrap" style="margin-top:10px"><table class="project-data-table" style="min-width:1500px"><thead><tr>
        <th>Eröffnung</th><th>Position</th><th>Typ</th><th>bekannter Lifecycle</th><th>Repay</th><th>VOW-Collateral-Indiz</th><th style="text-align:right">letztes Feld</th><th>Getter-Form</th><th>Struct-Rohwerte</th>
      </tr></thead><tbody>${html||'<tr><td colspan="9">Keine Structs lesbar.</td></tr>'}</tbody></table></div>`;

    loanStatusCompareSetState(`Fertig: ${rows.length} Positionen geprüft · ${result.length} Structs lesbar · ${counts.size} verschiedene letzte Rohwerte · Vergleichsgruppe ${mode}.`,result.length?'ok':'warn');
  }catch(e){
    console.error('[Loan status compare]',e);
    loanStatusCompareSetState(`Fehler: ${e?.message||e}`,'err');
  }finally{if(btn)btn.disabled=false}
}


function loanLifecycleSetState(text,kind='muted'){
  const el=document.getElementById('loanLifecycleState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';
  el.textContent=text;
}
function loanLifecycleFindRowByPosition(position){
  const id=Number(position);
  const matches=(LOAN_DISCOVERY_ROWS||[]).filter(r=>Number(r?.eventId)===id&&r?.wallet);
  if(matches.length===1)return matches[0];
  return null;
}
async function loanLifecycleRelevantTransfers(receipt,wallet){
  const transfers=await loanDecodeTransfers(receipt).catch(()=>[]);
  const w=norm(wallet);
  return transfers.filter(t=>{
    const sym=loanNormSymbol(t?.symbol);
    return ['VOW','V$','VUSD','TLN+','TLNGOLD'].includes(sym)||t.from===w||t.to===w||t.to===LOAN_OPTIONS_CONTRACT||t.from===LOAN_OPTIONS_CONTRACT;
  });
}
async function loanInspectPositionLifecycle(){
  const out=document.getElementById('loanLifecycleResult');
  const btn=document.getElementById('loanLifecycleRun');
  let position;
  try{position=BigInt(String(document.getElementById('loanLifecyclePosition')?.value||'').trim())}
  catch{loanLifecycleSetState('Ungültige Positionsnummer.','err');return}
  const row=loanLifecycleFindRowByPosition(position);
  if(!row){
    loanLifecycleSetState(`Position #${position.toString()} nicht in den geladenen Loan-Daten gefunden. Zuerst „Loans on-chain neu laden“.`, 'warn');
    if(out)out.innerHTML='';
    return;
  }
  const wallet=norm(row.wallet);
  if(btn)btn.disabled=true;if(out)out.innerHTML='';
  loanLifecycleSetState(`Position #${position.toString()} · Wallet automatisch erkannt: ${short(wallet)} · prüfe Lifecycle …`);
  try{
    const state=await loanReadPositionStructRaw(position,wallet);
    const receipt=row.tx?await loanReceipt(row.tx):null;
    const tx=row.tx?await loanDiagTransaction(row.tx):null;
    const transfers=receipt?await loanLifecycleRelevantTransfers(receipt,wallet):[];
    const structWords=state?.words||[];

    const transferRows=transfers.map(t=>`<tr>
      <td>${loanDiagEsc(t.symbol||'–')}</td>
      <td>${loanDiagEsc(t.from||'–')}</td>
      <td>${loanDiagEsc(t.to||'–')}</td>
      <td style="text-align:right">${loanDiagEsc(loanNum(t.amount,8))}</td>
    </tr>`).join('');

    const structRows=structWords.map(w=>`<tr>
      <td>w${w.index}</td>
      <td class="loan-raw">${loanDiagEsc(w.uint)}</td>
      <td style="text-align:right">${loanDiagEsc(w.as18)}</td>
      <td>${loanDiagEsc(w.timestamp)}</td>
      <td class="loan-link">${loanDiagEsc(w.address)}</td>
    </tr>`).join('');

    const knownLifecycle=loanStatusKnownLifecycleLabel(row);
    const relation=row.replacesPositionId?`ersetzt #${row.replacesPositionId}`:(row.replacedByPositionId?`ersetzt durch #${row.replacedByPositionId}`:'–');

    out.innerHTML=`
      <div class="wrap"><table class="project-data-table" style="min-width:900px"><tbody>
        <tr><th>Position</th><td>#${loanDiagEsc(position.toString())}</td></tr>
        <tr><th>Wallet automatisch</th><td class="loan-link">${loanDiagEsc(wallet)}</td></tr>
        <tr><th>Typ</th><td>${loanDiagEsc(row.type||'–')}</td></tr>
        <tr><th>Eröffnung</th><td>${loanDate(row.date)}</td></tr>
        <tr><th>Eröffnungs-Tx</th><td>${row.tx?`<a target="_blank" href="https://bscscan.com/tx/${loanDiagEsc(row.tx)}">${loanDiagEsc(short(row.tx))}</a>`:'–'}</td></tr>
        <tr><th>Bekannter Lifecycle</th><td>${loanDiagEsc(knownLifecycle)}</td></tr>
        <tr><th>Alt/Neu-Bezug</th><td>${loanDiagEsc(relation)}</td></tr>
        <tr><th>Repay-Datum</th><td>${row.repaymentDate?loanDate(row.repaymentDate):'–'}</td></tr>
        <tr><th>Swap-Datum</th><td>${row.swapDate?loanDate(row.swapDate):'noch nicht verifiziert'}</td></tr>
      </tbody></table></div>

      <div style="margin-top:10px"><b>Aktueller Positions-Struct · Getter ${loanDiagEsc(LOAN_POSITION_STRUCT_SELECTOR)}</b></div>
      <div class="wrap"><table class="project-data-table" style="min-width:1000px"><thead><tr>
        <th>Feld</th><th>uint roh</th><th style="text-align:right">/1e18</th><th>Timestamp-Kandidat</th><th>Address-Kandidat</th>
      </tr></thead><tbody>${structRows||'<tr><td colspan="5">Struct nicht lesbar.</td></tr>'}</tbody></table></div>

      <div style="margin-top:10px"><b>Relevante Transfers der Eröffnungs-Tx</b></div>
      <div class="wrap"><table class="project-data-table" style="min-width:1000px"><thead><tr>
        <th>Token</th><th>Von</th><th>An</th><th style="text-align:right">Betrag</th>
      </tr></thead><tbody>${transferRows||'<tr><td colspan="4">Keine relevanten Transfers dekodiert.</td></tr>'}</tbody></table></div>

      ${loanDiagTxDetailsHtml(tx,receipt,position)}
    `;
    loanLifecycleSetState(`Fertig: Position #${position.toString()} · Wallet ${short(wallet)} automatisch aufgelöst.`, 'ok');
  }catch(e){
    console.error('[Loan position lifecycle]',e);
    loanLifecycleSetState(`Fehler: ${e?.message||e}`,'err');
  }finally{if(btn)btn.disabled=false}
}


let LOAN_GLOBAL_REFERENCE_RESULTS=[];

function loanGlobalRefSetState(text,kind='muted'){
  const el=document.getElementById('loanGlobalRefState');if(!el)return;
  el.className=kind==='ok'?'ok':kind==='warn'?'warn':kind==='err'?'err':'muted';
  el.textContent=text;
}
function loanGlobalRefType(rawType,typeLabel){
  const r=String(rawType??'').trim();
  const t=String(typeLabel||'');
  // Current central mapping / working labels:
  // 1 = TLN+ x2, 2 = TLN+ 0.25, 3 = TLN Gold x2, 0 = TLN Gold x4.
  if(r==='2'||/TLN Plus 0\.25/i.test(t))return 'TLN+ 0.25';
  if(r==='1'||/TLN Plus 2x/i.test(t))return 'TLN+ x2';
  if(r==='3'||/TLN Gold Booster ×2/i.test(t))return 'TLN Gold x2';
  if(r==='0'||/TLN Gold Booster ×4/i.test(t))return 'TLN Gold x4';
  return null;
}
function loanGlobalRefLifecycleScore(words){
  if(!Array.isArray(words)||!words.length)return 0;
  let score=0;
  try{
    const w5=BigInt(words[4]?.uint||0),w6=BigInt(words[5]?.uint||0),w7=BigInt(words[6]?.uint||0);
    if(w5>0n)score+=4;
    if(w6>0n)score+=4;
    if(w7===0n)score+=2;
    if(w7===1n)score+=1;
  }catch{}
  return score;
}
async function loanBlockAtOrBeforeDate(dateIso){
  const targetMs=Date.parse(dateIso);
  if(!Number.isFinite(targetMs))throw new Error('Ungültiger historischer Stichtag.');
  const latest=Number(BigInt(await rpc('eth_blockNumber',[])));
  let lo=0,hi=latest,best=0;
  while(lo<=hi){
    const mid=Math.floor((lo+hi)/2);
    const b=await rpc('eth_getBlockByNumber',['0x'+mid.toString(16),false]);
    const ms=b?.timestamp?Number(BigInt(b.timestamp))*1000:0;
    if(ms<=targetMs){best=mid;lo=mid+1}else hi=mid-1;
  }
  return best;
}
async function loanGlobalBurnTransfersForToken(tokenAddress,limit,startToBlock=null){
  if(!hasAlchemy())throw new Error('Keine Alchemy Discovery-API für BSC konfiguriert.');
  const latestHex=await rpc('eth_blockNumber',[]);
  const latest=Number(BigInt(latestHex));
  const out=[],seen=new Set();
  let toBlock=startToBlock==null?latest:Math.max(0,Math.min(latest,Number(startToBlock))),window=250000,windows=0;
  while(toBlock>=0&&out.length<limit){
    const fromBlock=Math.max(0,toBlock-window+1);
    let pageKey=null,tmp=[],ok=false;
    try{
      do{
        const q={
          fromBlock:'0x'+fromBlock.toString(16),toBlock:'0x'+toBlock.toString(16),
          contractAddresses:[tokenAddress],category:['erc20'],excludeZeroValue:false,
          withMetadata:true,maxCount:'0x3e8',order:'desc',...(pageKey?{pageKey}:{})
        };
        const r=await alchemy('alchemy_getAssetTransfers',[q]);
        for(const tr of (r?.transfers||[])){
          if(norm(tr?.to||'')!==LOAN_ZERO)continue;
          const from=norm(tr?.from||'');
          if(!/^0x[0-9a-f]{40}$/.test(from)||from===LOAN_ZERO)continue;
          const hash=String(tr?.hash||'').toLowerCase();
          const key=`${hash}|${String(tr?.uniqueId||tr?.logIndex||'')}`;
          if(seen.has(key))continue;seen.add(key);tmp.push(tr);
        }
        pageKey=r?.pageKey||null;
        if(tmp.length+out.length>=limit)break;
      }while(pageKey);
      ok=true;
    }catch(e){
      if(window>1000){window=Math.max(1000,Math.floor(window/2));continue}
      throw e;
    }
    if(ok){
      tmp.sort((a,b)=>String(b?.metadata?.blockTimestamp||'').localeCompare(String(a?.metadata?.blockTimestamp||'')));
      for(const tr of tmp){out.push(tr);if(out.length>=limit)break}
      if(fromBlock===0)break;
      toBlock=fromBlock-1;windows++;
      if(windows%5===0&&window<250000)window=Math.min(250000,window*2);
      if(windows>5000)break;
    }
  }
  return out;
}
async function loanGlobalReferenceCandidates(limit,startToBlock=null){
  // True chainwide opening source: scan TLN+ and TLN-GOLD burns to zero, then
  // reconstruct each opening from the full receipt. This avoids bias toward
  // repayments or the user's own wallets.
  const perToken=Math.max(100,limit);
  const [plusBurns,goldBurns]=await Promise.all([
    loanGlobalBurnTransfersForToken(LOAN_TLNPLUS_ADDRESS,perToken,startToBlock),
    loanGlobalBurnTransfersForToken(LOAN_TLNGOLD_ADDRESS,perToken,startToBlock)
  ]);
  const seeds=[];
  for(const tr of [...plusBurns,...goldBurns]){
    const wallet=norm(tr?.from||'');
    const hash=String(tr?.hash||'').toLowerCase();
    if(!wallet||!hash)continue;
    seeds.push({wallet,tx:hash,transfer:tr,source:'global-burn'});
  }
  const seen=new Set();
  return seeds.filter(s=>{const k=s.tx;if(seen.has(k))return false;seen.add(k);return true})
    .sort((a,b)=>String(b.transfer?.metadata?.blockTimestamp||'').localeCompare(String(a.transfer?.metadata?.blockTimestamp||'')))
    .slice(0,Math.max(limit*2,limit));
}
async function loanGlobalResolveOpening(position,wallet,seedRow,seedTransfer){
  if(seedRow)return seedRow;
  if(seedTransfer){
    const rows=await loanBuildRows(wallet,[seedTransfer]).catch(()=>[]);
    return position!=null?rows.find(r=>r.eventId===Number(position))||null:rows.length===1?rows[0]:null;
  }
  if(position==null)return null;
  const trs=await loanBurnCandidatesForWallet(wallet).catch(()=>[]);
  const byHash=new Map();
  for(const tr of trs){
    const h=String(tr?.hash||'').toLowerCase();if(!h)continue;
    if(!byHash.has(h))byHash.set(h,[]);byHash.get(h).push(tr);
  }
  for(const [hash,items] of byHash){
    const receipt=await loanReceipt(hash);if(!receipt||receipt.status==='0x0')continue;
    const built=(await loanBuildRows(wallet,items).catch(()=>[])).find(r=>r.eventId===Number(position));
    if(built)return built;
  }
  return null;
}

function loanPickBestReference(type){
  const rows=LOAN_GLOBAL_REFERENCE_RESULTS.filter(x=>x.typ===type);
  if(!rows.length)return null;
  // Prefer true lifecycle evidence, then older cases, then latest position id as tiebreaker.
  return [...rows].sort((a,b)=>{
    if((b.score||0)!==(a.score||0))return (b.score||0)-(a.score||0);
    const ad=Date.parse(a.row?.date||0)||0,bd=Date.parse(b.row?.date||0)||0;
    if(ad!==bd)return ad-bd;
    return Number(a.row?.eventId||0)-Number(b.row?.eventId||0);
  })[0]||null;
}
async function loanInspectBestReference(type){
  const out=document.getElementById('loanGlobalBestRefResult');
  const hit=loanPickBestReference(type);
  if(!hit){
    if(out)out.innerHTML=`<div class="warn">Kein Referenzfall für ${loanDiagEsc(type)} vorhanden.</div>`;
    return;
  }
  if(out)out.innerHTML=`<div class="muted">Analysiere besten Referenzfall ${loanDiagEsc(type)} · #${loanDiagEsc(hit.row.eventId)} …</div>`;
  try{
    const r=hit.row;
    const receipt=r.tx?await loanReceipt(r.tx):null;
    const tx=r.tx?await loanDiagTransaction(r.tx):null;
    const transfers=receipt?await loanLifecycleRelevantTransfers(receipt,r.wallet):[];
    const state=hit.state||await loanReadPositionStructRaw(r.eventId,r.wallet);
    const words=state?.words||[];
    const transferRows=transfers.map(t=>`<tr>
      <td>${loanDiagEsc(t.symbol||'–')}</td><td class="loan-link">${loanDiagEsc(t.from||'–')}</td>
      <td class="loan-link">${loanDiagEsc(t.to||'–')}</td><td style="text-align:right">${loanDiagEsc(loanNum(t.amount,8))}</td>
    </tr>`).join('');
    const structRows=words.map(w=>`<tr><td>w${w.index}</td><td class="loan-raw">${loanDiagEsc(w.uint)}</td>
      <td style="text-align:right">${loanDiagEsc(w.as18)}</td><td>${loanDiagEsc(w.timestamp)}</td><td class="loan-link">${loanDiagEsc(w.address)}</td></tr>`).join('');
    const ev3=String(r.rawType??'–');
    const suggestedEvidence=(hit.score||0)>=4?'weiter fortgeschrittener Struct-Kandidat':'Basis-/Wait-State-Kandidat';
    out.innerHTML=`
      <div class="custom-token-card" style="margin-top:8px">
        <h3 style="margin-top:0">Bester Referenzfall · ${loanDiagEsc(type)}</h3>
        <div class="wrap"><table class="project-data-table" style="min-width:900px"><tbody>
          <tr><th>Position</th><td>#${loanDiagEsc(r.eventId)}</td></tr>
          <tr><th>Typ-ID</th><td>${loanDiagEsc(ev3)}</td></tr>
          <tr><th>Eröffnung</th><td>${loanDiagEsc(loanDate(r.date))}</td></tr>
          <tr><th>Wallet</th><td class="loan-link">${loanDiagEsc(r.wallet)}</td></tr>
          <tr><th>Lifecycle-Score</th><td>${loanDiagEsc(hit.score||0)} · ${loanDiagEsc(suggestedEvidence)}</td></tr>
          <tr><th>Repay</th><td>${r.repaymentDate?loanDiagEsc(loanDate(r.repaymentDate)):'–'}</td></tr>
          <tr><th>Eröffnungs-Tx</th><td>${r.tx?`<a target="_blank" href="https://bscscan.com/tx/${loanDiagEsc(r.tx)}">${loanDiagEsc(short(r.tx))}</a>`:'–'}</td></tr>
        </tbody></table></div>
        <div style="margin-top:10px"><b>Positions-Struct</b></div>
        <div class="wrap"><table class="project-data-table" style="min-width:1000px"><thead><tr>
          <th>Feld</th><th>uint roh</th><th style="text-align:right">/1e18</th><th>Timestamp-Kandidat</th><th>Address-Kandidat</th>
        </tr></thead><tbody>${structRows||'<tr><td colspan="5">Struct nicht lesbar.</td></tr>'}</tbody></table></div>
        <div style="margin-top:10px"><b>Relevante Transfers der Eröffnungs-Tx</b></div>
        <div class="wrap"><table class="project-data-table" style="min-width:1000px"><thead><tr>
          <th>Token</th><th>Von</th><th>An</th><th style="text-align:right">Betrag</th>
        </tr></thead><tbody>${transferRows||'<tr><td colspan="4">Keine relevanten Transfers dekodiert.</td></tr>'}</tbody></table></div>
        ${loanDiagTxDetailsHtml(tx,receipt,BigInt(r.eventId))}
      </div>`;
  }catch(e){
    console.error('[Best loan reference]',e);
    if(out)out.innerHTML=`<div class="err">Referenzanalyse fehlgeschlagen: ${loanDiagEsc(e?.message||e)}</div>`;
  }
}

async function loanSearchGlobalReferenceLoans(){
  const btn=document.getElementById('loanGlobalRefRun');
  const out=document.getElementById('loanGlobalRefResult');
  const limit=Math.max(100,Math.min(5000,Number(document.getElementById('loanGlobalRefLimit')?.value||800)));
  const cutoffValue=String(document.getElementById('loanGlobalRefCutoff')?.value||'').trim();
  if(btn)btn.disabled=true;if(out)out.innerHTML='';
  try{
    const cutoffIso=cutoffValue?`${cutoffValue}T23:59:59Z`:null;
    const startToBlock=cutoffIso?await loanBlockAtOrBeforeDate(cutoffIso):null;
    loanGlobalRefSetState(`Historischer Scan: TLN+ und TLN GOLD Burns${cutoffValue?` bis ${cutoffValue}`:''} · bis zu ${limit} je Token …`);
    const seeds=await loanGlobalReferenceCandidates(limit,startToBlock);
    const targetTypes=new Set(['TLN+ 0.25','TLN+ x2','TLN Gold x2','TLN Gold x4']);
    const found=[];
    let done=0;
    for(const seed of seeds){
      done++;
      if(done===1||done%20===0)loanGlobalRefSetState(`Prüfe ${done}/${seeds.length} Kandidaten · ${found.length} passende Referenzen …`);
      const resolved=seed.transfer?await loanBuildRows(seed.wallet,[seed.transfer]).catch(()=>[]):[await loanGlobalResolveOpening(seed.position??null,seed.wallet,seed.row,seed.transfer).catch(()=>null)];
      for(const row of resolved){
      if(!row)continue;
      const typ=loanGlobalRefType(row.rawType,row.type);
      if(!typ||!targetTypes.has(typ))continue;
      const state=await loanReadPositionStructRaw(row.eventId,row.wallet).catch(()=>null);
      const score=loanGlobalRefLifecycleScore(state?.words||[]);
      found.push({typ,row,state,score,seedSource:seed.source});
      }
      // Stop once we have enough usable candidates per type.
      const counts={};
      for(const f of found)counts[f.typ]=(counts[f.typ]||0)+1;
      if([...targetTypes].every(t=>(counts[t]||0)>=5))break;
    }

    found.sort((a,b)=>a.typ.localeCompare(b.typ)||b.score-a.score||Number(b.row.eventId)-Number(a.row.eventId));
    const counts={};for(const f of found)counts[f.typ]=(counts[f.typ]||0)+1;

    LOAN_GLOBAL_REFERENCE_RESULTS=found.map(f=>({
      typ:f.typ,score:f.score,row:{...f.row},state:f.state?{...f.state,words:(f.state.words||[]).map(w=>({...w}))}:null
    }));
    const summary=[...targetTypes].map(t=>{
      const subset=found.filter(f=>f.typ===t);
      return `<tr>
        <td><b>${loanDiagEsc(t)}</b></td>
        <td style="text-align:right">${subset.length}</td>
        <td>${subset.length?(subset.some(f=>f.score>=4)?'mind. ein weiter fortgeschrittener Struct-Kandidat':'nur Basis-/Wait-State-Kandidaten'):'kein Treffer'}</td>
        <td>${subset.length?`<button type="button" class="secondary loan-best-ref-btn" data-loan-best-type="${loanDiagEsc(t)}">Besten Referenzfall untersuchen</button>`:'–'}</td>
      </tr>`;
    }).join('');

    const rows=found.slice(0,80).map(f=>{
      const words=f.state?.words||[];
      const w5=words[4]?.as18??'–',w6=words[5]?.as18??'–',w7=words[6]?.uint??'–';
      return `<tr>
        <td>${loanDiagEsc(f.typ)}</td>
        <td>${loanDiagEsc(f.row.rawType??'–')}</td>
        <td>${loanDiagEsc(f.row.idLabel||('#'+f.row.eventId))}</td>
        <td>${loanDiagEsc(loanDate(f.row.date))}</td>
        <td class="loan-link">${loanDiagEsc(short(f.row.wallet))}</td>
        <td style="text-align:right">${loanDiagEsc(String(f.score))}</td>
        <td style="text-align:right">${loanDiagEsc(w5)}</td>
        <td style="text-align:right">${loanDiagEsc(w6)}</td>
        <td style="text-align:right">${loanDiagEsc(w7)}</td>
        <td>${f.row.repaymentDate?loanDiagEsc(loanDate(f.row.repaymentDate)):'–'}</td>
        <td>${f.row.tx?`<a target="_blank" href="https://bscscan.com/tx/${loanDiagEsc(f.row.tx)}">Eröffnung</a>`:'–'}</td>
      </tr>`;
    }).join('');

    out.innerHTML=`
      <div class="wrap"><table class="project-data-table" style="min-width:900px"><thead><tr><th>Typ</th><th style="text-align:right">Treffer</th><th>Struct-Hinweis</th><th>Referenzanalyse</th></tr></thead><tbody>${summary}</tbody></table></div>
      <div class="muted" style="margin:8px 0">Lifecycle-Score ist nur eine Sortierhilfe: positive w5/w6-Felder erhöhen den Score. Das ist noch kein Beweis für VOW-Collateral oder erfolgten Swap.</div>
      <div class="wrap"><table class="project-data-table" style="min-width:1400px"><thead><tr>
        <th>Typ</th><th>Typ-ID</th><th>Position</th><th>Eröffnung</th><th>Wallet</th><th style="text-align:right">Score</th><th style="text-align:right">w5 /1e18</th><th style="text-align:right">w6 /1e18</th><th style="text-align:right">w7</th><th>Repay</th><th>Tx</th>
      </tr></thead><tbody>${rows||'<tr><td colspan="11">Keine passenden Referenz-Loans gefunden.</td></tr>'}</tbody></table></div>`;
    document.querySelectorAll('.loan-best-ref-btn').forEach(btn=>{
      btn.addEventListener('click',()=>void loanInspectBestReference(String(btn.dataset.loanBestType||'')));
    });
    loanGlobalRefSetState(`Fertig: ${done} Kandidaten geprüft · ${found.length} passende Referenz-Loans gefunden${cutoffValue?` · Stichtag ≤ ${cutoffValue}`:''}.`,found.length?'ok':'warn');
  }catch(e){
    console.error('[Loan global references]',e);
    loanGlobalRefSetState(`Fehler: ${e?.message||e}`,'err');
  }finally{if(btn)btn.disabled=false}
}

function loanRefreshFilterOptions(){
  const typeSel=document.getElementById('loanFilterType');if(!typeSel)return;
  const keepType=typeSel.value||'all';
  typeSel.innerHTML='<option value="all">Alle Booster / Typen</option>';
  [...new Set(LOAN_DISCOVERY_ROWS.map(r=>r.type).filter(Boolean))].sort().forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;typeSel.appendChild(o)});
  if([...typeSel.options].some(o=>o.value===keepType))typeSel.value=keepType;
}
function renderLoanDiscovery(){
  if(ctx.loadOptions&&storedScopeKey!==ctx.getOptionsScope().key)LOAN_DISCOVERY_ROWS=[];
  const body=document.getElementById('loanDiscoveryRows'),reboundBody=document.getElementById('loanReboundRows');if(!body||!reboundBody)return;
  const val=id=>document.getElementById(id)?.value??'';
  const from=val('loanFilterFrom'),to=val('loanFilterTo'),walletFilter=document.getElementById('projectWalletFilter')?.value||'all',typ=val('loanFilterType')||'all';
  const tmin=Number(val('loanFilterTlnMin')),tmax=Number(val('loanFilterTlnMax')),gmin=Number(val('loanFilterGoldMin')),gmax=Number(val('loanFilterGoldMax'));
  const htmin=val('loanFilterTlnMin')!=='',htmax=val('loanFilterTlnMax')!=='',hgmin=val('loanFilterGoldMin')!=='',hgmax=val('loanFilterGoldMax')!=='';
  const rows=LOAN_DISCOVERY_ROWS.filter(r=>{const day=String(r.date||'').slice(0,10);if(from&&day<from)return false;if(to&&day>to)return false;if(htmin&&(r.tlnPlus==null||r.tlnPlus<tmin))return false;if(htmax&&(r.tlnPlus==null||r.tlnPlus>tmax))return false;if(hgmin&&(r.tlnGold==null||r.tlnGold<gmin))return false;if(hgmax&&(r.tlnGold==null||r.tlnGold>gmax))return false;if(walletFilter!=='all'&&norm(r.wallet)!==walletFilter)return false;if(typ!=='all'&&r.type!==typ)return false;return true;}).sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  const reboundRows=rows.filter(r=>r.type==='TLN Gold Rebound');
  const loanRows=rows.filter(r=>r.type!=='TLN Gold Rebound');
  const rowHtml=r=>`<tr><td>${loanDate(r.date)}</td><td><span class="team-lifecycle-name">${esc(projectOwnWalletLabel(r.wallet)||'Wallet')}</span><span class="team-lifecycle-sub mono loan-wallet-short" title="${esc(r.wallet)}">${esc(loanWalletShort(r.wallet))}</span></td><td>${loanOptionCellHtml(r)}</td><td>${esc(r.type)}</td><td class="num">${r.openingProof?.burnToken===PLUS?loanExact(r.openingProof.burnRaw):loanNum(r.tlnPlus)}</td><td class="num">${r.openingProof?.burnToken===GOLD?loanExact(r.openingProof.burnRaw):loanNum(r.tlnGold)}</td><td class="num">${r.openingProof?((r.openingProof.legacyWalletTransferRaw??r.openingProof.contractTransferRaw)?loanExact(r.openingProof.legacyWalletTransferRaw??r.openingProof.contractTransferRaw)+' v$<span class="team-lifecycle-sub">Contract-Transfer · kein Mint</span>':loanExact(r.openingProof.mintRaw)+' v$<span class="team-lifecycle-sub">Mint</span>'):r.grossMintVusd==null?'–':loanNum(r.grossMintVusd,8)+' v$'}</td><td class="num">${r.openingProof?loanExact(r.openingProof.walletCreditRaw)+' v$'+(BigInt(r.openingProof.upfrontFeeRaw??'0')>0n?'<span class="team-lifecycle-sub">Abgang '+loanExact(r.openingProof.upfrontFeeRaw)+' v$ (18 % belegt)</span>':''):r.netVusdToWallet==null?'–':loanNum(r.netVusdToWallet,8)+' v$'}</td><td class="num">${r.principal==null?'–':loanNum(r.principal,8)+' v$'}</td><td class="num">${r.repayment==null?'–':loanNum(r.repayment,8)+' v$'}</td><td class="num">${r.interest==null?'–':loanNum(r.interest,8)+' v$'}</td><td class="num">${r.interestRate==null?'–':loanNum(r.interestRate,4)+' %'}</td><td>${esc(r.interestModel)}</td><td>${esc(r.repaymentSource||'–')}</td><td>${esc(r.collateralSource||'–')}</td><td class="num">${r.collateralVow==null?'–':loanNum(r.collateralVow,8)+' VOW'}</td><td>${esc(r.collateralStatus||'–')}</td><td>${esc(r.status)}</td><td>${loanDate(r.swapDate)}</td><td>${r.maturityDate?`${loanDate(r.maturityDate)}<span class="team-lifecycle-sub">${esc(r.maturitySource||'')}</span>`:'–'}</td><td>${r.repaymentDate?loanDate(r.repaymentDate):'–'}</td><td>${esc(r.link)}</td><td class="loan-link"><a href="https://bscscan.com/tx/${encodeURIComponent(r.tx)}" target="_blank" rel="noopener">${esc(r.tx.slice(0,10))}…${esc(r.tx.slice(-8))}</a></td><td>${loanEvidence(r.evidence)}</td><td class="loan-raw">${esc(r.rawType)}</td><td class="loan-raw">${esc(r.rawParams)}</td><td class="loan-raw">${esc(r.rawContract)}</td></tr>`;
  body.innerHTML=loanRows.length?loanRows.map(rowHtml).join(''):`<tr><td colspan="27">${LOAN_DISCOVERY_LOADING?'Loans werden geladen …':ctx.loadOptions?'Keine belegten Loans im Filter; Historie nicht vollständig geprüft.':'Keine Loans entsprechen den Filtern.'}</td></tr>`;
  reboundBody.innerHTML=reboundRows.length?reboundRows.map(rowHtml).join(''):`<tr><td colspan="27">${LOAN_DISCOVERY_LOADING?'Rebound-Optionen werden geladen …':ctx.loadOptions?'Keine belegten Rebounds im Filter; Historie nicht vollständig geprüft.':'Keine TLN Gold Rebound Optionen entsprechen den Filtern.'}</td></tr>`;
  const sumVal=(subset,key)=>subset.reduce((a,r)=>a+(Number(r?.[key])||0),0);
  const summaryRows=(subset,kind)=>{
    const cell=(v,d=2)=>loanNum(v,d);
    const rawSum=(key,token)=>loanExact(subset.reduce((n,r)=>n+((!token||r.openingProof.burnToken===token)?BigInt(r.openingProof[key]??0):0n),0n));
    const isRebound=kind==='rebound';
    const repaidRows=subset.filter(r=>!!r.repaymentDate || /^Zurückbezahlt/i.test(String(r.status||'')));
    const replacedRows=subset.filter(r=>r.replacedByPositionId!=null);
    const openRows=subset.filter(r=>!r.replacedByPositionId&&!r.repaymentDate && !/^Zurückbezahlt/i.test(String(r.status||'')));
    const extendedCount=subset.filter(r=>r.type==='TLN Gold Extended').length;
    const repaymentTotal=sumVal(subset,'repayment');
    const repaymentOpen=sumVal(openRows,'repayment');
    const repaymentPaid=sumVal(repaidRows,'repayment');
    const interestTotal=sumVal(subset,'interest');
    const upfrontInterest=sumVal(subset.filter(r=>String(r.interestModel||'').includes('im Voraus bezahlt')),'interest');
    const repayInterest=sumVal(subset.filter(r=>String(r.interestModel||'').includes('fällig bei Rückzahlung')),'interest');
    const deductedInterest=sumVal(subset.filter(r=>String(r.interestModel||'').startsWith('vom geminteten')),'interest');
    const unresolvedExtendedInterest=subset.filter(r=>(String(r?.rawType??'').trim()==='5'||r?.type==='TLN Gold Extended')&&r.interest==null).length;
    const valueWithBreakdown=(main,parts)=>`${cell(main,2)}<span class="team-lifecycle-sub">${parts.filter(Boolean).join(' · ')}</span>`;
    const rows=[
      [isRebound?'Anzahl Rebounds':'Anzahl Loans / Optionen', String(subset.length)],
      ...(isRebound?[]:[['davon ohne Rückzahlungsbeleg', String(openRows.length)]])
    ];
    if(!isRebound)rows.push(
      ['davon zurückbezahlt', String(repaidRows.length)],
      ['davon durch Extended abgelöst', String(replacedRows.length)],
      ['davon TLN Gold Extended', String(extendedCount)]
    );
    rows.push(
      ['TLN+ Burn gesamt', rawSum('burnRaw',PLUS)],
      ['TLN GOLD Burn gesamt', rawSum('burnRaw',GOLD)],
      ['v$ Mint gesamt', rawSum('mintRaw')],
      ['v$ Contract-Transfer gesamt (kein Mint)', rawSum('contractTransferRaw')],
      ['v$ separate Vorauszahlung belegt', rawSum('upfrontFeeRaw')],
      ['v$ netto an Wallets ausgezahlt', rawSum('walletCreditRaw')]
    );
    if(!isRebound){
      rows.push(
        ['Principal (ohne abgelöste Positionen)', subset.some(r=>!r.replacedByPositionId&&r.principal!=null)?cell(sumVal(subset.filter(r=>!r.replacedByPositionId),'principal'),2):'–'],
        ['Rückzahlung (Modell / Beleg)', !subset.some(r=>r.repayment!=null)?'–':valueWithBreakdown(repaymentTotal,[`davon ohne Rückzahlungsbeleg ${cell(repaymentOpen,2)} v$`,`zurückbezahlt ${cell(repaymentPaid,2)} v$`])],
        ['Zinsen (Modell / Beleg)', !subset.some(r=>r.interest!=null)?'–':valueWithBreakdown(interestTotal,[`vorausbezahlt (Modell / Beleg) ${cell(upfrontInterest,2)} v$`,`bei Rückzahlung fällig ${cell(repayInterest,2)} v$`,`vom Mint abgezogen ${cell(deductedInterest,2)} v$`,unresolvedExtendedInterest?`Extended on-chain offen ${unresolvedExtendedInterest}`:''])]
      );
    }
    return rows.map(([label,value],i)=>`<tr><td${i===0?' style="font-weight:700"':''}>${label}</td><td class="loan-num"${i===0?' style="font-weight:700"':''}>${ctx.loadOptions&&!subset.length?'–':value}</td></tr>`).join('');
  };
  const loanSummary=document.getElementById('loanSummaryLoansRows');
  if(loanSummary)loanSummary.innerHTML=summaryRows(loanRows,'loan');
  const reboundSummary=document.getElementById('loanSummaryReboundsRows');
  if(reboundSummary)reboundSummary.innerHTML=summaryRows(reboundRows,'rebound');
}
let storedGeneration=0,storedScopeKey=null;
async function discoverStoredOptions(){
  const scope=ctx.getOptionsScope(),generation=++storedGeneration;
  storedScopeKey=scope.key;LOAN_DISCOVERY_ROWS=[];LOAN_DISCOVERY_LOADING=true;
  loanSetState('Gespeicherte Options-Belege werden geladen …');loanRefreshFilterOptions();renderLoanDiscovery();
  let rows=[],repays=[],pending=0,unresolved=0,reviewed=0,loaded=0,errors=scope.invalid.length;
  for(const w of scope.wallets){
    if(generation!==storedGeneration||ctx.getOptionsScope().key!==scope.key)return;
    try{
      const d=await ctx.loadOptions(w);
      if(d?.ok!==true||d.action!=='tln_options_read_10110'||d.userId!==scope.userId||d.walletId!==w.walletId||d.wallet!==w.wallet||d.historyComplete!==false||!Array.isArray(d.proofs)||d.proofs.length>5000||
        !Number.isSafeInteger(d.candidates)||!Number.isSafeInteger(d.reviewed)||d.candidates<0||d.reviewed<0||d.reviewed>d.candidates)throw Error('Options-Scope');
      let walletRows=[],walletRepays=[],walletUnresolved=0;const seen=new Set();
      for(const p of d.proofs){
        if(p.wallet!==w.wallet||!word(p.tx)||!word(p.blockHash)||!Number.isSafeInteger(p.block)||p.block<1||!Number.isFinite(Date.parse(p.date))||seen.has(p.tx)||
          !['verified','not_option','unresolved'].includes(p.status)||!Array.isArray(p.openings)||!Array.isArray(p.repayments))throw Error('Options-Beleg');
        seen.add(p.tx);
        if(p.status==='unresolved'){walletUnresolved++;continue;}
        if(p.status!=='verified')continue;
        if(p.openings.some(o=>o.openingContract!==undefined)&&(!['10115','10116'].includes(p.parserVersion)||p.openings.length!==1||p.repayments.length!==0||p.openings.some(o=>p.parserVersion==='10116'?o.legacyNativeValueRaw!=='1000000000000000':o.legacyNativeValueRaw!==undefined)))throw Error('Original-Beleg-Scope');
        if(p.extended10112!==undefined&&!validOptionExtended(p,p.extended10112))throw Error('Extended-Beleg');
        walletRows=mergeOptionRows(walletRows,loanRowsFromProof(w.wallet,p.tx,p.date,p.block,p.openings,null,p.extended10112));
        for(const rp of p.repayments){
          const amount=raw=>Number(ethers.formatUnits(BigInt(raw),18));
          walletRepays.push({wallet:w.wallet,tx:p.tx,date:p.date,positionRef:Number(rp.creditId),principal:amount(rp.principalRaw),principalRaw:rp.principalRaw,paid:amount(rp.paidRaw),paidRaw:rp.paidRaw,vowReleased:amount(rp.vowReleasedRaw)});
        }
      }
      rows=mergeOptionRows(rows,walletRows);repays.push(...walletRepays);pending+=d.candidates-d.reviewed;reviewed+=d.reviewed;unresolved+=walletUnresolved;loaded++;
    }catch(e){errors++;}
  }
  if(generation!==storedGeneration||ctx.getOptionsScope().key!==scope.key)return;
  // Conflicting repayment identities are not allocated.
  const groups=new Map();
  for(const rp of repays){const k=rp.wallet+'|'+rp.positionRef;groups.set(k,[...(groups.get(k)||[]),rp]);}
  loanApplyRepayments(rows,[...groups.values()].filter(a=>a.length===1).map(a=>a[0]));
  await loanResolveExtendedRelations(rows);
  if(generation!==storedGeneration||ctx.getOptionsScope().key!==scope.key)return;
  LOAN_DISCOVERY_ROWS=rows;LOAN_DISCOVERY_LOADING=false;
  loanSetState(loaded+' / '+scope.wallets.length+' Wallets geladen · '+rows.length+' belegte Options-Eröffnungen · '+rows.filter(r=>r.extendedLink).length+' Extended-Vorgänger belegt · '+rows.filter(r=>r.rawType==='5'&&!r.extendedLink).length+' Extended-Vorgänger ungeklärt · '+reviewed+' Cache-Kandidaten geprüft · '+pending+' ausstehend · '+unresolved+' nicht eindeutig'+(errors?' · '+errors+' Lade-/Scopefehler':'')+' · Historie und Lifecycle nicht vollständig verifiziert.',errors||pending||unresolved?'warn':'muted');
  loanRefreshFilterOptions();renderLoanDiscovery();
}
async function discoverLoansOnchain({force=false}={}){
  if(ctx.loadOptions)return discoverStoredOptions();
  if(LOAN_DISCOVERY_LOADING)return;
  const wallets=[...new Set((getWallets()||[]).map(x=>norm(x?.evm_address||'')).filter(x=>/^0x[0-9a-f]{40}$/.test(x)))];
  if(!wallets.length){loanSetState('Keine TLN/VOW-Wallets verfügbar.','warn');return;}
  LOAN_DISCOVERY_LOADING=true;
  const reload=document.getElementById('loanDiscoveryReload');if(reload)reload.disabled=true;
  if(force)LOAN_RECEIPT_CACHE.clear();
  const rowsByWallet=new Map(wallets.map(wallet=>[wallet,[]]));
  for(const row of LOAN_DISCOVERY_ROWS)rowsByWallet.get(row.wallet)?.push(row);
  const renderRows=()=>{
    LOAN_DISCOVERY_ROWS=[...rowsByWallet.values()].flat().sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
    loanRefreshFilterOptions();
    renderLoanDiscovery();
  };
  loanSetState(`Loan-Cache für ${wallets.length} Wallet(s) wird geladen …`);
  renderRows();
  let errors=0;
  try{
    const caches=await Promise.all(wallets.map(async wallet=>{
      try{
        return loadCache?(await loadCache(wallet,LOAN_CACHE_KEY,LOAN_CACHE_VERSION)||await loadCache(wallet,LOAN_CACHE_KEY,LOAN_CACHE_PREVIOUS)):null;
      }catch(e){
        log(`Loan-Cache ${short(wallet)}: ${e.message||e}`,'warn');
        return null;
      }
    }));
    const cacheByWallet=new Map(wallets.map((wallet,i)=>[wallet,caches[i]]));
    for(const [wallet,cached] of cacheByWallet){
      if(!Array.isArray(cached?.rows))continue;
      if(cached.schemaVersion!==4)continue; // old single-row-per-tx cache must be re-proven
      rowsByWallet.set(wallet,mergeOptionRows(cached.rows.map(row=>({...row,wallet,replacesPositionId:null,replacesDate:null,replacedByPositionId:null,replacedByDate:null,extendedLink:null,link:'Lifecycle-Verknüpfung noch zu ermitteln'})),rowsByWallet.get(wallet)));
    }
    renderRows();
    if(!hasAlchemy())throw new Error('Keine Alchemy Discovery-API für BSC konfiguriert.');
    loanSetState(`${LOAN_DISCOVERY_ROWS.length} Loan-/Options-Eröffnung(en) · Live-Prüfung läuft …`);
    const latestHex=await rpc('eth_blockNumber',[]);
    const latestBlock=Number(BigInt(latestHex));
    for(let base=0;base<wallets.length;base+=3){
      const group=wallets.slice(base,base+3);
      await Promise.all(group.map(async wallet=>{
        let walletErrors=0;
        try{
          const cached=cacheByWallet.get(wallet),legacy=cached&&cached.schemaVersion!==4;
          let rows=force||legacy?[]:rowsByWallet.get(wallet).map(row=>({...row}));
          // Re-read the known opening transactions once, using existing cached
          // tx hashes. A failed repair never advances the cache cursor.
          if(legacy&&!force){
            const old=new Map((cached.rows||[]).map(r=>[norm(r.tx),r]));
            for(const [tx,r] of old){
              try{rows.push(...await loanBuildRows(wallet,[{hash:tx,metadata:{blockTimestamp:r.date}}]))}
              catch(e){walletErrors++;log(`Loan-Cache-Neubeleg ${short(wallet)} ${tx.slice(0,12)}: ${e.message||e}`,'warn')}
            }
            rows=mergeOptionRows([],rows);
          }

          // Immutable Eröffnungs-Fakten inkrementell ergänzen.
          const openingFrom=force||!cached?0:Math.max(0,Number(cached.lastOpeningBlock||0)-LOAN_CACHE_OVERLAP_BLOCKS);
          loanSetState(`Eröffnungen ${short(wallet)} ab Block ${openingFrom.toLocaleString('de-CH')} …`);
          const burns=await loanBurnCandidatesForWallet(wallet,{fromBlock:openingFrom});
          const byTx=new Map();
          for(const b of burns){const h=String(b?.hash||'').toLowerCase();if(!h)continue;if(!byTx.has(h))byTx.set(h,[]);byTx.get(h).push(b)}
          const newRows=[];
          for(const bs of byTx.values()){
            try{newRows.push(...await loanBuildRows(wallet,bs))}
            catch(e){walletErrors++;log(`Loan-Discovery ${short(wallet)} ${String(bs?.[0]?.hash||'').slice(0,12)}: ${e.message||e}`,'warn')}
          }
          rows=mergeOptionRows(rows,newRows);

          // Mutable Lifecycle-Fakten IMMER live nachprüfen. Nur der bereits geprüfte Block
          // wird gecacht; jeder Aufruf liest die neue Kette mit 24-Block-Overlap.
          const lifecycleFrom=force||!cached||legacy?0:Math.max(0,Number(cached.lastLifecycleBlock||0)-LOAN_CACHE_OVERLAP_BLOCKS);
          loanSetState(`Lifecycle live ${short(wallet)} ab Block ${lifecycleFrom.toLocaleString('de-CH')} …`);
          const repayTransfers=await loanRepayCandidatesForWallet(wallet,{fromBlock:lifecycleFrom});
          const repaymentRows=[];
          for(const tr of new Map(repayTransfers.map(t=>[norm(t.hash),t])).values()){
            try{repaymentRows.push(...await loanBuildRepayments(wallet,tr))}
            catch(e){walletErrors++;log(`Loan-Repay-Discovery ${short(wallet)} ${String(tr?.hash||'').slice(0,12)}: ${e.message||e}`,'warn')}
          }
          loanApplyRepayments(rows,repaymentRows);
          await loanResolveExtendedRelations(rows);

          // Swap-/Fälligkeitsdaten bleiben bewusst offen, bis deren On-Chain-Event/State
          // verifiziert ist. Die Architektur prüft den Lifecycle bei jedem Laden neu.
          for(const r of rows){
            if(!r.repaymentDate && !r.swapDate){
              r.status=r.rawType==='4'?'Rebound · keine eigene Rückzahlung':'Rückzahlungsbeleg offen · Lifecycle nicht vollständig nachgewiesen';
              r.maturityDate=null;
              r.maturitySource='offen · 372 Tage starten erst mit verifiziertem v$→VOW-Swap / Marktstart';
            }
          }

          // Already verified positions remain visible even when another candidate fails.
          // Do not persist a new cursor or replace the older durable cache on a partial scan.
          rowsByWallet.set(wallet,rows);
          if(walletErrors){
            errors+=walletErrors;
            return;
          }
          if(saveCache)await saveCache(wallet,LOAN_CACHE_KEY,LOAN_CACHE_VERSION,{
            kind:'tln_vow_loans',
            schemaVersion:4,
            rows:rows.map(r=>{const x={...r};delete x.wallet;return x;}),
            lastOpeningBlock:latestBlock,
            lastLifecycleBlock:latestBlock,
            savedAt:new Date().toISOString()
          },latestBlock).catch(()=>false);
        }catch(e){errors++;log(`Loan-Scan ${short(wallet)}: ${e.message||e}`,'warn');}
      }));
      renderRows();
    }
    LOAN_DISCOVERY_LOADED=true;
    const count=`${LOAN_DISCOVERY_ROWS.length} Loan-/Options-Eröffnung(en)`;
    loanSetState(errors
      ? `${count} · Live-Prüfung unvollständig (${errors} Prüffehler) · vorhandene Daten bleiben sichtbar.`
      : `${count} · Lifecycle bis Block ${latestBlock.toLocaleString('de-CH')} live geprüft.`,errors?'warn':'ok');
  }catch(e){
    loanSetState(`${LOAN_DISCOVERY_ROWS.length} Loan-/Options-Eröffnung(en) · Live-Prüfung fehlgeschlagen: ${e.message||e}`,'warn');
    log(e.stack||e.message||String(e),'err');
  }finally{
    LOAN_DISCOVERY_LOADING=false;if(reload)reload.disabled=false;renderLoanDiscovery();
  }
}
function loanShowInnerPanel(name){
  const target=name==='rebounds'?'rebounds':'loans';
  document.querySelectorAll('#loanInnerTabs [data-loan-panel]').forEach(btn=>{
    const active=btn.dataset.loanPanel===target;
    btn.classList.toggle('active',active);
    btn.setAttribute('aria-selected',active?'true':'false');
  });
  const loans=document.getElementById('loanInnerPanel-loans');
  const rebounds=document.getElementById('loanInnerPanel-rebounds');
  if(loans)loans.style.display=target==='loans'?'block':'none';
  if(rebounds)rebounds.style.display=target==='rebounds'?'block':'none';
}

function initLoanDiscovery(){
  const sel=document.getElementById('loanFilterType');if(!sel||sel.dataset.ready==='1')return;sel.dataset.ready='1';
  loanRefreshFilterOptions();
  document.querySelectorAll('#loanInnerTabs [data-loan-panel]').forEach(btn=>{
    btn.addEventListener('click',()=>loanShowInnerPanel(btn.dataset.loanPanel));
  });
  loanShowInnerPanel('loans');
  ['loanFilterFrom','loanFilterTo','loanFilterTlnMin','loanFilterTlnMax','loanFilterGoldMin','loanFilterGoldMax','loanFilterType'].forEach(id=>document.getElementById(id)?.addEventListener('input',renderLoanDiscovery));
  document.getElementById('loanFilterReset')?.addEventListener('click',()=>{['loanFilterFrom','loanFilterTo','loanFilterTlnMin','loanFilterTlnMax','loanFilterGoldMin','loanFilterGoldMax'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});sel.value='all';renderLoanDiscovery();});
  const loanReload=document.getElementById('loanDiscoveryReload');if(loanReload){loanReload.title=ctx.loadOptions?'Gespeicherten Belegstand laden; keine Blockchain-Abfrage.':loanReload.title||'Technische Diagnose: On-Chain-Neulauf';loanReload.addEventListener('click',()=>void discoverLoansOnchain({force:true}));}
  document.getElementById('loanDiagRun')?.addEventListener('click',()=>void loanSearchPositionBackwards());
  document.getElementById('loanStateRun')?.addEventListener('click',()=>void loanReadPositionState());
  document.getElementById('loanStatusCompareRun')?.addEventListener('click',()=>void loanComparePositionStatusFields());
  document.getElementById('loanLifecycleRun')?.addEventListener('click',()=>void loanInspectPositionLifecycle());
  document.getElementById('loanGlobalRefRun')?.addEventListener('click',()=>void loanSearchGlobalReferenceLoans());
  document.getElementById('loanGoldGlobalRun')?.addEventListener('click',()=>void loanSearchGoldVariantsGlobal());
  document.getElementById('loanRepayVerifyRun')?.addEventListener('click',()=>void loanVerifyRepaymentModels());
  document.getElementById('loanRepayVerifyOlder')?.addEventListener('click',()=>void loanVerifyRepaymentModels(true));
  renderLoanDiscovery();
}


  return {
    init:initLoanDiscovery,
    discover:discoverLoansOnchain,
    render:renderLoanDiscovery,
    getRows:()=>ctx.loadOptions&&storedScopeKey!==ctx.getOptionsScope().key?[]:LOAN_DISCOVERY_ROWS.map(r=>({...r})),
    refreshLifecycle:()=>discoverLoansOnchain({force:false}),
    constants:{optionsContract:LOAN_OPTIONS_CONTRACT,vusd:LOAN_VUSD_ADDRESS,boosterByEventValue3:LOAN_BOOSTER_BY_EVENT_VALUE3}
  };
}
global.TLNVOWLoanEngine=Object.freeze({create:createLoanEngine,pairOptionEvents,optionReceipt,mergeOptionRows,version:'20261224-140000'});
})(window);
