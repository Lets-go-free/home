// All-wallet historical raw catch-up, using the existing guarded transfer scanner.
// Never reads balances, projects present-day relevance onto history, or sets claim coverage.
const LIMIT=100000, OVERLAP=24, MAX_ATTEMPTS=8, MAX_ROWS=250;
const address=v=>typeof v==='string'&&/^0x[0-9a-f]{40}$/.test(v);
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const integer=v=>Number.isSafeInteger(v)&&v>=0;
export function rawWindow(target,head){
  if(!integer(head)||head<1||!uuid(target?.user_id)||!uuid(target?.wallet_id)||
    typeof target.ciphertext!=='string'||!target.ciphertext)throw Error('invalid_raw_target');
  const cursor=target.raw_cursor;
  if(cursor===null){
    if(target.updated_at!==null)throw Error('invalid_raw_target');
    return {from:0,to:Math.min(head,LIMIT-1)};
  }
  if(!integer(cursor)||cursor>=head||typeof target.updated_at!=='string'||!Number.isFinite(Date.parse(target.updated_at)))
    throw Error('invalid_raw_target');
  const from=Math.max(0,cursor-OVERLAP+1);
  return {from,to:Math.min(head,from+LIMIT-1)};
}
function verifiedRows(result,from,to,wallet){
  if(result?.complete!==true||!Array.isArray(result.directions)||result.directions.length!==2||
    !['incoming','outgoing'].every(d=>result.directions.filter(x=>x.direction===d&&x.complete===true).length===1)||
    result.rawDiscardedMissingContract!==0||!Array.isArray(result.cacheRows)||result.cacheRows.length>MAX_ROWS)
    throw Error('incomplete_raw_scan');
  const ids=new Map();
  for(const row of result.cacheRows){
    const block=typeof row?.blockNum==='string'&&/^0x[0-9a-f]{1,13}$/i.test(row.blockNum)?Number(BigInt(row.blockNum)):NaN;
    if(!integer(block)||block<from||block>to||!address(row.from)||!address(row.to)||!address(row.rawContract?.address)||
      !/^0x[0-9a-f]{64}$/.test(row.hash??'')||typeof row.uniqueId!=='string'||!row.uniqueId||row.uniqueId.length>300||
      !((row._direction==='in'&&row.to===wallet)||(row._direction==='out'&&row.from===wallet))||
      !/^0x[0-9a-f]{1,64}$/i.test(row.rawContract?.value??''))
      throw Error('invalid_raw_transfer');
    const key=row.uniqueId;
    // Same identity used by the existing browser cache; reject conflicting identities.
    const old=ids.get(key);
    if(old&&(old.hash!==row.hash||old.blockNum!==row.blockNum||old.from!==row.from||old.to!==row.to||
      old.rawContract.address!==row.rawContract.address||BigInt(old.rawContract.value)!==BigInt(row.rawContract.value)))
      throw Error('conflicting_transfer_identity');
    if(!old)ids.set(key,row);
  }
  return [...ids.values()];
}
export async function scanOneHistoricalRawWindow({sb,head,resolveWallet,inspect,commit=false,retryable=()=>false,now=Date.now,selectedTarget,leaseId,probePrefix,probeIndexed}){
  const base={historicalCoverageVerified:false,rewardClassificationVerified:false,canEnableWritingCron:false,dryRun:!commit,persisted:false};
  if(!integer(head)||head<1)throw Error('invalid_head');
  const target=selectedTarget===undefined?await sb.rpc('wallettracking_tln_claim_raw_target_1085',{p_head:head}):{data:[selectedTarget]};
  if(target.error||!Array.isArray(target.data)||target.data.length>1)throw Error('raw_target_failed');
  if(!target.data.length)return {...base,ok:true,status:'no_eligible_raw_window',executed:false};
  const row=target.data[0],{from,to}=rawWindow(row,head);
  const wallet=await resolveWallet(row);
  if(!address(wallet))throw Error('invalid_wallet');
  const deadline=now()+25000;
  // Only a daily server-selected missing/empty cache can use a prefix jump.
  // Legacy manual preview/commit keeps the original 100k-window behaviour.
  if(commit&&selectedTarget!==undefined&&row.raw_empty===true&&row.prefix_allowed===true&&uuid(leaseId)&&typeof probePrefix==='function'&&
     head-(row.raw_cursor??-1)>100001){
    let proof;
    try{proof=await probePrefix({wallet,head,cursor:row.raw_cursor,deadline:Math.min(deadline,now()+14000),
      inspectBoundary:async(w,block,boundaryDeadline)=>{
        const result=await inspect(w,block,block,boundaryDeadline);
        verifiedRows(result,block,block,w);
        return result.cacheRows;
      }});
    }catch(e){
      if(e?.code!=='raw_empty_cache_contradiction'||row.raw_cursor===null||!integer(e.observedBlock)||e.observedBlock>row.raw_cursor)throw e;
      // Persist a review block instead of allowing the next regular raw scan
      // to continue after a now demonstrably incomplete empty cursor.
      const blocked=await sb.rpc('wallettracking_tln_claim_daily_raw_prefix_conflict_1085',{
        p_lease_id:leaseId,p_user:row.user_id,p_wallet:row.wallet_id,p_ciphertext:row.ciphertext,
        p_cursor:row.raw_cursor,p_observed:e.observedBlock});
      if(blocked.error||blocked.data!==true)throw Error('raw_prefix_conflict_not_recorded');
      throw Error('raw_empty_cache_requires_review');
    }
    if(proof){
      if(proof.head!==head||!integer(proof.firstBlock)||proof.firstBlock>head||
        proof.firstBlock-1-(row.raw_cursor??-1)<=LIMIT||now()>=deadline)throw Error('invalid_raw_prefix_proof');
      const saved=await sb.rpc('wallettracking_tln_claim_daily_raw_prefix_save_1085',{
        p_lease_id:leaseId,p_user:row.user_id,p_wallet:row.wallet_id,p_ciphertext:row.ciphertext,
        p_cursor:row.raw_cursor,p_updated:row.updated_at,p_head:head,p_head_hash:proof.headHash,
        p_first:proof.firstBlock,p_alchemy_in:proof.alchemyIn,p_alchemy_out:proof.alchemyOut,
        p_node_in:proof.nodeIn,p_node_out:proof.nodeOut});
      if(saved.error||saved.data!==true)throw Error('raw_prefix_save_conflict');
      return {...base,ok:true,executed:true,persisted:true,status:'raw_prefix_saved',fromBlock:from,
        toBlock:proof.firstBlock-1,rawRows:0,adaptiveAttempts:0,prefixVerifiedByTwoIndexes:true};
    }
  }
  // Large historical backlog: use independently compared transfer-index windows
  // only after a cursor exists. No change to ordinary near-head/manual scans.
  if(commit&&selectedTarget!==undefined&&uuid(leaseId)&&row.raw_cursor!==null&&
     head-row.raw_cursor>LIMIT&&typeof probeIndexed==='function'){
    const proof=await probeIndexed({wallet,cursor:row.raw_cursor,head,rawEmpty:row.raw_empty===true,deadline:Math.min(deadline-10500,now()+14500)});
    if(proof&&Object.hasOwn(proof,'contradictionBlock')){
      if(row.raw_empty!==true||!integer(proof.contradictionBlock)||proof.contradictionBlock>row.raw_cursor)
        throw Error('invalid_indexed_prefix_conflict');
      const blocked=await sb.rpc('wallettracking_tln_claim_daily_raw_prefix_conflict_1085',{
        p_lease_id:leaseId,p_user:row.user_id,p_wallet:row.wallet_id,p_ciphertext:row.ciphertext,
        p_cursor:row.raw_cursor,p_observed:proof.contradictionBlock});
      if(blocked.error||blocked.data!==true)throw Error('raw_prefix_conflict_not_recorded');
      throw Error('raw_empty_cache_requires_review');
    }
    if(proof){
      if(proof.head!==head||proof.from!==from||!integer(proof.to)||proof.to>head||
         proof.to<=row.raw_cursor||now()>=deadline||
         !/^0x[0-9a-f]{64}$/.test(proof.headHash??'')||
         !integer(proof.inCount)||!integer(proof.outCount)||
         proof.inCount!==proof.nodeInCount||proof.outCount!==proof.nodeOutCount||
         !Array.isArray(proof.rows)||proof.rows.length!==proof.inCount+proof.outCount||
         proof.rows.filter(r=>r._direction==='in').length!==proof.inCount||
         proof.rows.filter(r=>r._direction==='out').length!==proof.outCount||
         !integer(proof.nodePages)||proof.nodePages<2||proof.nodePages>12||
         !integer(proof.rpcCalls)||proof.rpcCalls<10||proof.rpcCalls>20)throw Error('invalid_indexed_raw_proof');
      const result={complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],
        rawDiscardedMissingContract:0,cacheRows:proof.rows};
      const checked=verifiedRows(result,from,proof.to,wallet);
      const saved=await sb.rpc('wallettracking_tln_claim_indexed_raw_save_1090',{
        p_lease_id:leaseId,p_user:row.user_id,p_wallet:row.wallet_id,p_ciphertext:row.ciphertext,
        p_cursor:row.raw_cursor,p_updated:row.updated_at,p_from:from,p_to:proof.to,p_head:head,p_head_hash:proof.headHash,
        p_rows:proof.rows,p_in_count:proof.inCount,p_out_count:proof.outCount,
        p_node_in:proof.nodeInCount,p_node_out:proof.nodeOutCount,p_node_pages:proof.nodePages,p_rpc_calls:proof.rpcCalls});
      if(saved.error||saved.data!==true)throw Error('indexed_raw_save_conflict');
      return {...base,ok:true,executed:true,persisted:true,status:'raw_window_saved',fromBlock:from,
        toBlock:proof.to,rawRows:checked.length,adaptiveAttempts:0,indexedWindowVerified:true};
    }
  }
  const minSize=Math.min(to-from+1,Math.max(25,row.raw_cursor===null?1:row.raw_cursor-from+2));
  let end=to,rows,attempts=0;
  while(true){
    attempts++;
    try{
      const attemptDeadline=Math.min(deadline,now()+5000);
      const result=await inspect(wallet,from,end,attemptDeadline);
      rows=verifiedRows(result,from,end,wallet);
      if(now()>=deadline)throw Error('raw_deadline');
      if(now()>=attemptDeadline)throw Error('raw_attempt_timeout');
      break;
    }catch(error){
      // Failed ranges never count as scanned. Retry only a shorter contiguous prefix.
      const size=end-from+1;
      // Preserve the complete overlap and at least one new block. Reserve
      // a final minimum-window attempt if earlier queries consumed the budget.
      const shorter=now()+8000>=deadline?minSize:Math.max(minSize,Math.floor(size/4));
      if(!(error?.message==='raw_attempt_timeout'||retryable(error))||attempts>=MAX_ATTEMPTS||shorter>=size||
        (row.raw_cursor!==null&&from+shorter-1<=row.raw_cursor)||now()+3000>=deadline)throw error;
      end=from+shorter-1;
    }
  }
  const summary={...base,ok:true,executed:true,fromBlock:from,toBlock:end,rawRows:rows.length,adaptiveAttempts:attempts,
    status:'raw_window_preview'};
  if(!commit)return summary;
  const saved=await sb.rpc('wallettracking_tln_claim_raw_save_1085',{
    p_user:row.user_id,p_wallet:row.wallet_id,p_ciphertext:row.ciphertext,p_cursor:row.raw_cursor,
    p_updated:row.updated_at,p_from:from,p_to:end,p_rows:rows});
  if(saved.error||saved.data!==true)throw Error('raw_save_conflict');
  return {...summary,persisted:true,status:'raw_window_saved'};
}
