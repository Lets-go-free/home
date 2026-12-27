import {evaluateStagedClaim} from './claim-price-adapter.mjs';
// One persisted staged claim per invocation. SQL owns selection/lease/CAS.
export async function retryOneStagedClaim({sb,loadEthers,rpcUrl,fetchFn,leaseId}){
  const {data,error}=await sb.rpc('wallettracking_tln_claim_price_lease_1085',{p_lease_id:leaseId});
  if(error||!Array.isArray(data)||data.length>1)throw Error('claim_lease_failed');
  if(!data.length)return {ok:true,status:'no_due_claim',attempted:0};
  const row=data[0],claim=row.claim_proof;
  let valuation;
  if(claim?.status!=='proven'||claim.chain!=='bsc'||claim.hash!==row.tx_hash||claim.block!==Number(row.block_number)){
    valuation={status:'pending',reason:'staged_proof_mismatch'};
  }else{
    try{
      let rewardNoRoute=false;
      if(claim.reward?.token==='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'){
        const absence=await sb.rpc('wallettracking_tln_claim_reward_no_route_1098',{p_tx_hash:claim.hash,p_token:claim.reward.token,p_block:claim.block});
        if(absence.error||typeof absence.data!=='boolean')throw Error('claim_no_route_check_failed');
        rewardNoRoute=absence.data;
      }
      valuation=await evaluateStagedClaim({claim,sb,loadEthers,rpcUrl,fetchFn,attempt:Number(row.attempt_number),rewardNoRoute});
    }
    catch{valuation={status:'pending',reason:'historical_price_unavailable'};}
  }
  const done=await sb.rpc('wallettracking_tln_claim_price_finish_1085',{
    p_user_id:row.user_id,p_wallet_id:row.wallet_id,p_tx_hash:row.tx_hash,p_lease_id:leaseId,p_valuation:valuation
  });
  if(done.error||done.data!==true)throw Error('claim_lease_finish_failed');
  // Public status only. Never echo wallet identity or proof from the queue.
  return {ok:true,status:valuation.status,attempted:1,rpcCalls:valuation.rpc?.calls??0};
}
