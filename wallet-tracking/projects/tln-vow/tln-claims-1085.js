// 10.85: authenticated cache-only historical claims; no wallet discovery,
// current-price fallback, browser storage, or blockchain calls.
(function(root){
'use strict';
const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
const norm=x=>String(x??'').toLowerCase();
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money=x=>typeof x==='number'&&Number.isFinite(x);
const sum=a=>{const values=a.filter(money),total=values.reduce((n,x)=>n+x,0);return values.length&&money(total)?total:null;};
const usd=x=>money(x)?new Intl.NumberFormat('de-CH',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(x):'–';
const unitUsd=x=>money(x)?new Intl.NumberFormat('de-CH',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:6}).format(x):'–';
const short=x=>hash(x)||addr(x)?x.slice(0,8)+'…'+x.slice(-6):'–';
const labels={
 '0xc0d8daa6516bab4efce440860987e735bab44160':'vUSD',
 '0xf7d142a354322c7560250caa0e2a06c89649e4c2':'TLN',
 '0x29280091fa7f3abe4739ad5f1f7c5287feaf7736':'TLN+',
 '0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5':'TLNGOLD',
 '0x3dda9ea88136ecede768cd374a2af37219da55e7':'TLNx',
 '0x9c23942ca2c35e06d1d20747f33705983a18d2ab':'v$',
 '0xf585b5b4f22816baf7629aea55b701662630397b':'VOW',
 '0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995':'LPT',
 '0x72dcf845ae36401e82e681b0e063d0703bac0bba':'PCLP VOW/vUSD',
 '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c':'BNB'
};
const symbol=t=>labels[t]||short(t);
const categories={mint_pending:'TLN-Eingang · Referral-Prüfung offen',staking:'Staking',referral:'Referral',bonus:'Bonus',redemption:'Einlösung',claim:'Claim'};
const validDate=t=>hash(t.blockHash)&&Number.isSafeInteger(t.block)&&t.block>0&&typeof t.blockTimestamp==='string'&&Number.isFinite(Date.parse(t.blockTimestamp));
function scopeFor(ctx,filter){
 const userId=String(ctx?.currentUser?.id??'');
 const wanted=norm(filter||'all');
 const candidates=(ctx?.wallets||[]).filter(w=>w?.isOwnWallet!==false&&w?.is_own_wallet!==false)
  .map(w=>({walletId:norm(w?.dbId||w?.id),wallet:norm(w?.evm||w?.evm_address),label:String(w?.label||w?.name||'')}))
  .filter(w=>addr(w.wallet)&&(wanted==='all'||w.wallet===wanted));
 const map=new Map(),invalid=[];
 for(const w of candidates){
  if(!uuid(w.walletId)){invalid.push(w.wallet);continue;}
  if(map.has(w.walletId)&&map.get(w.walletId).wallet!==w.wallet){invalid.push(w.wallet,map.get(w.walletId).wallet);continue;}
  map.set(w.walletId,w);
 }
 const wallets=[...map.values()].sort((a,b)=>a.walletId.localeCompare(b.walletId));
 const bad=[...new Set(invalid)].sort();
 return {userId,wallets,invalid:bad,key:JSON.stringify([userId,wanted,wallets.map(w=>[w.walletId,w.wallet]),bad])};
}
function checkedRead(data,scope,w){
 if(data?.ok!==true||data.action!=='tln_claims_read_1085'||data.userId!==scope.userId||data.walletId!==w.walletId||
    data.wallet!==w.wallet||data.historyComplete!==false||!Array.isArray(data.transactions)||data.transactions.length>5000)throw Error('claim_read_invalid');
 const seen=new Set();
 for(const t of data.transactions){
  if(!hash(t?.tx)||seen.has(t.tx)||!Array.isArray(t.entries)||t.entries.length>10||
    !['valued','pending','deferred_only','conflict'].includes(t.grossStatus)||
    !['valued','pending','partial','conflict'].includes(t.costStatus)||
    (t.blockTimestamp!==null&&!validDate(t)))throw Error('claim_read_invalid');
  seen.add(t.tx);
  for(const k of ['canonicalClaims','pricedClaims','pendingClaims','deferredEntries','unresolvedEntries'])
   if(!Number.isSafeInteger(t[k])||t[k]<0)throw Error('claim_read_invalid');
  if(t.expenses&&(!Array.isArray(t.expenses.fees)||!Array.isArray(t.expenses.collateralDeposits)))throw Error('claim_read_invalid');
  for(const e of t.entries){
   if(!addr(e?.token)||!['canonical','deferred_tln','deferred_tlnx','conflict','manual_only_needs_proof'].includes(e.status))throw Error('claim_read_invalid');
   if(e.historicalValueStatus==='price_route_unavailable'&&
     (e.token!=='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'||e.status!=='canonical'||!validDate(t)||e.priceUsd!=null||e.grossUsd!=null))throw Error('claim_read_invalid');
  }
  for(const k of ['knownGrossUsd','grossUsd','knownFeeUsd','knownGasUsd','knownCollateralDepositUsd','feeUsd','gasUsd','netUsd'])
   if(t[k]!==null&&!money(t[k]))throw Error('claim_read_invalid');
  // API returns only canonical compact fields. Unconfirmed timestamps may not
  // contribute to any period/total in the browser, even if the API regresses.
  if(!validDate(t)&&['knownGrossUsd','grossUsd','knownFeeUsd','knownGasUsd','netUsd'].some(k=>t[k]!==null))throw Error('claim_read_invalid');
  if(t.costAllocationStatus!=null&&(t.costAllocationStatus!=='mixed_transaction_unallocated'||t.netUsd!==null))throw Error('claim_read_invalid');
  if(t.netUsd!==null&&(t.costStatus!=='valued'||t.grossStatus!=='valued'))throw Error('claim_read_invalid');
  if(t.grossStatus==='conflict'&&['knownGrossUsd','netUsd','knownFeeUsd','knownGasUsd'].some(k=>t[k]!==null))throw Error('claim_read_invalid');
 }
 const loans=data.loans??[];
 if(!Array.isArray(loans)||loans.length>5000)throw Error('loan_inventory');
 for(const l of loans){
  if(!addr(l.contract)||!['paid','conflict','open'].includes(l.status)||!!l.close!==(l.status==='paid'))throw Error('loan_status');
  for(const r of [l,l.close].filter(Boolean)){
   if(!hash(r.tx)||seen.has(r.tx)||!Number.isSafeInteger(r.block)||(r.date!=null&&!Number.isFinite(Date.parse(r.date)))||
    !['principal','collateral','gas',...(r===l?['tln','nonWalletReduction']:['credit','reduction'])].every(k=>/^[0-9]{1,78}$/.test(r[k])))throw Error('loan_data');
   seen.add(r.tx);
  }
 }
 const rows=data.transactions.slice();
 Object.defineProperty(rows,'loans',{value:loans.slice().sort((a,b)=>a.tx.localeCompare(b.tx))});
 return rows;
}
function combineWalletReads(scope,results){
 const byAddress=new Map();
 for(const w of scope.wallets){
  if(!byAddress.has(w.wallet))byAddress.set(w.wallet,[]);
  byAddress.get(w.wallet).push(w);
 }
 const loans=[],rows=[],missing=[],duplicateConflicts=[],excluded=new Set(scope.invalid);
 for(const [wallet,group] of byAddress){
  const parts=group.map(w=>results.get(w.walletId));
  if(excluded.has(wallet)||parts.some(p=>!Array.isArray(p))){missing.push(wallet);continue;}
  const ordered=part=>[...part].sort((a,b)=>a.tx.localeCompare(b.tx));
  const lists=parts.map(ordered),canonical=lists[0];
  // Diagnostic-only metadata must not change the economic duplicate check.
  const inventory=part=>JSON.stringify(part.map(t=>({...t,entries:t.entries.map(({claimType,...e})=>e)})));
  const first=inventory(canonical);
  // Never choose one of two different inventories for a duplicate address.
  // Identical compact verified inventories are deduplicated, otherwise hold
  // that address and surface the conflict. Distinct recipients remain distinct.
  if(parts.some(p=>JSON.stringify(p.loans)!==JSON.stringify(parts[0].loans))||lists.some(p=>inventory(p)!==first)){duplicateConflicts.push(wallet);continue;}
  for(const l of parts[0].loans??[])loans.push({...l,wallet,walletLabel:group[0].label||short(wallet)});
  for(const [i,t] of canonical.entries()){
   const entries=t.entries.map((e,j)=>({...e,claimType:lists.every(p=>(p[i].entries[j].claimType??null)===(e.claimType??null))?e.claimType??null:null}));
   rows.push({...t,entries,wallet,walletLabel:group[0].label||short(wallet)});
  }
 }
 for(const wallet of excluded)if(!missing.includes(wallet))missing.push(wallet);
 const gasOwners=new Map();
 for(const t of rows)if(money(t.knownGasUsd)){
  if(!gasOwners.has(t.tx))gasOwners.set(t.tx,[]);
  gasOwners.get(t.tx).push(t);
 }
 let gasConflicts=0;
 for(const group of gasOwners.values())if(group.length>1){
  gasConflicts++;
  for(const t of group){t.knownGasUsd=null;t.gasUsd=null;t.netUsd=null;t.costStatus='conflict';t.gasConflict=true;
   if(t.expenses)t.expenses={...t.expenses,gas:null,nativeCallValue:null};}
 }
 const addresses=new Set([...byAddress.keys(),...excluded]);
 return {loans,rows,missing,duplicateConflicts,gasConflicts,expected:addresses.size,loaded:addresses.size-new Set([...missing,...duplicateConflicts]).size};
}
function periodKey(date){
 const values=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit'}).formatToParts(date).map(x=>[x.type,x.value]));
 return {year:Number(values.year),month:Number(values.month)};
}
function periodRows(rows,period,now=new Date()){
 if(period==='all')return rows;
 const today=periodKey(now);
 return rows.filter(t=>{
  if(!validDate(t))return false;
  const at=periodKey(new Date(t.blockTimestamp));
  return period==='previousYear'?at.year===today.year-1:at.year===today.year&&(period!=='month'||at.month===today.month);
 });
}
function summarize(rows){
 return {gross:sum(rows.map(r=>r.knownGrossUsd)),fees:sum(rows.map(r=>r.knownFeeUsd)),
  gas:sum(rows.map(r=>r.knownGasUsd)),collateral:sum(rows.map(r=>r.knownCollateralDepositUsd)),
  net:sum(rows.map(r=>r.netUsd)),netTx:rows.filter(r=>money(r.netUsd)).length,
  grossTx:rows.filter(r=>r.grossStatus==='valued').length,
  canonical:rows.reduce((n,t)=>n+t.canonicalClaims,0),
  deferred:rows.reduce((n,t)=>n+t.deferredEntries,0),
  pending:rows.reduce((n,t)=>n+t.pendingClaims+t.unresolvedEntries,0),
  noRoute:rows.reduce((n,t)=>n+t.entries.filter(e=>e.status==='canonical'&&e.historicalValueStatus==='price_route_unavailable').length,0)};
}
function amount(raw,decimals=18){
 if(typeof raw!=='string'||!/^[0-9]{1,78}$/.test(raw)||!Number.isInteger(decimals)||decimals<0||decimals>255)return '–';
 const pad=raw.padStart(decimals+1,'0'),whole=decimals?pad.slice(0,-decimals):pad;
 const frac=decimals?pad.slice(-decimals).replace(/0+$/,''):'';
 return whole+(frac?'.'+frac.slice(0,8)+(frac.length>8?'…':''):'');
}
function legHtml(l){
 if(!l)return '';
 return '<div>'+esc(amount(l.raw,l.decimals))+' '+esc(symbol(l.token))+' · '+esc(usd(l.valueUsd))+'</div>';
}
// Enable test diagnostics only on the verified local DEV web origin.
const showClaimType=()=>root.location?.origin==='http://127.0.0.1:3000';
const technicalType=e=>typeof e.claimType==='string'&&/^[a-z][a-z0-9_]{0,95}$/.test(e.claimType)?e.claimType:null;
const isDeferred=e=>e.status==='deferred_tln'||e.status==='deferred_tlnx';
// Keep the complete matching transaction: fees, gas and net are not safely
// divisible by individual reward entries.
function claimFilterRows(rows,type='',deferral='all'){
 return rows.filter(t=>(!type&&deferral==='all')||t.entries.some(e=>
  (!type||(type==='-'?technicalType(e)===null:technicalType(e)===type))&&
  (deferral==='all'||(deferral==='only'?isDeferred(e):!isDeferred(e)))));
}
function claimTypeOptions(rows){
 const entries=rows.flatMap(t=>t.entries);
 const types=[...new Set(entries.map(technicalType).filter(Boolean))].sort();
 return [['','Alle Claim-Typen'],...types.map(t=>[t,t]),...(entries.some(e=>technicalType(e)===null)?[['-','Claim-Typ nicht verfügbar']]:[])];
}
const selectOptions=(options,current)=>options.map(([id,label])=>'<option value="'+esc(id)+'"'+(current===id?' selected':'')+'>'+esc(label)+'</option>').join('');
function rewardHtml(e){
 const state=isDeferred(e)?' · Bewertung bei Einlösung':
  e.status==='conflict'?' · Konflikt':e.status==='manual_only_needs_proof'?' · Nachweis fehlt':'';
 const route=e.priceSource&&e.priceRoute?esc(e.priceSource+' · '+e.priceRoute):'';
 return '<div title="'+route+'">'+esc(categories[e.category]||'')+
   (e.category==='referral'&&Number.isInteger(e.referralLevel)?' · Level '+esc(e.referralLevel):'')+
   ' <b>'+(e.claimType==='tln_lpt_redemption'&&e.status==='canonical'&&/^[0-9]{1,78}$/.test(e.grossRaw)?esc(exact(e.grossRaw))+' TLN → ':'')+esc(e.status==='deferred_tln'&&/^[0-9]{1,78}$/.test(e.grossRaw)?exact(e.grossRaw):amount(e.grossRaw))+' '+esc(symbol(e.token))+'</b>'+
   (showClaimType()?'<div class="small muted mono" style="overflow-wrap:anywhere;white-space:normal" title="Interne Claim-Klassifizierung aus dem gespeicherten Nachweis">'+esc(technicalType(e)??'Claim-Typ nicht verfügbar')+'</div>':'')+
   '<div class="small muted">'+(money(e.priceUsd)?esc(unitUsd(e.priceUsd))+' / Token · '+esc(usd(e.grossUsd)):esc(state||(e.historicalValueStatus==='price_route_unavailable'?'Historischer Kurs nicht verfügbar':e.historicalValueStatus==='price_pending'?'Historischer Kurs offen':e.historicalValueStatus==='timestamp_pending'?'Zeitnachweis offen':'Preis/Zeit offen')))+'</div></div>';
}
function tableHtml(rows){
 return '<div class="project-data-table wrap"><table style="min-width:1100px"><thead><tr><th>Zeitpunkt (CH)</th><th>Wallet</th><th>Erhalten</th><th>Brutto USD</th><th>Claim-Gebühr USD</th><th style="white-space:normal">Gas- und Servicekosten (USD)</th><th>Netto USD</th><th>Tx</th></tr></thead><tbody>'+
 rows.map(t=>{
  const when=validDate(t)?new Date(t.blockTimestamp).toLocaleString('de-CH',{timeZone:'Europe/Zurich'}):'Offen';
  const noRoute=t.entries.some(e=>e.historicalValueStatus==='price_route_unavailable');
  const state=t.grossStatus==='conflict'?'Konflikt':t.grossStatus==='deferred_only'?'Aufgeschoben':t.grossStatus==='pending'?(noRoute?'Historischer Kurs nicht verfügbar':'Offen'):'';
  const value=(complete,known)=>money(complete)?esc(usd(complete)):money(known)?esc(usd(known))+'<div class="small muted">Teilbetrag</div>':'–';
  return '<tr><td>'+esc(when)+'</td><td><b>'+esc(t.walletLabel)+'</b><div class="small mono muted">'+esc(short(t.wallet))+'</div></td><td>'+t.entries.map(rewardHtml).join('')+'</td>'+
   '<td class="num">'+value(t.grossUsd,t.knownGrossUsd)+(state?'<div class="small muted">'+esc(state)+'</div>':'')+'</td>'+
   '<td class="num">'+value(t.feeUsd,t.knownFeeUsd)+(t.expenses?.fees||[]).map(legHtml).join('')+'</td>'+
   '<td class="num">'+value(t.gasUsd,t.knownGasUsd)+(t.expenses?.gas?'<div class="small muted">Netzwerkgas</div>'+legHtml(t.expenses.gas):'')+(t.expenses?.nativeCallValue?'<div class="small muted">Servicebetrag</div>'+legHtml(t.expenses.nativeCallValue):'')+(t.gasConflict?'<div class="warn">Gas-Konflikt</div>':'')+'</td>'+
   '<td class="num">'+esc(usd(t.netUsd))+(t.netUsd===null?'<div class="small muted">'+(t.costAllocationStatus==='mixed_transaction_unallocated'?'Kostenzuordnung Stake / Claim offen':noRoute?'Historischer Kurs nicht verfügbar':'Offen')+'</div>':'')+'</td>'+
   '<td><a target="_blank" rel="noopener noreferrer" href="https://bscscan.com/tx/'+esc(t.tx)+'">'+esc(short(t.tx))+'</a></td></tr>';
 }).join('')+'</tbody></table></div>';
}
const exact=x=>{
 const digits=BigInt(x).toString().padStart(19,'0');
 const f=digits.slice(-18).replace(/0+$/,'');
 return digits.slice(0,-18).replace(/\B(?=(\d{3})+(?!\d))/g,'’')+(f?'.'+f:'');
};
const totalRaw=(rows,k)=>rows.reduce((s,r)=>s+BigInt(r[k]),0n);
const loanYear=date=>date?periodKey(new Date(date)).year:null;
function annualBalances(loans,now=new Date()){
 const current=periodKey(now).year,years=loans.map(l=>loanYear(l.date)).filter(Boolean);
 const out=[];
 for(let year=Math.min(current,...years);year<current;year++){
  const open=loans.filter(l=>l.date&&loanYear(l.date)<=year&&(!l.close||loanYear(l.close.date)>year));
  out.push({year,count:open.length,principal:String(totalRaw(open,'principal')),collateral:String(totalRaw(open,'collateral'))});
 }
 return out;
}
function loanHtml(n,status){
 const loans=n?.loans??[],paid=loans.filter(l=>l.close),open=loans.filter(l=>l.status==='open');
 const end=annualBalances(loans),conflicts=loans.length-paid.length-open.length;
 const summary=(label,a)=>'<tr><td>'+label+'</td><td>'+a.length+'</td><td class="num">'+exact(totalRaw(a,'principal'))+'</td><td class="num">'+exact(totalRaw(a,'collateral'))+'</td></tr>';
 const table=body=>'<div class="wrap project-data-table"><table><thead><tr><th>Stand</th><th>Positionen</th><th>vUSD</th><th>VOW</th></tr></thead><tbody>'+body+'</tbody></table></div>';
 const leg=(r,key,token,price)=>{
  const p=r.prices?.[price];
  return '<b>'+exact(r[key])+' '+token+'</b><div class="small muted">'+(money(p)&&p>0?esc(unitUsd(p))+' × Menge = '+esc(usd(Number(r[key])/1e18*p)):'Kurs offen')+'</div>';
 };
 const tx=r=>'<a target="_blank" rel="noopener noreferrer" href="https://bscscan.com/tx/'+esc(r.tx)+'">'+esc(short(r.tx))+'</a><div>'+(r.date?esc(new Date(r.date).toLocaleString('de-CH',{timeZone:'Europe/Zurich'})):'Zeit offen')+'</div>';
 const detail=l=>{
  const c=l.close;
  return '<tr><td><b>'+esc(l.walletLabel)+'</b><div>'+esc(short(l.wallet))+'</div><a href="https://bscscan.com/address/'+esc(l.contract)+'" target="_blank" rel="noopener noreferrer">'+esc(short(l.contract))+'</a> #'+esc(l.id)+'<div>'+
    (c?'Zurückbezahlt':l.status==='conflict'?'Zuordnung prüfen':'Offen laut Belegstand')+'</div></td><td>'+tx(l)+leg(l,'principal','vUSD','vusd')+
    '<div>'+exact(l.tln)+' TLN eingesetzt</div><div>Separater Contract-Abgang</div>'+leg(l,'nonWalletReduction','vUSD','vusd')+'</td><td>'+leg(l,'collateral','VOW','vow')+
    '</td><td>'+leg(l,'gas','BNB','bnb')+'</td>'+(c?'<td>'+tx(c)+leg(c,'principal','vUSD','vusd')+'<div>Beim Contract</div>'+leg(c,'credit','vUSD','vusd')+
    '<div>Davon Transferreduktion 1,6 % des Wallet-Abgangs</div>'+leg(c,'reduction','vUSD','vusd')+'</td><td>'+leg(c,'collateral','VOW','vow')+'</td><td>'+leg(c,'gas','BNB','bnb')+'</td>':'<td colspan="3">Kein eindeutig zugeordneter Rückzahlungsbeleg</td>')+'</tr>';
 };
 return '<div class="card"><h2>Darlehen &amp; Collateral</h2><p>'+esc(status)+'</p><button type="button" data-loan-refresh>Belegstand neu laden</button>'+
 '<p class="muted">Nur belegte TLN-Darlehen mit VOW-Sicherheit. Offen bedeutet, dass der vollständige Rückzahlungsbeleg noch fehlt. Ursprüngliche Staking-Rewards bleiben separat nachvollziehbar. Keine abschliessende steuerliche Einordnung.</p>'+
 (loans.length?table(summary('Bezogen',loans)+summary('Zurückbezahlt und freigegeben',paid)+summary('Offen laut Belegstand',open))+
 '<p>Rückzahlung aus der Wallet einschliesslich 1,6 % Reduktion · '+exact(totalRaw(paid.map(l=>l.close),'credit'))+' vUSD beim Contract + '+exact(totalRaw(paid.map(l=>l.close),'reduction'))+' vUSD Transferreduktion. Der separate Abgang beim Bezug belastet den Contract.</p>'+
 (conflicts||loans.some(l=>!l.date)?'<p class="warn">Unklare Zuordnung oder fehlende Zeitangabe. Jahresbestände zurückgestellt.</p>':end.length?'<h3>Offen am 31.12. · Schweizer Zeit</h3>'+table(end.map(e=>'<tr><td>'+e.year+'</td><td>'+e.count+'</td><td class="num">'+exact(e.principal)+'</td><td class="num">'+exact(e.collateral)+'</td></tr>').join('')):'')+
 '<h3>Einzelbelege · historische USD-Werte je Block</h3><div class="wrap project-data-table"><table style="min-width:1200px"><thead><tr><th>Wallet / Position</th><th>Bezug (CH)</th><th>Hinterlegt</th><th>Gas Bezug</th><th>Rückzahlung (CH)</th><th>Zurückerhalten</th><th>Gas Rückzahlung</th></tr></thead><tbody>'+
 loans.slice().sort((a,b)=>b.block-a.block).map(detail).join('')+'</tbody></table></div>':'<p>Keine Positionen im geladenen Belegstand.</p>')+'</div>';
}
function create({getContext,getFilter,getMount,getLoanMount,invoke}){
 let state=null,flight=null,period='all',claimType='',deferral='all',page=0;
 const scope=()=>scopeFor(getContext(),getFilter());
 function render(){
  const mount=getMount();if(!mount)return;
  const current=scope();
  if(state?.key!==current.key)state=null;
  const n=state?.result;
  const busy=!!flight&&flight.key===current.key;
  const types=claimTypeOptions(n?.rows??[]);
  // An unavailable selection stays selected instead of silently widening it.
  if(claimType&&!types.some(([id])=>id===claimType))types.push([claimType,(claimType==='-'?'Claim-Typ nicht verfügbar':claimType)+' (0 Treffer)']);
  const activeType=showClaimType()?claimType:'';
  const filterActive=Boolean(activeType)||deferral!=='all';
  const periodMatches=n?periodRows(n.rows,period):[];
  const rows=claimFilterRows(periodMatches,activeType,deferral).sort((a,b)=>(Date.parse(b.blockTimestamp)||0)-(Date.parse(a.blockTimestamp)||0)||a.tx.localeCompare(b.tx));
  const s=summarize(rows),undated=n?.rows.filter(r=>!validDate(r)).length??0;
  const pages=Math.max(1,Math.ceil(rows.length/100));page=Math.min(page,pages-1);
  const status=!current.userId?'Nicht angemeldet.':busy?'Gespeicherte Claim-Nachweise werden geladen…':
   !n?(state?.error||'Noch keine Claim-Daten geladen.'):n.loaded+' von '+n.expected+' eigenen EVM-Wallets geladen. Historie nicht als vollständig verifiziert.';
  const lm=getLoanMount?.();
  if(lm){
   lm.innerHTML=loanHtml(n,status.replace('Claim-Nachweise','Darlehensbelege').replace('Claim-Daten','Darlehensdaten'));
   const refresh=lm.querySelector('[data-loan-refresh]');if(refresh)refresh.onclick=()=>void load(true);
  }
  const periods=[['all','Gesamte Historie'],['year','Dieses Jahr'],['previousYear','Vorjahr'],['month','Dieser Monat']];
  const deferrals=[['all','Alle'],['only','Aufgeschobene Einträge'],['exclude','Nicht aufgeschobene Einträge']];
  mount.innerHTML='<div class="card"><h2>Historische Claims</h2><p class="muted">TLN aus Staking und Referral zählen beim Eingang als Menge. Die USD-Bewertung folgt bei der Einlösung. Bei offenen Referral-Prüfungen ist die Auszahlung belegt, das Level noch ungeklärt.</p><p>Besicherte Darlehen und Rückzahlungen sind aus den Erträgen ausgenommen. <button type="button" data-show-loans>Darlehen &amp; Collateral anzeigen →</button></p><p class="muted">TLN erst bei Einlösung in TLN+, LPT, PCLP oder vUSD, TLNx erst bei Einlösung in v$. Historischer USD-Wert am Claim-Block; ohne belegte Kosten kein Nettoertrag.</p>'+
   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label>Zeitraum <select data-claims-period>'+selectOptions(periods,period)+'</select></label>'+
   (showClaimType()?'<label>Technischer Claim-Typ <select data-claims-type style="max-width:100%">'+selectOptions(types,claimType)+'</select></label>':'')+
   '<label>Bewertung bei Einlösung <select data-claims-deferral>'+selectOptions(deferrals,deferral)+'</select></label><button type="button" data-claims-refresh'+(busy||!current.userId?' disabled':'')+'>Claims neu laden</button></div>'+
   '<p class="muted">'+esc(status)+'</p>'+
   (n&&filterActive?'<p class="small muted">'+rows.length+' von '+periodMatches.length+' Transaktionen im Zeitraum passen zum Filter. Bei mehreren Einträgen werden die gesamte passende Transaktion und ihre belegten Kosten angezeigt und summiert.</p>':'')+
   (n?'<p class="muted">Bekannte Teilbeträge · '+s.canonical+' kanonische Claims · '+s.deferred+' aufgeschobene Einträge · '+Math.max(0,s.pending-s.noRoute)+' offene Nachweise/Kurse in der Anzeige · '+(s.noRoute?s.noRoute+' historisch ohne Preisroute · ':'')+s.netTx+' Transaktionen vollständig nach Kosten bewertet.</p>'+
    (n.missing.length||n.duplicateConflicts.length||n.gasConflicts?'<p class="warn">Nicht verfügbar: '+n.missing.length+' Wallets · abweichende doppelte Wallets: '+n.duplicateConflicts.length+' · Gas-Konflikte: '+n.gasConflicts+'.</p>':'')+
    (period!=='all'&&undated?'<p class="muted">'+undated+' Transaktionen ohne verifiziertes Datum können keinem Zeitraum zugeordnet werden.</p>':'')+
    '<div class="project-data-table wrap"><table><thead><tr><th>Brutto (bekannt)</th><th>Gebühren (bekannt)</th><th style="white-space:normal">Gas- und Servicekosten (bekannt)</th><th>Netto (nur vollständig bewertet)</th></tr></thead><tbody><tr>'+[s.gross,s.fees,s.gas,s.net].map(v=>'<td class="num"><b>'+esc(usd(v))+'</b></td>').join('')+'</tr></tbody></table></div>'+
    (rows.length?tableHtml(rows.slice(page*100,page*100+100))+'<div style="display:flex;gap:8px;align-items:center"><button type="button" data-claims-prev'+(page===0?' disabled':'')+'>Zurück</button><span>'+ (page+1)+' / '+pages+' · '+rows.length+' Transaktionen</span><button type="button" data-claims-next'+(page>=pages-1?' disabled':'')+'>Weiter</button></div>':
     '<p class="muted">'+(filterActive?'Keine Transaktionen entsprechen den ausgewählten Filtern.':'Keine verifizierten Claim-Zeilen für diesen Zeitraum im verfügbaren Cache. Das ist kein Nachweis, dass keine Claims existieren.')+'</p>'):'')+'</div>';
  const set=(selector,event,fn)=>{const el=mount.querySelector(selector);if(el)el[event]=fn;};
  set('[data-claims-period]','onchange',e=>{period=e.target.value;page=0;render();});
  set('[data-claims-type]','onchange',e=>{if(showClaimType()&&types.some(([id])=>id===e.target.value)){claimType=e.target.value;page=0;render();}});
  set('[data-claims-deferral]','onchange',e=>{if(deferrals.some(([id])=>id===e.target.value)){deferral=e.target.value;page=0;render();}});
  set('[data-show-loans]','onclick',()=>root.document.getElementById('tlnCollateralTab')?.click());
  set('[data-claims-refresh]','onclick',()=>void load(true));
  set('[data-claims-prev]','onclick',()=>{page=Math.max(0,page-1);render();});
  set('[data-claims-next]','onclick',()=>{page++;render();});
 }
 async function load(force=false){
  const current=scope();
  if(flight?.key===current.key)return flight.promise;
  if(!force&&state?.key===current.key&&state.result){render();return;}
  const token={key:current.key,promise:null};
  flight=token;state={key:current.key};page=0;
  token.promise=(async()=>{
   // Bound number of DB snapshots; selecting an individual wallet is the
   // fallback for unusually large inventories. Never run a partial "all".
   if(!uuid(current.userId)||current.wallets.length>50){state={key:current.key,error:current.wallets.length>50?'Mehr als 50 Wallet-Einträge. Bitte eine einzelne Wallet auswählen.':'Anmeldung erforderlich.'};return;}
   const results=new Map();
   for(let i=0;i<current.wallets.length;i+=3){
    if(flight!==token||scope().key!==current.key)return;
    await Promise.all(current.wallets.slice(i,i+3).map(async w=>{
     try{
      const {data,error}=await invoke({action:'tln_claims_read_1085',wallet_id:w.walletId});
      if(error)throw Error('claim_read_failed');
      results.set(w.walletId,checkedRead(data,current,w));
     }catch{results.set(w.walletId,null);}
    }));
   }
   if(flight===token&&scope().key===current.key)state={key:current.key,result:combineWalletReads(current,results)};
  })();
  render();
  try{await token.promise;}finally{if(flight===token){flight=null;render();}}
 }
 function reset(){
  const lm=getLoanMount?.();if(lm)lm.innerHTML='';
  flight=null;state=null;page=0;period='all';claimType='';deferral='all';
  const mount=getMount();if(mount)mount.innerHTML='';
 }
 function rewardRead(){
  if(state?.key!==scope().key)return null;
  return state.result??(state.error?{rows:[],error:true}:null);
 }
 return {render,load,reset,rewardRead};
}
root.WTTlnHistoricalClaims=Object.freeze({create,scopeFor,checkedRead,combineWalletReads,periodRows,claimFilterRows,claimTypeOptions,summarize,amount,annualBalances,loanHtml});
})(window);
