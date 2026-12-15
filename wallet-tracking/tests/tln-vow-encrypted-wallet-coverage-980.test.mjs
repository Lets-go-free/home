import {runTlnEdgeMock} from "./helpers/tln-edge-mock-1079.mjs";
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
const source=stripTypeScriptTypes(fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8'),{mode:'strip'}).replace(/^import .*;?$/gm,'');
const user='00000000-0000-4000-8000-000000000001';
const wallets=['00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'];
const addresses=['0x'+'a'.repeat(40),'0x'+'b'.repeat(40)];
const master=Buffer.alloc(32,7);
const encoder=new TextEncoder();
const key=await webcrypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:encoder.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:encoder.encode(`wallet-tracking:user:${user}:key-version:1`)},await webcrypto.subtle.importKey('raw',master,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']);
const encrypted=await Promise.all(wallets.map(async(id,i)=>{
 const iv=Buffer.alloc(12,i+2);
 const aad=encoder.encode(`wallet-tracking|enc=1|key=1|user=${user}|record=${id}|field=wallets.evm_address_ciphertext`);
 const cipher=Buffer.from(await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,encoder.encode(addresses[i])));
 return {id,user_id:user,evm_address_ciphertext:`wt1.k1.${iv.toString('base64url')}.${cipher.toString('base64url')}`,encryption_version:1,key_version:1};
}));
const tables={wallets:encrypted,tln_vow_staking_scan_cache:[{user_id:user,wallet_id:wallets[0],project_key:'tln_vow',chain_key:'bsc',cache_key:'verified-discovery-results'}],tln_vow_identity_global_cache:[],tln_vow_smartnode_graph_cache:[],predefined_tokens:[{chain:'bsc',defi_project_key:'tln_vow',address:'0x'+'f'.repeat(40),enabled:true,historical_only:false,tln_vow_category:'tln_vow_token'}]};
let handler;let writes=0;
const queryCounts={};
const db={from:(name)=>({select:()=>{
 const filters=[];
 const q={
   not:()=>q,
   eq:(column,value)=>{filters.push(row=>row[column]===value);return q},
   ilike:(column,value)=>{filters.push(row=>String(row[column]||'').toLowerCase()===value.toLowerCase());return q},
   or:(expr)=>{const [left,right]=expr.split(','); const [a,opA,vA]=left.split('.');const [b,opB,vB]=right.split('.');
     assert.equal(opA,'ilike');assert.equal(opB,'ilike');
     filters.push(row=>String(row[a]||'').toLowerCase()===vA.toLowerCase()||String(row[b]||'').toLowerCase()===vB.toLowerCase());return q},
   order:()=>q,
   limit:async(n)=>{queryCounts[name]=(queryCounts[name]||0)+1;return {data:tables[name].filter(row=>filters.every(fn=>fn(row))).slice(0,n),error:null}},
   range:async(start,end)=>{queryCounts[name]=(queryCounts[name]||0)+1;return {data:tables[name].filter(row=>filters.every(fn=>fn(row))).slice(start,end+1),error:null}}
 };return q;
 },insert:()=>{writes++;throw Error('Unexpected write')}})};
let rpcFail=false;
const fetch=async (_url,req)=>{const batch=JSON.parse(req.body);return {ok:true,json:async()=>batch.map(call=>({id:call.id,result:rpcFail?'invalid':'0x'+(call.params[0].data.endsWith('b'.repeat(40))?'1':'0')}))}};
const ctx={fetch,Deno:{env:{get:key=>({SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',ALCHEMY_API_KEY:'test_key',WALLET_ENCRYPTION_MASTER_KEY_V1:master.toString('hex')})[key]},serve:f=>handler=f},createClient:()=>db,crypto:webcrypto,TextEncoder,TextDecoder,atob,Response,Request,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console};
runTlnEdgeMock(source,ctx);
async function query(){const response=await handler(new Request('https://test.invalid',{method:'POST',headers:{'x-tln-reward-secret':'secret'},body:JSON.stringify({mode:'encrypted-wallet-coverage-preview'})}));return {response,value:await response.json()}}
let {response,value}=await query();
assert.equal(response.status,200);
assert.equal(value.encryptedEvmWallets,2);
assert.equal(value.historicalProjectMatch,1);
assert.equal(value.noHistoricalMatchCurrentBalanceUnchecked,0);
assert.equal(value.currentBalanceGateExecuted,true);
assert.equal(value.currentProjectTokenMatch,1);
assert.equal(value.totalProjectRelevantWallets,2);
assert.equal(value.canEnableWritingCron,false);
assert.equal(writes,0);
assert.equal(JSON.stringify(value).includes(user),false);
assert.equal(JSON.stringify(value).includes(addresses[0]),false);
tables.tln_vow_identity_global_cache.push({chain_key:'bsc',wallet_address:addresses[1]});
({response,value}=await query());
assert.equal(value.historicalProjectMatch,2);
assert.equal(value.historicalMatchWithoutBscHistoryCache,2);
// More than 10,000 unrelated graph rows must not prevent a bounded wallet lookup.
tables.tln_vow_identity_global_cache.length=0;
tables.tln_vow_smartnode_graph_cache=Array.from({length:10001},(_,i)=>({chain_key:'bsc',child_wallet:'0x'+String(i).padStart(40,'0'),parent_wallet:'0x'+'c'.repeat(40)}));
tables.tln_vow_smartnode_graph_cache.push({chain_key:'bsc',child_wallet:addresses[1].toUpperCase().replace('0X','0x'),parent_wallet:'0x'+'c'.repeat(40)});
({response,value}=await query());
assert.equal(response.status,200);
assert.equal(value.historicalProjectMatch,2);
assert.ok((queryCounts.tln_vow_smartnode_graph_cache||0)>=1);
assert.equal(value.canEnableWritingCron,false);
assert.equal(writes,0);
assert.equal(value.fullWalletSelectionVerified,true);
// RPC failure is unknown, never a negative balance or a proof of full selection.
tables.tln_vow_identity_global_cache.length=0;
tables.tln_vow_smartnode_graph_cache.length=0;
rpcFail=true;
({response,value}=await query());
assert.equal(response.status,200);
assert.equal(value.currentBalanceGateExecuted,false);
assert.equal(value.currentBalanceUnknown,1);
assert.equal(value.currentBalanceConfirmedNoMatch,0);
assert.equal(value.fullWalletSelectionVerified,false);
assert.equal(value.canEnableWritingCron,false);
assert.equal(writes,0);
console.log('9.80: balanceOf positive, historical, RPC-unknown and no writes passed');
