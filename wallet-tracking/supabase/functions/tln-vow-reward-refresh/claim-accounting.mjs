// Canonical wallet transaction accounting, after projectClaimLedger has
// checked exact reward evidence and historical price/time facts. Read-only.
const dated=e=>e.historicalTimeStatus==='archive_tx_membership_verified'&&
 typeof e.blockTimestamp==='string'&&/^0x[0-9a-f]{64}$/.test(e.blockHash??'');
const money=x=>typeof x==='number'&&Number.isFinite(x);
const sum=values=>{
 const known=values.filter(money),total=known.reduce((a,b)=>a+b,0);
 return known.length&&money(total)?total:null;
};
const near=(a,b)=>money(a)&&money(b)&&Math.abs(a-b)<=Math.max(Math.abs(b)*1e-12,1e-15);

function accountTransaction(tx,entries){
 const canonical=entries.filter(e=>e.status==='canonical');
 const deferred=entries.filter(e=>['deferred_tln','deferred_tlnx'].includes(e.status));
 const unresolved=entries.length-canonical.length-deferred.length;
 const verified=entries.filter(dated);
 const unique=key=>new Set(verified.map(e=>e[key])).size<=1;
 const blockConflict=new Set(entries.filter(e=>e.block!=null).map(e=>e.block)).size>1;
 const timeConflict=blockConflict||!['block','blockTimestamp','blockHash'].every(unique);
 const priced=canonical.filter(e=>dated(e)&&e.historicalValueStatus==='token_valued'&&money(e.historicalTokenValue?.grossUsd));
 const valuations=canonical.filter(e=>dated(e)&&e.valuation?.reward&&(
   (priced.includes(e)&&near(e.historicalTokenValue.grossUsd,e.valuation.reward.valueUsd))||
   (e.historicalValueStatus==='price_route_unavailable'&&e.valuation.reward.valueUsd===null&&e.valuation.netUsd===null)));
 // The current receipt inventory admits at most one stage proof per wallet/TX.
 // Never sum per-token gas or per-token net. If more than one proof enters in
 // future, require explicit multi-payout receipt reconciliation first.
 const stage=valuations.length===1?valuations[0]:null;
 const v=stage?.valuation;
 const payoutLogs=new Set(entries.flatMap(e=>e.logIndexes??[]));
 const expenseLogs=[...(v?.fees??[]),...(v?.collateralDeposits??[])].map(l=>l.logIndex);
 const costConflict=valuations.length>1||expenseLogs.some(i=>payoutLogs.has(i))||
   new Set(expenseLogs).size!==expenseLogs.length;
 const conflict=timeConflict||costConflict;
 const validPriced=conflict?[]:priced;
 const knownGrossUsd=sum(validPriced.map(e=>e.historicalTokenValue.grossUsd));
 const knownWalletNetTokenUsd=sum(validPriced.map(e=>e.historicalTokenValue.walletNetTokenUsd));
 const grossComplete=!conflict&&!unresolved&&canonical.length>0&&canonical.length===validPriced.length&&money(knownGrossUsd);
 const knownFeeUsd=!conflict&&v&&money(v.feeUsd)?v.feeUsd:null;
 const knownGasUsd=!conflict&&v&&money(v.gasTotalUsd)?v.gasTotalUsd:null;
 const knownCollateralDepositUsd=!conflict&&v&&money(v.collateralDepositUsd)?v.collateralDepositUsd:null;
 // Legacy reward token net is not equivalent to profit after costs. Do not
 // infer the absence of costs for legacy/partially classified transactions.
 const costComplete=grossComplete&&canonical.length===1&&!!v&&
  money(knownFeeUsd)&&money(knownGasUsd)&&near(v.netUsd,knownGrossUsd-knownFeeUsd-knownGasUsd);
 const netUsd=costComplete?knownGrossUsd-knownFeeUsd-knownGasUsd:null;
 return {tx,block:!timeConflict?verified[0]?.block??null:null,
  blockTimestamp:!timeConflict?verified[0]?.blockTimestamp??null:null,
  blockHash:!timeConflict?verified[0]?.blockHash??null:null,
  entryKeys:entries.map(e=>e.key),canonicalClaims:canonical.length,deferredEntries:deferred.length,
  unresolvedEntries:unresolved,pricedClaims:validPriced.length,pendingClaims:canonical.length-validPriced.length,
  grossUsd:grossComplete?knownGrossUsd:null,knownGrossUsd,knownWalletNetTokenUsd,
  knownFeeUsd,knownGasUsd,gasTotalRaw:!conflict?v?.gasTotalRaw??null:null,
  knownCollateralDepositUsd,
  feeUsd:costComplete?knownFeeUsd:null,gasUsd:costComplete?knownGasUsd:null,netUsd,
  grossStatus:conflict?'conflict':grossComplete?'valued':canonical.length||unresolved?'pending':'deferred_only',
  costStatus:conflict?'conflict':costComplete?'valued':v?'partial':'pending'};
}

export function summarizeClaimTransactions(entries){
 const groups=new Map();
 for(const e of entries){
  if(!groups.has(e.tx))groups.set(e.tx,[]);
  groups.get(e.tx).push(e);
 }
 const transactions=[...groups].map(([tx,rows])=>accountTransaction(tx,rows));
 const count=key=>transactions.reduce((n,t)=>n+t[key],0);
 return {transactions,accounting:{
  // Known totals are explicitly partial, even when all current rows are
  // valued: there is not yet a proof of complete wallet history.
  historyComplete:false,transactions:transactions.length,
  canonicalClaims:count('canonicalClaims'),pricedClaims:count('pricedClaims'),
  pendingClaims:count('pendingClaims'),deferredEntries:count('deferredEntries'),
  unresolvedEntries:count('unresolvedEntries'),
  valuedTransactions:transactions.filter(t=>t.grossStatus==='valued').length,
  netValuedTransactions:transactions.filter(t=>money(t.netUsd)).length,
  conflictTransactions:transactions.filter(t=>t.grossStatus==='conflict').length,
  knownGrossUsd:sum(transactions.map(t=>t.knownGrossUsd)),
  knownWalletNetTokenUsd:sum(transactions.map(t=>t.knownWalletNetTokenUsd)),
  knownFeeUsd:sum(transactions.map(t=>t.knownFeeUsd)),
  knownGasUsd:sum(transactions.map(t=>t.knownGasUsd)),
  knownCollateralDepositUsd:sum(transactions.map(t=>t.knownCollateralDepositUsd)),
  // Partial net of cost-complete transactions only (never gross minus partial costs).
  knownNetUsd:sum(transactions.map(t=>t.netUsd))
 }};
}
