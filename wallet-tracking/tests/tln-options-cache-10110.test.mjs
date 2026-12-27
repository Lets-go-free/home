import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {optionCandidate,optionProof,optionRepayReceipt} from '../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs';
import {historicalCandidateEvent,replayOneHistoricalCandidate} from '../supabase/functions/tln-vow-reward-refresh/claim-history-replay.mjs';
import {readOwnTlnOptions} from '../supabase/functions/wallet-private/tln-options-read-10110.mjs';
const W='0x'+'1'.repeat(40),X='0x'+'2'.repeat(40),Z='0x'+'0'.repeat(40),H='0x'+'3'.repeat(64),B='0x'+'4'.repeat(64),R='0x'+'5'.repeat(64);
const U='00000000-0000-4000-8000-000000000001',I='00000000-0000-4000-8000-000000000002',L='00000000-0000-4000-8000-000000000003';
const O='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd',P='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',G='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',V='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const TR='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',OP='0x10cebb184e9ed518f9b6155f4844e0b5057695ca0ad20470253cab1ea916de2c',RP='0x702d8dab7fa48802b56e7047ccf8a2ff71842f9c39c22a64cb1da40d913a9c23';
const word=n=>BigInt(n).toString(16).padStart(64,'0'),topic=n=>'0x'+word(n),unit=10n**18n;
const date='2024-08-26T18:00:00.000Z',base={transactionHash:H,blockNumber:'0x100',status:'0x1',blockHash:B,removed:false};
const log=(idx,address,topics,data,hash=H)=>({...base,transactionHash:hash,address,topics,data:'0x'+data,logIndex:'0x'+idx.toString(16)});
const trans=(i,token,from,to,raw,hash=H)=>log(i,token,[TR,topic(from),topic(to)],word(raw),hash);
const open=(i,id,raw,type)=>log(i,O,[OP,topic(W)],[id,raw,type].map(word).join(''));
const candidate=(token=G,to=Z)=>({user_id:U,wallet_id:I,tx_hash:H,event:{hash:H,blockNum:'0x100',from:W,to,_direction:'out',rawContract:{address:token,value:'0x1'}}});
function opening(){return {receipt:{...base,to:O,logs:[trans(1,G,W,Z,unit+1n),trans(2,V,Z,O,100n*unit),open(3,1,100n*unit,5),trans(4,P,W,Z,2n*unit),trans(5,V,Z,O,50n*unit),open(6,2,50n*unit,4)]},blockHash:B,blockTimestamp:date};}
function repay(){return {receipt:{...base,transactionHash:R,to:O,logs:[trans(1,V,W,O,120n*unit,R),log(2,O,[RP,topic(W)],[1,100n*unit,0].map(word).join(''),R)]},blockHash:B,blockTimestamp:date};}
const proof=()=>optionProof(W,historicalCandidateEvent(candidate(),W),opening());
const rp=()=>optionProof(W,{hash:R,block:256,from:W,to:O,token:V,direction:'outgoing'},repay());
test('options candidate and scope; ordinary wallets, swaps, wrong direction and collateral excluded',()=>{
 for(const [t,to] of [[P,Z],[G,Z],[V,O]]){const row=candidate(t,to);assert.ok(optionCandidate(row.event));assert.equal(historicalCandidateEvent(row,W).direction,'outgoing');assert.throws(()=>historicalCandidateEvent(row,X));}
 for(const [t,to] of [[P,X],[G,O],[V,X]])assert.ok(!optionCandidate(candidate(t,to).event));
 const row=candidate();row.event._direction='in';assert.ok(!optionCandidate(row.event));
});
test('exact canonical option and repayment proofs, no wallet cash, no inferred type or unmatched repayment',()=>{
 const z=proof();assert.equal(z.status,'verified');assert.deepEqual(z.openings.map(o=>o.rawType),['5','4']);assert.equal(z.openings[0].burnRaw,String(unit+1n));assert.ok(z.openings.every(o=>o.walletCreditRaw==='0'));
 const a=rp();assert.equal(a.repayments[0].paidRaw,String(120n*unit));
 const bad=opening();bad.receipt.logs[1].data=topic(1);assert.equal(optionProof(W,historicalCandidateEvent(candidate(),W),bad).status,'unresolved');
 const no=opening();no.receipt.logs=[no.receipt.logs[0]];assert.equal(optionProof(W,historicalCandidateEvent(candidate(),W),no).status,'not_option');
 const missing=opening();missing.blockTimestamp=null;assert.throws(()=>optionProof(W,historicalCandidateEvent(candidate(),W),missing));
 const r=repay();r.receipt.logs[0].topics[2]=topic(X);assert.throws(()=>optionRepayReceipt(W,R,r.receipt));
});
test('manual server mode selects only options in existing queue and finishes through same receipt RPC',async()=>{
 const calls=[];const sb={rpc:async(name,params)=>{calls.push({name,params});return {data:name.endsWith('lease_10110')?[candidate()]:true,error:null}}};
 const result=await replayOneHistoricalCandidate({sb,leaseId:L,optionsOnly:true,requireIndependentReceipt:true,resolveWallet:async()=>({userId:U,walletId:I,wallet:W,ciphertext:'encrypted'}),
 verifyReceipt:async()=>({receiptVerified:true,classificationVerified:false,transferLogsMatched:1,claimReceiptSource1097:'nodereal-bsc-canonical-block',claimReceiptBlockHash1097:B,optionProof10110:proof()})});
 assert.equal(result.status,'cached_candidate_replayed');assert.equal(result.proven,0);assert.equal(calls.length,2);assert.equal(calls[0].name,'wallettracking_tln_claim_history_lease_10110');assert.equal(calls[0].params.p_options_only,true);assert.equal(calls[1].name,'wallettracking_tln_claim_history_finish_1097');
});
function service({foreign=false,corrupt=false}={}){
 const calls=[];const s={from(){const q={select:()=>q,eq:(...x)=>{calls.push(x);return q},maybeSingle:async()=>({data:{id:I,user_id:foreign?L:U,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'encrypted'}})};return q;},
 rpc:async(n,p)=>{calls.push([n,p]);return {data:{user_id:U,wallet_id:I,wallet:W,historyComplete:false,candidates:3,reviewed:2,proofs:[corrupt?{...proof(),wallet:X}:proof(),rp()]}}}};
 return {service:s,userId:U,walletId:I,decryptAddress:async()=>W,calls};
}
test('own wallet read only and foreign proof rejected',async()=>{
 const own=service(),r=await readOwnTlnOptions(own);assert.equal(r.code,200);assert.equal(r.data.proofs.length,2);assert.equal(r.data.reviewed,2);assert.equal(own.calls.length,3);assert.equal(own.calls[2][1].p_ciphertext,'encrypted');
 const foreign=service({foreign:true});assert.equal((await readOwnTlnOptions(foreign)).code,404);assert.equal(foreign.calls.length,2);
 assert.equal((await readOwnTlnOptions(service({corrupt:true}))).code,503);
});
test('browser uses shared parser and stored scope, never RPC; filter/login change rejects stale results',async()=>{
 const file=new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),src=fs.readFileSync(file,'utf8'),shared=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs',import.meta.url),'utf8').split('\nexport {')[0];
 assert.equal(src.split('// BEGIN generated Options core (option-receipt-10110.mjs)\n')[1].split('// END generated Options core')[0],shared);
 const window={},document={getElementById:()=>null};vm.runInNewContext(src,{window,document,console});
 let scope={key:'one',userId:U,wallets:[{walletId:I,wallet:W}],invalid:[]};let wait=null,n=0;
 const payload={ok:true,action:'tln_options_read_10110',...(await readOwnTlnOptions(service())).data};
 const never=()=>{throw Error('no external RPC')};
 const e=window.TLNVOWLoanEngine.create({ethers:{id:()=>TR,formatUnits:x=>String(Number(x)/1e18)},norm:x=>String(x||'').toLowerCase(),rpc:never,alchemy:never,tokenMeta:never,getOptionsScope:()=>scope,loadOptions:async()=>{n++;return wait?await wait:payload}});
 await e.discover();assert.equal(n,1);assert.equal(e.getRows().length,2);assert.equal(e.getRows().find(r=>r.eventId===1).repaymentTx,R);assert.equal(e.getRows().find(r=>r.eventId===2).repaymentDate,null);
 let resolve;wait=new Promise(r=>resolve=r);const first=e.discover();scope={key:'two',userId:L,wallets:[],invalid:[]};await e.discover();resolve(payload);await first;assert.equal(e.getRows().length,0);
});

test('three existing historical reference receipts distinguish actual Extended and Rebound event types',()=>{
 const f=JSON.parse(fs.readFileSync(new URL('./fixtures/tln-reference-receipts-20261217.json',import.meta.url),'utf8'));
 for(const [key,ids,types] of [['gold_1',['32209'],['5']],['gold_rebound',['21113','21114'],['4','4']],['gold_3',['28586'],['5']]]){
  const {tx,receipt}=f[key],w=tx.from.toLowerCase();
  const p=optionProof(w,{hash:tx.hash,block:Number(BigInt(tx.blockNumber)),from:w,to:Z,token:G,direction:'outgoing'},{receipt,blockHash:B,blockTimestamp:date});
  assert.equal(p.status,'verified');assert.deepEqual(p.openings.map(o=>o.creditId),ids);assert.deepEqual(p.openings.map(o=>o.rawType),types);
  assert.ok(p.openings.every(o=>o.walletCreditRaw==='0'));
 }
});

// 10.111: exact amount and sequence from the three canonical production-history
// receipts verified on 24.12.2026 (wallet/hash anonymised; no hard-coded wallet selector).
const FUND='0x28f21ab6bfe5267031f4c540f8db085e26dca031',FEE='0xeed7a67c139bbdd58f2b9b1354ac366b419985ea',FE='0x8c773b6000b20307e3da5e144d9c730c4a79fb1512bfa18cfee722a332b0dc94';
const fixtures111=[[1433,2970,5940,1,1069200000000000000000n,314],[5855,470,940,1,169200000000000000000n,333],[10991,4000,1000,2,0n,289]];
function funded([id,burn,credit,type,fee,i]){
 const logs=[trans(i,P,W,Z,BigInt(burn)*unit),trans(i+1,V,FUND,O,BigInt(credit)*unit),log(i+2,FUND,[FE],[O,BigInt(credit)*unit,W].map(word).join(''))];
 if(fee)logs.push(trans(i+3,V,W,FEE,fee));
 logs.push(open(i+(fee?4:3),id,BigInt(credit)*unit,type));
 return {tx:{from:W,to:O,input:"0x281e9649"+word(BigInt(credit)*unit)+word(type)},receipt:{...base,from:W,to:O,logs},blockHash:B,blockTimestamp:date};
}
function fundedProof(f){return optionProof(W,historicalCandidateEvent(candidate(P),W),f);}
test('three actual log patterns: distinct transfer route, exact type and separate 18% outflow',()=>{
 let sum=0n,fees=0n;
 for(const entry of fixtures111){
  const p=fundedProof(funded(entry)),[id,burn,credit,type,fee]=entry;
  assert.equal(p.status,'verified');assert.equal(p.parserVersion,'10111');assert.equal(p.openings.length,1);
  const [o]=p.openings;assert.equal(o.creditId,String(id));assert.equal(o.rawType,String(type));assert.equal(o.burnRaw,String(BigInt(burn)*unit));
  assert.equal(o.mintRaw,'0');assert.equal(o.mintLogIndex,null);assert.equal(o.contractTransferRaw,String(BigInt(credit)*unit));
  assert.equal(o.walletCreditRaw,'0');assert.equal(o.upfrontFeeRaw,String(fee));assert.equal(o.walletDebitRaw,String(fee));sum+=BigInt(o.contractTransferRaw);fees+=BigInt(o.upfrontFeeRaw);
 }
 assert.equal(sum,7880n*unit);assert.equal(fees,1238400000000000000000n);
});
test('contract-transfer lookalikes rejected: wrong sender, beneficiary, amount, order, fee, wallet, type or duplicate',()=>{
 for(const mutate of [
  r=>r.logs[1].topics[1]=topic(X),
  r=>r.logs[2].data='0x'+[O,5940n*unit,X].map(word).join(''),
  r=>r.logs[2].data='0x'+[O,5941n*unit,W].map(word).join(''),
  r=>r.logs[2].logIndex='0x1',
  r=>r.logs[3].data=topic(1),
  r=>r.logs[3].topics[2]=topic(X),
  r=>r.logs.splice(3,1),
  r=>r.from=X,
  r=>r.to=X,
  r=>r.logs[4].data='0x'+[1433,5940n*unit,2].map(word).join(''),
  r=>r.logs.unshift({...r.logs[1],logIndex:'0x1'}),
 ]){
  const f=funded(fixtures111[0]);mutate(f.receipt);assert.equal(fundedProof(f).status,'unresolved');
 }
});
test('API and browser retain new funding fields, actual amounts and no false Mint; corrupt proof rejected',async()=>{
 const f=fundedProof(funded(fixtures111[0])),own=service();
 own.service.rpc=async()=>({data:{user_id:U,wallet_id:I,wallet:W,historyComplete:false,candidates:1,reviewed:1,proofs:[f]}});
 const r=await readOwnTlnOptions(own);assert.equal(r.code,200);assert.equal(r.data.proofs[0].openings[0].contractTransferRaw,String(5940n*unit));
 const src=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),'utf8'),window={},document={getElementById:()=>null};
 vm.runInNewContext(src,{window,document,console});
 const never=()=>{throw Error('no RPC')};
 const e=window.TLNVOWLoanEngine.create({ethers:{id:()=>TR,formatUnits:x=>String(Number(x)/1e18)},norm:x=>String(x||'').toLowerCase(),rpc:never,alchemy:never,tokenMeta:never,
  getOptionsScope:()=>({key:'one',userId:U,wallets:[{walletId:I,wallet:W}],invalid:[]}),loadOptions:async()=>({ok:true,action:'tln_options_read_10110',...r.data})});
 await e.discover();const [row]=e.getRows();assert.equal(row.grossMintVusd,0);assert.equal(row.contractTransferVusd,5940);assert.equal(row.netVusdToWallet,0);assert.equal(row.principal,5940);assert.equal(row.interest,1069.2);assert.match(row.interestModel,/Belegt/);
 f.openings[0].upfrontFeeRaw='1';assert.equal((await readOwnTlnOptions(own)).code,503);
});

// 10.112: existing anonymised reference receipts plus seven real anonymised
// log patterns (call envelope recreated for the fixture, not used as a live proof).
import {optionExtendedProof,validOptionExtended} from '../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs';
const EXPROC='0x68e8e7d410997d3febcaab59f0ada250ca86c40f',EXREC='0x630a51ba757775a480a955c75638eb814fe77be3';
const exDate='2026-09-06T08:00:00.000Z';
const exRef=key=>{
 const f=JSON.parse(fs.readFileSync(new URL('./fixtures/tln-reference-receipts-20261217.json',import.meta.url),'utf8'))[key];
 return {tx:f.tx,receipt:{...f.receipt,from:f.tx.from,to:f.tx.to},blockHash:B,blockTimestamp:exDate};
};
const exProof=f=>optionProof(f.tx.from,{hash:f.receipt.transactionHash,block:Number(BigInt(f.receipt.blockNumber)),from:f.tx.from,to:Z,token:G,direction:'outgoing'},f);
const exLegacy=()=>JSON.parse(fs.readFileSync(new URL('./fixtures/tln-extended-legacy-10112.json',import.meta.url),'utf8')).map((r,i)=>({
 ...r,pair:{tx:{from:W,to:EXPROC,input:'0xe669c73d'+word(EXREC)},receipt:{...base,from:W,to:EXPROC,logs:r.logs.map(l=>log(l.index,l.contract,l.topics,l.data.slice(2)))},blockHash:B,blockTimestamp:exDate}
}));
test('Extended: exact Options and both Legacy recipient paths; all seven historical log variants',()=>{
 const core=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs',import.meta.url),'utf8');
 const api=fs.readFileSync(new URL('../supabase/functions/wallet-private/tln-options-read-10110.mjs',import.meta.url),'utf8');
 assert.equal(api.split('// BEGIN generated Extended validator\n')[1].split('// END generated Extended validator')[0],core.slice(core.indexOf('const extRaw='),core.indexOf('function optionExtendedProof')));
 for(const [key,oldId,newId,contract] of [['gold_1','3173','32209',FUND],['gold_3','1433','28586',O]]){
   const f=exRef(key),p=exProof(f),e=optionExtendedProof(p,f);
   assert.equal(e.status,'verified');assert.equal(e.links[0].oldId,oldId);assert.equal(e.links[0].newId,newId);assert.equal(e.links[0].oldContract,contract);assert.ok(validOptionExtended(p,e));
 }
 for(const {pair,expectedId,oldId} of exLegacy()){
   const p=exProof(pair),e=optionExtendedProof(p,pair);
   assert.equal(e.status,'verified');assert.equal(e.links[0].newId,expectedId);assert.equal(e.links[0].oldId,oldId);assert.equal(e.links[0].oldCollateralRecipient,EXREC);
   assert.equal(p.repayments.length,0);assert.ok(validOptionExtended(p,e));
 }
});
test('Extended rejects mismatched event recipient, amount, owner, chronology, input, extra transfers and scope',()=>{
 const mutations=[
   f=>f.receipt.logs[0].topics[2]=topic(X),
   f=>f.receipt.logs[0].data=topic(1),
   f=>f.receipt.logs[1].data='0x'+word(X)+f.receipt.logs[1].data.slice(66),
   f=>f.receipt.logs[0].logIndex='0x10000',
   f=>f.tx.input='0xe669c73d',
   f=>f.receipt.logs.push({...f.receipt.logs[0],logIndex:'0xfff'}),
   f=>f.tx.from=X,
 ];
 for(const mutate of mutations){
   const {pair}=exLegacy()[0];mutate(pair);
   const p=exProof(pair);if(p.status==='verified'){const e=optionExtendedProof(p,pair);assert.ok(e===null||e.status==='unresolved');}
 }
 const f=exRef('gold_3'),p=exProof(f),e=optionExtendedProof(p,f);
 assert.equal(validOptionExtended(p,{...e,wallet:X}),false);
 assert.equal(validOptionExtended(p,{...e,links:[{...e.links[0],newAmountRaw:'1'}]}),false);
});
test('Extended: API and browser link only exact Options predecessor, never Legacy ID collision or repayment',async()=>{
 const old=fundedProof(funded(fixtures111[0])),f=exRef('gold_3'),p=exProof(f),ex=optionExtendedProof(p,f);
 const oldLegacyCollision={...old,tx:R,openings:[{...old.openings[0],creditId:'3173'}]};
 const legacy=exRef('gold_1'),lp=exProof(legacy),le=optionExtendedProof(lp,legacy);
 const proofs=[old,oldLegacyCollision,{...p,extended10112:ex},{...lp,extended10112:le}];
 const own=service();own.service.rpc=async()=>({data:{user_id:U,wallet_id:I,wallet:W,historyComplete:false,candidates:4,reviewed:4,proofs}});
 const response=await readOwnTlnOptions(own);assert.equal(response.code,200);
 const src=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),'utf8'),window={},document={getElementById:()=>null};
 vm.runInNewContext(src,{window,document,console});
 const never=()=>{throw Error('no RPC')};
 const engine=window.TLNVOWLoanEngine.create({ethers:{id:()=>TR,formatUnits:x=>String(Number(x)/1e18)},norm:x=>String(x||'').toLowerCase(),rpc:never,alchemy:never,tokenMeta:never,
  getOptionsScope:()=>({key:'one',userId:U,wallets:[{walletId:I,wallet:W}],invalid:[]}),loadOptions:async()=>({ok:true,action:'tln_options_read_10110',...response.data})});
 await engine.discover();const rows=engine.getRows(),o=rows.find(r=>r.eventId===1433),n=rows.find(r=>r.eventId===28586),collision=rows.find(r=>r.eventId===3173);
 assert.equal(rows.length,4);assert.equal(o.replacedByPositionId,28586);assert.equal(o.repayment,null);assert.equal(o.repaymentDate,null);assert.equal(o.interest,1069.2);
 assert.equal(n.replacesPositionId,1433);assert.equal(n.interest,null);assert.equal(n.repayment,null);assert.equal(n.principal,5940);
 assert.equal(collision.replacedByPositionId,null);assert.equal(rows.find(r=>r.eventId===32209).replacesContract,FUND);
 proofs[2].extended10112={...ex,block:1};assert.equal((await readOwnTlnOptions(own)).code,503);
});
