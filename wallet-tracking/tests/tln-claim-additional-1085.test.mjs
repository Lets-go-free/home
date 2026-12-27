import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {classifyAdditionalClaim,valueProvenClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
const ctx={};vm.runInNewContext(fs.readFileSync(new URL('../js/tln-reward-verification-core.js',import.meta.url),'utf8'),ctx);
const core=ctx.WT_TLN_REWARD_VERIFICATION_CORE;
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',X='0x3dda9ea88136ecede768cd374a2af37219da55e7',VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab',VOW='0xf585b5b4f22816baf7629aea55b701662630397b',PAYER='0x586905514a093a6573a1fc4abb0e3d385afc4e15';
const W='0x'+'1'.repeat(40),C='0x'+'2'.repeat(40),ZERO='0x'+'0'.repeat(40),HASH='0x'+'3'.repeat(64),STAKE='0x'+'4'.repeat(64),BLOCK='0x29d2cd1',TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const word=n=>BigInt(n).toString(16).padStart(64,'0'),topic=a=>'0x'+a.slice(2).padStart(64,'0');
function fixture(redemption=false,amount=2612n*10n**18n){
 const to=redemption?PAYER:C,input=redemption?'0x236e06f6'+word(X)+word(amount)+word(0):core.keccakSelector('claim()');
 const log=(token,from,to,raw,i)=>({address:token,topics:[TRANSFER,topic(from),topic(to)],data:'0x'+word(raw),logIndex:'0x'+i.toString(16),transactionHash:HASH,blockNumber:BLOCK,removed:false});
 const logs=redemption?[log(X,W,ZERO,amount,75),log(VS,PAYER,W,amount,76),{...log(X,W,ZERO,amount,77),address:PAYER,topics:['0x405426d39d8e779e767431271111e0c0410a44f0775f32656a11194427cfbeeb',topic(X),topic(W)],data:'0x'+word(amount)+word(amount)}]:[log(PLUS,C,W,amount,1)];
 return {wallet:W,core,lots:[{stakeTx:STAKE,staking:{contract_address:C}}],stakingContracts:[C],tx:{hash:HASH,from:W,to,blockNumber:BLOCK,input,value:'0x0'},receipt:{transactionHash:HASH,blockNumber:BLOCK,status:'0x1',gasUsed:'0x5208',effectiveGasPrice:'0x3b9aca00',logs},receiptEvidence:{receiptVerified:true,knownBridge:false,lifecycleLotMatches:0,transactionSender:W,calledContract:to,selector:input.slice(0,10),transfers:logs.map(l=>({token:l.address,from:'0x'+l.topics[1].slice(-40),to:'0x'+l.topics[2].slice(-40),amountRaw:l.data,logIndex:Number(BigInt(l.logIndex))}))}};
}
test('TLN+ direct claim uses actual unchanged shared proof core',()=>{const r=classifyAdditionalClaim(fixture());assert.equal(r.status,'proven');assert.equal(r.kind,'tln_plus_direct_staking_claim');assert.equal(r.proof.lotStakeTx,STAKE);assert.equal(r.reward.raw,'2612000000000000000000');assert.equal(r.fees.length,0)});
for(const [name,modify] of [
 ['unregistered staking contract',f=>f.stakingContracts=[]],['unknown selector',f=>{f.tx.input='0x12345678';f.receiptEvidence.selector=f.tx.input}],['ambiguous lot',f=>f.lots.push({...f.lots[0]})],['known lifecycle',f=>f.receiptEvidence.lifecycleLotMatches=1],['unverified receipt evidence',f=>f.receiptEvidence.receiptVerified=false],['mint alone is not direct proof',f=>f.receipt.logs[0].topics[1]=topic(ZERO)],['VOW purchase is not a claim',f=>f.receipt.logs.push({...f.receipt.logs[0],address:VOW,topics:[TRANSFER,topic(W),topic(C)],logIndex:'0x2'})],['native payment',f=>f.tx.value='0x1'],['failed receipt',f=>f.receipt.status='0x0'],['mismatched log index',f=>f.receiptEvidence.transfers[0].logIndex=2],['wrong wallet',f=>f.wallet=C]]){
 test('TLN+ rejects '+name,()=>{const f=fixture();modify(f);assert.equal(classifyAdditionalClaim(f).status,'unverified')});
}
test('TLNx redemption values only received v$, at the redemption block, not burned TLNx',async()=>{for(const raw of [2612n*10n**18n,5n*10n**17n]){const f=fixture(true,raw),r=classifyAdditionalClaim(f);assert.equal(r.status,'proven');assert.equal(r.reward.token,VS);assert.equal(r.reward.raw,raw.toString());assert.equal(r.redeemed.token,X);assert.equal(r.rewardOriginStatus,'not_verified');const requests=[];const v=await valueProvenClaim(r,(token,block)=>{requests.push({token,block});return {price:0.2,block,source:'synthetic',route:'synthetic'}});assert.equal(v.reward.valueUsd,Number(raw)/1e18*0.2);assert.ok(requests.every(x=>x.block===Number(BigInt(BLOCK))&&x.token!==X));}});
for(const [name,modify] of [['different payer',f=>f.receipt.logs[1].topics[1]=topic(C)],['unknown called contract',f=>f.tx.to=C],['unequal payout',f=>f.receipt.logs[1].data='0x'+word(1)],['burn missing',f=>f.receipt.logs.shift()],['additional transfer',f=>f.receipt.logs.push({...f.receipt.logs[0],address:VOW,logIndex:'0x99'})],['wrong block',f=>f.receipt.blockNumber='0x1'],['duplicate log index',f=>f.receipt.logs[1].logIndex=f.receipt.logs[0].logIndex]]){
 test('TLNx rejects '+name,()=>{const f=fixture(true);modify(f);assert.equal(classifyAdditionalClaim(f).status,'unverified')});
}
test('both existing receipt paths pass the trusted staking registry to the additional classifier',()=>{const s=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');assert.match(s,/classifyAdditionalClaim\(\{wallet:address,tx,receipt,core:verificationCore,lots,stakingContracts/);assert.match(s,/item\.events,item\.lots,receiptMemo,stakingContracts\)/);assert.match(s,/events,matchingLots,receiptMemo,stakingContracts\)/)});
