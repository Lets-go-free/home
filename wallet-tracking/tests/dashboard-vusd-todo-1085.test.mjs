import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const app=fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const source=app.slice(app.indexOf('function dashboardVusdTasks('),app.indexOf('function dashboardPartnerActivitiesHtml('));
const B='0xc0d8daa6516bab4efce440860987e735bab44160',E='0x0fc6c0465c9739d4a42daca22eb3b2cb0eb9937a',VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const w=(id,isOwnWallet=true)=>({id,evm:'0x'+'a'.repeat(40),label:id,isOwnWallet});
const state=(address,amount,over={})=>({tokens:[{address,amount}],...over});
function setup(wallets=[],walletData={},prices={bsc:0.1,eth:0.25},partnerState=null){
 const calls=[];
 const context={wallets,walletData,priceForToken:(c,a)=>{calls.push([c,a]);return prices[c]===undefined?null:{price:prices[c]}},
  CHAIN_META:{bsc:{label:'BSC'},eth:{label:'Ethereum'}},escapeAttr:s=>String(s).replaceAll('<','&lt;'),fmtUsd:n=>'$'+n.toFixed(2),
  discoveryReviewSummary:()=>({}),dashboardProjectCacheStats:{},dashboardWalletTaskLabel:w=>w.label,
  dashboardPartnerVusdCurrent:()=>partnerState,dashboardPartnerTaskLabel:r=>"TLN-ID "+r.tlnId,dashboardShortAddress:a=>a.slice(0,8)};
 vm.createContext(context);vm.runInContext(source,context);
 return {partnerTasks:(rows,stale=false)=>JSON.parse(JSON.stringify(context.dashboardPartnerVusdTasks(rows,wallets,stale))),tasks:()=>JSON.parse(JSON.stringify(context.dashboardVusdTasks(wallets,walletData))),items:()=>context.dashboardActionItems(wallets.slice(0,1),new Set(),{}),calls};
}
test('strict unrounded >1 USD per wallet; zero, exactly 1 and below not flagged',()=>{
 const wallets=['zero','below','exact','above'].map(id=>w(id));
 const data=Object.fromEntries(['zero','below','exact','above'].map((id,i)=>[id,{bsc:state(B,[0,9.9,10,10.01][i])}]));
 assert.deepEqual(setup(wallets,data).tasks().map(t=>t.wallet.id),['above']);
});
test('combine actual vUSD on BSC and ETH per wallet, not across wallets',()=>{
 const wallets=[w('one'),w('two'),w('three')];
 const data={one:{bsc:state(B,6),eth:state(E,2)},two:{bsc:state(B,6)},three:{eth:state(E,3)}};
 const tasks=setup(wallets,data).tasks();assert.equal(tasks.length,1);assert.equal(tasks[0].wallet.id,'one');assert.ok(Math.abs(tasks[0].usd-1.1)<1e-12);
 assert.deepEqual(tasks[0].legs.map(l=>l.chain),['bsc','eth']);
});
test('v$ and symbol lookalikes, wrong chain, unpriced, invalid and failed balances never flagged',()=>{
 const wallets=['lookalike','wrongChain','unpriced','invalid','failed','noEvm'].map(id=>w(id));wallets[5].evm='';
 const data={lookalike:{bsc:{tokens:[{address:VS,amount:999,symbol:'vUSD'},{address:'0x'+'f'.repeat(40),amount:500,symbol:'vUSD'}]}},wrongChain:{bsc:state(E,100)},unpriced:{eth:state(E,100)},invalid:{bsc:state(B,Infinity)},failed:{bsc:state(B,100,{error:'failed'})},noEvm:{bsc:state(B,100)}};
 assert.deepEqual(setup(wallets,data,{bsc:0.1}).tasks(),[]);
});
test('partner outside person filter still creates task; labels and chains shown',()=>{
 const {items,calls}=setup([w('me'),w('Partner',false)],{me:{bsc:state(B,0)},Partner:{bsc:state(B,30),eth:state(E,0)}});
 const rendered=items();assert.equal(rendered.length,1);
 assert.match(rendered[0],/vUSD-Bestand prüfen · \$3\.00/);assert.match(rendered[0],/Partner-Wallet/);assert.match(rendered[0],/BSC: 30 vUSD/);
 assert.deepEqual(calls,[['bsc',B]]);
});
test('matching duplicate rows count once; conflicting rows not trusted; partial price visible',()=>{
 const wallets=[w('same'),w('conflict')];
 const data={same:{bsc:{tokens:[{address:B,amount:11},{address:B.toUpperCase(),amount:11}]},eth:state(E,10)},conflict:{bsc:{tokens:[{address:B,amount:200},{address:B,amount:300}]}}};
 const tasks=setup(wallets,data,{bsc:0.1}).tasks();assert.equal(tasks.length,1);assert.equal(tasks[0].amount,11);assert.equal(tasks[0].partial,true);
});
test('dashboard invokes action builder and existing task count',()=>{
 assert.match(app,/const actionItems=dashboardActionItems\(targetWallets,involvedProjects,balanceCheck\);\s*const actionCount=actionItems\.length;/);
});
test('stale balance is marked; balance for previous wallet address is excluded',()=>{
 const {tasks}=setup([w('old'),w('stale')],{old:{bsc:state(B,30,{verifiedAddress:'0x'+'b'.repeat(40)})},stale:{bsc:state(B,30,{stale:true}),eth:state(E,0)}});
 const r=tasks();assert.equal(r.length,1);assert.equal(r[0].wallet.id,'stale');assert.equal(r[0].partial,true);
});
test('team-only partner balances aggregate across chains; tracked addresses excluded and duplicate rows not summed',()=>{
 const me=w('own'),addr='0x'+'b'.repeat(40);
 const rows=[{wallet_address:me.evm,bsc_raw:'90000000000000000000',eth_raw:'0',partial:false},
  {wallet_address:addr,tln_id:'123',bsc_raw:'6000000000000000000',eth_raw:'2000000000000000000',partial:false}];
 const r=setup([me]).partnerTasks([...rows,rows[1]]);
 assert.equal(r.tasks.length,1);assert.equal(r.tasks[0].tlnId,'123');assert.ok(Math.abs(r.tasks[0].usd-1.1)<1e-12);
});
test('team cache exactly one dollar not shown, unknown price never valued, stale partial shown',()=>{
 const rows=[{wallet_address:'0x'+'b'.repeat(40),bsc_raw:'10000000000000000000',eth_raw:'0',partial:false},
  {wallet_address:'0x'+'c'.repeat(40),bsc_raw:null,eth_raw:'100000000000000000000',partial:true},
  {wallet_address:'0x'+'d'.repeat(40),bsc_raw:'20000000000000000000',eth_raw:null,partial:true}];
 const r=setup([],{}, {bsc:0.1}).partnerTasks(rows,true);
 assert.equal(r.tasks.length,1);assert.equal(r.tasks[0].partial,true);assert.equal(r.unpriced,1);
});
test('team-only partner task renders without tracked wallet duplication, pending coverage shown',()=>{
 const me=w('own'),team={summary:{partners:2,pending:1,rows:[{wallet_address:'0x'+'b'.repeat(40),tln_id:'123',bsc_raw:'20000000000000000000',eth_raw:'0',partial:false}]},error:false};
 const items=setup([me],{}, {bsc:0.1},team).items();
 assert.equal(items.length,2);assert.match(items[0],/TLN-ID 123.*TLN-Team-Partner/);assert.match(items[1],/1 Partner noch nicht vollständig heute geprüft/);
});
test('tracked duplicate EVM addresses create only one task, prefer complete data then own label',()=>{
 const wallets=[w('partner',false),w('own')];
 const data={partner:{bsc:state(B,30),eth:state(E,0)},own:{bsc:state(B,30),eth:state(E,0)}};
 const r=setup(wallets,data).tasks();assert.equal(r.length,1);assert.equal(r[0].wallet.id,'own');
});
test('all cached balances zero is not a complete team check when registry graph is stale',()=>{
 const state={summary:{partners:2,pending:0,rows:[],graph_pending:true,graph_verified_at:'2026-09-10T22:55:22.528+00:00',additional_graph_verified_at:null},error:false};
 const items=setup([w('own')],{}, {bsc:0.1},state).items();
 assert.equal(items.length,1);assert.match(items[0],/Team-Graph nicht vollständig aktuell/);
 assert.match(items[0],/Zusatzregistry: nicht bestätigt/);assert.match(items[0],/Neue Partner können fehlen/);
});
test('current event scan does not assert complete partner graph',()=>{
 const state={summary:{partners:2,pending:0,rows:[],graph_pending:true,graph_event_pending:false,graph_coverage_incomplete:true,scope_plan_pending:false},error:false};
 const items=setup([w('own')],{}, {bsc:0.1},state).items();
 assert.equal(items.length,1);assert.match(items[0],/Team-Event-Scan heute abgeschlossen/);
 assert.match(items[0],/Vollständige Team-Abdeckung noch nicht nachgewiesen/);
 assert.doesNotMatch(items[0],/Bestandsplan.*noch offen/);
});
test('pending event and relevant missing queue are independently shown',()=>{
 const state={summary:{partners:2,pending:1,rows:[],graph_pending:true,graph_event_pending:true,graph_coverage_incomplete:true,scope_plan_pending:true,main_event_caught_up_day:'2026-12-16'},error:false};
 const items=setup([w('own')],{}, {bsc:0.1},state).items();
 assert.equal(items.length,1);assert.match(items[0],/Bestandsplan für aktuelle Team-Beziehungen noch offen/);
 assert.match(items[0],/Heutiger Team-Event-Scan noch offen/);
 assert.match(items[0],/Zusatzregistry: nicht bestätigt/);
});
