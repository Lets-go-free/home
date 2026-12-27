import {discoverRewardWindow1097,scanOneDiscoveryRawWindow1097} from '../supabase/functions/tln-vow-reward-refresh/claim-discovery-raw-1097.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {webcrypto} from 'node:crypto';
import {verifyScopedRawWindow,scanOneScopedRawWindow,REWARD_CONTRACTS} from '../supabase/functions/tln-vow-reward-refresh/claim-scoped-raw-1096.mjs';
import {verifyInitialRawPrefix} from '../supabase/functions/tln-vow-reward-refresh/claim-prefix-1085.mjs';
import {runClaimDailyStep} from '../supabase/functions/tln-vow-reward-refresh/claim-daily-1085.mjs';
import {rawWindow,scanOneHistoricalRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs';
const UID='00000000-0000-4000-8000-000000000001',WID='00000000-0000-4000-8000-000000000002',W='0x'+'1'.repeat(40),C='0x'+'2'.repeat(40),H='0x'+'3'.repeat(64),TOKEN='0x'+'4'.repeat(40);
const target={user_id:UID,wallet_id:WID,ciphertext:'encrypted-wallet',raw_cursor:null,updated_at:null};
const row=(n=1)=>({hash:H,uniqueId:H+':log:1',from:C,to:W,blockNum:'0x'+n.toString(16),rawContract:{address:TOKEN,value:'0x10000000000000000000'},_direction:'in'});
const complete=rows=>({complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],rawDiscardedMissingContract:0,cacheRows:rows});
function setup(t=target,save=true){const calls=[];return{calls,sb:{rpc:async(name,params)=>{calls.push({name,params});return{error:null,data:name.endsWith('target_1085')?(t?[t]:[]):save}}}}}
const base=m=>({...m,head:200000,resolveWallet:async()=>W,inspect:async()=>complete([row()]),now:()=>0});
test('missing wallet cache starts at genesis without balance or snapshot predicate',()=>{assert.deepEqual(rawWindow(target,200000),{from:0,to:99999});});
test('existing cache uses existing 24-block overlap, never slips beyond head',()=>{assert.deepEqual(rawWindow({...target,raw_cursor:150000,updated_at:'2026-12-17T00:00:00Z'},160000),{from:149977,to:160000});assert.throws(()=>rawWindow({...target,raw_cursor:200000,updated_at:'2026-12-17T00:00:00Z'},200000));});
test('no target stops without decrypting or scanning; no completeness inference',async()=>{const m=setup(null),never=()=>{throw Error('unexpected')};const r=await scanOneHistoricalRawWindow({...base(m),resolveWallet:never,inspect:never});assert.equal(r.status,'no_eligible_raw_window');assert.equal(r.historicalCoverageVerified,false);assert.equal(m.calls.length,1)});
test('read-only preview never writes; all-token transfer and raw identity retained',async()=>{const m=setup();let scans=0;const r=await scanOneHistoricalRawWindow({...base(m),inspect:async(wallet,from,to)=>{scans++;assert.deepEqual([wallet,from,to],[W,0,99999]);return complete([row()])}});assert.equal(scans,1);assert.equal(r.rawRows,1);assert.equal(r.persisted,false);assert.equal(m.calls.length,1);for(const value of [W,UID,WID,H,target.ciphertext])assert.ok(!JSON.stringify(r).includes(value))});
test('commit reuses one private raw cache with precise scope and full raw rows',async()=>{const m=setup();const r=await scanOneHistoricalRawWindow({...base(m),commit:true});assert.equal(r.status,'raw_window_saved');assert.equal(r.persisted,true);assert.equal(r.historicalCoverageVerified,false);assert.deepEqual(m.calls[1].params,{p_user:UID,p_wallet:WID,p_ciphertext:target.ciphertext,p_cursor:null,p_updated:null,p_from:0,p_to:99999,p_rows:[row()]})});
test('adaptive range shrinks from same start, never persists failed suffix',async()=>{const m=setup();const ranges=[];const r=await scanOneHistoricalRawWindow({...base(m),commit:true,retryable:()=>true,inspect:async(w,f,t)=>{ranges.push([f,t]);if(ranges.length<3)throw Error('too many');return complete([row()])}});assert.deepEqual(ranges,[[0,99999],[0,24999],[0,6249]]);assert.equal(r.toBlock,6249);assert.equal(m.calls[1].params.p_to,6249)});
test('incomplete direction, unrecognized discard, wrong wallet/token/block/raw or conflicting ID never saved',async()=>{const fixtures=[{...complete([]),complete:false},{...complete([]),directions:[{direction:'incoming',complete:true},{direction:'incoming',complete:true}]},{...complete([]),rawDiscardedMissingContract:1},complete([{...row(),to:C}]),complete([{...row(),blockNum:'0xffffff'}]),complete([{...row(),rawContract:{address:'none',value:'0x1'}}]),complete([{...row(),rawContract:{address:TOKEN,value:null}}]),complete([row(),{...row(),from:W}])];for(const f of fixtures){const m=setup();await assert.rejects(scanOneHistoricalRawWindow({...base(m),commit:true,inspect:async()=>f}));assert.equal(m.calls.length,1)}});
test('bounded attempts and no cursor progress from failure',async()=>{const m=setup();let n=0;await assert.rejects(scanOneHistoricalRawWindow({...base(m),commit:true,inspect:async()=>{n++;throw Error('fail')},retryable:()=>true}));assert.equal(n,7);assert.equal(m.calls.length,1)});
test('elapsed deadline, wrong scope or stale CAS do not report saved progress',async()=>{for(const overrides of [{now:(()=>{let t=-26000;return()=>t+=26000})()},{resolveWallet:async()=>null}]){const m=setup();await assert.rejects(scanOneHistoricalRawWindow({...base(m),commit:true,...overrides}));assert.equal(m.calls.length,1)}const m=setup(target,false);await assert.rejects(scanOneHistoricalRawWindow({...base(m),commit:true}),/raw_save_conflict/);});
test('overlap containing identical transfer identities only saves once',async()=>{const m=setup();const r=await scanOneHistoricalRawWindow({...base(m),commit:true,inspect:async()=>complete([row(),row()])});assert.equal(r.rawRows,1);assert.equal(m.calls[1].params.p_rows.length,1)});
const sql=fs.readFileSync(new URL('../supabase/migrations/20261217100000_tln_claim_raw_backfill_1085.sql',import.meta.url),'utf8');
test('SQL uses all encrypted wallets, scope-lock and same guarded cache cursor; no cron or ledger',()=>{assert.match(sql,/from public\.wallets w\s+left join public\.tln_vow_staking_scan_cache/);assert.match(sql,/order by c.updated_at asc nulls first,w.id\s+limit 1/);assert.match(sql,/w\.evm_address_ciphertext=p_ciphertext[\s\S]*?for share/);assert.match(sql,/c\.last_scanned_block=p_cursor and c\.updated_at=p_updated for update/);assert.match(sql,/jsonb_array_elements\(old_payload\|\|p_rows\)/);assert.match(sql,/p_from<>greatest\(0,p_cursor-23\)/);assert.match(sql,/c\.complete_from_block=0/);assert.doesNotMatch(sql,/cron\.|balanceOf|tln_vow_reward_(direct|indirect|bonus|referral)_claims|historical_completeness_verified/i)});
test('read-only SQL inventory includes empty, unsupported, prefix and oversized caches',()=>{const diag=fs.readFileSync(new URL('../docs/diagnostics/tln-claim-history-inventory-1085.sql',import.meta.url),'utf8');for(const k of ['BEGIN READ ONLY','missing_raw_cache','empty_raw_cache','unsupported_encryption','missing_prefix','above_replay_limit','near_replay_limit','private_snapshots','receipt_wallets','ROLLBACK'])assert.ok(diag.includes(k));assert.doesNotMatch(diag,/\b(?:insert|update|delete|alter|create)\s+(?:into|public\.|table)/i)});
async function worker({prefix=false}={}){
 const enc=new TextEncoder(),master=new Uint8Array(32).fill(7),iv=new Uint8Array(12).fill(3),root=await webcrypto.subtle.importKey('raw',master,'HKDF',false,['deriveKey']);
 const key=await webcrypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:enc.encode(`wallet-tracking:user:${UID}:key-version:1`)},root,{name:'AES-GCM',length:256},false,['encrypt']);
 const aad=enc.encode(`wallet-tracking|enc=1|key=1|user=${UID}|record=${WID}|field=wallets.evm_address_ciphertext`);
 const ct=await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},key,enc.encode(W));
 const cipher='wt1.k1.'+Buffer.from(iv).toString('base64url')+'.'+Buffer.from(ct).toString('base64url');
 const m=setup({...target,ciphertext:cipher}),rpcCalls=[];let handler;
 const source=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'}).replace(/^import .*;?$/gm,'').replace(/import\(('\.\/claim-(?:history-raw|daily-1085|prefix-1085|scoped-raw-1096|discovery-raw-1097)\.mjs')\)/g,'loadModule($1)');
 const context={URL,Request,Response,TextEncoder,TextDecoder,Uint8Array,atob,crypto:webcrypto,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console,
  Deno:{env:{get:k=>({SUPABASE_URL:'https://mock.test',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',ALCHEMY_API_KEY:'mock-key',NODEREAL_BSC_RPC_URL:prefix?'https://node.mock/v1/test':'',WALLET_ENCRYPTION_MASTER_KEY_V1:Buffer.from(master).toString('hex')})[k]||''},serve:f=>handler=f},createClient:()=>m.sb,loadModule:async()=>({scanOneHistoricalRawWindow,runClaimDailyStep,verifyInitialRawPrefix,verifyScopedRawWindow,scanOneScopedRawWindow,discoverRewardWindow1097,scanOneDiscoveryRawWindow1097}),
  fetch:async(url,opt)=>{const u=new URL(url);if(u.hostname==='mock.test'){if(u.pathname.endsWith('wallettracking_alchemy_gate_1028'))return Response.json({allowed:true});if(u.pathname.endsWith('wallettracking_alchemy_event_1028'))return new Response(null,{status:204});throw Error('unexpected control plane')}
  const req=JSON.parse(opt.body);rpcCalls.push(req);
  if(prefix){
    const n=1500000,head='0x'+(2000000).toString(16),reward={...row(n),rawContract:{...row(n).rawContract,address:REWARD_CONTRACTS[1]}};
    let result;
    if(req.method==='eth_chainId')result='0x38';
    else if(req.method==='eth_getBlockByNumber')result={number:head,hash:'0x'+'5'.repeat(64)};
    else if(req.method==='nr_getAssetTransfers'){
      const q=req.params[0];assert.equal(u.hostname,'node.mock');assert.equal(q.fromBlock,undefined);assert.equal(q.toBlock,undefined);assert.deepEqual(q.contractAddresses,REWARD_CONTRACTS);
      result={transfers:q.toAddress?[{...reward,category:'20',contractAddress:REWARD_CONTRACTS[1],value:reward.rawContract.value}]:[]};
    }else if(req.method==='alchemy_getAssetTransfers'){
      const q=req.params[0];assert.equal(q.toAddress||q.fromAddress,W);assert.deepEqual(q.contractAddresses,REWARD_CONTRACTS);
      const matching=q.toAddress&&Number(BigInt(q.fromBlock))<=n&&Number(BigInt(q.toBlock))>=n;
      result={transfers:matching?[{...reward,category:'erc20'}]:[]};
    }else throw Error('unexpected prefix provider method');
    return Response.json({jsonrpc:'2.0',id:req.id,result});
  }
  if(req.method==='eth_blockNumber')return Response.json({result:'0x30d40'});if(req.method==='alchemy_getAssetTransfers'){const [q]=req.params;assert.equal(q.toAddress||q.fromAddress,W);assert.equal(q.contractAddresses,undefined);assert.equal(q.maxCount,'0xfa');assert.equal(q.fromBlock,'0x0');return Response.json({result:{transfers:q.toAddress?[row()]:[]}})}throw Error('unexpected provider');}};
 vm.runInNewContext('(function(){\n'+code+'\n})()',context);
 return {...m,rpcCalls,cipher,invoke:(secret,body)=>handler(new Request('https://mock.test',{method:'POST',headers:{'x-tln-reward-secret':secret},body:JSON.stringify(body)}))};
}
test('actual worker rejects unsafe parameters and missing confirmation before RPC',async()=>{const m=await worker(),mode='claim-history-raw-scan-1085';assert.equal((await m.invoke('wrong',{mode})).status,401);for(const body of [{mode,wallet:W},{mode,commit:true},{mode,commit:false},{mode,confirm:'single-all-wallet-raw-window'}])assert.equal((await m.invoke('secret',body)).status,400);assert.equal(m.rpcCalls.length,0);assert.equal(m.calls.length,0)});
test('actual worker decrypts one wallet and scans all ERC20s, no balance RPC, preview no save',async()=>{const m=await worker(),mode='claim-history-raw-scan-1085';const res=await m.invoke('secret',{mode});const result=await res.json();assert.equal(res.status,200,JSON.stringify(result));assert.equal(result.rawRows,1);assert.equal(result.persisted,false);assert.deepEqual(m.rpcCalls.map(r=>r.method),['eth_blockNumber','alchemy_getAssetTransfers','alchemy_getAssetTransfers']);assert.equal(m.calls.length,1);});
test('actual worker explicit confirmed commit forwards encrypted scope and new transfer to atomic save',async()=>{const m=await worker(),mode='claim-history-raw-scan-1085';const res=await m.invoke('secret',{mode,commit:true,confirm:'single-all-wallet-raw-window'});const r=await res.json();assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.persisted,true);assert.equal(m.calls.length,2);assert.equal(m.calls[1].params.p_ciphertext,m.cipher);assert.equal(m.calls[1].params.p_rows[0].rawContract.address,TOKEN)});

test('actual daily handler is secret-only, rejects supplied scope and does not use NodeReal for discovery; fails closed on invalid provider response',async()=>{
 const m=await worker(),mode='claim-daily-1085',old=m.sb.rpc;
 m.sb.rpc=async(name,params)=>{
   if(name==='wallettracking_tln_claim_daily_lease_1085'){m.calls.push({name,params});return {data:[{phase:'raw',target_head:200000}]}}
   if(name==='wallettracking_tln_claim_daily_discovery_target_1097'){m.calls.push({name,params});return {data:[{...target,ciphertext:m.cipher}]}}
   if(name==='wallettracking_tln_claim_daily_finish_1085'){m.calls.push({name,params});return {data:true}}
   return old(name,params);
 };
 assert.equal((await m.invoke('wrong',{mode})).status,401);
 assert.equal((await m.invoke('secret',{mode,wallet:W})).status,400);
 assert.equal(m.calls.length,0);assert.equal(m.rpcCalls.length,0);
 const res=await m.invoke('secret',{mode}),r=await res.json();
 assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.status,'daily_retry_pending');
 assert.equal(m.rpcCalls.length,1);
 assert.deepEqual(m.calls.map(c=>c.name),['wallettracking_tln_claim_daily_lease_1085','wallettracking_tln_claim_daily_discovery_target_1097','wallettracking_tln_claim_daily_finish_1085']);
});

test('actual daily edge handler scans only reward tokens from genesis with Alchemy only and separate discovery audit',async()=>{
 const m=await worker({prefix:true}),mode='claim-daily-1085',old=m.sb.rpc;
 m.sb.rpc=async(name,params)=>{
   if(name==='wallettracking_tln_claim_daily_lease_1085'){m.calls.push({name,params});return {data:[{phase:'raw',target_head:2000000}]}}
   if(name==='wallettracking_tln_claim_daily_discovery_target_1097'){m.calls.push({name,params});return {data:[{...target,ciphertext:m.cipher,raw_empty:true,prefix_allowed:true}]}}
   if(name==='wallettracking_tln_claim_daily_finish_1085'){m.calls.push({name,params});return {data:true}}
   return old(name,params);
 };
 const res=await m.invoke('secret',{mode}),r=await res.json();
 assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.status,'daily_work');
 assert.deepEqual(m.calls.map(c=>c.name),['wallettracking_tln_claim_daily_lease_1085','wallettracking_tln_claim_daily_discovery_target_1097','wallettracking_tln_claim_discovery_raw_save_1097','wallettracking_tln_claim_daily_finish_1085']);
 const p=m.calls[2].params;assert.equal(p.p_from,0);assert.equal(p.p_to,2000000);assert.equal(p.p_rows[0].rawContract.address,REWARD_CONTRACTS[1]);assert.equal(p.p_head,2000000);assert.equal(p.p_ciphertext,m.cipher);
 assert.equal(p.p_lease_id,m.calls[0].params.p_lease_id);
 assert.equal(m.rpcCalls.filter(x=>x.method==='nr_getAssetTransfers').length,0);
 assert.equal(p.p_rpc_calls,6);assert.equal(r.historicalCoverageVerified,false);
 assert.equal(m.rpcCalls.filter(x=>x.method==='alchemy_getAssetTransfers').length,4);
});
