// WalletTracking 7.64 · DEX-trade indexer for Supabase scheduled invocation.
// Deploy with JWT verification disabled, guarded by TRADE_SYNC_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2';
// BEGIN WT 10.28 Alchemy guard (identical inline module in affected workers).
const wtNativeFetch = globalThis.fetch.bind(globalThis);
function wtAlchemyHost(input: RequestInfo | URL): boolean {
  try { const u=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url); return u.hostname==='alchemy.com'||u.hostname.endsWith('.alchemy.com')||u.hostname==='alchemyapi.io'||u.hostname.endsWith('.alchemyapi.io'); } catch { return false; }
}
async function wtGuardRpc(name:string, body:Record<string,unknown>={}) {
  const url=Deno.env.get('SUPABASE_URL'), key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!url||!key) throw Error('Alchemy guard unavailable');
  const c=new AbortController(), timer=setTimeout(()=>c.abort(),5000);
  try { const r=await wtNativeFetch(`${url.replace(/\/$/,'')}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:key,Authorization:`Bearer ${key}`,'content-type':'application/json'},body:JSON.stringify(body),signal:c.signal}); if(!r.ok)throw Error('Alchemy guard unavailable'); return r.status===204?null:await r.json(); } finally {clearTimeout(timer);}
}
function wtAlchemyEvent(status:number,data:any):string|null {
  const rows=Array.isArray(data)?data:[data];
  const errors=rows.map(x=>x?.error).filter(Boolean);
  const messages=errors.map(e=>String(e?.message||e)).join(' ')+(typeof data==='string'?' '+data:'');
  if(/monthly capacity limit exceeded|monthly (?:compute unit |usage )?limit exceeded/i.test(messages))return 'monthly-limit';
  if(status===429||errors.some(e=>Number(e?.code)===429||Number(e?.code)===-32005))return 'rate-limit';
  if(status===401||status===403)return 'forbidden';
  if(status>=500)return 'temporary';
  if(status>=200&&status<300&&errors.length===0)return 'success';
  return null;
}
let wtLocalHoldUntil=0;
async function fetch(input:RequestInfo|URL,init?:RequestInit):Promise<Response>{
  if(!wtAlchemyHost(input))return wtNativeFetch(input,init);
  if(Date.now()<wtLocalHoldUntil)throw Error('Alchemy guard: local cooldown');
  const gate=await wtGuardRpc('wallettracking_alchemy_gate_1028');
  if(gate?.allowed!==true)throw Error('Alchemy guard: blocked');
  let response:Response;
  try { response=await wtNativeFetch(input,init); } catch(e) {
    try { await wtGuardRpc('wallettracking_alchemy_event_1028',{p_event:'temporary'}); } catch { wtLocalHoldUntil=Date.now()+300000; }
    throw e;
  }
  let data:any=null;
  try { const copy=response.clone(); const raw=await copy.text(); try{data=JSON.parse(raw)}catch{data=raw;} } catch { /* HTTP status remains usable */ }
  const event=wtAlchemyEvent(response.status,data);
  if(event&&event!=='success'){
    if(event==='monthly-limit'||event==='forbidden'||event==='rate-limit')wtLocalHoldUntil=Date.now()+120000;
  }
  if(event){try{await wtGuardRpc('wallettracking_alchemy_event_1028',{p_event:event});}catch{wtLocalHoldUntil=Date.now()+300000;throw Error('Alchemy guard: event persistence failed');}}
  return response;
}
// END WT 10.28 Alchemy guard
import { Interface, formatUnits, id } from 'npm:ethers@6';

const contracts: Record<string, Record<string,string>> = {
  bsc: {'0xf585b5b4f22816baf7629aea55b701662630397b':'vow','0x9c23942ca2c35e06d1d20747f33705983a18d2ab':'vdollar'},
  eth: {'0x1bbf25e71ec48b84d773809b4ba55b6f4be946fb':'vow','0xba7fe208e0167e4047a996e1efea830515f433f8':'vdollar','0x6c559d849f70477723dc94405018a436fa9fdc12':'vdollar'}
};
const v2 = new Interface(['event Swap(address indexed sender,uint256 amount0In,uint256 amount1In,uint256 amount0Out,uint256 amount1Out,address indexed to)']);
const v3 = new Interface(['event Swap(address indexed sender,address indexed recipient,int256 amount0,int256 amount1,uint160 sqrtPriceX96,uint128 liquidity,int24 tick)']);
const topics = [id('Swap(address,uint256,uint256,uint256,uint256,address)').toLowerCase(),id('Swap(address,address,int256,int256,uint160,uint128,int24)').toLowerCase()];
const selector={token0:'0x0dfe1681',token1:'0xd21220a7',decimals:'0x313ce567',slot0:'0x3850c7bd',reserves:'0x0902f1ac'};
const norm=(v:unknown)=>String(v||'').toLowerCase();
const hex=(n:number)=>'0x'+n.toString(16);
const asInt=(v:string)=>Number(BigInt(v));
const dburl=Deno.env.get('SUPABASE_URL')||'';
const adminKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const apiKey=Deno.env.get('ALCHEMY_API_KEY')||'';
const authSecret=Deno.env.get('TRADE_SYNC_SECRET')||'';
const sb=createClient(dburl,adminKey,{auth:{persistSession:false}});
const urls:Record<string,string>={bsc:`https://bnb-mainnet.g.alchemy.com/v2/${encodeURIComponent(apiKey)}`,eth:`https://eth-mainnet.g.alchemy.com/v2/${encodeURIComponent(apiKey)}`};

// 8.92: shared per-invocation pacing and bounded retry for provider throttling.
// A failed request must NEVER be treated as an empty successful scan window.
const wait=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
let nextRpcAt=0;
async function pacedRpcFetch(chain:string,body:unknown,method:string){
  for(let attempt=0;attempt<4;attempt++){
    const delay=Math.max(0,nextRpcAt-Date.now());
    if(delay)await wait(delay);
    nextRpcAt=Date.now()+180;
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
    try{
      const res=await fetch(urls[chain],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:c.signal});
      if(res.status===429||res.status===503){
        if(attempt===3)throw new Error(`${chain} RPC HTTP ${res.status} (${method}) after 4 attempts`);
        const retryAfter=Number(res.headers.get('retry-after'));
        await wait(Number.isFinite(retryAfter)&&retryAfter>0?Math.min(retryAfter*1000,12000):1500*Math.pow(2,attempt));
        continue;
      }
      if(!res.ok)throw new Error(`${chain} RPC HTTP ${res.status} (${method})`);
      const data=await res.json();
      // Batch endpoints may return a JSON-RPC error object instead of an array.
      if(data?.error?.code===429||data?.error?.code===-32005){
        if(attempt===3)throw new Error(`${chain} RPC rate limited (${method}) after 4 attempts`);
        await wait(1500*Math.pow(2,attempt));continue;
      }
      return data;
    }finally{clearTimeout(timer);}
  }
  throw new Error(`${chain} RPC retries exhausted (${method})`);
}

async function rpc(chain:string,method:string,params:unknown[]){
  const raw=await pacedRpcFetch(chain,{jsonrpc:'2.0',id:1,method,params},method);
  if(raw.error)throw new Error(`${chain} ${method}: ${raw.error.message}`);
  return raw.result;
}
// 10.40: request-local only; never reuse across chains or invocations.
function tradeMemo1040(){
  return {heads:new Map<string,number>(),receipts:new Map<string,any>(),
    headHits:0,headRequests:0,receiptHits:0,receiptRequests:0};
}
type TradeMemo1040=ReturnType<typeof tradeMemo1040>;
async function tradeHead1040(chain:string,memo:TradeMemo1040){
  if(memo.heads.has(chain)){
    if(Date.now()<wtLocalHoldUntil)throw Error('Alchemy guard: local cooldown');
    const gate=await wtGuardRpc('wallettracking_alchemy_gate_1028');
    if(gate?.allowed!==true)throw Error('Alchemy guard: blocked');
    memo.headHits++;return memo.heads.get(chain)!;
  }
  memo.headRequests++;
  const raw=await rpc(chain,'eth_blockNumber',[]);
  if(typeof raw!=='string'||!/^0x[0-9a-f]+$/i.test(raw))throw Error('Invalid chain head');
  const n=asInt(raw);if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid chain head');
  memo.heads.set(chain,n);return n;
}
function tradeReceiptEligible1040(hash:string,r:any){
  return /^0x[0-9a-f]{64}$/.test(hash)&&norm(r?.transactionHash)===hash&&
    /^0x[0-9a-f]{64}$/.test(norm(r?.blockHash))&&
    typeof r?.blockNumber==='string'&&/^0x[0-9a-f]+$/i.test(r.blockNumber)&&
    r.status==='0x1'&&Array.isArray(r.logs)&&r.logs.length<=200&&
    JSON.stringify(r).length<=65536;
}
async function batchReceipts(chain:string,hashes:string[],memo:TradeMemo1040,expectedBlocks:Map<string,string>){
  const result=new Map<string,any>();
  hashes=hashes.filter(hash=>{
    const k=`${chain}:${hash}`;
    if(!memo.receipts.has(k)||!expectedBlocks.has(hash)||norm(memo.receipts.get(k).blockNumber)!==expectedBlocks.get(hash))return true;
    memo.receiptHits++;result.set(hash,memo.receipts.get(k));return false;
  });
  const remember=(hash:string,r:any)=>{
    result.set(hash,r);
    if(memo.receipts.size<64&&tradeReceiptEligible1040(hash,r)&&expectedBlocks.get(hash)===norm(r.blockNumber))memo.receipts.set(`${chain}:${hash}`,r);
  };
  for(let p=0;p<hashes.length;p+=10){
    const chunk=hashes.slice(p,p+10);
    memo.receiptRequests+=chunk.length;
    const rows=await pacedRpcFetch(chain,chunk.map((hash,i)=>({jsonrpc:'2.0',id:i+1,method:'eth_getTransactionReceipt',params:[hash]})),'receipt batch');
    if(!Array.isArray(rows))throw new Error(`${chain} receipt batch returned non-array response`);
    const ids=new Map(rows.map((x:any)=>[Number(x.id),x]));
    for(let i=0;i<chunk.length;i++){
      const x:any=ids.get(i+1);
      if(x?.result&&Array.isArray(x.result.logs)){remember(chunk[i],x.result);continue;}
      // A batch can omit a receipt transiently. Re-query just that hash, never skip it.
      let receipt:any=null;
      for(let retry=0;retry<3;retry++){
        if(retry)await wait(retry*750);
        memo.receiptRequests++;
        receipt=await rpc(chain,'eth_getTransactionReceipt',[chunk[i]]);
        if(receipt&&Array.isArray(receipt.logs))break;
      }
      if(!receipt||!Array.isArray(receipt.logs))throw new Error(`Receipt missing after individual retries ${chunk[i]}`);
      remember(chunk[i],receipt);
    }
  }
  return result;
}
async function call(chain:string,address:string,data:string){return await rpc(chain,'eth_call',[{to:address,data},'latest']);}
const poolCache=new Map<string,any>();
async function verifyPool(chain:string,address:string){
  const k=`${chain}:${address}`;if(poolCache.has(k))return poolCache.get(k);
  let pool:any=null;
  try{
    const x0=await call(chain,address,selector.token0),x1=await call(chain,address,selector.token1);
    if(!/^0x[0-9a-fA-F]{64,}$/.test(x0)||!/^0x[0-9a-fA-F]{64,}$/.test(x1))throw new Error('Not pool');
    const a0=norm('0x'+x0.slice(-40)),a1=norm('0x'+x1.slice(-40));
    if(!contracts[chain][a0]&&!contracts[chain][a1])throw new Error('No target token');
    let typ:string;
    try{const r=await call(chain,address,selector.slot0);if(!r||r==='0x')throw 0;typ='v3';}
    catch{const r=await call(chain,address,selector.reserves);if(!r||r==='0x')throw 0;typ='v2';}
    const getDecimals=async(a:string)=>{try{return Math.min(36,asInt(await call(chain,a,selector.decimals)));}catch{return 18;}};
    pool={type:typ,address,token0:a0,token1:a1,decimals:[await getDecimals(a0),await getDecimals(a1)]};
  }catch{pool=null;}
  poolCache.set(k,pool);return pool;
}
async function locateStart(chain:string,latest:number,target:number){
  let lo=0,hi=latest;
  while(lo<hi){const mid=Math.floor((lo+hi)/2),block=await rpc(chain,'eth_getBlockByNumber',[hex(mid),false]);
    if(!block)throw new Error('Block lookup failed');if(asInt(block.timestamp)<target)lo=mid+1;else hi=mid;}
  return lo;
}
async function transferWindow(chain:string,from:number,to:number,cutoff:number,user:string,memo:TradeMemo1040){
  const transfers=new Map<string,{timestamp:number}>();const expectedBlocks=new Map<string,string>();let pageKey:string|undefined,pages=0;
  do{
    const q:any={fromBlock:hex(from),toBlock:hex(to),category:['erc20'],contractAddresses:Object.keys(contracts[chain]),withMetadata:true,order:'asc',maxCount:'0x3e8',excludeZeroValue:true};
    if(pageKey)q.pageKey=pageKey;
    const data=await rpc(chain,'alchemy_getAssetTransfers',[q]);
    if(!Array.isArray(data?.transfers))throw new Error('Alchemy transfers missing');
    for(const t of data.transfers){const hash=norm(t.hash),timestamp=Math.floor(Date.parse(t.metadata?.blockTimestamp||'')/1000);
      if(/^0x[0-9a-f]{64}$/.test(hash)&&Number.isFinite(timestamp)&&timestamp>=cutoff){transfers.set(hash,{timestamp});expectedBlocks.set(hash,norm(t.blockNum));}}
    pageKey=data.pageKey;pages++;if(pages>50)throw new Error('Too many pages; reduce block window');
  }while(pageKey);
  const hashes=[...transfers.keys()],events:any[]=[];
  for(let i=0;i<hashes.length;i+=10){
    const receipts=await batchReceipts(chain,hashes.slice(i,i+10),memo,expectedBlocks);
    for(const hash of hashes.slice(i,i+10)){
      const r=receipts.get(hash);if(r.status==='0x0')continue;
      const wallet=norm(r.from),timestamp=transfers.get(hash)!.timestamp;
      for(const log of r.logs){const topic=norm(log.topics?.[0]);if(!topics.includes(topic))continue;
        const address=norm(log.address),pool=await verifyPool(chain,address);
        if(!pool||topic!==(pool.type==='v2'?topics[0]:topics[1]))continue;
        try{
          const parsed=(pool.type==='v2'?v2:v3).parseLog({topics:log.topics,data:log.data});if(!parsed)continue;
          for(let j=0;j<2;j++){
            const tokenKey=contracts[chain][j===0?pool.token0:pool.token1];if(!tokenKey)continue;
            const records:any[]=[];
            if(pool.type==='v2'){
              const inn=parsed.args[j===0?'amount0In':'amount1In'] as bigint,out=parsed.args[j===0?'amount0Out':'amount1Out'] as bigint;
              if(inn>0n)records.push({side:'sell',qty:inn});if(out>0n)records.push({side:'buy',qty:out});
            }else{const v=parsed.args[j===0?'amount0':'amount1'] as bigint;if(v!==0n)records.push({side:v>0n?'sell':'buy',qty:v>0n?v:-v});}
            for(const rec of records){events.push({user_id:user,chain_key:chain,pool_address:address,tx_hash:hash,
              log_index:asInt(log.logIndex),token_key:tokenKey,side:rec.side,amount:formatUnits(rec.qty,pool.decimals[j]),
              wallet_address:wallet,block_number:asInt(r.blockNumber),block_time:new Date(timestamp*1000).toISOString()});}
          }
        }catch(e){throw new Error(`Swap decoding failed ${hash}: ${String(e)}`);}
      }
    }
  }
  for(let i=0;i<events.length;i+=200){const {error}=await sb.from('tln_vow_trade_cache').upsert(events.slice(i,i+200),{onConflict:'user_id,chain_key,tx_hash,log_index,token_key,side'});if(error)throw error;}
  return {transfers:hashes.length,events:events.length};
}
// 7.69: resumable bounded catch-up. Every completed window commits its checkpoint;
// never advance on a failed transfer page, receipt or DB write.
async function syncChain(user:string,chain:string,memo:TradeMemo1040){
  const started=Date.now(),now=Math.floor(started/1000),cutoff=now-30*86400;
  const {data:state,error}=await sb.from('tln_vow_trade_scan_state')
    .select('last_scanned_block,schema_version').eq('user_id',user)
    .eq('chain_key',chain).eq('group_key','alchemy:transfers-v1').maybeSingle();
  if(error)throw error;
  if(memo.heads.has(chain)&&Number(state?.last_scanned_block||0)>memo.heads.get(chain)!)memo.heads.delete(chain);
  const latest=await tradeHead1040(chain,memo);
  const first=state?.schema_version===5?null:await locateStart(chain,latest,cutoff);
  let next=Math.max(0,state?.schema_version===5?Number(state.last_scanned_block)-20:first!);
  const span=chain==='bsc'?1200:180;
  const maxWindows=chain==='bsc'?3:2;
  const budgetMs=35000;
  let windows=0,totalTransfers=0,totalEvents=0,lastCompleted=Number(state?.last_scanned_block||0);
  while(next<=latest&&windows<maxWindows){
    if(windows>0&&Date.now()-started>=budgetMs)break;
    const end=Math.min(latest,next+span-1);
    const result=await transferWindow(chain,next,end,cutoff,user,memo);
    const {error:upsertError}=await sb.from('tln_vow_trade_scan_state').upsert({
      user_id:user,chain_key:chain,group_key:'alchemy:transfers-v1',schema_version:5,
      last_scanned_block:end,latest_observed_block:latest,latest_observed_at:new Date().toISOString(),
      updated_at:new Date().toISOString()
    }, {onConflict:'user_id,chain_key,group_key'});
    if(upsertError)throw upsertError;
    lastCompleted=end;next=end+1;windows++;
    totalTransfers+=result.transfers;totalEvents+=result.events;
  }
  // When already synchronized, still refresh the observed chain tip (no blockchain scan).
  if(windows===0){
    const {error:observationError}=await sb.from('tln_vow_trade_scan_state').upsert({
      user_id:user,chain_key:chain,group_key:'alchemy:transfers-v1',schema_version:5,
      last_scanned_block:lastCompleted,latest_observed_block:latest,
      latest_observed_at:new Date().toISOString(),updated_at:new Date().toISOString()
    },{onConflict:'user_id,chain_key,group_key'});
    if(observationError)throw observationError;
  }
  return {chain,to:lastCompleted,latest,lagBlocks:Math.max(0,latest-lastCompleted),
    complete:lastCompleted>=latest,windows,transfers:totalTransfers,events:totalEvents};
}

Deno.serve(async(req)=>{
  if(req.method!=='POST')return new Response('Method Not Allowed',{status:405});
  if(!authSecret||req.headers.get('x-trade-sync-secret')!==authSecret)return new Response('Unauthorized',{status:401});
  if(!apiKey||!adminKey||!dburl)return new Response('Missing server secrets',{status:500});
  try{
    const {data:rows,error}=await sb.from('tln_vow_trade_scan_state').select('user_id').eq('group_key','alchemy:transfers-v1').limit(1000);
    if(error)throw error;
    // Registered users who previously ran the analysis; no browser session required.
    const users=[...new Set((rows||[]).map((r:any)=>r.user_id))];
    const out:any[]=[];
    const memo=tradeMemo1040();
    for(const user of users){
      for(const chain of ['bsc','eth']){
        try{out.push({user,...await syncChain(user,chain,memo)});}catch(e){if(String(e)==='Error: Alchemy guard: blocked'||String(e)==='Error: Alchemy guard: local cooldown')out.push({user,chain,status:'skipped_alchemy_hold'});else out.push({user,chain,error:String(e)});}
      }
      // 9.03: Both chain cursors have been processed. Refresh compact, rolling
      // 24h/7d/30d summaries and Top-20s from verified stored swaps only.
      // Failures never roll back or advance blockchain scan checkpoints.
      const {error:rollupError}=await sb.rpc('wallettracking_refresh_tln_vow_trade_rollup_903',{p_user_id:user});
      if(rollupError)out.push({user,stage:'trade_rollup',error:rollupError.message});
    }
    const {error:cleanError}=await sb.from('tln_vow_trade_cache').delete().lt('block_time',new Date(Date.now()-30*86400000).toISOString());
    if(cleanError)throw cleanError;
    return Response.json({ok:out.every(x=>!x.error),users:users.length,results:out,rpcReuse:{headHits:memo.headHits,headRequests:memo.headRequests,receiptHits:memo.receiptHits,receiptRequests:memo.receiptRequests}},{status:out.some(x=>x.error)?500:200});
  }catch(e){return Response.json({ok:false,error:String(e)},{status:500});}
});
