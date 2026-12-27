import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createWalletPriceEngine} from '../supabase/functions/tln-vow-reward-refresh/price-engine.mjs';
import {classifyCaveGoldPayout,reviewClaimPayments,verifiedNativeCallValue,valueProvenClaim,historicalPriceResolver} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
const GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5', VOW='0xf585b5b4f22816baf7629aea55b701662630397b', VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab', USDT='0x55d398326f99059ff775485246999027b3197955';
const CAVE='0x8ab468a067983e617c37f2ee15419395caba73fb', FEE='0x26365f9ad9fe1db32f91686eaa596dafb96f62bc', WALLET='0xcb01cb31e14aac8fdeb811b42c66936ebc05fb08', ZERO='0x'+'0'.repeat(40);
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', PAYOUT='0x36fb6035bb065831067d504e2ed7232779d11cb2c95162622d241d536713a657';
const w=n=>BigInt(n).toString(16).padStart(64,'0');
const a=x=>'0x'+x.slice(2).padStart(64,'0');
// Reconstructed from the user's two public RPC outputs, 16.12.2026.
// 18.12.2026: both actual tx.value fields independently verified as 0.001 BNB.
// The tx envelope contains just the fields consumed by the proof function.
function fixture(i=0){
 const [hash,block,position,gold,fee,idx]=[
 ['0xbf111c5e2754d56b0db4c8047288411917bfcb35dcbe843b488d285e730645d7',139503553,0x1634,'22891263106715706990','12668899905755553056',382],
 ['0x83a852d92be6b37d032491f0817a3a4e76c47fadef1f5a3393724e1cf50d8906',139503673,0x1633,'174060710504433670944','96217296318211118037',679]][i];
 const b='0x'+block.toString(16), common={transactionHash:hash,blockNumber:b,removed:false};
 return {wallet:WALLET,tx:{hash,from:WALLET,to:CAVE,value:'0x38d7ea4c68000',blockNumber:b,input:'0xdb3367ed'+w(position)+w(0)},receipt:{transactionHash:hash,blockNumber:b,status:'0x1',gasUsed:'0x1',effectiveGasPrice:'0x'+BigInt('11296500000000').toString(16),logs:[
 {...common,address:VOW,topics:[TRANSFER,a(WALLET),a(FEE)],data:'0x'+w(fee),logIndex:'0x'+idx.toString(16)},
 {...common,address:GOLD,topics:[TRANSFER,a(ZERO),a(WALLET)],data:'0x'+w(gold),logIndex:'0x'+(idx+1).toString(16)},
 {...common,address:CAVE,topics:[PAYOUT,a(WALLET)],data:'0x'+w(gold)+w(position)+w(0),logIndex:'0x'+(idx+2).toString(16)}]}};
}
// gasUsed/effectiveGasPrice individually not supplied in terminal output;
// the synthetic split above preserves the observed exact product only.
test('both reference payouts retain exact amounts and gas',()=>{for(let i=0;i<2;i++){const f=fixture(i),r=classifyCaveGoldPayout(f);assert.equal(r.status,'proven');assert.equal(r.reward.raw,BigInt(f.receipt.logs[1].data).toString());assert.equal(r.fees[0].raw,BigInt(f.receipt.logs[0].data).toString());assert.equal(r.gas.raw,'11296500000000');assert.equal(r.nativeCallValue.raw,'1000000000000000');assert.equal(reviewClaimPayments({...f,claim:r}).nativeValueRole,'gas_grouped_call_value')}});
for(const [name,mutate] of [
 ['failed receipt',f=>f.receipt.status='0x0'],['other contract',f=>f.tx.to=FEE],['other selector',f=>f.tx.input='0x12345678'+f.tx.input.slice(10)],['missing fee',f=>f.receipt.logs.shift()],['wrong recipient',f=>f.receipt.logs[0].topics[2]=a(CAVE)],['extra burn',f=>f.receipt.logs.push({...f.receipt.logs[1],topics:[TRANSFER,a(WALLET),a(ZERO)],logIndex:'0x999'})],['event amount mismatch',f=>f.receipt.logs[2].data='0x'+w(1)+w(0x1634)+w(0)],['different wallet',f=>f.wallet=FEE],['different block',f=>f.receipt.blockNumber='0x1']]){
 test(name,()=>{const f=fixture();mutate(f);assert.equal(classifyCaveGoldPayout(f).status,'unverified')});
}
const stubEthers={Interface:class{encodeFunctionData(){throw Error('Unexpected RPC in mock test')}}};
const meta=Object.fromEntries([[GOLD,'TLNGOLD'],[VOW,'VOW'],[VS,'v$'],[USDT,'USDT']].map(([address,symbol])=>[address,{address,symbol,decimals:18}]));
function configured(engine){
 const calls=[]; const pools=[['gold-usdt',GOLD,USDT,100,20],['vs-vow',VS,VOW,10000,30000],['vow-usdt',VOW,USDT,10000,1000]];
 engine.configure(()=>({references:()=>({vow:VOW,usdt:USDT}),tokenMeta:async(_,address)=>meta[address],tokenCategory:(_,address)=>address===VS?'voucher_currency':'defi_token',findPair:async(_,x,y)=>pools.find(p=>(p[1]===x&&p[2]===y)||(p[1]===y&&p[2]===x))?.[0]??null,pairState:async(_,address,block)=>{calls.push(block);const p=pools.find(x=>x[0]===address);return {token0:meta[p[1]],token1:meta[p[2]],reserve0:p[3],reserve1:p[4]}}}));return calls;
}
test('existing browser price rules identical in server factory',async()=>{
 const context={window:{},ethers:stubEthers,console};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../js/price-engine.js',import.meta.url),'utf8'),context);
 const browser=context.window.WalletPriceEngine,server=createWalletPriceEngine(stubEthers);const b=configured(browser),s=configured(server);
 for(const token of [GOLD,VOW,VS]){const arg={chain:'bsc',address:token,block:139503553};const x=await browser.getTokenPrice(arg),y=await server.getTokenPrice(arg);assert.equal(x.price,y.price);assert.equal(x.route,y.route)}
 assert.equal((await server.getTokenPrice({chain:'bsc',address:GOLD,block:139503553})).price,0.2);assert.ok(b.length&&s.length&&[...b,...s].every(n=>n===139503553));
});
test('independent factory caches',async()=>{const one=createWalletPriceEngine(stubEthers),two=createWalletPriceEngine(stubEthers);configured(one);configured(two);await one.getTokenPrice({chain:'bsc',address:GOLD,block:139503553});assert.equal(two.stats().tokenPrices,0)});
test('actual fee valued, not theoretical 20%; all prices at claim block',async()=>{const c=classifyCaveGoldPayout(fixture()),v=await valueProvenClaim(c,async(token,block)=>({block,price:token===GOLD?0.2:token===VOW?0.1:500,source:'mock',route:'mock'}));assert.ok(Math.abs(v.feeUsd-1.2668899905755553)<1e-12);assert.ok(v.netUsd<v.netBeforeGas);assert.equal(v.reward.priceBlock,c.block)});
test('missing or wrong-block prices leave net unknown',async()=>{const c=classifyCaveGoldPayout(fixture()),v=await valueProvenClaim(c,async(token,block)=>token===GOLD?{block:block+1,price:1,source:'mock',route:'mock'}:null);assert.equal(v.reward.valueUsd,null);assert.equal(v.netUsd,null)});
test('browser and server factory have identical source body',()=>{const a=fs.readFileSync(new URL('../js/price-engine.js',import.meta.url),'utf8'),b=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/price-engine.mjs',import.meta.url),'utf8');assert.equal(a.split('\nwindow.WalletPriceEngine = createWalletPriceEngine(ethers);')[0],b.split('\nexport { createWalletPriceEngine };')[0])});
test('valuation uses existing price engine with exact claim block',async()=>{
 const engine=createWalletPriceEngine(stubEthers),calls=configured(engine),c=classifyCaveGoldPayout(fixture());
 const v=await valueProvenClaim(c,historicalPriceResolver(engine));
 assert.equal(v.reward.priceUsd,0.2);assert.equal(v.fees[0].priceUsd,0.1);assert.equal(v.gas.valueUsd,null);assert.equal(v.netUsd,null);assert.ok(calls.every(n=>n===c.block));
 assert.equal(await historicalPriceResolver(engine)(GOLD,'latest'),null);
});

test('10.88 Cave zero value still supported; missing, malformed and other values fail closed',()=>{
 for(const x of [undefined,'0x','0x1','0x38d7ea4c68001','0x-1','0x'+'0'.repeat(65)]){
  const f=fixture();f.tx.value=x;assert.equal(classifyCaveGoldPayout(f).status,'unverified');
 }
 const f=fixture();f.tx.value='0x0';const p=classifyCaveGoldPayout(f);
 assert.equal(p.status,'proven');assert.equal(p.nativeCallValue,undefined);
});
test('10.88 both Cave claims retain exact observed BNB and charge it once at claim block',async()=>{
 for(let i=0;i<2;i++){
  const f=fixture(i),p=classifyCaveGoldPayout(f),calls=[];
  const v=await valueProvenClaim(p,async(token,block)=>{
   calls.push({token,block});return {block,price:token===GOLD?0.2:token===VOW?0.1:500,source:'synthetic',route:'synthetic'};
  });
  assert.equal(v.gasTotalRaw,'1011296500000000');
  assert.equal(v.nativeCallValue.valueUsd,0.5);
  assert.ok(Math.abs(v.gasTotalUsd-0.50564825)<1e-12);
  assert.ok(Math.abs(v.netUsd-(v.reward.valueUsd-v.feeUsd-v.gasTotalUsd))<1e-12);
  assert.equal(calls.length,3);assert.ok(calls.every(c=>c.block===p.block));
  const bad={...p,nativeCallValue:{...p.nativeCallValue,recipient:FEE}};
  assert.throws(()=>verifiedNativeCallValue(bad),/invalid_native_call_value/);
  assert.equal(reviewClaimPayments({...f,claim:bad}).nativeValueRole,'unclassified');
  assert.throws(()=>verifiedNativeCallValue({...p,proof:{...p.proof,selector:'0x12345678'}}),/invalid_native_call_value/);
 }
});
