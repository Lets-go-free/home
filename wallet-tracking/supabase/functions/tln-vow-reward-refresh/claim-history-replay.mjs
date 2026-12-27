import {optionCandidate} from './option-receipt-10110.mjs';
// 10.85: cache-backed historical candidates, not a historical coverage proof.
// All authority comes from the server-side wallet and the existing receipt verifier.
const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2', PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736', GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5', X='0x3dda9ea88136ecede768cd374a2af37219da55e7';
const incoming=new Set([TLN,PLUS,GOLD,X,'0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995','0x72dcf845ae36401e82e681b0e063d0703bac0bba','0xc51c99af9d5c31d0c37d028500b2b344debdf188','0x9c23942ca2c35e06d1d20747f33705983a18d2ab']);
const address=v=>typeof v==='string'&&/^0x[0-9a-f]{40}$/i.test(v)?v.toLowerCase():null;
const hash=v=>typeof v==='string'&&/^0x[0-9a-f]{64}$/i.test(v)?v.toLowerCase():null;
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export function historicalCandidateEvent(row,wallet){
  const e=row?.event,owner=address(wallet),tx=hash(row?.tx_hash),from=address(e?.from),to=address(e?.to),token=address(e?.rawContract?.address);
  if(!owner||!tx||hash(e?.hash)!==tx||!from||!to||!token||from===to||
    !/^0x[0-9a-f]{1,13}$/i.test(e?.blockNum??'')||!/^0x[0-9a-f]{1,64}$/i.test(e?.rawContract?.value??''))throw Error('invalid_candidate');
  const block=Number(BigInt(e.blockNum));
  if(!Number.isSafeInteger(block)||block<1||BigInt(e.rawContract.value)<=0n)throw Error('invalid_candidate');
  if(!((e._direction==='in'&&to===owner&&incoming.has(token))||(from===owner&&((e._direction==='out'&&[TLN,X].includes(token))||optionCandidate(e)))))throw Error('invalid_candidate_scope');
  return {hash:tx,block,token,from,to,rawValue:e.rawContract.value,direction:e._direction==='in'?'incoming':'outgoing'};
}
export async function replayOneHistoricalCandidate({sb,leaseId,resolveWallet,verifyReceipt,requireIndependentReceipt=false,optionsOnly=false}){
  if(!uuid(leaseId))throw Error('invalid_lease');
  const leased=await sb.rpc(optionsOnly?'wallettracking_tln_claim_history_lease_10110':'wallettracking_tln_claim_history_lease_1085',{p_lease_id:leaseId,...(optionsOnly?{p_options_only:true}:{})});
  if(leased.error||!Array.isArray(leased.data)||leased.data.length>1)throw Error('history_lease_failed');
  if(!leased.data.length)return {ok:true,status:'no_due_cached_candidate',attempted:0,historicalCoverageVerified:false};
  const row=leased.data[0];
  if(!uuid(row.user_id)||!uuid(row.wallet_id)||hash(row.tx_hash)!==row.tx_hash)throw Error('invalid_lease_scope');
  let evidence=null,block=null,ciphertext=null;
  try{
    const scope=await resolveWallet(row);
    if(scope?.userId!==row.user_id||scope?.walletId!==row.wallet_id||typeof scope.ciphertext!=='string'||!address(scope.wallet))throw Error('wallet_scope');
    ciphertext=scope.ciphertext;
    const event=historicalCandidateEvent(row,scope.wallet);
    block=event.block;
    const result=await verifyReceipt({scope,event});
    if(result?.receiptVerified!==true||!Number.isSafeInteger(result.transferLogsMatched)||result.transferLogsMatched<1||result.classificationVerified!==false)throw Error('receipt_not_verified');
    if(requireIndependentReceipt&&(result.claimReceiptSource1097!=='nodereal-bsc-canonical-block'||hash(result.claimReceiptBlockHash1097)!==result.claimReceiptBlockHash1097))throw Error('independent_receipt_not_verified');
    // Do not mark optional module failures as finished; the candidate can be retried.
    if([result.claimProof1085,result.claimPayments1085].some(p=>p?.reason==='optional_proof_unavailable'||p?.reason==='optional_payment_review_unavailable'))throw Error('optional_module_failure');
    evidence=result;
  }catch{/* No provider messages, addresses or wallet identity in public status. */}
  const finish=await sb.rpc(requireIndependentReceipt?'wallettracking_tln_claim_history_finish_1097':'wallettracking_tln_claim_history_finish_1085',{
    p_user_id:row.user_id,p_wallet_id:row.wallet_id,p_tx_hash:row.tx_hash,p_lease_id:leaseId,
    p_ciphertext:ciphertext,p_block:block,p_evidence:evidence
  });
  if(finish.error||finish.data!==true)throw Error('history_finish_failed');
  return {ok:true,status:evidence?'cached_candidate_replayed':'cached_candidate_retry_pending',attempted:1,
    proven:evidence?.claimProof1085?.status==='proven'?1:0,historicalCoverageVerified:false};
}
