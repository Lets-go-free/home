// WalletTracking daily refresh v10.77 – shared bounded background and authenticated balance worker.
// 30.10.2026: EVM RPC 429/5xx/timeout fallback to configured Alchemy archive endpoint.
// No private wallet address or private label is ever written to the public portfolio cache.
import { createClient } from 'npm:@supabase/supabase-js@^2'
import { readDiagnostic, compareDiagnostic, fixedPublicReference, diagnosticError } from './solana-diagnostic-1076.mjs'
import { independentSolanaUrl, readSolanaWithFallback, readSolanaPositions } from './solana-provider-1076.mjs'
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
const DB_URL=Deno.env.get('SUPABASE_URL')||''
const SERVICE_KEY=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||''
const SECRET=Deno.env.get('WALLET_DAILY_REFRESH_SECRET')||''
const ALCHEMY=Deno.env.get('ALCHEMY_API_KEY')||''
const MASTER=Deno.env.get('WALLET_ENCRYPTION_MASTER_KEY_V1')||''
const sb=createClient(DB_URL,SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
const enc=new TextEncoder(),dec=new TextDecoder()
const DUST=1e-25
function todayCH(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function hourCH(){return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',hour:'2-digit',hourCycle:'h23'}).format(new Date()))}
function bytesFromMaster(){
 const raw=MASTER.trim();if(/^[0-9a-f]{64}$/i.test(raw))return Uint8Array.from(raw.match(/../g)! as string[],h=>parseInt(h,16));
 const txt=raw.replace(/-/g,'+').replace(/_/g,'/');const decoded=atob(txt+'='.repeat((4-txt.length%4)%4));
 if(decoded.length!==32)throw Error('Encryption master key has invalid length');
 return Uint8Array.from(decoded,c=>c.charCodeAt(0))
}
function b64urlDecode(raw:string){const x=raw.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(x+'='.repeat((4-x.length%4)%4)),c=>c.charCodeAt(0))}
async function userKey(user:string){
 const material=await crypto.subtle.importKey('raw',bytesFromMaster(),'HKDF',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:enc.encode(`wallet-tracking:user:${user}:key-version:1`)},material,{name:'AES-GCM',length:256},false,['decrypt'])
}
async function decryptWalletField(key:CryptoKey,user:string,id:string,ciphertext:unknown,field:string){
 if(ciphertext===null||ciphertext==='')return '';
 if(typeof ciphertext!=='string')throw Error('Invalid ciphertext type');
 const parts=ciphertext.split('.');if(parts.length!==4||parts[0]!=='wt1'||parts[1]!=='k1')throw Error('Unsupported encryption version');
 for(const aadField of [`wallets.${field}_ciphertext`,`wallets.${field}`]){
  try{return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64urlDecode(parts[2]),additionalData:enc.encode(`wallet-tracking|enc=1|key=1|user=${user}|record=${id}|field=${aadField}`),tagLength:128},key,b64urlDecode(parts[3])))}catch{}
 }
 throw Error(`Cannot decrypt wallet field ${field}`)
}
async function fetchJson(url:string,init:RequestInit={}){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),18000)
 try{const r=await fetch(url,{...init,signal:c.signal});if(!r.ok)throw Error(`HTTP ${r.status}: ${new URL(url).hostname}`);return await r.json()}
 finally{clearTimeout(t)}
}
async function rpc(url:string,method:string,params:any[]){
 const x=await fetchJson(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
 if(x?.error||!Object.prototype.hasOwnProperty.call(x||{},'result'))throw Error(`${method}: ${x?.error?.message||'invalid response'}`);return x.result
}
function bigAmount(raw:unknown,decimals:number){if(!Number.isInteger(decimals)||decimals<0||decimals>36)throw Error('Invalid token decimals');if(typeof raw!=='string'&&!(typeof raw==='number'&&Number.isSafeInteger(raw)))throw Error('Missing or invalid token balance');const s=String(raw);if(!/^\d+$/.test(s))throw Error('Invalid token balance');const v=Number(BigInt(s))/10**decimals;if(!Number.isFinite(v))throw Error('Token amount overflow');return v}
function evmHexAmount(raw:string,decimals=18){if(!/^0x[0-9a-f]+$/i.test(raw))throw Error('Invalid RPC quantity');return bigAmount(BigInt(raw).toString(),decimals)}
function cleanAddr(a:any){return String(a||'').trim()}
function norm(chain:string,a:string){const value=a.trim();return /^0x[0-9a-f]{40}$/i.test(value)?value.toLowerCase():value}
type Entry={chain:string,symbol:string,address:string|null,is_native:boolean,amount:number,price_usd:number|null}
type Token={chain:string,address:string,label:string,symbol:string,decimals:number|null;metadata_status?:string;metadata_kind?:string}
type Chain={chain_key:string,wallet_type:string,balance_provider:string,rpc_url:string|null,balance_api_base:string|null,archive_rpc_url:string|null,archive_rpc_provider:string|null,native_symbol:string}
function priceFromCache(prices:any,chain:string,address:string|null){const p=address?prices?.tokenPrices?.[`${chain}|${norm(chain,address)}`]:prices?.nativePrices?.[chain];const n=Number(p?.price);return Number.isFinite(n)&&n>0?n:null}
function emit(result:Entry[],prices:any,chain:Chain,symbol:string,address:string|null,amount:number){
 if(!Number.isFinite(amount)||amount<0)throw Error('Invalid balance');if(amount<DUST && address!==null)return;
 result.push({chain:chain.chain_key,symbol:address?symbol:`${symbol} (nativ)`,address,is_native:!address,amount,price_usd:priceFromCache(prices,chain.chain_key,address)})
}
async function evmBatch(url:string,calls:{to:string,data:string}[],allowRevert=false){
 const result:string[]=[];
 for(let start=0;start<calls.length;start+=40){
  const part=calls.slice(start,start+40);
  const raw=await fetchJson(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(part.map((c,i)=>({jsonrpc:'2.0',id:i+1,method:'eth_call',params:[c,'latest']})))});
  if(!Array.isArray(raw))throw Error('RPC batch was not an array');
  const byId=new Map(raw.map((r:any)=>[Number(r.id),r]));
  if(raw.length!==part.length||byId.size!==part.length)throw Error('RPC batch incomplete or duplicate IDs');
  for(let i=0;i<part.length;i++){
   const row:any=byId.get(i+1);
   if(row?.error){
    if(allowRevert && /execution reverted|revert/i.test(String(row.error.message||''))){result.push('REVERTED');continue}
    throw Error(`RPC batch call ${start+i}: ${row.error.message||'unknown RPC error'}`)
   }
   if(typeof row?.result!=='string')throw Error(`RPC batch call ${start+i}: missing result`);
   result.push(row.result)
  }
 }
 return result
}
function isTransientEvmRpcError(error:unknown){
 const message=String(error instanceof Error?error.message:error);
 return /HTTP (?:408|429|500|502|503|504)\b|AbortError|aborted|timed out|timeout|fetch failed|network error|rate limit|too many requests|ERC20 balanceOf invalid response|Invalid ERC20 balance|RPC batch was not an array|RPC batch call \d+: missing result|eth_getBalance: invalid response/i.test(message);
}
function alchemyEvmUrl(chain:Chain){
 if(chain.archive_rpc_provider!=='alchemy'||!chain.archive_rpc_url||!ALCHEMY)return null;
 const url=chain.archive_rpc_url.replace(/\/+$/,'');
 // Do not accidentally append the API key twice or send it to an unrelated host.
 if(!/^https:\/\/[a-z0-9-]+\.g\.alchemy\.com\/v2$/i.test(url))return null;
 return `${url}/${encodeURIComponent(ALCHEMY)}`;
}
async function centralTokenMetadata(chain:string,address:string){
 const {data,error}=await sb.functions.invoke('token-metadata',{body:{mode:'resolve',chain,address}});
 if(error||!data?.ok||!['verified','not_applicable'].includes(data.status))throw Error('Central technical metadata unavailable');
 if(data.status==='verified'&&(!Number.isInteger(data.decimals)||data.decimals<0||data.decimals>36))throw Error('Invalid central technical metadata');
 return data;
}
async function tokenUnits(chain:string,token:Token){
 if(token.metadata_status==='conflict')throw Error('Conflicting technical token metadata');
 if(token.decimals!==null)return token.decimals;
 const meta=await centralTokenMetadata(chain,token.address);if(meta.status!=='verified')throw Error('Pool is not a fungible token');return meta.decimals;
}

async function readEvm(chain:Chain,address:string,tokens:Token[],prices:any,out:Entry[]){
 const primary=chain.rpc_url;if(!primary)throw Error('EVM RPC not configured');
 const backup=alchemyEvmUrl(chain);
 if(!/^0x[0-9a-f]{40}$/i.test(address))throw Error('Invalid EVM address');
 const temp:Entry[]=[];
 try{
  await readEvmAtUrl(chain,primary,address,tokens,prices,temp);
 }catch(e){
  if(!isTransientEvmRpcError(e)||!backup||backup===primary)throw e;
  console.warn(`Daily refresh: ${chain.chain_key} primary RPC temporarily unavailable; retrying whole chain via Alchemy`);
  temp.length=0;
  try{await readEvmAtUrl(chain,backup,address,tokens,prices,temp)}
  catch(fallbackError){
   throw Error(`${chain.chain_key}: primary RPC failed (${String(e instanceof Error?e.message:e)}); Alchemy fallback failed (${String(fallbackError instanceof Error?fallbackError.message:fallbackError)})`)
  }
 }
 out.push(...temp);
}
async function readEvmAtUrl(chain:Chain,url:string,address:string,tokens:Token[],prices:any,out:Entry[]){
 const native=await rpc(url,'eth_getBalance',[address,'latest']);emit(out,prices,chain,chain.native_symbol,null,evmHexAmount(native));
 const owner=address.slice(2).toLowerCase().padStart(64,'0');
 const fungible=tokens.filter(t=>t.metadata_status!=='not_applicable');
 const eligible=fungible.filter(t=>/^0x[0-9a-f]{40}$/i.test(t.address));
 if(eligible.length!==fungible.length)throw Error('Invalid configured ERC20 contract');
 const balances=await evmBatch(url,eligible.map(t=>({to:t.address,data:`0x70a08231${owner}`})),true);
 // Some pool contracts return an empty `0x` instead of an RPC revert for
 // ERC-20 balanceOf(). Verify their V3 pool interface before excluding them.
 // For every other invalid response, fail with the exact contract address.
 for(let i=0;i<balances.length;i++){
  const response=balances[i];
  if(/^0x[0-9a-f]{64}$/i.test(response))continue;
  const token=eligible[i];
  let isV3Pool=false;
  try{
   const [slot0,fee,token0]=await Promise.all([
    rpc(url,'eth_call',[{to:token.address,data:'0x3850c7bd'},'latest']),
    rpc(url,'eth_call',[{to:token.address,data:'0xddca3f43'},'latest']),
    rpc(url,'eth_call',[{to:token.address,data:'0x0dfe1681'},'latest']),
   ]);
   isV3Pool=/^0x[0-9a-f]{64,}$/i.test(slot0)&&/^0x[0-9a-f]{64}$/i.test(fee)&&/^0x[0-9a-f]{64}$/i.test(token0)&&BigInt(fee)>0n;
  }catch{/* Reject rather than hide unknown failures. */}
  if(!isV3Pool){
   const kind=response==='REVERTED'?'reverted':/^0x[0-9a-f]*$/i.test(response)?`invalid response (${response.length} chars)`:'invalid response format';
   throw Error(`ERC20 balanceOf ${kind}: ${chain.chain_key}/${token.address} (${token.symbol||token.label||'unnamed'})`);
  }
  console.info(`Daily refresh: excluded verified V3 pool ${chain.chain_key}/${token.address} from ERC20 holdings`);
  balances[i]='0x'+'0'.repeat(64);
 }
 const nonzero:{token:Token,balance:string}[]=[];
 balances.forEach((bal,i)=>{if(!/^0x[0-9a-f]{64}$/i.test(bal))throw Error(`Invalid ERC20 balance for ${chain.chain_key}/${eligible[i].address}`);if(BigInt(bal)>0n)nonzero.push({token:eligible[i],balance:bal})});
 for(const item of nonzero){const d=await tokenUnits(chain.chain_key,item.token);
  emit(out,prices,chain,item.token.symbol||item.token.label||item.token.address.slice(0,8),item.token.address,evmHexAmount(item.balance,d))}

}
// BTC: switch provider once on transient network/rate-limit errors; never treat an
// invalid balance payload as zero and never retry indefinitely within a cron run.
function isTransientBitcoinApiError(error:unknown){
 const message=String(error instanceof Error?error.message:error);
 return /HTTP (?:408|429|500|502|503|504)\b|AbortError|aborted|timed out|timeout|fetch failed|network error/i.test(message);
}
function bitcoinSatoshis(payload:any,address:string){
 if(payload?.address!==address)throw Error('Bitcoin provider returned wrong address');
 let sats=0n;
 for(const kind of ['chain_stats','mempool_stats']){
  const part=payload?.[kind];
  if(!part)throw Error(`Bitcoin provider missing ${kind}`);
  for(const key of ['funded_txo_sum','spent_txo_sum']){
   if(!Number.isSafeInteger(part[key])||part[key]<0)throw Error(`Bitcoin provider invalid ${kind}.${key}`);
  }
  sats+=BigInt(part.funded_txo_sum)-BigInt(part.spent_txo_sum);
 }
 if(sats<0n)throw Error('Invalid BTC amount');
 const amount=Number(sats)/1e8;
 if(!Number.isFinite(amount))throw Error('BTC amount overflow');
 return amount;
}
async function readBitcoin(chain:Chain,address:string,prices:any,out:Entry[]){
 const root=chain.balance_api_base;if(!root)throw Error('Bitcoin API not configured');
 const primary=`${root.replace(/\/$/,'')}/address/${encodeURIComponent(address)}`;
 let payload:any;
 try{payload=await fetchJson(primary)}
 catch(error){
  if(!isTransientBitcoinApiError(error))throw error;
  // Mempool's Esplora address endpoint has the same balance fields as Blockstream.
  // One fallback request only; preserve provider failures if both are unavailable.
  const backup=`https://mempool.space/api/address/${encodeURIComponent(address)}`;
  if(primary===backup)throw error;
  console.warn(`Daily refresh: ${chain.chain_key} primary Bitcoin API unavailable; trying mempool.space once`);
  try{payload=await fetchJson(backup)}
  catch(backupError){
   const first=error instanceof Error?error.message:String(error);
   const second=backupError instanceof Error?backupError.message:String(backupError);
   throw Error(`Bitcoin primary failed (${first}); mempool.space fallback failed (${second})`);
  }
 }
 emit(out,prices,chain,chain.native_symbol,null,bitcoinSatoshis(payload,address));
}
async function readXrp(chain:Chain,address:string,prices:any,out:Entry[]){
 if(!chain.balance_api_base)throw Error('XRP API missing');const x=await fetchJson(`${chain.balance_api_base}/account/${encodeURIComponent(address)}`);
 if(!['string','number'].includes(typeof x?.xrpBalance)||!/^\d+(?:\.\d+)?$/.test(String(x.xrpBalance)))throw Error('XRP balance missing or invalid');emit(out,prices,chain,chain.native_symbol,null,Number(x.xrpBalance))
}
async function readAkash(chain:Chain,address:string,prices:any,out:Entry[]){
 if(!chain.balance_api_base)throw Error('Akash API missing');let next:string|null=null,raw='0',found=false;const seen=new Set<string>();
 for(let page=0;page<50;page++){
  const q=new URL(`${chain.balance_api_base}/cosmos/bank/v1beta1/balances/${encodeURIComponent(address)}`);if(next)q.searchParams.set('pagination.key',next);
  const x=await fetchJson(q.toString());if(!Array.isArray(x?.balances)||!x.pagination||!Object.prototype.hasOwnProperty.call(x.pagination,'next_key'))throw Error('Akash balances incomplete');
  for(const r of x.balances){if(typeof r?.denom!=='string'||typeof r.amount!=='string'||!/^\d+$/.test(r.amount)||seen.has(r.denom))throw Error('Invalid Akash balance');seen.add(r.denom);if(r.denom==='uakt'){raw=r.amount;found=true;}}
  next=x.pagination.next_key;if(next===null||next===''){emit(out,prices,chain,chain.native_symbol,null,bigAmount(found?raw:'0',6));return;}
  if(typeof next!=='string')throw Error('Invalid Akash pagination');
 }throw Error('Akash pagination incomplete');
}
// 10.76: use the validated full reader and one guarded provider fallback.
async function readSol(chain:Chain,address:string,tokens:Token[],prices:any,out:Entry[],onAllTokens?:(tokens:any[])=>void){
 const primary=independentSolanaUrl(chain.rpc_url);
 const archive=chain.archive_rpc_provider==='alchemy'&&ALCHEMY&&chain.archive_rpc_url ? chain.archive_rpc_url.replace(/\/+$/,'') : '';
 const backup=/^https:\/\/solana-mainnet\.g\.alchemy\.com\/v2$/i.test(archive)?`${archive}/${encodeURIComponent(ALCHEMY)}`:null;
 let provider='none';
 await readSolanaWithFallback({primary,backup,out,read:async(url:string,temp:Entry[])=>{
  await readSolanaPositions({rpc,url,owner:address,tokens,units:(t:Token)=>tokenUnits(chain.chain_key,t),emit:(symbol:string,mint:string|null,amount:number)=>emit(temp,prices,chain,symbol,mint,amount),nativeSymbol:chain.native_symbol,onAllTokens});
  provider=url===primary?'independent':'alchemy';
 }});
 console.info(`Daily refresh: Solana provider ${provider}`);
 return provider;
}
async function readTron(chain:Chain,address:string,tokens:Token[],prices:any,out:Entry[]){
 if(!chain.balance_api_base)throw Error('Tron API missing');const x=await fetchJson(`${chain.balance_api_base}/v1/accounts/${encodeURIComponent(address)}`);
 if(x?.success!==true||!Array.isArray(x?.data)||x.data.length>1||x?.meta?.fingerprint)throw Error('TronGrid incomplete result');
 const account=x.data[0];
 if(account&&(!Array.isArray(account.trc20)||account.balance==null))throw Error('TronGrid account fields incomplete');
 emit(out,prices,chain,chain.native_symbol,null,bigAmount(account?account.balance:'0',6));
 const allow=new Map(tokens.map(t=>[t.address,t]));const seen=new Set<string>();
 for(const entry of account?.trc20||[]){if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).length!==1)throw Error('Invalid Tron token row');const [addr,raw]=Object.entries(entry)[0];if(!addr||seen.has(addr)||typeof raw!=='string'||!/^\d+$/.test(raw))throw Error('Invalid Tron token balance');seen.add(addr);const t=allow.get(addr);if(!t)continue;
  const decimals=await tokenUnits(chain.chain_key,t);emit(out,prices,chain,t.symbol||t.label||addr,addr,bigAmount(raw,decimals));}
}
async function readApertum(chain:Chain,address:string,tokens:Token[],prices:any,out:Entry[]){
 const root=chain.balance_api_base;if(!root)throw Error('Blockscout URL missing');
 const x=await fetchJson(`${root}/addresses/${address}`);if(x?.coin_balance==null)throw Error('Apertum coin balance missing');
 if(x.hash&&String(x.hash).toLowerCase()!==address.toLowerCase())throw Error('Apertum address mismatch');
 emit(out,prices,chain,chain.native_symbol,null,bigAmount(x.coin_balance,18));
 const allow=new Map(tokens.map(t=>[t.address.toLowerCase(),t]));let next:any=null,pages=0;const seen=new Set<string>(),cursors=new Set<string>();
 do{const q=new URL(`${root}/addresses/${address}/tokens`);q.searchParams.set('type','ERC-20');if(next)for(const [k,v] of Object.entries(next))q.searchParams.set(k,String(v));
  const r=await fetchJson(q.toString());if(!Array.isArray(r?.items)||!Object.prototype.hasOwnProperty.call(r,'next_page_params'))throw Error('Blockscout token list incomplete');
  for(const row of r.items){const a=row?.token?.address_hash,b=row?.token?.address;const addr=String(a||b||'').toLowerCase();
   if(!/^0x[0-9a-f]{40}$/.test(addr)||(a&&b&&String(a).toLowerCase()!==String(b).toLowerCase())||seen.has(addr)||typeof row.value!=='string'||!/^\d+$/.test(row.value))throw Error('Invalid Apertum token row');seen.add(addr);const t=allow.get(addr);if(!t)continue;
   const decimals=await tokenUnits(chain.chain_key,t);emit(out,prices,chain,t.symbol||t.label||row.token.symbol||addr,addr,bigAmount(row.value,decimals));}
  next=r.next_page_params;if(next!==null){if(typeof next!=='object'||Array.isArray(next)||!Object.keys(next).length||Object.values(next).some(v=>!['string','number'].includes(typeof v)))throw Error('Invalid Apertum pagination');const key=JSON.stringify(Object.entries(next).sort());if(cursors.has(key))throw Error('Repeated Apertum pagination');cursors.add(key);}
  if(++pages>50)throw Error('Apertum pagination exceeds safety limit');
 }while(next!==null)
}
async function getPriceCache(){
 const {data,error}=await sb.from('wallet_global_current_price_snapshot').select('payload,captured_at').eq('snapshot_key','current').eq('valuation_version','wallettracking-current-prices-v6').maybeSingle();
 if(error){console.warn('Daily refresh: price cache unavailable',error.message);return {}}
 // A missing/stale price cache is allowed: amounts remain correct and prices are null.
 return data?.payload&&Date.now()-Date.parse(data.captured_at)<36*3600*1000?data.payload:{}
}
async function loadWallet(job:any){
 const {data,error}=await sb.from('wallets').select('id,user_id,evm_address_ciphertext,btc_address_ciphertext,xrp_address_ciphertext,sol_address_ciphertext,tron_address_ciphertext,akash_address_ciphertext,encryption_version,key_version').eq('id',job.wallet_id).eq('user_id',job.user_id).single();
 if(error||!data)throw Error('Wallet missing or access failed');
 if(data.encryption_version!==1||data.key_version!==1)throw Error('Unsupported wallet encryption version');
 const key=await userKey(job.user_id);const addresses:Record<string,string>={};
 for(const field of ['evm','btc','xrp','sol','tron','akash'])addresses[field]=await decryptWalletField(key,job.user_id,job.wallet_id,data[`${field}_address_ciphertext`],`${field}_address`);
 return addresses
}
async function allRows(table:string,select:string,filters:{column:string,value:any}[]=[]){
 const out:any[]=[];
 for(let start=0;start<50000;start+=500){
  let q=sb.from(table).select(select);
  if(table==='predefined_tokens')q=q.order('chain').order('address');else q=q.order('id');
  q=q.range(start,start+499);
  for(const f of filters)q=q.eq(f.column,f.value);
  const {data,error}=await q;if(error)throw Error(`${table}: ${error.message}`);
  out.push(...(data||[]));if((data||[]).length<500)return out;
 }
 throw Error(`Table ${table} exceeds safe pagination limit`)
}
type ScanOptions={expectedAddress?:string,onAllTokens?:(tokens:any[])=>void,onChain?:(chain:string,items:Entry[]|null,error?:string)=>Promise<void>};
async function scanWallet(job:any,onlyChain?:string,onProvider?:(provider:string)=>void,options:ScanOptions={}){
 const [addresses,prices]=await Promise.all([loadWallet(job),getPriceCache()]);
 const [{data:chains,error:ce},known,safe]=await Promise.all([
  sb.from('chains').select('chain_key,wallet_type,balance_provider,rpc_url,balance_api_base,archive_rpc_url,archive_rpc_provider,native_symbol').eq('enabled',true).order('sort_order'),
  allRows('predefined_tokens','chain,address,label,symbol,decimals,decimals_status,is_native,enabled,historical_only',[{column:'enabled',value:true},{column:'historical_only',value:false}]),
  allRows('safe_tokens','id,chain,address,label,user_id',[{column:'user_id',value:job.user_id}])
 ]);
 if(ce||!chains?.length)throw Error(`Chain config failed: ${ce?.message||'no chains'}`);
 const listed:Token[]=[];for(const row of [...(known||[]),...(safe||[])]){
  if(onlyChain&&row.chain!==onlyChain)continue;
  if(row.is_native||String(row.address).toLowerCase()==='native'||!row.address)continue;
  listed.push({chain:row.chain,address:norm(row.chain,row.address),label:row.label||'',symbol:row.symbol||row.label||'',decimals:Number.isInteger(row.decimals)?row.decimals:null,metadata_status:row.decimals_status})
 }
 // Internal cache is read in one bounded operation per 200 contracts, including private custom-token references without publishing their labels.
 for(let i=0;i<listed.length;i+=200){const {data:cached,error}=await sb.rpc('wallettracking_get_token_metadata_for_tokens',{p_tokens:listed.slice(i,i+200).map(t=>({chain:t.chain,address:t.address}))});
  if(error)throw Error('Technical metadata cache unavailable');
  for(const meta of cached||[])for(const t of listed)if(t.chain===meta.chain&&t.address===meta.address){
   if(t.metadata_status==='conflict'||meta.status==='conflict'||(t.decimals!==null&&meta.decimals!==null&&t.decimals!==meta.decimals))t.metadata_status='conflict';
   else{t.metadata_status=meta.status;t.metadata_kind=meta.kind;if(meta.status==='verified')t.decimals=meta.decimals;}
  }
 }
 const entries:Entry[]=[];const failures:string[]=[];const fieldByType:Record<string,string>={evm:'evm',btc:'btc',xrp:'xrp',sol:'sol',tron:'tron',akash:'akash'};
 // At most three chains at a time to bound wall time and provider pressure.
 const active=(chains as Chain[]).filter(c=>!onlyChain||c.chain_key===onlyChain);
 if(!active.length)throw Error('Requested chain unavailable');
 if(onlyChain){const field=fieldByType[active[0].wallet_type];const actual=cleanAddr(addresses[field]);if(!actual||options.expectedAddress!==undefined&&norm(onlyChain,actual)!==norm(onlyChain,options.expectedAddress))throw Error('Wallet address changed or missing');}
 for(let idx=0;idx<active.length;idx+=3){
  const settled=await Promise.allSettled(active.slice(idx,idx+3).map(async chain=>{
   const field=fieldByType[chain.wallet_type];if(!field){failures.push(`${chain.chain_key}: unsupported wallet type`);return}
   const address=cleanAddr(addresses[field]);if(!address)return;
   const chainTokens=[...new Map(listed.filter(t=>t.chain===chain.chain_key).map(t=>[t.address,t])).values()];
   const chainEntries:Entry[]=[];
   try{switch(chain.balance_provider){
    case 'evm_rpc':await readEvm(chain,address,chainTokens,prices,chainEntries);break;
    case 'blockscout':await readApertum(chain,address,chainTokens,prices,chainEntries);break;
    case 'blockstream':await readBitcoin(chain,address,prices,chainEntries);break;
    case 'xrpscan':await readXrp(chain,address,prices,chainEntries);break;
    case 'solana_rpc':{const provider=await readSol(chain,address,chainTokens,prices,chainEntries,options.onAllTokens);onProvider?.(provider);break;}
    case 'trongrid':await readTron(chain,address,chainTokens,prices,chainEntries);break;
    case 'akash_rest':await readAkash(chain,address,prices,chainEntries);break;
    default:throw Error('Unsupported balance provider '+chain.balance_provider)
   }
    if(chainEntries.filter(e=>e.is_native).length!==1)throw Error('Missing native position');
    await options.onChain?.(chain.chain_key,chainEntries);
    entries.push(...chainEntries);
   }catch(e){failures.push(`${chain.chain_key}: ${e instanceof Error?e.message:String(e)}`);await options.onChain?.(chain.chain_key,null,'Bestandsabruf fehlgeschlagen');}
  }));
  for(const r of settled)if(r.status==='rejected')failures.push('Chain publication failed');
 }
 if(failures.length)throw Error(failures.join('; ').slice(0,2000));
 return entries
}
function errorText(e:unknown):string {
 if(e instanceof Error)return `${e.name}: ${e.message}`.slice(0,2000);
 if(typeof e==='string')return e.slice(0,2000);
 try {const o=e as Record<string,unknown>;if(o&&typeof o==='object')return JSON.stringify({message:o.message,code:o.code,details:o.details,hint:o.hint,status:o.status}).slice(0,2000)}catch{}
 return String(e).slice(0,2000);
}
async function finalize(day:string,userId?:string){
 const chosen=userId?{user_id:userId}:(await sb.rpc('wallettracking_daily_finalize_next',{p_day:day}));
 if(!userId&&chosen.error)throw chosen.error;
 const user=userId?userId:chosen.data?.[0]?.user_id;
 if(!user)return {finalized:false,reason:'none pending'};
 const result=await sb.rpc('wallettracking_daily_finalize',{p_user:user,p_day:day});
 if(result.error){
  const message=errorText(result.error);
  const logged=await sb.rpc('wallettracking_daily_finalize_fail',{p_user:user,p_day:day,p_error:message});
  if(logged.error)console.error('Finalize failure logging failed:',errorText(logged.error));
  return {finalized:false,user,error:message};
 }
 return {finalized:result.data===true,user};
}
const manualOrigins=new Set(['https://www.letsgofree.me','https://letsgofree.me']);
function manualCors(req:Request){
 const origin=req.headers.get('origin')||'';
 return {'Vary':'Origin','Access-Control-Allow-Origin':manualOrigins.has(origin)?origin:'null','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type, x-supabase-api-version','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
}
async function publishChain(job:any,chain:string,items:Entry[]|null,error?:string){
 const r=await sb.rpc('wallettracking_balance_publish_1077',{p_user:job.user_id,p_wallet:job.wallet_id,p_token:job.token,p_chain:chain,p_items:items,p_error:error??null});if(r.error)throw r.error;return r.data;
}
async function manualBalance(req:Request,body:any){
 const reply=(payload:any,status=200)=>Response.json(payload,{status,headers:manualCors(req)});
 const origin=req.headers.get('origin');if(origin&&!manualOrigins.has(origin))return reply({ok:false,error:'Origin not allowed'},403);
 const auth=/^Bearer ([^\s]+)$/i.exec(req.headers.get('authorization')||'');if(!auth)return reply({ok:false,error:'Unauthorized'},401);
 let user:string;try{const {data,error}=await sb.auth.getUser(auth[1]);if(error||!data.user?.id)return reply({ok:false,error:'Unauthorized'},401);user=data.user.id;}catch{return reply({ok:false,error:'Unauthorized'},401);}
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 if(Object.keys(body).some(k=>!['mode','wallet_id','chain','expected_address'].includes(k))||!uuid.test(String(body.wallet_id||''))||typeof body.chain!=='string'||!/^[-a-z0-9_]{1,32}$/.test(body.chain)||typeof body.expected_address!=='string'||!body.expected_address||body.expected_address.length>512)return reply({ok:false,error:'Invalid wallet scope'},400);
 const job={user_id:user,wallet_id:body.wallet_id,token:null as string|null};let failureLogged=false;
 try{
  const lock=await sb.rpc('wallettracking_balance_acquire_1077',{p_user:user,p_wallet:job.wallet_id,p_chain:body.chain});if(lock.error)throw lock.error;if(!lock.data)return reply({ok:false,error:'Bestandsaktualisierung gesperrt oder Nachtjob aktiv'},409);job.token=lock.data;
  let provider='configured',allTokens:any[]|null=null,refreshedAt:string|null=null;
  const entries=await scanWallet(job,body.chain,p=>{provider=p;},{expectedAddress:body.expected_address,onAllTokens:t=>{allTokens=t;},onChain:async(c,items,error)=>{const at=await publishChain(job,c,items,error);if(items)refreshedAt=at;else failureLogged=true;}});
  if(!refreshedAt||!entries.some(e=>e.is_native))throw Error('Missing published balance');
  return reply({ok:true,complete:true,wallet_id:job.wallet_id,chain:body.chain,provider,refreshed_at:refreshedAt,items:entries,discovery_tokens:allTokens});
 }catch{if(job.token&&!failureLogged){try{await publishChain(job,body.chain,null,'Bestandsabruf fehlgeschlagen');}catch{/* lease lost or DB unavailable */}}return reply({ok:false,error:'Bestand nicht vollständig verfügbar'},502);}
 finally{if(job.token){try{await sb.rpc('wallettracking_balance_release_1077',{p_user:user,p_wallet:job.wallet_id,p_token:job.token});}catch{/* lease expires */}}}
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:manualCors(req)});
 if(req.method!=='POST')return Response.json({ok:false,error:'Method not allowed'},{status:405});
 let body:any={};try{body=await req.json()}catch{}
 if(body?.mode==='wallet-user-balance-1077')return manualBalance(req,body);
 if(!SECRET||req.headers.get('x-wallet-refresh-secret')!==SECRET)return Response.json({ok:false,error:'Unauthorized'},{status:401});
 if(!DB_URL||!SERVICE_KEY||!MASTER)return Response.json({ok:false,error:'Server secrets missing'},{status:500});
 if(body?.mode==='solana-production-preview-1076'){
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if(!uuid.test(String(body.user_id||''))||!uuid.test(String(body.wallet_id||'')))return Response.json({ok:false,error:'Invalid preview scope'},{status:400});
  try{
   let provider='none';
   const entries=await scanWallet({user_id:body.user_id,wallet_id:body.wallet_id},'sol',p=>{provider=p;});
   const native=entries.find(e=>e.is_native);
   if(!native||provider==='none')throw Error('No Solana result');
   return Response.json({ok:true,mode:body.mode,provider,nativeAmount:native.amount,tokenPositions:entries.filter(e=>!e.is_native).length,positions:entries.length,snapshotWritten:false});
  }catch{return Response.json({ok:false,mode:body.mode,error:'Solana production preview failed'},{status:502});}
 }
 if(body?.mode==='solana-provider-diagnostic-1076'||body?.mode==='solana-public-spl-diagnostic-1076'||body?.mode==='solana-fallback-diagnostic-1076'){
  const publicReference=body.mode==='solana-public-spl-diagnostic-1076';
  // Same existing secret boundary as the scheduled worker; no arbitrary URL or address input.
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if(!publicReference&&(!uuid.test(String(body.user_id||''))||!uuid.test(String(body.wallet_id||''))))return Response.json({ok:false,error:'Invalid diagnostic scope'},{status:400});
  let stage='wallet';
  try{
   let owner:string;
   if(!publicReference){
   const {data,error}=await sb.from('wallets').select('sol_address_ciphertext,encryption_version,key_version').eq('id',body.wallet_id).eq('user_id',body.user_id).single();
   if(error||!data||data.encryption_version!==1||data.key_version!==1)throw Error('Wallet unavailable');
   owner=await decryptWalletField(await userKey(body.user_id),body.user_id,body.wallet_id,data.sol_address_ciphertext,'sol_address');
   if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner))throw Error('Invalid address');
   }else{stage='public-reference';owner=fixedPublicReference();}
   stage='configuration';
   const {data:chain,error:ce}=await sb.from('chains').select('archive_rpc_url,archive_rpc_provider').eq('chain_key','sol').eq('enabled',true).single();
   const archive=String(chain?.archive_rpc_url||'').replace(/\/+$/,'');
   if(ce||chain?.archive_rpc_provider!=='alchemy'||!ALCHEMY||!/^https:\/\/solana-mainnet\.g\.alchemy\.com\/v2$/i.test(archive))throw Error('Archive not configured');
   const backup=archive+'/'+encodeURIComponent(ALCHEMY);
   if(body.mode==='solana-fallback-diagnostic-1076'){
    stage='fallback';
    const primary='https://api.mainnet.solana.com';
    const cases=[];
    for(const scenario of ['primary-failure','alchemy-blocked','both-unavailable']){
     const calls:string[]=[],out:any[]=[];let failure=false;
     try{await readSolanaWithFallback({primary,backup,out,read:async(url:string,temp:any[])=>{
      const isPrimary=url===primary;calls.push(isPrimary?'independent':'alchemy');
      if(isPrimary&&scenario!=='alchemy-blocked'){temp.push({simulatedPartial:true});throw Error('HTTP 503: simulated');}
      if(!isPrimary&&scenario!=='primary-failure')throw Error('Alchemy guard: blocked');
      const result=await readDiagnostic(rpc,url,owner);temp.push({lamports:result.lamports,accounts:result.accounts});
     }});}catch{failure=true;}
     const expected=scenario==='alchemy-blocked'?['independent']:['independent','alchemy'];
     const passed=JSON.stringify(calls)===JSON.stringify(expected)&&(scenario==='both-unavailable'?failure&&out.length===0:!failure&&out.length===1&&!out[0].simulatedPartial);
     cases.push({scenario,calls,passed,failure,published:out.length,lamports:out[0]?.lamports??null});
    }
    return Response.json({ok:cases.every(c=>c.passed),mode:body.mode,simulatedFailures:true,cases});
   }
   stage='independent'; const diagnosticRpc=async(url:string,method:string,params:any[])=>{try{return await rpc(url,method,params)}catch(e){throw diagnosticError(method,e)}}; const a=await readDiagnostic(diagnosticRpc,'https://api.mainnet.solana.com',owner);
   stage='alchemy'; const b=await readDiagnostic(diagnosticRpc,backup,owner);
   const comparison=compareDiagnostic(a,b);
   return Response.json({ok:true,mode:body.mode,comparison, ...(publicReference?{positiveReferenceConfirmed:comparison.positiveUsdcMatch&&comparison.tokenAmountsMatch}: {})});
  }catch(e){ return Response.json({ok:false,mode:body.mode,stage,error:'Diagnostic failed',detail: e instanceof Error && /^RPC (getBalance|getTokenAccountsByOwner): (HTTP [1-5][0-9]{2}|RPC failure)$/.test(e.message)?e.message:'Validation or configuration failure'},{status:502}); }
 }
 if((hourCH()<1||hourCH()>=4)&&body?.run_now!==true)return Response.json({ok:true,skipped:'outside 01:00–04:00 Europe/Zurich'});
 const day=todayCH();let job:any=null;
 try{
  const claim=await sb.rpc('wallettracking_daily_claim_1077',{p_day:day});if(claim.error)throw claim.error;
  job=claim.data?.[0];if(!job)return Response.json({ok:true,day,skipped:'no pending wallets',snapshot:await finalize(day)});
  const entries=await scanWallet(job,undefined,undefined,{onChain:async(c,items,error)=>{await publishChain(job,c,items,error);}});
  const finish=await sb.rpc('wallettracking_daily_finish_1077',{p_wallet:job.wallet_id,p_user:job.user_id,p_token:job.token,p_day:day,p_items:entries,p_error:null});
  if(finish.error)throw finish.error;
  const snapshot=finish.data===true?await finalize(day,job.user_id):{finalized:false,reason:'other wallets pending'};
  return Response.json({ok:true,day,wallet:job.wallet_id,positions:entries.length,snapshot});
 }catch(e){
  const error=errorText(e);
  if(job){try{await sb.rpc('wallettracking_daily_finish_1077',{p_wallet:job.wallet_id,p_user:job.user_id,p_token:job.token,p_day:day,p_items:null,p_error:error})}catch{}}
  return Response.json({ok:false,day,error},{status:500});
 }
})
