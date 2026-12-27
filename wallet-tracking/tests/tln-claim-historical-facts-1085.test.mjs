import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {webcrypto} from 'node:crypto';
import {fetchClaimTxTime,getClaimTxTime,enrichOneHistoricalClaim,historicalTokenValue,TLN,TLNX} from '../supabase/functions/tln-vow-reward-refresh/claim-historical-facts.mjs';
import {projectClaimLedger} from '../supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs';
import {resolveHistoricalClaimTokenPrice} from '../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs';
import {PRICE_POLICY} from '../supabase/functions/tln-vow-reward-refresh/claim-price-store.mjs';
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',wallet='0x'+'11'.repeat(20);
const tx='0x'+'aa'.repeat(32),bh='0x'+'bb'.repeat(32),tx2='0x'+'cc'.repeat(32),block=10000000,ts='2024-11-28T12:00:00.000Z';
const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002',leaseId='00000000-0000-4000-8000-000000000003';
const rpcUrl='https://archive.mock.test',now=()=>Date.parse('2026-12-17T10:00:00Z');
const blockObject=()=>({number:'0x'+block.toString(16),timestamp:'0x'+(Date.parse(ts)/1000).toString(16),hash:bh,transactions:[tx2,tx]});
const fetchBlock=async(url,opt)=>{assert.equal(url,rpcUrl);const req=JSON.parse(opt.body);assert.deepEqual(req.params,['0x'+block.toString(16),false]);assert.equal(req.method,'eth_getBlockByNumber');return Response.json({id:1,result:blockObject()})};
const timeRow=(over={})=>({chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:bh,block_timestamp:ts,proof_kind:'archive_block_tx_membership_v1',...over});
const priceRow=(token=PLUS,over={})=>({price_policy:PRICE_POLICY,chain_key:'bsc',token_address:token,block_number:block,price_usd:'0.25',price_source:'synthetic',price_route:'synthetic route',...over});
const job=(over={})=>({tx_hash:tx,token_address:PLUS,block_number:block,attempt_number:1,...over});
const point=(over={})=>({tx_hash:tx,token_address:PLUS,block_number:block,time_proof:timeRow(),price_point:priceRow(),...over});
const trx={user_id:uid,wallet_id:wid,chain_key:'bsc',tx_hash:tx,block_number:block,token_address:PLUS,log_index:7,amount_raw:'2000000000000000001',lot_stake_tx:tx2};
const src=(over={})=>({user_id:uid,wallet_id:wid,wallet,direct:[trx],indirect:[],bonus:[],referral:[],staged:[],manual:[],...over});
const entry=(over={})=>({tx,token:PLUS,block,grossRaw:'2000000000000000001',walletNetRaw:'1000000000000000000',blockTimestamp:null,...over});
function db({times=[],prices=[],jobs=[job()],failRead=false,failWrite=false,conflictInsert=false,loseLease=false}={}){
 let calls=[],reads=0,writes=0;
 const time=[...times],price=[...prices];
 const sb={from(name){
  const rows=name==='tln_vow_claim_tx_time_1085'?time:name==='tln_vow_token_price_points_1085'?price:null;
  if(!rows)throw Error('unexpected registry read');
  const filter={};const q={select:()=>q,eq:(k,v)=>{filter[k]=v;return q},maybeSingle:async()=>{reads++;return {data:rows.find(r=>Object.entries(filter).every(([k,v])=>r[k]===v))??null,error:failRead?{}:null}},
   upsert:async(r,opt)=>{writes++;assert.equal(opt.ignoreDuplicates,true);if(failWrite)return {error:{}};
    if(name==='tln_vow_claim_tx_time_1085'&&!time.some(t=>t.tx_hash===r.tx_hash&&t.chain_key===r.chain_key))time.push(conflictInsert?{...r,block_hash:tx2}:r);
    else if(name==='tln_vow_token_price_points_1085')price.push(r);
    return {error:null}}};return q;
 },rpc:async(name,args)=>{calls.push({name,args});if(name.endsWith('lease_1085'))return {data:jobs};
  assert.equal(name,'wallettracking_tln_claim_historical_finish_1085');
  if(loseLease)return {data:[]};
  const good=!args.p_time_conflict&&time.some(t=>t.tx_hash===args.p_tx_hash&&t.block_number===args.p_block_number)&&
   ([TLN,TLNX].includes(args.p_token_address)||price.some(p=>p.token_address===args.p_token_address&&p.block_number===args.p_block_number));
  return {data:[{completed:good}]};
 }};
 return {sb,time,price,calls,stats:()=>({reads,writes})};
}
const noCall=()=>{throw Error('unexpected network or registry call')};
test('block timestamp proves exact transaction membership and is immutable on repeated read',async()=>{
 const m=db();let n=0;const fetchFn=async(...args)=>{n++;return await fetchBlock(...args)};
 const a=await getClaimTxTime({sb:m.sb,tx,block,rpcUrl,fetchFn,now});
 const b=await getClaimTxTime({sb:m.sb,tx,block,rpcUrl,fetchFn:noCall,now});
 assert.equal(a.timestamp,ts);assert.equal(a.blockHash,bh);assert.deepEqual(a,b);assert.equal(n,1);assert.equal(m.stats().writes,1);
});
for(const [name,mutate] of [
 ['wrong block',b=>b.number='0x1'],['wrong transaction',b=>b.transactions=[tx2]],['duplicate transaction',b=>b.transactions=[tx,tx]],
 ['missing block hash',b=>delete b.hash],['future timestamp',b=>b.timestamp='0x7fffffff'],['pre-BSC timestamp',b=>b.timestamp='0x1'],
 ['oversized block',b=>b.transactions=Array(20001).fill(tx)],['full transactions instead of hashes',b=>b.transactions=[{hash:tx}]]
]){
 test('reject '+name+' without saving time proof',async()=>{
  const m=db(),b=blockObject();mutate(b);
  await assert.rejects(getClaimTxTime({sb:m.sb,tx,block,rpcUrl,now,fetchFn:async()=>Response.json({id:1,result:b})}));
  assert.equal(m.stats().writes,0);
 });
}
test('wrong RPC id and provider rejection do not persist data',async()=>{
 for(const f of [async()=>Response.json({id:2,result:blockObject()}),async()=>Response.json({id:1,error:{code:-1}}),async()=>new Response(null,{status:503})]){
  const m=db();await assert.rejects(getClaimTxTime({sb:m.sb,tx,block,rpcUrl,now,fetchFn:f}));assert.equal(m.time.length,0);
 }
});
test('failed cache read starts no provider work; conflicting concurrent first writer is not overwritten',async()=>{
 await assert.rejects(getClaimTxTime({sb:db({failRead:true}).sb,tx,block,rpcUrl,now,fetchFn:noCall}),/read_failed/);
 const m=db({conflictInsert:true});await assert.rejects(getClaimTxTime({sb:m.sb,tx,block,rpcUrl,now,fetchFn:fetchBlock}),/time_conflict/);
 assert.equal(m.time[0].block_hash,tx2);assert.equal(m.stats().writes,1);
});
test('legacy historical token amount and wallet-token net kept separate from final net profit',()=>{
 const h=historicalTokenValue(entry(),point(),now);
 assert.equal(h.blockTimestamp,ts);assert.equal(h.blockHash,bh);assert.equal(h.historicalValueStatus,'token_valued');
 assert.equal(h.historicalTokenValue.grossUsd,0.5);assert.equal(h.historicalTokenValue.walletNetTokenUsd,0.25);
 assert.equal(h.historicalTokenValue.netUsd,undefined);assert.equal(h.historicalTokenValue.gasUsd,undefined);
 assert.equal(historicalTokenValue(entry({walletNetRaw:null}),point(),now).historicalTokenValue.walletNetTokenUsd,null);
});
test('no timestamp membership, no period-eligible USD value; no price, no estimate',()=>{
 const a=historicalTokenValue(entry({blockTimestamp:ts}),point({time_proof:null}),now);
 assert.equal(a.historicalValueStatus,'timestamp_pending');assert.equal(a.historicalTimeStatus,'legacy_timestamp_unconfirmed');assert.equal(a.historicalTokenValue,null);
 const b=historicalTokenValue(entry(),point({price_point:null}),now);
 assert.equal(b.historicalValueStatus,'price_pending');assert.equal(b.blockTimestamp,ts);assert.equal(b.historicalTokenValue,null);
});
test('old TLNx claims get verified date but can never receive historical USD value',()=>{
 const e=historicalTokenValue(entry({token:TLNX}),point({token_address:TLNX,price_point:priceRow(TLNX)}),now);
 assert.equal(e.historicalTimeStatus,'archive_tx_membership_verified');assert.equal(e.historicalTokenValue,null);assert.equal(e.historicalValueStatus,'deferred_tlnx');
});
test('price from another token, block or policy is refused',()=>{
 for(const p of [priceRow(GOLD),priceRow(PLUS,{block_number:block+1}),priceRow(PLUS,{price_policy:'latest'}),priceRow(PLUS,{price_usd:'0'})])
  assert.throws(()=>historicalTokenValue(entry(),point({price_point:p}),now),/price_conflict/);
});
test('projection adds verified UTC timestamp and exact historical gross value without duplicate ledger',async()=>{
 const p=await projectClaimLedger(src({history:[point()]})),e=p.entries[0];
 assert.equal(p.entries.length,1);assert.equal(e.status,'canonical');assert.equal(e.grossRaw,trx.amount_raw);assert.equal(e.blockTimestamp,ts);
 assert.equal(e.historicalTokenValue.grossUsd,0.5);assert.equal(e.valuation,null);
});
test('wrong old timestamp or known historical time conflict prevents any amount from being summed',async()=>{
 for(const s of [
  src({direct:[],indirect:[{...trx,block_timestamp:'2024-11-29T12:00:00Z'}],history:[point()]}),
  src({history:[point({time_conflict:true})]}),
  src({history:[point({time_proof:timeRow({block_number:block+1})})]})
 ]){
  const e=(await projectClaimLedger(s)).entries[0];assert.equal(e.status,'conflict');assert.ok(e.issues.includes('historical_time_conflict'));assert.equal(e.grossRaw,undefined);
 }
});
test('duplicate fact key is not silently accepted',async()=>{const p=await projectClaimLedger(src({history:[point(),point()]}));assert.equal(p.status,'invalid_history_source');assert.deepEqual(p.entries,[])});
test('cache price resolved without ethers or provider work',async()=>{
 const m=db({prices:[priceRow()]});const v=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:PLUS,block,rpcUrl,fetchFn:noCall,loadEthers:noCall});
 assert.equal(v.point.price,0.25);assert.equal(v.rpc.calls,0);assert.equal(m.stats().writes,0);
 const d=await resolveHistoricalClaimTokenPrice({sb:m.sb,token:TLNX,block,rpcUrl,fetchFn:noCall,loadEthers:noCall});assert.equal(d.point,null);
});
test('worker reuses timestamp across tokens and existing prices, no extra provider requests',async()=>{
 const m=db({times:[timeRow()],prices:[priceRow(GOLD)],jobs:[job({token_address:GOLD})]});
 const result=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:noCall,loadEthers:noCall,now});
 assert.equal(result.completed,true);assert.equal(result.rpcCalls,0);assert.equal(result.tokenPriceReady,true);
 assert.equal(m.calls[1].args.p_lease_id,leaseId);assert.equal(m.calls[1].args.p_time_conflict,false);
 assert.ok(!JSON.stringify(result).includes(tx));
});
test('TLNx worker stores timestamp only, never price',async()=>{
 const m=db({jobs:[job({token_address:TLNX})]});
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:fetchBlock,resolvePrice:noCall,now});
 assert.equal(r.completed,true);assert.equal(r.rpcCalls,1);assert.equal(r.tokenPriceReady,null);assert.equal(m.price.length,0);
});
test('missing membership does not start price; existing time preserved on price failure',async()=>{
 const m=db();let p=0;const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:async()=>Response.json({id:1,result:{...blockObject(),transactions:[tx2]}}),resolvePrice:async()=>{p++;return {}},now});
 assert.equal(r.completed,false);assert.equal(r.rpcCalls,1);assert.equal(p,0);assert.equal(m.time.length,0);
 const m2=db(),r2=await enrichOneHistoricalClaim({sb:m2.sb,leaseId,rpcUrl,fetchFn:fetchBlock,resolvePrice:async()=>({point:null}),now});assert.equal(r2.completed,false);assert.equal(r2.status,'historical_price_pending');assert.equal(m2.time.length,1);
});
test('observed immutable time conflict is persisted as conflict, no pricing',async()=>{
 const m=db({times:[timeRow({block_number:block+1})]});
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:noCall,resolvePrice:noCall,now});
 assert.equal(r.completed,false);assert.equal(r.status,'historical_time_conflict');assert.equal(m.calls[1].args.p_time_conflict,true);
});
test('no due job and lost lease handled without false completion',async()=>{
 const m=db({jobs:[]});const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:noCall,resolvePrice:noCall,now});assert.equal(r.attempted,0);assert.equal(r.historyComplete,false);
 const l=db({times:[timeRow()],prices:[priceRow()],loseLease:true});
 await assert.rejects(enrichOneHistoricalClaim({sb:l.sb,leaseId,rpcUrl,fetchFn:noCall,loadEthers:noCall,now}),/finish_failed/);
});
test('SQL uses existing verified ledgers and proof state, time cache is immutable, queue completion is data-derived',()=>{
 const a=fs.readFileSync(new URL('../supabase/migrations/20261217103000_tln_claim_historical_facts_1085.sql',import.meta.url),'utf8');
 for(const s of ['direct','indirect','bonus','referral'])assert.match(a,new RegExp('public.tln_vow_reward_'+s+'_claims'));
 assert.match(a,/w\.user_id=p\.user_id and w\.id=p\.wallet_id/);assert.match(a,/p\.price_policy='tln-vow-1085-v1'/);
 assert.match(a,/grant select,insert on public.tln_vow_claim_tx_time_1085 to service_role/);
 assert.match(a,/r\.lease_id=p_lease_id and r\.lease_until>now\(\)/);assert.match(a,/when p_time_conflict then 'conflict'/);
 assert.match(a,/t\.block_number=r\.block_number/);assert.doesNotMatch(a,/cron\.schedule|update public\.tln_vow_reward_|insert into public\.tln_vow_reward_/i);
 const b=fs.readFileSync(new URL('../supabase/migrations/20261217110000_tln_claim_ledger_projection_1085.sql',import.meta.url),'utf8');
 assert.match(b,/w\.evm_address_ciphertext=p_ciphertext/);assert.match(b,/from source s/);assert.match(b,/t\.tx_hash=c\.tx_hash/);assert.match(b,/p\.block_number=c\.block_number/);
});
test('real request handler uses existing secret, no arbitrary TX options, one mock archive request with cached price',async()=>{
 const m=db({prices:[priceRow()]});let handler,calls=0;
 const source=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'}).replace(/^import .*;?$/gm,'').replace(/import\(('\.\/claim-historical-facts\.mjs')\)/g,'loadModule($1)');
 vm.runInNewContext('(function(){\n'+code+'\n})()',{URL,Request,Response,TextEncoder,TextDecoder,Uint8Array,atob,crypto:webcrypto,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console,
 Deno:{env:{get:k=>({SUPABASE_URL:'https://mock.test',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',NODEREAL_BSC_RPC_URL:rpcUrl})[k]||''},serve:f=>handler=f},createClient:()=>m.sb,
 loadModule:async()=>({enrichOneHistoricalClaim}),fetch:async(...args)=>{calls++;return await fetchBlock(...args)}});
 const call=(secret,extra={})=>handler(new Request('https://mock.test',{method:'POST',headers:{'x-tln-reward-secret':secret},body:JSON.stringify({mode:'claim-historical-facts-1085',...extra})}));
 assert.equal((await call('bad')).status,401);assert.equal((await call('secret',{tx})).status,400);assert.equal(m.calls.length,0);
 const response=await call('secret'),r=await response.json();assert.equal(response.status,200,JSON.stringify(r));assert.equal(r.completed,true);assert.equal(calls,1);assert.equal(r.rpcCalls,1);assert.ok(!JSON.stringify(r).includes(tx));
});
test('deferred legacy TLN never uses an existing historical token price; generic LP price rejected',()=>{
 const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2',LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995';
 const deferred=historicalTokenValue(entry({token:TLN,status:'deferred_tln'}),point({token_address:TLN,price_point:priceRow(TLN)}),now);
 assert.equal(deferred.historicalTimeStatus,'archive_tx_membership_verified');assert.equal(deferred.historicalTokenValue,null);assert.equal(deferred.historicalValueStatus,'deferred_tln');
 assert.throws(()=>historicalTokenValue(entry({token:LPT,status:'canonical'}),point({token_address:LPT,price_point:priceRow(LPT)}),now),/historical_price_conflict/);
});

test('all original TLN categories retain exact amounts and timestamps but suppress cached USD',async()=>{
 for(const category of ['direct','indirect','bonus','referral']){
  const original={...trx,token_address:TLN,...(category==='bonus'?{log_indexes:[7]}:category==='referral'?{mint_log_indexes:[7]}:{})};
  const r=await projectClaimLedger(src({direct:[],[category]:[original],history:[point({token_address:TLN,price_point:priceRow(TLN)})]}));
  const e=r.entries[0];assert.equal(e.status,'deferred_tln',category);assert.equal(e.grossRaw,trx.amount_raw);
  assert.equal(e.valuation,null);assert.equal(e.historicalTokenValue,null);assert.equal(e.historicalValueStatus,'deferred_tln');
 }
 const e=historicalTokenValue(entry({token:TLN,status:'canonical'}),point({token_address:TLN,price_point:priceRow(TLN)}),now);
 assert.equal(e.historicalTokenValue,null);assert.equal(e.historicalTimeStatus,'archive_tx_membership_verified');
});
test('original TLN is timestamp-only even if lease supplied false; no historical price requests',async()=>{
 const m=db({jobs:[job({token_address:TLN,time_only:false})]});
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:fetchBlock,resolvePrice:noCall,now});
 assert.equal(r.completed,true);assert.equal(r.rpcCalls,1);assert.equal(r.tokenPriceReady,null);assert.equal(m.price.length,0);
 const result=await resolveHistoricalClaimTokenPrice({token:TLN,block,sb:{},fetchFn:noCall,loadEthers:noCall});
 assert.equal(result.point,null);assert.equal(result.rpc.calls,0);
});
test('SQL excludes both original tokens from reward price leases and schedules timestamps only',()=>{
 const migration=name=>fs.readFileSync(new URL('../supabase/migrations/'+name,import.meta.url),'utf8');
 assert.ok(migration('20261217103000_tln_claim_historical_facts_1085.sql').includes("(p.token_address in ('"+TLNX+"','"+TLN+"')) as time_only"));
 assert.ok(migration('20261216130000_tln_claim_price_points_1085.sql').includes("->'reward'->>'token' not in ('"+TLN+"','"+TLNX+"')"));
});
test('even a wrongly admitted stage proof for unredeemed TLN or TLNx cannot request a price',async()=>{
 const {evaluateStagedClaim,enrichOneStagedClaim}=await import('../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs');
 const {valueProvenClaim}=await import('../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs');
 for(const [token,status] of [[TLN,'deferred_tln'],[TLNX,'deferred_tlnx']]){
  const claim={status:'proven',kind:'future_classifier',block,reward:{token,raw:'1000000000000000000',decimals:18}};
  await assert.rejects(valueProvenClaim(claim,noCall),/until_redemption/);
  assert.equal((await evaluateStagedClaim({claim,sb:{},fetchFn:noCall,loadEthers:noCall})).status,status);
  const evidence=[{claimProof1085:claim}];
  await enrichOneStagedClaim({evidence,sb:{},fetchFn:noCall,loadEthers:noCall});
  assert.equal(evidence[0].claimValuation1085.status,status);
  assert.equal(evidence[0].claimValuation1085.rpc.calls,0);
 }
});

test('TLN+ historical absence requires two exact zero-address results for every active factory',async()=>{
 const {probeTlnPlusNoRoute}=await import('../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs');
 const VOW='0xf585b5b4f22816baf7629aea55b701662630397b',USDT='0x55d398326f99059ff775485246999027b3197955';
 const factories=['0x'+'66'.repeat(20),'0x'+'77'.repeat(20)];let requests=[];
 const tables={predefined_tokens:[{address:PLUS,symbol:'TLN+',decimals:18,defi_project_key:'tln_vow',defi_category:'defi_token'},{address:USDT,symbol:'USDT',decimals:18}],
 defi_project_tokens:[{contract_address:VOW,role:'reference'}],dex_configs:factories.map(factory_address=>({factory_address,version:'v2'}))};
 const sb={from:n=>{const q={select:()=>q,eq:()=>q,limit:async()=>({data:tables[n]})};return q;}};
 const base={sb,token:PLUS,block,rpcUrl};
 const zero=async(_,opt)=>{const req=JSON.parse(opt.body);requests.push(req);return Response.json({id:req.id,result:'0x'+'0'.repeat(64)})};
 assert.deepEqual(await probeTlnPlusNoRoute({...base,fetchFn:zero}),factories);
 assert.equal(requests.length,4);
 assert.ok(requests.every(r=>r.method==='eth_call'&&r.params[1]==='0x'+block.toString(16)));
 assert.deepEqual(requests.map(r=>r.params[0].data.slice(-40)),[VOW.slice(2),USDT.slice(2),VOW.slice(2),USDT.slice(2)]);
 for(const f of [async(_,opt)=>Response.json({id:JSON.parse(opt.body).id,result:'0x'+'0'.repeat(24)+'88'.repeat(20)}),
 async(_,opt)=>Response.json({id:JSON.parse(opt.body).id,result:'0x0'}),async()=>Response.json({id:99,result:'0x'+'0'.repeat(64)}),async()=>{throw Error('timeout')}])
 assert.equal(await probeTlnPlusNoRoute({...base,fetchFn:f}),null);
 assert.equal(await probeTlnPlusNoRoute({...base,token:GOLD,fetchFn:noCall}),null);
});
test('verified no-route persists only via scoped finish; transient failure still retries',async()=>{
 const factories=['0x'+'66'.repeat(20)],m=db({times:[timeRow()]});
 const orig=m.sb.rpc;
 m.sb.rpc=async(name,args)=>{if(name==='wallettracking_tln_claim_historical_no_route_1093'){m.calls.push({name,args});return {data:true}}return orig(name,args)};
 const r=await enrichOneHistoricalClaim({sb:m.sb,leaseId,rpcUrl,fetchFn:noCall,now,resolvePrice:async()=>({point:null,rpc:{failures:0}}),resolveNoRoute:async()=>factories});
 assert.equal(r.status,'historical_no_route_verified');assert.equal(r.completed,true);assert.equal(r.tokenPriceReady,false);
 assert.deepEqual(m.calls[1].args,{p_tx_hash:tx,p_token_address:PLUS,p_block_number:block,p_lease_id:leaseId,p_factories:factories});
 assert.equal(m.price.length,0);
 const n=db({times:[timeRow()]});
 const retry=await enrichOneHistoricalClaim({sb:n.sb,leaseId,rpcUrl,fetchFn:noCall,now,resolvePrice:async()=>({point:null,rpc:{failures:1}}),resolveNoRoute:noCall});
 assert.equal(retry.completed,false);assert.equal(retry.status,'historical_price_pending');assert.equal(n.calls.length,2);
});
test('absence never invents a zero price or bypasses timestamp verification',()=>{
 const absent=point({price_point:null,price_absence_verified:true});
 const r=historicalTokenValue(entry(),absent,now);
 assert.equal(r.historicalValueStatus,'price_route_unavailable');assert.equal(r.blockTimestamp,ts);assert.equal(r.historicalTokenValue,null);
 assert.equal(historicalTokenValue(entry(),{...absent,time_proof:null},now).historicalValueStatus,'timestamp_pending');
 assert.equal(historicalTokenValue(entry(),point({price_absence_verified:true}),now).historicalValueStatus,'token_valued');
});
