import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {optionProof,validLegacyOpening} from '../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs';
import {readOwnTlnOptions} from '../supabase/functions/wallet-private/tln-options-read-10110.mjs';
const rows=JSON.parse(fs.readFileSync(new URL('./fixtures/tln-original-native-10116.json',import.meta.url),'utf8'));
const expected=['5722','4919','5002','5239','4813','4741','4373'];
const W='0x'+'1'.repeat(40),Z='0x'+'0'.repeat(40),U='00000000-0000-4000-8000-000000000001',I='00000000-0000-4000-8000-000000000002';
function pair(t){
 const tx=structuredClone(t.transaction),logs=structuredClone(t.logs);
 return {tx,receipt:{from:tx.from,to:tx.to,transactionHash:tx.hash,blockNumber:tx.blockNumber,blockHash:tx.blockHash,status:'0x1',logs},
 blockHash:tx.blockHash,blockTimestamp:new Date(Number(BigInt(logs[0].blockTimestamp))*1000).toISOString()};
}
function parse(p){return optionProof(W,{hash:p.tx.hash,block:Number(BigInt(p.tx.blockNumber)),from:W,to:Z,token:'0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',direction:'outgoing'},p);}
test('seven real native-value variants: distinct IDs, full transfer evidence, exact 0.001 BNB value, no mint or repayment',()=>{
 const proofs=rows.map(t=>parse(pair(t)));
 assert.deepEqual(proofs.map(p=>p.openings[0]?.creditId),expected);
 for(const p of proofs){assert.equal(p.status,'verified');assert.equal(p.parserVersion,'10116');assert.equal(p.repayments.length,0);
 const o=p.openings[0];assert.equal(o.legacyNativeValueRaw,'1000000000000000');assert.equal(o.mintRaw,'0');assert.ok(validLegacyOpening(o));}
 assert.equal(proofs.reduce((s,p)=>s+BigInt(p.openings[0].raw),0n),3570000000000000000000n);
});
test('unknown native values, corrupt transfer or mismatched indexed address remain unresolved',()=>{
 for(const mutation of [p=>p.tx.value='0x1',p=>p.tx.value='0x38d7ea4c68001',p=>p.receipt.logs[2].data='0x'+'0'.repeat(64),p=>p.receipt.logs[3].topics[2]='0x'+'f'.repeat(64)]){
 const p=pair(rows[0]);mutation(p);assert.equal(parse(p).status,'unresolved');}
});
function service(p){return {userId:U,walletId:I,decryptAddress:async()=>W,service:{from(){const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:{id:I,user_id:U,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'encrypted'}})};return q;},rpc:async()=>({data:{user_id:U,wallet_id:I,wallet:W,historyComplete:false,candidates:1,reviewed:1,proofs:[p]}})}}}
test('API native evidence must match parser version; old proof remains compatible',async()=>{
 const p=parse(pair(rows[0])),result=await readOwnTlnOptions(service(p));assert.equal(result.code,200);assert.equal(result.data.proofs[0].openings[0].legacyNativeValueRaw,'1000000000000000');
 assert.equal((await readOwnTlnOptions(service({...p,parserVersion:'10115'}))).code,503);
 assert.equal((await readOwnTlnOptions(service({...p,openings:[{...p.openings[0],legacyNativeValueRaw:'1'}]}))).code,503);
});

test('browser projects native transaction value separately from vUSD interest and repayment',async()=>{
 const p=parse(pair(rows[0])),r=await readOwnTlnOptions(service(p));
 const src=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url),'utf8'),window={},document={getElementById:()=>null};vm.runInNewContext(src,{window,document,console});
 const never=()=>{throw Error('no external RPC')};
 const e=window.TLNVOWLoanEngine.create({ethers:{id:()=>rows[0].logs[0].topics[0],formatUnits:x=>String(Number(x)/1e18)},norm:x=>String(x||'').toLowerCase(),rpc:never,alchemy:never,tokenMeta:never,getOptionsScope:()=>({key:'one',userId:U,wallets:[{walletId:I,wallet:W}],invalid:[]}),loadOptions:async()=>({ok:true,action:'tln_options_read_10110',...r.data})});
 await e.discover();const [row]=e.getRows();assert.equal(row.eventId,5722);assert.equal(row.interest,180);assert.equal(row.netVusdToWallet,820);assert.equal(row.repaymentDate,null);assert.match(row.interestModel,/0.001 BNB/);assert.equal(row.openingProof.legacyInputAddress,'0x29280091fa7f3abe4739ad5f1f7c5287feaf7736');
});
