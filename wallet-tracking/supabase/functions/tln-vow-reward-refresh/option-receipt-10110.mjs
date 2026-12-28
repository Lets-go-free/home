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

export {optionCandidate,pairOptionEvents,optionReceipt,optionRepayReceipt,optionProof,optionExtendedProof,validOptionExtended,validLegacyOpening};
