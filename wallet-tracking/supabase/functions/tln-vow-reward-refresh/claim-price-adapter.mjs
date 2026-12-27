// 10.85 candidate: bounded, BSC-only adapter to the existing WalletPriceEngine.
// One claim block per instance; no latest-state fallback.
import {createWalletPriceEngine} from './price-engine.mjs';
import {historicalPriceResolver,valueProvenClaim,verifiedCollateralDeposits,verifiedNativeCallValue,deferredLegacyTln,isLegacyLpRedemption,mixedStakeReward} from './claim-valuation.mjs';
import {createClaimPriceStore} from './claim-price-store.mjs';
import {LEGACY_LPT,validateLegacyLptPoint,fetchLegacyLptPoint} from './claim-legacy-lpt-price.mjs';
import {LEGACY_PCLP,validateLegacyPclpPoint,fetchLegacyPclpPoint} from './claim-legacy-pclp-price.mjs';
const norm=x=>String(x??'').trim().toLowerCase();
const address=x=>/^0x[0-9a-f]{40}$/.test(norm(x))?norm(x):null;
const ZERO='0x'+'0'.repeat(40);
const VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const USDT='0x55d398326f99059ff775485246999027b3197955';
const WBNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
// Exact BSC project contracts with known 18-decimal units. Reject a conflicting
// registry rather than applying the wrong conversion to historical amounts.
const known18=new Set(['0xc0d8daa6516bab4efce440860987e735bab44160',VOW,'0xf7d142a354322c7560250caa0e2a06c89649e4c2',
  '0x29280091fa7f3abe4739ad5f1f7c5287feaf7736','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',
  '0x3dda9ea88136ecede768cd374a2af37219da55e7','0x9c23942ca2c35e06d1d20747f33705983a18d2ab',WBNB]);
export async function loadClaimPriceRegistry(sb){
  const [tokens,refs,dex]=await Promise.all([
    sb.from('predefined_tokens').select('address,chain,symbol,label,name,decimals,defi_category,defi_project_key').eq('enabled',true).eq('chain','bsc').limit(1001),
    sb.from('defi_project_tokens').select('contract_address,role').eq('project_key','tln_vow').eq('chain_key','bsc').eq('enabled',true).eq('role','reference').limit(101),
    sb.from('dex_configs').select('factory_address,version').eq('enabled',true).eq('chain_key','bsc').eq('version','v2').limit(21)
  ]);
  if([tokens,refs,dex].some(x=>x.error||!Array.isArray(x.data))||tokens.data.length>=1000||refs.data.length>=101||dex.data.length>=21)throw Error('price_registry_unavailable');
  const vow=[...new Set(refs.data.map(x=>address(x.contract_address)))];
  if(vow.length!==1||vow[0]!==VOW)throw Error('price_reference_mismatch');
  const factories=[...new Set(dex.data.map(x=>address(x.factory_address)))];
  if(!factories.length||factories.some(x=>!x||x===ZERO))throw Error('price_factory_unavailable');
  const rows=new Map();
  for(const r of tokens.data){const a=address(r.address);if(!a)continue;if(rows.has(a))throw Error('duplicate_token_registry');rows.set(a,r);}
  const references={vow:VOW};
  const referenceAddresses={usdt:USDT,usdc:'0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d',busd:'0xe9e7cea3dedca5984780bafc599bd69add087d56',wbnb:WBNB};
  for(const [symbol,a] of Object.entries(referenceAddresses)){
    const row=rows.get(a);if(norm(row?.symbol||row?.label||row?.name)===symbol)references[symbol]=a;
  }
  if(!references.usdt)throw Error('price_stable_reference_unavailable');
  return {rows,references,factories};
}
export function createClaimArchiveRpc({url,fetchFn,block,maxCalls=40,timeoutMs=12000,now=Date.now}){
  let endpoint;try{endpoint=new URL(url)}catch{throw Error('archive_rpc_not_configured')}
  if(endpoint.protocol!=='https:'||!Number.isSafeInteger(block)||block<1)throw Error('archive_rpc_invalid');
  const deadline=now()+timeoutMs;let calls=0,failures=0;
  const call=async(to,data)=>{
    if(!address(to)||!/^0x[0-9a-f]+$/i.test(data)||calls>=maxCalls||now()>=deadline){failures++;throw Error('claim_price_rpc_budget');}
    calls++;const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),Math.max(1,Math.min(4000,deadline-now())));
    try{
      const res=await fetchFn(url,{method:'POST',headers:{'content-type':'application/json'},signal:ctl.signal,body:JSON.stringify({jsonrpc:'2.0',id:calls,method:'eth_call',params:[{to,data},'0x'+block.toString(16)]})});
      if(!res.ok)throw Error('claim_price_rpc_http');
      const body=await res.json();if(body.error||!/^0x[0-9a-f]+$/i.test(body.result||''))throw Error('claim_price_rpc_result');
      return body.result;
    }catch{failures++;throw Error('claim_price_rpc_unavailable')}finally{clearTimeout(timer)}
  };
  return {call,stats:()=>({calls,failures,maxCalls,block,deadlineReached:now()>=deadline})};
}
export function createClaimPriceResolver({ethers,registry,rpc,block}){
  const engine=createWalletPriceEngine(ethers),factory=new ethers.Interface(['function getPair(address,address) view returns(address)']);
  const pairs=new Map();
  const call=(chain,to,data,requested)=>{if(chain!=='bsc'||(requested!=='latest'&&requested!==block))throw Error('price_scope_mismatch');return rpc.call(to,data)};
  const tokenMeta=async(chain,a)=>{
    if(chain!=='bsc')throw Error('price_scope_mismatch');
    const row=registry.rows.get(norm(a)),symbol=String(row?.symbol||row?.label||'').trim();
    const decimals=row?.decimals==null||row.decimals===''?NaN:Number(row.decimals);
    // Do not let the shared engine guess 18 decimals on a failed metadata read.
    if(!symbol||!Number.isInteger(decimals)||decimals<0||decimals>255||(known18.has(norm(a))&&decimals!==18))throw Error('price_token_metadata_missing');
    return {address:norm(a),symbol,name:row.name||symbol,decimals};
  };
  engine.configure(()=>({call,tokenMeta,references:()=>registry.references,
    tokenCategory:(_,a)=>{const row=registry.rows.get(norm(a));return norm(row?.defi_project_key)==='tln_vow'?norm(row?.defi_category):''},
    findPair:async(chain,a,b)=>{
      if(chain!=='bsc'||!address(a)||!address(b)||norm(a)===norm(b))return null;
      const key=[norm(a),norm(b)].sort().join('|');
      if(!pairs.has(key))pairs.set(key,(async()=>{
        for(const f of registry.factories){
          try{const raw=await rpc.call(f,factory.encodeFunctionData('getPair',[a,b]));const [p]=factory.decodeFunctionResult('getPair',raw);if(address(p)&&norm(p)!==ZERO)return norm(p)}catch{/* no present-day fallback */}
        }return null;
      })());return await pairs.get(key);
    }}));
  const resolve=historicalPriceResolver(engine);
  return async(a,height)=>{
    if(height!==block)return null;
    const row=registry.rows.get(norm(a)),category=norm(row?.defi_category);
    // Known project token categories only, plus the native-gas reference.
    if(norm(a)!==WBNB&&(norm(row?.defi_project_key)!=='tln_vow'||!['defi_token','voucher_currency'].includes(category)))return null;
    if(norm(a)===WBNB&&registry.references.wbnb!==WBNB)return null;
    return await resolve(a,height);
  };
}
// Resolve cached prices first. Only a missing point initializes registry/RPC.
export async function resolveStoredPoints({tokens,block,sb,loadEthers,rpcUrl,fetchFn,attempt=1,skipLookup=null}){
  let rpc, contextPromise, resolver;
  const store=createClaimPriceStore(sb);
  const load=async(token,block)=>{
    if(!contextPromise)contextPromise=(async()=>{
      const registry=await loadClaimPriceRegistry(sb),ethers=await loadEthers();
      rpc=createClaimArchiveRpc({url:rpcUrl,fetchFn,block});
      return {ethers,registry,rpc,block};
    })();
    const context=await contextPromise;
    if(!resolver)resolver=createClaimPriceResolver(context);
    const before=rpc.stats().failures;
    try{
      const result=await resolver(token,block);
      // A fallback selected after an incomplete RPC view must not become
      // a permanent price. Reset failed engine memos, not the RPC budget.
      return rpc.stats().failures===before?result:null;
    }finally{if(rpc.stats().failures!==before)resolver=null;}
  };
  // Rotate the first missing token between retries so a difficult reward
  // price cannot always consume the entire budget before fee/gas pricing.
  tokens=[...new Set(tokens)];
  const offset=Number.isSafeInteger(attempt)&&attempt>0?(attempt-1)%tokens.length:0;
  const points=new Map();
  for(const token of [...tokens.slice(offset),...tokens.slice(0,offset)]){
    try{points.set(token,await store(token,block,token===skipLookup?async()=>null:load));}catch{points.set(token,null);}
  }
  return {points,rpc:rpc?.stats()??{calls:0,block}};
}
// 10.93: only TLN+ under the current V2/VOW-USDT price policy. Zero
// addresses are positive absence evidence; nonzero, malformed or failed
// calls never suppress retries. No latest-state queries and no price writes.
export async function probeTlnPlusNoRoute({sb,token,block,rpcUrl,fetchFn}){
  const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
  if(token!==PLUS)return null;
  try{
    const registry=await loadClaimPriceRegistry(sb),row=registry.rows.get(PLUS);
    if(norm(row?.symbol||row?.label)!=='tln+'||row?.defi_project_key!=='tln_vow'||row?.defi_category!=='defi_token'||Number(row?.decimals)!==18)return null;
    const factories=[...registry.factories].sort();
    if(factories.length<1||factories.length>20)return null;
    const checkedFetch=async(url,opt)=>{
      const res=await fetchFn(url,opt),body=await res.clone().json();
      if(body?.id!==JSON.parse(opt.body).id)throw Error('claim_price_rpc_id');
      return res;
    };
    const rpc=createClaimArchiveRpc({url:rpcUrl,fetchFn:checkedFetch,block,maxCalls:40,timeoutMs:12000});
    for(const f of factories)for(const quote of [VOW,USDT]){
      const raw=await rpc.call(f,'0xe6a43905'+PLUS.slice(2).padStart(64,'0')+quote.slice(2).padStart(64,'0'));
      if(!/^0x0{64}$/.test(raw))return null;
    }
    return rpc.stats().failures===0?factories:null;
  }catch{return null;}
}
export async function resolveHistoricalClaimTokenPrice({token,block,time,ethRpcUrl,...deps}){
  if(token===LEGACY_LPT||token===LEGACY_PCLP){
    let calls=0;
    try{
      const point=await createClaimPriceStore(deps.sb)(token,block,async()=>{
        const resolver=token===LEGACY_LPT?fetchLegacyLptPoint:fetchLegacyPclpPoint;
        const result=await resolver({block,time,ethRpcUrl,rpcUrl:deps.rpcUrl,fetchFn:async(...args)=>{calls++;return deps.fetchFn(...args)}});
        return result.point;
      });
      return {point:time&&(token===LEGACY_LPT?validateLegacyLptPoint:validateLegacyPclpPoint)(point,block,time)?point:null,rpc:{calls,block}};
    }catch{return {point:null,rpc:{calls,block}}}
  }
  if(!known18.has(token)||['0xf7d142a354322c7560250caa0e2a06c89649e4c2','0x3dda9ea88136ecede768cd374a2af37219da55e7'].includes(token)||token===WBNB)return {point:null,rpc:{calls:0,block}};
  const {points,rpc}=await resolveStoredPoints({...deps,tokens:[token],block});
  return {point:points.get(token)??null,rpc};
}
export async function evaluateStagedClaim({claim,sb,loadEthers,rpcUrl,fetchFn,attempt=1,rewardNoRoute=false}){
  if(mixedStakeReward(claim))return {status:'cost_allocation_pending',reason:'mixed_transaction_unallocated',rpc:{calls:0,block:claim.block}};
  if(deferredLegacyTln(claim)||claim?.reward?.token==='0x3dda9ea88136ecede768cd374a2af37219da55e7')return {status:deferredLegacyTln(claim)?'deferred_tln':'deferred_tlnx',reason:'redeem_before_valuation',rpc:{calls:0,block:claim.block}};
  // Only the historical facts worker resolves the cross-chain LP point. The
  // staged valuation consumes that exact point, never a standard price route.
  let lpPoint=null;
  if(isLegacyLpRedemption(claim)){
    const token=claim.kind==='tln_lpt_redemption'?LEGACY_LPT:LEGACY_PCLP;
    if(claim.reward?.token!==token)return {status:'pending',reason:'legacy_lp_token_mismatch',rpc:{calls:0,block:claim.block}};
    try{lpPoint=await createClaimPriceStore(sb)(token,claim.block,async()=>null)}catch{/* pending */}
    if(!(token===LEGACY_LPT?validateLegacyLptPoint:validateLegacyPclpPoint)(lpPoint,claim.block))return {status:'pending',reason:'legacy_lp_historical_fact_required',rpc:{calls:0,block:claim.block}};
  }
  const deposits=verifiedCollateralDeposits(claim);
  verifiedNativeCallValue(claim);
  const tokens=[...(lpPoint?[]:[claim.reward.token]),...claim.fees.map(f=>f.token),...deposits.map(f=>f.token),WBNB];
  const {points,rpc}=await resolveStoredPoints({tokens,block:claim.block,sb,loadEthers,rpcUrl,fetchFn,attempt,skipLookup:rewardNoRoute&&claim.reward.token==='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'?claim.reward.token:null});
  if(lpPoint)points.set(claim.reward.token,lpPoint);
  const values=await valueProvenClaim(claim,(token,block)=>block===claim.block?points.get(token):null);
  return {status:values.netUsd!==null&&values.collateralDeposits.every(l=>l.valueUsd!==null)?'valued':'price_incomplete',...values,rpc,precision:'block_end',stableReference:'existing_engine_usd_approximation'};
}
export async function enrichOneStagedClaim({evidence,sb,loadEthers,rpcUrl,fetchFn}){
  const deferred=claim=>deferredLegacyTln(claim)||claim?.reward?.token==='0x3dda9ea88136ecede768cd374a2af37219da55e7';
  for(const e of evidence)if(e.claimProof1085?.status==='proven'&&(deferred(e.claimProof1085)||isLegacyLpRedemption(e.claimProof1085)))
    e.claimValuation1085=deferred(e.claimProof1085)
      ?await evaluateStagedClaim({claim:e.claimProof1085})
      :{status:'pending',reason:'legacy_lp_historical_fact_required'};
  for(const e of evidence)if(e.claimProof1085?.status==='proven'&&mixedStakeReward(e.claimProof1085))
    e.claimValuation1085={status:'cost_allocation_pending',reason:'mixed_transaction_unallocated'};
  const candidates=evidence.filter(e=>e.claimProof1085?.status==='proven'&&!deferred(e.claimProof1085)&&!isLegacyLpRedemption(e.claimProof1085)&&!mixedStakeReward(e.claimProof1085));
  for(const e of candidates)e.claimValuation1085={status:'pending',reason:'bounded_one_claim_per_batch'};
  if(!candidates.length)return;
  const e=candidates[0];
  try{e.claimValuation1085=await evaluateStagedClaim({claim:e.claimProof1085,sb,loadEthers,rpcUrl,fetchFn});}
  catch{e.claimValuation1085={status:'pending',reason:'historical_price_unavailable'};}
}
