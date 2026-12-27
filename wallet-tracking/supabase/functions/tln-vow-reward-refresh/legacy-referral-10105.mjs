export async function proveLegacyReferral({row,wallet,url,selector,fetchFn}){
 const registry='0x028c911c10c9e346158206991e02d09bd0a8a35b';
 const {hash,block}=row,tag='0x'+block.toString(16);
 const r={block,status:'pending',calls:0,depth:0};
 const guard=(ok,s)=>{if(!ok)throw Error(s)};
 const addr=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
 const norm=x=>String(x??'').toLowerCase();
 const address=x=>{guard(/^0x0{24}[a-f0-9]{40}$/.test(x),'address');return '0x'+x.slice(-40)};
 const zero='0x'+'0'.repeat(40);
 const end=Date.now()+20000;
 async function rpc(method,params){
  guard(r.calls<63&&Date.now()<end,'budget');
  const id=++r.calls;
  let j;
  try{
   const res=await fetchFn(url,{method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(4000),
    body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
   if(!res.ok)throw Error();
   j=await res.json();
  }catch{throw Error('network')}
  guard(!j.error&&j.id===id&&j.result!=null,'archive_rpc');
  return j.result;
 }
 const call=async(sig,arg)=>norm(await rpc('eth_call',[{to:registry,data:selector(sig)+arg.slice(2).padStart(64,'0')},tag]));
 try{
  guard(addr(wallet)&&wallet!==zero&&Number.isSafeInteger(block)&&block>0&&/^0x[0-9a-f]{64}$/.test(hash),'scope');
  const h=await rpc('eth_getBlockByNumber',[tag,false]);
  guard(norm(h.number)===tag&&/^0x[a-f0-9]{64}$/.test(norm(h.hash))&&h.transactions.map(norm).includes(hash),'membership');
  const ms=Number(BigInt(h.timestamp))*1000;
  guard(ms>=1598659200000&&ms<=Date.now()+60000,'timestamp');
  const receipt=await rpc('eth_getTransactionReceipt',[hash]);
  const stake=norm(receipt.to),from=norm(receipt.from);
  const core=globalThis.WT_TLN_REWARD_VERIFICATION_CORE;
  const tx=await rpc('eth_getTransactionByHash',[hash]);
  const route=core.archiveReferralRoute(stake,norm(tx.input).slice(0,10));
  const legacy=route==='legacy',direct=route==='direct',wrapped=route==='wrapper';
  guard(legacy||direct||wrapped,'unsupported_stake');
  guard(addr(from)&&norm(receipt.to)===stake&&receipt.status==='0x1'&&norm(receipt.transactionHash)===hash&&
   norm(receipt.blockHash)===norm(h.hash)&&norm(receipt.blockNumber)===tag,'receipt');
  const logs=receipt.logs.filter(l=>norm(l.topics?.[0])==='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef');
  guard(logs.length>=2&&logs.length<=25,'logs');
  const chain=[],flows=[],offset=wrapped?5:1;
  guard(logs.length>offset,'no_mint');
  for(const [i,l] of logs.entries()){
   guard(!l.removed&&norm(l.transactionHash)===hash&&norm(l.blockHash)===norm(h.hash)&&l.topics.length===3&&
    /^0x[a-f0-9]{64}$/.test(norm(l.data))&&BigInt(l.data)>0n&&(!i||BigInt(l.logIndex)>BigInt(logs[i-1].logIndex)),'log');
   const a=address(norm(l.topics[1])),b=address(norm(l.topics[2]));
   const token=norm(l.address);
   flows.push({token,a,b,n:BigInt(l.data)});
   if(i<offset)continue;
   guard(a===zero&&b!==zero&&token==='0xf7d142a354322c7560250caa0e2a06c89649e4c2','mint');
   chain.push(b);
  }
  guard(!flows.some(f=>f.a===wallet)&&flows.filter(f=>f.b===wallet).length===1,'wallet_consideration');
  guard(norm(tx.hash)===hash&&norm(tx.blockHash)===norm(h.hash)&&norm(tx.blockNumber)===tag&&norm(tx.from)===from&&norm(tx.to)===stake&&
   /^0x[0-9a-f]{1,64}$/i.test(tx.value),'stake_call');
  const lp='0x72dcf845ae36401e82e681b0e063d0703bac0bba',input=norm(tx.input);
  const [pay,fee,net,give,deposit]=flows;
  const word=n=>n.toString(16).padStart(64,'0');
  function event(contract,n,m){
   const events=receipt.logs.filter(l=>norm(l.address)===contract&&norm(l.topics?.[0])==='0x5af417134f72a9d41143ace85b0a26dce6f550f894f2cbc1eeee8810603d91b6');
   const e=events[0];
   guard(events.length===1&&!e.removed&&norm(e.transactionHash)===hash&&norm(e.blockHash)===norm(h.hash)&&
     e.topics.length===2&&address(norm(e.topics[1]))===from&&/^0x[a-f0-9]{128}$/.test(norm(e.data))&&
     norm(e.data).slice(2,66)===word(n)&&BigInt('0x'+e.data.slice(66))>0n&&
     (m===null||norm(e.data).slice(66)===word(m)),'stake_event');
  }
  guard(pay.a===from&&pay.b!==zero&&from!==wallet,'staker');
  if(wrapped){
   const pool='0x4a050fa27861ae2f0d63fb5da986e56ac510b201';
   guard(/^0xa7d545db[a-f0-9]{192}$/.test(input)&&input.slice(10,74)===word(pay.n)&&
     pay.token==='0x55d398326f99059ff775485246999027b3197955'&&pay.b!==from&&
     fee.token==='0xc0d8daa6516bab4efce440860987e735bab44160'&&net.token===fee.token&&
     fee.a===from&&net.a===from&&net.b===pay.b&&fee.b!==net.b&&fee.n+net.n===pay.n&&
     give.token===lp&&give.a===stake&&give.b===from&&deposit.token===lp&&
     deposit.a===from&&deposit.b===pool&&deposit.n===give.n,'wrapped_legs');
   event(pool,deposit.n,2n*pay.n);event(stake,pay.n,deposit.n);
  }else{
   guard(pay.b===stake&&pay.token===(legacy?'0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995':lp)&&
    input==='0xa694fc3a'+word(pay.n),'principal');
   if(direct)event(stake,pay.n,null);
  }
  const matches=chain.filter(x=>x===wallet);
  guard(matches.length===1&&from!==matches[0],'target');
  r.slot=chain.indexOf(wallet)+1;
  const verdict=core.manualReferralMintVerdict({sender:from,staking:{address:stake},principalTransfers:[pay]},wallet);
  guard(verdict.strong,'stake_verdict');
  const mint=core.referralMint(flows.map((f,i)=>({token:f.token,from:f.a,to:f.b,amountRaw:f.n.toString(),
    logIndex:Number(BigInt(logs[i].logIndex))})),norm(logs[offset].address),wallet);
  guard(mint&&mint.mintLogIndexes.length===1,'mint_evidence');
  const path=await core.referralPath(from,wallet,async(child,depth)=>{
   const id=await call('nodeIdOf(address)',child);
   guard(/^0x[0-9a-f]{64}$/.test(id),'node_id_format');
   guard(BigInt(id)>0n,'no_primary_id');
   const direct=await call('nodeRefererOf(address)',child);
   const pair=await call('nodeUserReferrerOf(uint256)',id);
   const parent=core.referralParent(child,direct,pair);
   guard(parent,'parent_conflict');
   guard(parent===chain[depth-1],'mint_order');
   return {parent,source:'historical_registry'};
  },r.slot);
  guard(path.verified&&path.level===r.slot,'path_unresolved');
  const claim=core.referralClaim(mint,path,from,wallet,stake,hash,block);
  guard(claim,'claim_invalid');
  return {...r,status:'path_verified',order:true,depth:path.level,raw:claim.amount_raw,blockHash:norm(h.hash),
    claim:{...claim,block_timestamp:new Date(ms).toISOString()}};
 }catch(e){r.status=/^[a-z_]{1,32}$/.test(e.message)?e.message:'open'}
 return r;
}

// One service-selected receipt per invocation, no browser-supplied addresses.
export async function runHistoricalReferral({sb,decrypt,url,selector,fetchFn}){
 const q=await sb.rpc('wallettracking_tln_referral_next_10105');
 if(q.error)throw Error('referral_selection');
 const c=q.data;
 if(c===null)return {ok:true,status:'idle',attempted:0};
 const wallet=String(await decrypt(c)).toLowerCase();
 if(wallet!==c.recipient||wallet===c.sender)throw Error('referral_scope');
 const r=await proveLegacyReferral({row:{hash:c.tx_hash,block:c.block_number},wallet,url,selector,fetchFn});
 if(r.claim&&r.claim.staking_contract===c.contract&&r.claim.partner_wallet===c.sender&&r.raw===c.amount_raw&&r.claim.mint_log_indexes[0]===c.log_index&&
    /^0x[0-9a-f]{1,64}$/i.test(c.raw_hex)&&BigInt(c.raw_hex)===BigInt(r.raw)){
  const result=await sb.rpc('wallettracking_tln_referral_commit_10105',{p_candidate:c,p_level:r.depth,p_hash:r.blockHash,p_time:r.claim.block_timestamp});
  if(result.error||result.data!==true)throw Error('referral_commit');
  return {ok:true,attempted:1,status:'recorded',level:r.depth,calls:r.calls};
 }
 const reason=r.claim?'receipt_mismatch':r.status;
 const retry=await sb.from('tln_referral_retry_10105').upsert({user_id:c.user_id,wallet_id:c.wallet_id,tx_hash:c.tx_hash,
  reason,next_at:new Date(Date.now()+3600000).toISOString()},{onConflict:'user_id,wallet_id,tx_hash'});
 if(retry.error)throw Error('referral_retry');
 return {ok:false,status:'pending',attempted:1,reason,calls:r.calls};
}
