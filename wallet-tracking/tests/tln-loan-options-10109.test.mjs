import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const document={getElementById:()=>null},window={};
vm.runInNewContext(fs.readFileSync(new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),'utf8'),{window,document,console});
const core=window.TLNVOWLoanEngine;
const wallet='0x'+'11'.repeat(20),foreign='0x'+'44'.repeat(20),zero='0x'+'0'.repeat(40),hash='0x'+'22'.repeat(32),repayHash='0x'+'33'.repeat(32);
const opt='0x82bf5fd4f64b8d9f3509723613abe1a6ae287bbd',gold='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',plus='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',vusd='0x9c23942ca2c35e06d1d20747f33705983a18d2ab';
const legacy='0xf343195dfe90059ed9124620ac6f274e48788881';
const transfer='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',open='0x10cebb184e9ed518f9b6155f4844e0b5057695ca0ad20470253cab1ea916de2c';
const repay='0x'+'ab'.repeat(32); // synthetic topic in isolated engine adapter
const unit=10n**18n,hex=n=>'0x'+BigInt(n).toString(16),word=n=>BigInt(n).toString(16).padStart(64,'0'),addr=a=>'0x'+word(a);
const base={blockNumber:'0x100',transactionHash:hash,removed:false};
const t=(i,token,from,to,raw)=>({...base,address:token,topics:[transfer,addr(from),addr(to)],data:'0x'+word(raw),logIndex:hex(i)});
const event=(i,id,raw,type,who=wallet)=>({...base,address:opt,topics:[open,addr(who)],data:'0x'+[id,raw,type].map(word).join(''),logIndex:hex(i)});
function fixture(){
 const logs=[t(1,gold,wallet,zero,1n*unit+1n),t(2,vusd,zero,opt,150n*unit+150n),event(3,51,150n*unit+150n,5),
 t(4,gold,wallet,zero,2n*unit),t(5,vusd,zero,opt,300n*unit),event(6,52,300n*unit,4)];
 return {...base,from:wallet,to:opt,status:'0x1',logs};
}
test('individual burn and mint, two credit IDs, raw precision and zero wallet payout',()=>{
 const rows=core.optionReceipt(wallet,hash,fixture());
 assert.equal(rows.length,2);assert.equal(rows[0].creditId,'51');assert.equal(rows[1].creditId,'52');
 assert.equal(rows[0].burnRaw,String(unit+1n));assert.equal(rows[1].mintRaw,String(300n*unit));
 assert.equal(rows[0].walletCreditRaw,'0');assert.equal(rows[1].walletCreditRaw,'0');
 assert.equal(rows[0].rawType,'5');assert.equal(rows[1].rawType,'4');
});
test('wrong amount, duplicate identity, wrong scope, old collateral and unmatched gold rejected',()=>{
 for(const change of [r=>r.logs[1].data='0x'+word(1),r=>r.logs[5].data=r.logs[2].data,r=>r.logs[1].transactionHash=repayHash,r=>r.logs[3].removed=true,r=>r.logs.splice(1,1),r=>r.logs[1].topics[2]=addr(foreign)]){
  const r=fixture();change(r);assert.throws(()=>core.optionReceipt(wallet,hash,r));
 }
 let r=fixture();r.to=legacy;assert.equal(core.optionReceipt(wallet,hash,r).length,0);
 r=fixture();r.logs=r.logs.filter(l=>l.topics[0]===transfer);assert.equal(core.optionReceipt(wallet,hash,r).length,0);
 assert.equal(core.optionReceipt(foreign,hash,fixture()).length,0);
});
test('single older upfront option with actual 82% mint, direct wallet payout separated',()=>{
 const r=fixture();r.logs=[t(1,plus,wallet,zero,100n*unit),t(2,vusd,zero,wallet,82n*unit),event(3,53,100n*unit,1)];
 const [row]=core.optionReceipt(wallet,hash,r);assert.equal(row.raw,String(100n*unit));assert.equal(row.mintRaw,String(82n*unit));assert.equal(row.walletCreditRaw,String(82n*unit));
});
test('cache upgrade, overlapping discoveries, exact repayment and independent Rebound',async()=>{
 const date='2026-02-01T12:00:00Z';
 const opening={hash,from:wallet,rawContract:{address:gold},metadata:{blockTimestamp:date}};
 const rt={hash:repayHash,from:wallet,to:opt,rawContract:{address:vusd},metadata:{blockTimestamp:'2026-02-02T12:00:00Z'}};
 const re=[t(1,vusd,wallet,opt,155n*unit),{...event(2,51,150n*unit+150n,0),topics:[repay,addr(wallet)]},t(3,vusd,wallet,opt,300n*unit),{...event(4,52,300n*unit,0),topics:[repay,addr(wallet)]}].map(l=>({...l,transactionHash:repayHash}));
 let stored={schemaVersion:3,rows:[{tx:hash,date,eventId:52}],lastOpeningBlock:256,lastLifecycleBlock:256};
 let saves=0,receiptReads=0;
 const engine=core.create({ethers:{id:s=>s.startsWith('LoanRepay')?repay:transfer,formatUnits:n=>String(Number(n)/1e18)},norm:a=>String(a||'').toLowerCase(),
  rpc:async(method,args)=>{if(method==='eth_blockNumber')return '0x101';if(method==='eth_getTransactionReceipt'){receiptReads++;return args[0]===hash?fixture():{...base,transactionHash:repayHash,status:'0x1',logs:re}};throw Error(method)},
  alchemy:async(_,args)=>({transfers:args[0].contractAddresses.includes(gold)?[opening,opening]:[rt,rt]}),
  tokenMeta:async()=>({}),getWallets:()=>[{evm_address:wallet}],
  loadCache:async(w,k,v)=>v.includes('v4')?(stored.schemaVersion===4?stored:null):stored.schemaVersion===3?stored:null,
  saveCache:async(w,k,v,payload)=>{assert.ok(v.includes('v4'));stored=payload;saves++;return true},log:m=>{throw Error(m)}
 });
 await engine.discover();
 const rows=engine.getRows();assert.equal(rows.length,2);assert.equal(stored.schemaVersion,4);assert.equal(saves,1);
 const a=rows.find(x=>x.eventId===51),b=rows.find(x=>x.eventId===52);
 assert.equal(a.repaymentTx,repayHash);assert.equal(a.repaymentProof.paidRaw,String(155n*unit));assert.equal(b.repaymentDate,null);assert.equal(b.principal,null);
 await engine.discover();assert.equal(engine.getRows().length,2);assert.equal(saves,2);assert.equal(receiptReads,2);
 assert.equal(engine.getRows().find(x=>x.eventId===51).repaymentTx,repayHash);
 const conflict={...a,tx:repayHash};assert.throws(()=>core.mergeOptionRows([a],[conflict]));
});
