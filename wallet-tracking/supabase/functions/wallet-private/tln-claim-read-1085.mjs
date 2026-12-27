// Own-wallet read only. Reuse the same canonical projection as cron preview;
// do not expose raw discovery, encryption metadata, or other users' evidence.
// 10.102: voucher redemptions and collateral are projected by this shared
// module. Redeploy wallet-private together with tln-vow-reward-refresh so
// the cached read endpoint serves exactly the same accounting rules.
import {projectClaimLedger} from '../tln-vow-reward-refresh/claim-ledger.mjs';
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
const money=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const leg=x=>({token:x.token,raw:x.raw,decimals:x.decimals,priceUsd:money(x.priceUsd),valueUsd:money(x.valueUsd)});
const failed=(status,code=503)=>({status,code});
export async function readOwnTlnClaims({service,userId,walletId,decryptAddress}){
 if(!uuid(userId)||!uuid(walletId))return failed('invalid_wallet_id',400);
 try{
  const {data:w,error}=await service.from('wallets')
   .select('id,user_id,is_own_wallet,encryption_version,key_version,evm_address_ciphertext')
   .eq('user_id',userId).eq('id',walletId).maybeSingle();
  if(error)return failed('wallet_unavailable');
  if(!w||w.id!==walletId||w.user_id!==userId||w.is_own_wallet===false)return failed('wallet_not_available',404);
  if(w.encryption_version!==1||w.key_version!==1||typeof w.evm_address_ciphertext!=='string'||!w.evm_address_ciphertext)return failed('wallet_unavailable');
  const wallet=await decryptAddress(w);
  if(!addr(wallet))return failed('wallet_unavailable');
  const r=await service.rpc('wallettracking_tln_claim_sources_10105',{p_user_id:userId,p_wallet_id:walletId,p_ciphertext:w.evm_address_ciphertext,p_wallet_address:wallet});
  if(r.error||r.data?.user_id!==userId||r.data?.wallet_id!==walletId||r.data?.wallet!==wallet)return failed('claim_sources_unavailable');
  const p=await projectClaimLedger(r.data);
  if(p.status!=='projected'||!Array.isArray(p.transactions))return failed('claim_projection_unavailable');
  // Do not turn a truncated inventory into an apparent complete read.
  if(p.transactions.length>5000||p.entries.length>10000)return failed('claim_inventory_too_large');
  const byKey=new Map(p.entries.map(e=>[e.key,e]));
  const transactions=p.transactions.map(t=>{
   const rows=t.entryKeys.map(k=>byKey.get(k));
   const valued=t.costStatus==='valued'||t.costStatus==='partial';
   const stage=valued?rows.find(e=>e.status==='canonical'&&e.valuation&&(e.historicalTokenValue||e.historicalValueStatus==='price_route_unavailable')&&e.historicalTimeStatus==='archive_tx_membership_verified'):null;
   const v=stage?.valuation;
   return {tx:t.tx,block:t.block,blockTimestamp:t.blockTimestamp,blockHash:t.blockHash,
    grossStatus:t.grossStatus,costStatus:t.costStatus,canonicalClaims:t.canonicalClaims,pricedClaims:t.pricedClaims,
    costAllocationStatus:rows.some(e=>e.costAllocationStatus==='mixed_transaction_unallocated')?'mixed_transaction_unallocated':null,
    pendingClaims:t.pendingClaims,deferredEntries:t.deferredEntries,unresolvedEntries:t.unresolvedEntries,
    knownGrossUsd:t.knownGrossUsd,grossUsd:t.grossUsd,knownFeeUsd:t.knownFeeUsd,knownGasUsd:t.knownGasUsd,
    knownCollateralDepositUsd:t.knownCollateralDepositUsd,feeUsd:t.feeUsd,gasUsd:t.gasUsd,netUsd:t.netUsd,
    entries:rows.map(e=>({token:e.token,status:e.status,category:e.category??null,
     claimType:e.claimType??null,...(e.referralLevel?{referralLevel:e.referralLevel}:{}),
     grossRaw:e.grossRaw??null,walletNetRaw:e.walletNetRaw??null,
     historicalValueStatus:e.historicalValueStatus??null,
     grossUsd:t.grossStatus==='conflict'?null:money(e.historicalTokenValue?.grossUsd),
     priceUsd:t.grossStatus==='conflict'?null:money(e.historicalTokenValue?.priceUsd),
     priceSource:t.grossStatus==='conflict'?null:e.historicalTokenValue?.priceSource??null,
     priceRoute:t.grossStatus==='conflict'?null:e.historicalTokenValue?.priceRoute??null})),
    expenses:v?{fees:v.fees.map(leg),gas:leg(v.gas),nativeCallValue:v.nativeCallValue?leg(v.nativeCallValue):null,
     collateralDeposits:v.collateralDeposits.map(leg)}:null};
  });
  return {status:'projected',code:200,data:{userId,walletId,wallet,historyComplete:false,loans:p.loans,transactions,warnings:p.warnings}};
 }catch{return failed('claim_projection_unavailable');}
}
