// Public token balances only. No private wallet mapping in the global queue.
export const VUSD_CHAINS=Object.freeze({
  bsc:{chainId:56,token:'0xc0d8daa6516bab4efce440860987e735bab44160',network:'bnb-mainnet'},
  eth:{chainId:1,token:'0x0fc6c0465c9739d4a42daca22eb3b2cb0eb9937a',network:'eth-mainnet'}
});
const multicall='0xca11bde05977b3631167028862be2a173976ca11';
const abi=['function aggregate3(tuple(address target,bool allowFailure,bytes callData)[] calls) payable returns (tuple(bool success,bytes returnData)[] returnData)'];
const address=s=>typeof s==='string'&&/^0x[0-9a-f]{40}$/.test(s)&&s!=='0x'+'0'.repeat(40);
const failRows=wallets=>wallets.map(wallet_address=>({wallet_address,balance_raw:null}));
async function rpc(sb,name,args={}){
 const r=await sb.rpc('wallettracking_tln_partner_vusd_'+name+'_1085',args);
 if(r.error)throw Error('partner_vusd_'+name+'_failed');return r.data;
}
export async function readPartnerVusdBatch({chain,wallets,apiKey,fetchFn=fetch,loadEthers}){
 const cfg=VUSD_CHAINS[chain];
 if(!cfg||!wallets.length||wallets.length>40||new Set(wallets).size!==wallets.length||!wallets.every(address)||!apiKey)throw Error('invalid_partner_batch');
 const endpoint='https://'+cfg.network+'.g.alchemy.com/v2/'+encodeURIComponent(apiKey);
 let requestId=0;
 const transport=async(method,params)=>{
  const id=++requestId,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
   const res=await fetchFn(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id,method,params}),signal:controller.signal});
   if(!res.ok)throw Error('rpc_http');
   const payload=await res.json();if(payload?.jsonrpc!=='2.0'||payload?.id!==id||payload.error||typeof payload.result!=='string')throw Error('rpc_response');
   return payload.result;
  }finally{clearTimeout(timer);}
 };
 const parseWord=s=>typeof s==='string'&&/^0x[0-9a-fA-F]{64}$/.test(s)?BigInt(s):null;
 const quantity=s=>typeof s==='string'&&/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(s)?BigInt(s):null;
 try{
  if(quantity(await transport('eth_chainId',[]))!==BigInt(cfg.chainId))throw Error('wrong_chain');
  const blockTag=await transport('eth_blockNumber',[]),height=quantity(blockTag);
  if(height===null||height<=0n||height>BigInt(Number.MAX_SAFE_INTEGER))throw Error('invalid_block');
  const ethers=await loadEthers(),iface=new ethers.Interface(abi);
  const calls=[{target:cfg.token,allowFailure:true,callData:'0x313ce567'},...wallets.map(w=>({target:cfg.token,allowFailure:true,callData:'0x70a08231'+w.slice(2).padStart(64,'0')}))];
  const data=iface.encodeFunctionData('aggregate3',[calls]);
  const encoded=await transport('eth_call',[{to:multicall,data},blockTag]);
  const [decoded]=iface.decodeFunctionResult('aggregate3',encoded);
  if(decoded?.length!==calls.length||decoded[0].success!==true||parseWord(decoded[0].returnData)!==18n)throw Error('invalid_token_decimals');
  return {block:Number(height),rows:wallets.map((wallet_address,i)=>{
   const result=decoded[i+1],raw=result?.success===true?parseWord(result.returnData):null;
   return {wallet_address,balance_raw:raw===null?null:raw.toString()};
  })};
 }catch{
  // Preserve previous confirmed records. A failed RPC is never a zero balance.
  return {block:null,rows:failRows(wallets)};
 }
}
export async function runPartnerVusdCheck({sb,loadRoots,apiKey,fetchFn,loadEthers,leaseId=()=>crypto.randomUUID(),readBatch=readPartnerVusdBatch}){
 const state=await rpc(sb,'state');
 if(typeof state?.planned!=='boolean'||typeof state.day!=='string')throw Error('invalid_plan_state');
 let plan=null;
 if(!state.planned){
  const roots=await loadRoots();
  if(!Array.isArray(roots)||roots.length>10000||!roots.every(address))throw Error('invalid_roots');
  plan=await rpc(sb,'plan',{p_roots:[...new Set(roots)].sort()});
  if(plan?.planned===false&&plan.deferred===true)return {ok:true,planned:false,attempted:0,status:'scope_replan_deferred'};
  if(plan?.planned!==true)throw Error('plan_failed');
 }
 const id=leaseId(),leased=await rpc(sb,'lease',{p_lease:id});
 if(!Array.isArray(leased)||leased.length>40)throw Error('invalid_lease');
 if(leased.length===0)return {ok:true,planned:!!plan?.new_plan,partners:plan?.partners??null,attempted:0};
 const chain=leased[0].chain_key,wallets=leased.map(r=>r.wallet_address);
 if(!VUSD_CHAINS[chain]||!wallets.every(address)||new Set(wallets).size!==wallets.length||
    leased.some(r=>r.chain_key!==chain||r.scan_day!==leased[0].scan_day))throw Error('invalid_lease_scope');
 let result;
 try{result=await readBatch({chain,wallets,apiKey,fetchFn,loadEthers});}
 catch{result={block:null,rows:failRows(wallets)};}
 if(!Array.isArray(result?.rows)||result.rows.length!==wallets.length||
    result.rows.some((r,i)=>r.wallet_address!==wallets[i]||
      (r.balance_raw!==null&&(typeof r.balance_raw!=='string'||! /^(0|[1-9][0-9]{0,77})$/.test(r.balance_raw)||BigInt(r.balance_raw)>=(1n<<256n))))||
    (result.rows.some(r=>r.balance_raw!==null)&&(!Number.isSafeInteger(result.block)||result.block<=0)))
   throw Error('invalid_batch_result');
 const updated=await rpc(sb,'finish',{p_lease:id,p_chain:chain,p_block:result.block,p_rows:result.rows});
 if(updated!==wallets.length)throw Error('finish_incomplete');
 const succeeded=result.rows.filter(r=>r.balance_raw!==null).length;
 return {ok:true,planned:!!plan?.new_plan,partners:plan?.partners??null,chain,attempted:wallets.length,succeeded,failed:wallets.length-succeeded};
}
