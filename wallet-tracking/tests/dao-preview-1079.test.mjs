import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const source=readFileSync(process.env.WT_DAO_PREVIEW_SOURCE || new URL('../supabase/functions/dao-reward-refresh/index.ts',import.meta.url),'utf8');
const start=source.indexOf("if(body.mode==='cron-multi-wallet-preview'){");
const end=source.indexOf('// 8.16:',start);
assert.ok(start>=0&&end>start);
const route=new Function('return '+stripTypeScriptTypes('(async function(body,sb,localDay,PROJECT,Deno){'+source.slice(start,end)+'})'))();
const regex='^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$';
const fixture=[{c:'wt1.k1.'+'A'.repeat(16)+'.'+'B'.repeat(22),e:1,k:1},{c:'wt1.k1.'+'A'.repeat(16)+'.'+'B'.repeat(78),e:1,k:1},{c:'malformed',e:1,k:1},{c:null,e:1,k:1},{c:'other',e:2,k:1},{c:'other',e:1,k:2}];
function client({rows=fixture,error=null,countOverride=undefined,queueError=null,queue=[]}={}){
 const calls=[];
 const sb={from(table){calls.push(['from',table]);let selected=rows;const q={
 select(...a){calls.push(['select',...a]);return q;},
 not(c,op,v){calls.push(['not',c,op,v]);assert.equal(c,'evm_address_ciphertext');if(op==='is'){assert.equal(v,null);selected=selected.filter(r=>r.c!==null);}else{assert.equal(op,'match');assert.equal(v,regex);selected=selected.filter(r=>!new RegExp(v).test(r.c));}return q;},
 eq(c,v){calls.push(['eq',c,v]);if(table==='wallets'){assert.ok(['encryption_version','key_version'].includes(c));selected=selected.filter(r=>r[c==='encryption_version'?'e':'k']===v);}return q;},
 limit(n){calls.push(['limit',n]);return q;},
 then(resolve){resolve(table==='wallets'?{count:countOverride===undefined?selected.length:countOverride,error}:{data:queue,error:queueError});}
 };return q;}};return {sb,calls};
}
const invoke=(sb,body={mode:'cron-multi-wallet-preview'})=>route(body,sb,()=> '2026-12-10','dao1',{env:{get:()=>undefined}});
test('preview excludes encrypted empty and wrong versions; retains malformed candidate for diagnosis',async()=>{const {sb,calls}=client({queue:[{state:'completed'}]});const r=await invoke(sb);assert.equal(r.status,200);const body=await r.json();assert.equal(body.eligibleEncryptedEvmWallets,2);assert.equal(body.queueRows,1);assert.deepEqual(body.byState,{completed:1});assert.deepEqual(calls[1],['select','id',{count:'exact',head:true}]);assert.ok(!JSON.stringify(body).includes('malformed'));});
test('zero candidates is successful',async()=>{const r=await invoke(client({rows:[fixture[0]]}).sb);assert.equal(r.status,200);assert.equal((await r.json()).eligibleEncryptedEvmWallets,0);});
test('wallet error or missing count fails closed',async()=>{for(const opts of [{error:{message:'fail'}},{countOverride:null},{countOverride:-1}]){const {sb,calls}=client(opts);assert.equal((await invoke(sb)).status,500);assert.equal(calls.filter(c=>c[0]==='from').length,1);}});
test('queue failure and excess size are not successful',async()=>{assert.equal((await invoke(client({queueError:{message:'fail'}}).sb)).status,500);assert.equal((await invoke(client({queue:Array.from({length:1000},()=>({state:'pending'}))}).sb)).status,409);});
test('unexpected parameters are blocked before database access',async()=>{const {sb,calls}=client();assert.equal((await invoke(sb,{mode:'cron-multi-wallet-preview',wallet_id:'x'})).status,400);assert.equal(calls.length,0);});
