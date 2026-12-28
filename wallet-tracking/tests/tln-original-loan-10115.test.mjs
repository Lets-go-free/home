import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {optionProof,validLegacyOpening} from '../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs';
import {readOwnTlnOptions} from '../supabase/functions/wallet-private/tln-options-read-10110.mjs';
// Exact event words, contract addresses and log ordering from the user-verified
// historical Original Loan #1489; wallet / tx / block hashes anonymised.
const W='0x'+'1'.repeat(40),Z='0x'+'0'.repeat(40),H='0x'+'3'.repeat(64),B='0x'+'4'.repeat(64),X='0x'+'2'.repeat(40);
const FUND='0x28f21ab6bfe5267031f4c540f8db085e26dca031',P='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',V='0x9c23942ca2c35e06d1d20747f33705983a18d2ab',C='0xf585b5b4f22816baf7629aea55b701662630397b';
const A='0x630a51ba757775a480a955c75638eb814fe77be3',T='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',E='0x346e09a2b7929eb0ce0dcb6e25d2e323cfdd4f35e61323a6ae6a1e9a18e066be';
const nominal=1185000000000000000000n,paid=971700000000000000000n,collateral=10533333333333333333333n;
const word=v=>BigInt(v).toString(16).padStart(64,'0'),topic=v=>'0x'+word(v),blockNumber='0x2a4c3d4',block=Number(BigInt(blockNumber)),date=new Date(Number(0x6745f5e0)*1000).toISOString();
const base={transactionHash:H,blockHash:B,blockNumber,removed:false},log=(i,address,topics,data)=>({...base,address,topics,data:'0x'+data,logIndex:'0x'+i.toString(16)});
const transfer=(i,token,from,to,raw)=>log(i,token,[T,topic(from),topic(to)],word(raw));
const candidate={hash:H,block,from:W,to:Z,token:P,direction:'outgoing'};
function pair(){return {blockHash:B,blockTimestamp:date,tx:{hash:H,from:W,to:FUND,blockNumber,blockHash:B,value:'0x0',input:'0x66dfbfb4'+word(nominal)+word(A)},receipt:{...base,from:W,to:FUND,status:'0x1',logs:[transfer(0x87,P,W,Z,nominal),transfer(0x88,C,W,FUND,collateral),transfer(0x89,V,FUND,W,paid),log(0x8a,FUND,[E,topic(W),topic(A)],[1489,paid,collateral].map(word).join(''))]}};}
const proof=()=>optionProof(W,candidate,pair());
test('Original opening: exact raw receipt, payout not mint, no repayment',()=>{
 const p=proof();assert.equal(p.status,'verified');assert.equal(p.parserVersion,'10115');assert.equal(p.repayments.length,0);
 const o=p.openings[0];assert.ok(validLegacyOpening(o));assert.equal(o.creditId,'1489');assert.equal(o.raw,String(nominal));assert.equal(o.legacyCollateralRaw,String(collateral));assert.equal(o.legacyWalletTransferRaw,String(paid));assert.equal(o.legacyWithheldRaw,'213300000000000000000');assert.equal(o.mintRaw,'0');
});
test('Reject altered logs, scope, amount or missing evidence',()=>{
 for(const mutate of [
 p=>p.receipt.logs.pop(),p=>p.receipt.logs.reverse(),p=>p.receipt.logs[2].topics[1]=topic(Z),p=>p.receipt.logs[2].topics[2]=topic(X),
 p=>p.receipt.logs[2].data=topic(paid+1n),p=>p.receipt.logs[1].data=topic(collateral+1n),p=>p.receipt.logs[3].topics[2]=topic(X),
 p=>p.receipt.logs[1].blockHash=H,p=>p.receipt.logs[0].removed=true,p=>p.receipt.logs[0].transactionHash=B,
 p=>p.tx.input='0x66dfbfb4'+word(nominal+1n)+word(A),p=>p.tx.hash=B,p=>p.receipt.from=X,p=>p.tx.value='0x1',
 p=>p.receipt.logs[1].logIndex=p.receipt.logs[0].logIndex
 ]){const f=pair();mutate(f);assert.equal(optionProof(W,candidate,f).status,'unresolved');}
 assert.equal(validLegacyOpening({...proof().openings[0],legacyWithheldRaw:'1'}),false);
});
const U='00000000-0000-4000-8000-000000000001',I='00000000-0000-4000-8000-000000000002';
function service(p){return {userId:U,walletId:I,decryptAddress:async()=>W,service:{from(){const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:{id:I,user_id:U,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'encrypted'}})};return q;},rpc:async()=>({data:{user_id:U,wallet_id:I,wallet:W,historyComplete:false,candidates:1,reviewed:1,proofs:[p]}})}}}
test('API projects validated original raw evidence, rejects altered payout or foreign wallet',async()=>{
 const p=proof(),r=await readOwnTlnOptions(service(p));assert.equal(r.code,200);assert.equal(r.data.proofs[0].openings[0].legacyCollateralRaw,String(collateral));
 assert.equal((await readOwnTlnOptions(service({...p,wallet:X}))).code,503);
 assert.equal((await readOwnTlnOptions(service({...p,openings:[{...p.openings[0],legacyWalletTransferRaw:'1'}]}))).code,503);
});
test('Browser reads Original Loan without chain calls; exact transfer and no repayment date',async()=>{
 const p=proof(),r=await readOwnTlnOptions(service(p));
 const src=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),'utf8'),window={},document={getElementById:()=>null};vm.runInNewContext(src,{window,document,console});
 const never=()=>{throw Error('no external RPC')};
 const e=window.TLNVOWLoanEngine.create({ethers:{id:()=>T,formatUnits:x=>String(Number(x)/1e18)},norm:x=>String(x||'').toLowerCase(),rpc:never,alchemy:never,tokenMeta:never,getOptionsScope:()=>({key:'one',userId:U,wallets:[{walletId:I,wallet:W}],invalid:[]}),loadOptions:async()=>({ok:true,action:'tln_options_read_10110',...r.data})});
 await e.discover();const rows=e.getRows();assert.equal(rows.length,1);const row=rows[0];assert.equal(row.eventId,1489);assert.equal(row.principal,1185);assert.equal(row.netVusdToWallet,971.7);assert.equal(row.repaymentDate,null);assert.equal(row.grossMintVusd,0);assert.equal(row.interest,213.3);
});
