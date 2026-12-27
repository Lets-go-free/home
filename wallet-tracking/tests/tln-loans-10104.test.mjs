import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {verifyReturn} from '../supabase/functions/tln-vow-reward-refresh/loan-return-10104.mjs';
const window={};vm.runInNewContext(fs.readFileSync(new URL('../projects/tln-vow/tln-claims-1085.js',import.meta.url),'utf8'),{window});
const ui=window.WTTlnHistoricalClaims;
const wallet='0x'+'11'.repeat(20),contract='0x19b3f588bdc9a6f9ecb8255919b02f9adf053363',hash='0x'+'22'.repeat(32),bh='0x'+'33'.repeat(32);
const token='0xc0d8daa6516bab4efce440860987e735bab44160',vow='0xf585b5b4f22816baf7629aea55b701662630397b',fee='0x9d4f0572b1e470f7d0a742b06cbf72a04a188414';
const hex=n=>'0x'+BigInt(n).toString(16),word=n=>hex(n).slice(2).padStart(64,'0');
const transfer='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const topic='0x6d0f8bf20fdbf0501c403fa7863679b821f006a63b09c689ee2687d00220edf9';
// Decoded event and amounts from the observed pattern. Anonymous hash, wallet and synthetic gas.
function fixture(id=191,principal=100000000000000000000n,collateral=33388981636060100166n,split=principal*16n/1000n,credit=principal-split){
 const base={blockHash:bh,blockNumber:hex(41709255),transactionHash:hash};
 const flow=(i,address,a,b,n)=>({...base,logIndex:hex(i),address,topics:[transfer,'0x'+word(a),'0x'+word(b)],data:'0x'+word(n)});
 const common={...base,from:wallet,to:contract};
 const logs=[flow(19,token,wallet,fee,split),flow(20,token,wallet,contract,credit),flow(21,vow,contract,wallet,collateral),
  {...base,address:contract,topics:[topic,'0x'+word(wallet)],data:'0x'+[id,principal,collateral].map(word).join(''),logIndex:hex(22)}];
 return {wallet,contract,hash,tx:{...common,hash,input:'0x86d1a69f',value:'0x0'},r:{...common,status:'0x1',gasUsed:'0x10000',effectiveGasPrice:'0x3b9aca00',logs},
 b:{hash:bh,number:base.blockNumber,transactions:[hash],timestamp:hex(Date.parse('2024-08-26T19:35:35Z')/1000)}};
}
test('repayment verifies exact fee split, VOW, event identity, time, gas and block membership',()=>{
 const c=verifyReturn(fixture());assert.equal(c.id,'191');assert.equal(c.gas,'65536000000000');
 assert.equal(c.reduction,'1600000000000000000');assert.equal(c.credit,'98400000000000000000');
 assert.equal(c.date,'2024-08-26T19:35:35.000Z');
 for(const change of [f=>f.r.status='0x0',f=>f.r.logs[2].removed=true,f=>f.r.logs[3].topics[1]='0x'+word(contract),
  f=>f.r.logs[2].data='0x'+word(1),f=>f.r.logs[0].data='0x'+word(2),f=>f.b.transactions=[],f=>f.r.logs.push(f.r.logs[3]),
  f=>f.tx.input+='00',f=>f.tx.from=contract,f=>f.r.blockHash=hash]){
   const f=fixture();change(f);assert.throws(()=>verifyReturn(f));
 }
});
test('Zurich year boundaries, paid and open positions, exact 18-decimal balance',()=>{
 const c=verifyReturn(fixture()),l={...c,close:c,date:'2023-12-31T22:59:59Z',tx:bh,tln:c.principal,nonWalletReduction:c.reduction,status:'paid',walletLabel:'<unsafe>'};
 const next={...l,close:null,date:'2023-12-31T23:00:00Z',status:'open'};
 const a=ui.annualBalances([l,next],new Date('2025-03-01'));
 assert.equal(a.length,2);assert.equal(a[0].year,2023);assert.equal(a[0].count,1);assert.equal(a[1].count,1);
 assert.equal(a[1].collateral,c.collateral);assert.equal(ui.annualBalances([l],new Date('2025-03-01'))[1].principal,'0');
 const html=ui.loanHtml({loans:[l,next]},'');assert.ok(html.includes('33.388981636060100166'));assert.ok(!html.includes('<unsafe>'));
 assert.ok(html.includes('Kurs offen'));assert.ok(html.includes('98.4 vUSD'));
});
import {runLoanReturn} from '../supabase/functions/tln-vow-reward-refresh/loan-return-10104.mjs';
test('worker obtains its own candidate, verifies receipt before persisting and uses exact block points',async()=>{
 const f=fixture(),calls=[];let saved;
 const sb={rpc:async name=>{assert.equal(name,'wallettracking_tln_loan_next_10104');return {data:[{wallet_id:'w',user_id:'u',tx_hash:hash,contract}]}},
 from(name){
  if(name==='tln_vow_loan_returns_10104')return {async upsert(row){saved=row;return {error:null}}};
  assert.equal(name,'tln_vow_token_price_points_1085');
  const data={price_source:'fixture',price_route:'route',price_usd:'2'};
  const q={select:()=>q,eq:(k,v)=>{data[k]=v;return q},maybeSingle:async()=>({data})};return q;
 }};
 const fetchFn=async(_,opts)=>{
  const {method,params}=JSON.parse(opts.body);calls.push(method);
  if(method==='eth_getBlockByNumber')assert.deepEqual(params,[f.b.number,false]);
  else assert.deepEqual(params,[hash]);
  return {ok:true,json:async()=>({result:({eth_getBlockByNumber:f.b,eth_getTransactionReceipt:f.r,eth_getTransactionByHash:f.tx})[method]})};
 };
 const result=await runLoanReturn({sb,decrypt:async()=>wallet,fetchFn});
 assert.equal(result.status,'valued');assert.equal(calls.length,3);assert.equal(saved.proof.prices.bnb,2);
 assert.equal(saved.proof.block,41709255);assert.equal(saved.user_id,'u');assert.ok(!JSON.stringify(saved).includes(wallet));
});
test('wallet filter, duplicate wallet protection and logout also apply to loan-only data',async()=>{
 const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002';
 const ctx={currentUser:{id:uid},wallets:[{id:wid,evm:wallet}]};
 const close=verifyReturn(fixture()),l={...close,tx:bh,block:1,date:'2023-01-01T00:00:00Z',tln:close.principal,nonWalletReduction:'1',status:'paid',close};
 const envelope={ok:true,userId:uid,walletId:wid,wallet,action:'tln_claims_read_1085',historyComplete:false,transactions:[],loans:[l]};
 const mount=()=>({innerHTML:'',querySelector:()=>null}),a=mount(),b=mount();
 const view=ui.create({getContext:()=>ctx,getFilter:()=>'all',getMount:()=>a,getLoanMount:()=>b,invoke:async()=>({data:envelope})});
 await view.load();assert.ok(a.innerHTML.includes('data-show-loans'));assert.ok(!a.innerHTML.includes('33.388981'));
 assert.ok(b.innerHTML.includes('33.388981'));view.reset();assert.equal(b.innerHTML,'');
 const scope=ui.scopeFor(ctx,'all'),part=ui.checkedRead(envelope,scope,scope.wallets[0]);
 scope.wallets.push({walletId:'other',wallet});
 assert.equal(ui.combineWalletReads(scope,new Map([[wid,part],['other',part]])).loans.length,1);
 assert.equal(ui.combineWalletReads(scope,new Map([[wid,part],['other',[]]])).loans.length,0);
});
