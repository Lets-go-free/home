import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {webcrypto} from 'node:crypto';
import {readOwnTlnClaims} from '../supabase/functions/wallet-private/tln-claim-read-1085.mjs';
const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002',
 wid2='00000000-0000-4000-8000-000000000003',foreign='00000000-0000-4000-8000-000000000004';
const wallet='0x'+'11'.repeat(20),wallet2='0x'+'22'.repeat(20),tx='0x'+'33'.repeat(32),bh='0x'+'44'.repeat(32),lot='0x'+'55'.repeat(32);
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',date='2024-12-31T23:15:00.000Z',block=10000000;
const source={user_id:uid,wallet_id:wid,wallet,direct:[{user_id:uid,wallet_id:wid,chain_key:'bsc',token_address:PLUS,tx_hash:tx,block_number:block,amount_raw:'1000000000000000001',log_index:4,lot_stake_tx:lot}],
 indirect:[],bonus:[],referral:[],staged:[],manual:[],history:[{tx_hash:tx,token_address:PLUS,block_number:block,
 time_proof:{chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:bh,block_timestamp:date,proof_kind:'archive_block_tx_membership_v1'},
 price_point:{price_policy:'tln-vow-1085-v1',chain_key:'bsc',token_address:PLUS,block_number:block,price_usd:'0.25',price_source:'synthetic',price_route:'synthetic'}}]};
const own={id:wid,user_id:uid,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'secret-cipher'};
function mock({row=own,data=source,error=null}={}){
 let filters=[],calls=[];
 const q={select:()=>q,eq:(...x)=>{filters.push(x);return q},maybeSingle:async()=>({data:row,error})};
 const service={from:n=>{assert.equal(n,'wallets');return q},rpc:async(n,args)=>{calls.push([n,args]);return {data,error:null}}};
 return {service,filters,calls};
}
test('own read returns exact raw historical reward and no legacy invented costs or private payload',async()=>{
 const m=mock(),r=await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>wallet});
 assert.equal(r.code,200);assert.deepEqual(m.filters,[['user_id',uid],['id',wid]]);
 assert.deepEqual(m.calls[0],['wallettracking_tln_claim_sources_10105',{p_user_id:uid,p_wallet_id:wid,p_ciphertext:own.evm_address_ciphertext,p_wallet_address:wallet}]);
 const t=r.data.transactions[0];assert.equal(t.entries[0].claimType,null);assert.equal(t.entries[0].grossRaw,source.direct[0].amount_raw);assert.equal(t.grossUsd,0.25);
 assert.equal(t.netUsd,null);assert.equal(t.knownGasUsd,null);assert.equal(t.expenses,null);assert.equal(r.data.historyComplete,false);
 for(const secret of ['secret-cipher',lot,'user_id','claim_proof','manual'])assert.ok(!JSON.stringify(r).includes(secret));
});
test('foreign, missing, partner, mismatched ID, unsupported encryption and failed reads cannot reach projection RPC',async()=>{
 for(const row of [null,{...own,user_id:foreign},{...own,id:wid2},{...own,is_own_wallet:false},{...own,key_version:2}]){
  const m=mock({row});const r=await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>assert.fail('decrypted foreign or invalid')});
  assert.notEqual(r.code,200);assert.equal(m.calls.length,0);
 }
 const m=mock({error:{message:'error'}});assert.notEqual((await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>assert.fail()})).code,200);
});
test('changed or foreign source snapshot, missing/invalid address and forged wallet id fail closed',async()=>{
 for(const data of [{...source,user_id:foreign},{...source,wallet_id:wid2},{...source,wallet:wallet2},null]){
  const m=mock({data});assert.equal((await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>wallet})).code,503);
 }
 const m=mock();assert.equal((await readOwnTlnClaims({service:m.service,userId:uid,walletId:'injected',decryptAddress:async()=>wallet})).code,400);
 assert.equal((await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>'malformed'})).code,503);
 assert.equal(m.calls.length,0);
});
test('actual wallet-private handler user claims + real encrypted wallet; rejects caller supplied address/user and missing auth',async()=>{
 const enc=new TextEncoder(),master=new Uint8Array(32).fill(7),iv=new Uint8Array(12).fill(3);
 const root=await webcrypto.subtle.importKey('raw',master,'HKDF',false,['deriveKey']);
 const key=await webcrypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:enc.encode('wallet-tracking:user:'+uid+':key-version:1')},root,{name:'AES-GCM',length:256},false,['encrypt']);
 const aad=enc.encode('wallet-tracking|enc=1|key=1|user='+uid+'|record='+wid+'|field=wallets.evm_address_ciphertext');
 const cipher=await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},key,enc.encode(wallet));
 const m=mock({row:{...own,evm_address_ciphertext:'wt1.k1.'+Buffer.from(iv).toString('base64url')+'.'+Buffer.from(cipher).toString('base64url')}});
 const original=fs.readFileSync(new URL('../supabase/functions/wallet-private/index.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(original,{mode:'strip'}).replace(/^import .*$/gm,'').replace('export default {','handler = {').replace("import('./tln-claim-read-1085.mjs')","loadModule()");
 const context={handler:null,TextEncoder,TextDecoder,Request,Response,URL,Uint8Array,Date,BigInt,crypto:webcrypto,atob,btoa,console,
 Deno:{env:{get:k=>({SUPABASE_URL:'https://db.mock',SUPABASE_SERVICE_ROLE_KEY:'service',WALLET_ENCRYPTION_MASTER_KEY_V1:Buffer.from(master).toString('hex')})[k]||''}},
 withSupabase:(opt,fn)=>{assert.equal(opt.auth,'user');return fn;},createClient:()=>m.service,loadModule:async()=>({readOwnTlnClaims})};
 vm.runInNewContext(code,context);
 const call=(ctx,body={action:'tln_claims_read_1085',wallet_id:wid})=>context.handler.fetch(new Request('https://mock.test',{method:'POST',body:JSON.stringify(body)}),ctx);
 assert.equal((await call({})).status,401);
 for(const extra of [{wallet:wallet2},{user_id:foreign},{tx},{commit:true}]){
  assert.equal((await call({userClaims:{id:uid}},{action:'tln_claims_read_1085',wallet_id:wid,...extra})).status,400);
 }
 assert.equal(m.calls.length,0);
 const r=await call({userClaims:{id:uid}});assert.equal(r.status,200);const data=await r.json();assert.equal(data.ok,true);assert.equal(data.wallet,wallet);
 assert.equal(data.transactions[0].knownGrossUsd,0.25);assert.equal(m.calls.length,1);
 assert.equal((await call({userClaims:{id:foreign}})).status,404);assert.equal(m.calls.length,1);
});

const browser=fs.readFileSync(new URL('../projects/tln-vow/tln-claims-1085.js',import.meta.url),'utf8');
const window={};vm.runInNewContext(browser,{window,Intl,Date,Set,Map,Promise,Number,String,JSON,Error,Math,Object,Array});
const ui=window.WTTlnHistoricalClaims;
const ctx=()=>({currentUser:{id:uid},wallets:[{dbId:wid,evm:wallet,isOwnWallet:true,label:'Mine'},
 {dbId:wid2,evm:wallet2,isOwnWallet:false,label:'Partner'}]});
const transaction=(over={})=>({tx,block,blockHash:bh,blockTimestamp:date,entries:[{token:PLUS,status:'canonical',grossRaw:'1000000000000000000',priceUsd:.25,grossUsd:.25}],
 grossStatus:'valued',costStatus:'pending',canonicalClaims:1,pricedClaims:1,pendingClaims:0,deferredEntries:0,unresolvedEntries:0,
 grossUsd:.25,knownGrossUsd:.25,feeUsd:null,gasUsd:null,knownFeeUsd:null,knownGasUsd:null,knownCollateralDepositUsd:null,netUsd:null,expenses:null,...over});
const envelope=(s,w,rows=[transaction()])=>({ok:true,action:'tln_claims_read_1085',userId:s.userId,walletId:w.walletId,wallet:w.wallet,historyComplete:false,transactions:rows});
test('all and individual filters independent of project token holdings; partners excluded',()=>{
 const all=ui.scopeFor(ctx(),'all');assert.equal(all.wallets.length,1);assert.equal(all.wallets[0].wallet,wallet);
 assert.equal(ui.scopeFor(ctx(),wallet2).wallets.length,0);assert.equal(ui.scopeFor(ctx(),wallet).wallets[0].walletId,wid);
});
test('duplicate wallet rows with identical projection count once; divergent or failed duplicate withheld',()=>{
 const c=ctx();c.wallets[1]={dbId:wid2,evm:wallet,isOwnWallet:true};
 const s=ui.scopeFor(c,'all');
 const same=ui.combineWalletReads(s,new Map([[wid,[transaction()]],[wid2,[transaction()]]]));
 assert.equal(same.rows.length,1);assert.equal(same.expected,1);assert.equal(same.loaded,1);assert.equal(ui.summarize(same.rows).gross,.25);
 const different=ui.combineWalletReads(s,new Map([[wid,[transaction()]],[wid2,[transaction({grossUsd:.5,knownGrossUsd:.5})]]]));
 assert.equal(different.rows.length,0);assert.equal(different.duplicateConflicts.length,1);assert.equal(different.loaded,0);
 const failed=ui.combineWalletReads(s,new Map([[wid,[transaction()]],[wid2,null]]));assert.equal(failed.missing.length,1);assert.equal(failed.rows.length,0);
});
test('same tx across distinct recipients never counts gas twice; conflicting costs and net withheld',()=>{
 const c=ctx();c.wallets[1].isOwnWallet=true;
 const s=ui.scopeFor(c,'all'),valued=transaction({costStatus:'valued',knownGasUsd:.05,gasUsd:.05,feeUsd:0,knownFeeUsd:0,netUsd:.20});
 const r=ui.combineWalletReads(s,new Map([[wid,[valued]],[wid2,[valued]]]));assert.equal(r.rows.length,2);assert.equal(r.gasConflicts,1);
 assert.equal(ui.summarize(r.rows).gross,.5);assert.equal(ui.summarize(r.rows).gas,null);assert.equal(ui.summarize(r.rows).net,null);
});
test('CH boundary uses actual verified UTC timestamps, undated rows never enter named periods',()=>{
 const undated=transaction({blockTimestamp:null,blockHash:null,block:null,grossStatus:'pending',grossUsd:null,knownGrossUsd:null});
 const rows=[transaction(),undated],now=new Date('2025-01-01T00:00:00Z');
 assert.equal(ui.periodRows(rows,'year',now).length,1);assert.equal(ui.periodRows(rows,'previousYear',now).length,0);
 assert.equal(ui.periodRows(rows,'month',now).length,1);assert.equal(ui.periodRows(rows,'all',now).length,2);
 assert.equal(ui.amount('1000000000000000001'),'1.00000000…');
});
test('response validates exact user id, wallet, timestamp and history completeness; no unverified USD',()=>{
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],r=envelope(s,w);
 assert.equal(ui.checkedRead(r,s,w).length,1);
 for(const bad of [{...r,userId:foreign},{...r,walletId:wid2},{...r,wallet:wallet2},{...r,historyComplete:true},
  {...r,transactions:[transaction({blockTimestamp:null})]},{...r,transactions:[transaction(),transaction()]}])
  assert.throws(()=>ui.checkedRead(bad,s,w),/claim_read_invalid/);
});
test('browser load performs only wallet-private own ID read, empty/error not shown as zero',async()=>{
 const mount={innerHTML:'',querySelector:()=>null};let calls=[];
 const c=ctx(),view=ui.create({getContext:()=>c,getFilter:()=>'all',getMount:()=>mount,invoke:async body=>{calls.push(body);return {error:{}}}});
 await view.load(true);assert.equal(calls.length,1);assert.equal(calls[0].wallet_id,wid);assert.deepEqual(Object.keys(calls[0]).sort(),['action','wallet_id']);
 assert.match(mount.innerHTML,/0 von 1 eigenen EVM-Wallets/);assert.match(mount.innerHTML,/Nicht verfügbar: 1 Wallets/);
 assert.doesNotMatch(mount.innerHTML,/USD\s*0[.,]00/);
});
test('in-flight result from previous user is discarded and does not render amounts or wallet labels',async()=>{
 const mount={innerHTML:'',querySelector:()=>null};let c=ctx(),resolve;
 const s=ui.scopeFor(c,'all'),w=s.wallets[0];
 const view=ui.create({getContext:()=>c,getFilter:()=>'all',getMount:()=>mount,invoke:()=>new Promise(r=>resolve=r)});
 const p=view.load(true);c={currentUser:{id:foreign},wallets:[]};resolve({data:envelope(s,w)});await p;
 assert.doesNotMatch(mount.innerHTML,/Mine|0\.25|0,25/);
});
test('Claims tab wired separately from legacy summary and only lazy reads via wallet-private',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),d=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-discovery.js',import.meta.url),'utf8');
 assert.match(html,/data-project-panel="claims">Claims/);assert.match(html,/id="projectHistoricalClaims"/);
 assert.match(html,/tln-claims-1085\.js.*\n<script src="\.\/projects\/tln-vow\/tln-vow-discovery\.js/);
 assert.match(d,/if\(key==='claims'\)\{/);assert.match(d,/getHistoricalClaimsView\(\)\?\.load\(true\)/);
 assert.match(d,/invoke:body=>sb\.functions\.invoke\('wallet-private',\{body\}\)/);
 assert.match(d,/if\(\$\('projectPanel-claims'\)\?\.classList\.contains\('active'\)\)/);
});
test('auth reset immediately clears rendered data and invalidates running responses',async()=>{
 const mount={innerHTML:'',querySelector:()=>null};let resolve;
 const c=ctx(),s=ui.scopeFor(c,'all'),w=s.wallets[0];
 const view=ui.create({getContext:()=>c,getFilter:()=>'all',getMount:()=>mount,invoke:()=>new Promise(r=>resolve=r)});
 const p=view.load(true);view.reset();assert.equal(mount.innerHTML,'');
 resolve({data:envelope(s,w)});await p;assert.equal(mount.innerHTML,'');
 const app=fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
 assert.match(app,/currentUser=null;\s+window\.TLNVOWDiscovery\?\.resetHistoricalClaims\?\.\(\);/);
});

test('known absent historical TLN+ route displays a dated claim without a fabricated USD value',async()=>{
 const m=mock({data:{...source,history:[{...source.history[0],price_point:null,price_absence_verified:true}]}});
 const result=await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>wallet});
 assert.equal(result.code,200);const t=result.data.transactions[0];
 assert.equal(t.entries[0].historicalValueStatus,'price_route_unavailable');assert.equal(t.grossUsd,null);assert.equal(t.netUsd,null);
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],mount={innerHTML:'',querySelector:()=>null};
 const view=ui.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(s,w,[t])})});
 await view.load(true);
 assert.match(mount.innerHTML,/Historischer Kurs nicht verfügbar/);assert.match(mount.innerHTML,/1 historisch ohne Preisroute/);
 assert.doesNotMatch(mount.innerHTML,/Preis\/Zeit offen/);
});
test('USD totals are rounded only in rendering',async()=>{
 const t=transaction({grossUsd:347.302712,knownGrossUsd:347.302712,netUsd:346.773919,costStatus:'valued'});
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],mount={innerHTML:'',querySelector:()=>null};
 const view=ui.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(s,w,[t])})});
 await view.load(true);
 assert.match(mount.innerHTML,/347[.,]30/);assert.match(mount.innerHTML,/346[.,]77/);
 assert.doesNotMatch(mount.innerHTML,/347\.302712|346\.773919/);
 assert.equal(ui.summarize([t]).gross,347.302712);
});

test('10.98 authenticated read and UI expose cost-only partial without net, and neutral deferred label',async()=>{
 const BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c',TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
 const proof={status:'proven',kind:'tln_plus_yield_mint',chain:'bsc',hash:tx,block,
  reward:{token:PLUS,raw:source.direct[0].amount_raw,decimals:18,logIndex:4},
  gas:{raw:'100000000000000',decimals:18,payer:wallet},fees:[]};
 const staged={user_id:uid,wallet_id:wid,chain_key:'bsc',tx_hash:tx,block_number:block,receipt_verified:true,
  reward_classification_verified:false,claim_proof:proof,retry_state:'pending',
  no_route_cost_points:[{...source.history[0].price_point,token_address:BNB,price_usd:'500'}]};
 const m=mock({data:{...source,staged:[staged],history:[{...source.history[0],price_point:null,price_absence_verified:true}]}});
 const r=await readOwnTlnClaims({service:m.service,userId:uid,walletId:wid,decryptAddress:async()=>wallet});
 assert.equal(r.code,200);const t=r.data.transactions[0];assert.equal(t.knownGasUsd,0.05);
 assert.equal(t.expenses.gas.valueUsd,0.05);assert.equal(t.netUsd,null);assert.equal(t.grossUsd,null);
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],mount={innerHTML:'',querySelector:()=>null};
 const deferred=transaction({tx:'0x'+'66'.repeat(32),grossStatus:'deferred_only',grossUsd:null,knownGrossUsd:null,
  canonicalClaims:0,pricedClaims:0,deferredEntries:1,entries:[{token:TLN,status:'deferred_tln',grossRaw:'1000000000000000000'}]});
 const view=ui.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(s,w,[t,deferred])})});
 await view.load(true);assert.match(mount.innerHTML,/Gas- und Servicekosten \(bekannt\)/);assert.match(mount.innerHTML,/Bewertung bei Einlösung/);
 assert.doesNotMatch(mount.innerHTML,/Einlösung ausstehend/);assert.match(mount.innerHTML,/Teilbetrag/);
 assert.equal(ui.summarize([t,deferred]).gas,0.05);assert.equal(ui.summarize([t,deferred]).net,null);
});

test('technical classifier name displayed only at local DEV origin, including deferred entries; unknown names never invented',async()=>{
 const type='tln_plus_stake_bonus_mint';
 const render=async(origin,claimType,status='canonical')=>{
  const localWindow={location:{origin}};
  vm.runInNewContext(browser,{window:localWindow,Intl,Date,Set,Map,Promise,Number,String,JSON,Error,Math,Object,Array});
  const local=localWindow.WTTlnHistoricalClaims,mount={innerHTML:'',querySelector:()=>null};
  const scope=local.scopeFor(ctx(),'all'),w=scope.wallets[0];
  const row=transaction({entries:[{...transaction().entries[0],status,category:'bonus',grossRaw:'250000000000000000000',claimType}]});
  const view=local.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(scope,w,[row])})});
  await view.load(true);return mount.innerHTML;
 };
 const dev='http://127.0.0.1:3000';
 for(const status of ['canonical','deferred_tln']){
  const html=await render(dev,type,status);
  assert.match(html,/Bonus <b>250 TLN\+<\/b>.*tln_plus_stake_bonus_mint/);
 }
 for(const origin of ['https://wallet.example','http://127.0.0.1:4000','http://127.0.0.1.example:3000','null']){
  const html=await render(origin,type);
  assert.match(html,/Bonus <b>250 TLN\+<\/b>/);assert.doesNotMatch(html,/tln_plus_stake_bonus_mint|Claim-Typ nicht verfügbar/);
 }
 for(const unknown of [null,undefined,'<img src=x onerror=alert(1)>']){
  const html=await render(dev,unknown);assert.match(html,/Claim-Typ nicht verfügbar/);assert.doesNotMatch(html,/<img|onerror=/);
 }
});

test('diagnostic-type mismatch in identical duplicate wallet inventories never changes economic totals',()=>{
 const c=ctx();c.wallets[1]={dbId:wid2,evm:wallet,isOwnWallet:true};
 const s=ui.scopeFor(c,'all');
 const a=transaction(),b=transaction({entries:[{...a.entries[0],claimType:'tln_plus_yield_mint'}]});
 const r=ui.combineWalletReads(s,new Map([[wid,[a]],[wid2,[b]]]));
 assert.equal(r.duplicateConflicts.length,0);assert.equal(r.rows.length,1);
 assert.equal(ui.summarize(r.rows).gross,.25);assert.equal(r.rows[0].entries[0].claimType,null);
});

test('claim filters match the same entry, preserve all amounts of a matched transaction and include both deferred statuses',()=>{
 const a=transaction({entries:[{...transaction().entries[0],claimType:'tln_plus_yield_mint'}]});
 const b=transaction({tx:'0x'+'66'.repeat(32),grossStatus:'deferred_only',grossUsd:null,knownGrossUsd:null,
  canonicalClaims:0,pricedClaims:0,deferredEntries:1,
  entries:[{token:'0xf7d142a354322c7560250caa0e2a06c89649e4c2',status:'deferred_tln',claimType:'tln_legacy_lpt_yield_mint'}]});
 const c=transaction({...b,tx:'0x'+'77'.repeat(32),entries:[{token:'0x3dda9ea88136ecede768cd374a2af37219da55e7',status:'deferred_tlnx'}]});
 const d=transaction({tx:'0x'+'88'.repeat(32),entries:[...a.entries,...b.entries],deferredEntries:1,
  costStatus:'valued',netUsd:.20,knownGasUsd:.05,knownFeeUsd:0,feeUsd:0,gasUsd:.05});
 const rows=[a,b,c,d];
 const ids=r=>Array.from(r,e=>e.tx);
 assert.deepEqual(ids(ui.claimFilterRows(rows)),ids(rows));
 assert.deepEqual(ids(ui.claimFilterRows(rows,'','only')),ids([b,c,d]));
 assert.deepEqual(ids(ui.claimFilterRows(rows,'','exclude')),ids([a,d]));
 assert.deepEqual(ids(ui.claimFilterRows(rows,'tln_plus_yield_mint','only')),[]);
 assert.deepEqual(ids(ui.claimFilterRows(rows,'tln_legacy_lpt_yield_mint','only')),ids([b,d]));
 assert.deepEqual(ids(ui.claimFilterRows(rows,'-','only')),ids([c]));
 assert.deepEqual(ids(ui.claimFilterRows(rows,'tln_plus_yield_mint','exclude')),ids([a,d]));
 const filtered=ui.claimFilterRows(rows,'tln_legacy_lpt_yield_mint','only');
 assert.equal(filtered[1],d);
 assert.equal(ui.summarize(filtered).gas,.05);
 assert.equal(ui.summarize(filtered).net,.20);
 const summary=ui.claimTypeOptions(rows);
 assert.deepEqual(Array.from(summary,([id])=>id),['','tln_legacy_lpt_yield_mint','tln_plus_yield_mint','-']);
});
test('DEV selectors combine with period and pagination, filter summaries without another read, and reset on auth change',async()=>{
 const localWindow={location:{origin:'http://127.0.0.1:3000'}};
 vm.runInNewContext(browser,{window:localWindow,Intl,Date,Set,Map,Promise,Number,String,JSON,Error,Math,Object,Array});
 const local=localWindow.WTTlnHistoricalClaims,controls=new Map();
 const mount={innerHTML:'',querySelector:sel=>{if(!controls.has(sel))controls.set(sel,{});return controls.get(sel);}};
 const type='tln_plus_stake_bonus_mint',other='tln_legacy_lpt_yield_mint';
 const canonical=transaction({entries:[{...transaction().entries[0],category:'bonus',claimType:type}],grossUsd:7,knownGrossUsd:7});
 const def=transaction({tx:'0x'+'aa'.repeat(32),grossStatus:'deferred_only',grossUsd:null,knownGrossUsd:null,
  canonicalClaims:0,pricedClaims:0,deferredEntries:1,entries:[{token:'0xf7d142a354322c7560250caa0e2a06c89649e4c2',status:'deferred_tln',claimType:other}]});
 const rows=[canonical,def,...Array.from({length:100},(_,i)=>({...canonical,tx:'0x'+(i+1000).toString(16).padStart(64,'0')}))];
 const scope=local.scopeFor(ctx(),'all'),w=scope.wallets[0];let reads=0;
 const view=local.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>{reads++;return {data:envelope(scope,w,rows)}}});
 await view.load(true);
 assert.match(mount.innerHTML,/1 \/ 2 · 102 Transaktionen/);
 assert.match(mount.innerHTML,/data-claims-type/);assert.match(mount.innerHTML,/data-claims-deferral/);
 controls.get('[data-claims-next]').onclick();assert.match(mount.innerHTML,/2 \/ 2 · 102 Transaktionen/);
 controls.get('[data-claims-type]').onchange({target:{value:other}});
 assert.match(mount.innerHTML,/1 \/ 1 · 1 Transaktionen/);assert.match(mount.innerHTML,/0 kanonische Claims · 1 aufgeschobene Einträge/);
 assert.match(mount.innerHTML,/1 von 102 Transaktionen/);
 controls.get('[data-claims-deferral]').onchange({target:{value:'exclude'}});
 assert.match(mount.innerHTML,/Keine Transaktionen entsprechen den ausgewählten Filtern/);
 controls.get('[data-claims-deferral]').onchange({target:{value:'only'}});
 assert.match(mount.innerHTML,/1 \/ 1 · 1 Transaktionen/);
 // All fixtures are in 2025 CH. Named periods must still apply.
 controls.get('[data-claims-period]').onchange({target:{value:'month'}});
 assert.match(mount.innerHTML,/0 von 0 Transaktionen/);
 assert.equal(reads,1);
 view.reset();await view.load(true);
 assert.match(mount.innerHTML,/1 \/ 2 · 102 Transaktionen/);
 assert.equal(reads,2);
});
test('non-DEV keeps deferral selector but never exposes technical types as choices',async()=>{
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],mount={innerHTML:'',querySelector:()=>null};
 const t=transaction({entries:[{...transaction().entries[0],claimType:'tln_plus_stake_bonus_mint'}]});
 const view=ui.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(s,w,[t])})});
 await view.load(true);
 assert.match(mount.innerHTML,/data-claims-deferral/);
 assert.doesNotMatch(mount.innerHTML,/data-claims-type|tln_plus_stake_bonus_mint/);
});

test('10.103 labels network gas and service payment separately without changing totals',async()=>{
 const BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
 const t=transaction({grossUsd:3.93,knownGrossUsd:3.93,costStatus:'valued',feeUsd:0,knownFeeUsd:0,gasUsd:.75,knownGasUsd:.75,netUsd:3.18,
  expenses:{fees:[],collateralDeposits:[],gas:{token:BNB,raw:'292060000000000',decimals:18,valueUsd:.17},nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,valueUsd:.58}}});
 const s=ui.scopeFor(ctx(),'all'),w=s.wallets[0],mount={innerHTML:'',querySelector:()=>null};
 const view=ui.create({getContext:()=>ctx(),getFilter:()=>'all',getMount:()=>mount,invoke:async()=>({data:envelope(s,w,[t])})});
 await view.load(true);
 const html=mount.innerHTML;
 assert.match(html,/Gas- und Servicekosten \(bekannt\)/);
 assert.match(html,/Gas- und Servicekosten \(USD\)/);
 assert.match(html,/Netzwerkgas<\/div><div>0\.00029206 BNB · [^<]*0[.,]17/);
 assert.match(html,/Servicebetrag<\/div><div>0\.001 BNB · [^<]*0[.,]58/);
 assert.doesNotMatch(html,/Gas inkl\. Servicebetrag/);
 assert.equal(ui.summarize([t]).gas,.75);assert.equal(ui.summarize([t]).net,3.18);
});
