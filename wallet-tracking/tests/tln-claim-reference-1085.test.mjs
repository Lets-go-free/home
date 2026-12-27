import * as optionsCore from '../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs';
import {fetchIndependentReceipt1097} from '../supabase/functions/tln-vow-reward-refresh/claim-independent-receipt-1097.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {classifyAdditionalClaim,reviewClaimPayments,valueProvenClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
import {evaluateStagedClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs';
const fixtures=JSON.parse(fs.readFileSync(new URL('./fixtures/tln-reference-receipts-20261217.json',import.meta.url)));
Object.assign(fixtures,JSON.parse(fs.readFileSync(new URL('./fixtures/tln-legacy-lp-reference-receipts-20261217.json',import.meta.url))));
const ctx={};vm.runInNewContext(fs.readFileSync(new URL('../js/tln-reward-verification-core.js',import.meta.url),'utf8'),ctx);
const core=ctx.WT_TLN_REWARD_VERIFICATION_CORE;
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',X='0x3dda9ea88136ecede768cd374a2af37219da55e7',VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab',BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const T='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
function fixture(name,wallet){
 const f=structuredClone(fixtures[name]),{tx,receipt}=f;
 return {...f,wallet:wallet||tx.from,core,lots:[],stakingContracts:[],receiptEvidence:{receiptVerified:true,knownBridge:false,lifecycleLotMatches:0,transactionSender:tx.from,calledContract:tx.to,selector:tx.input.slice(0,10),
   transfers:receipt.logs.filter(l=>l.topics[0]===T).map(l=>({token:l.address,from:'0x'+l.topics[1].slice(-40),to:'0x'+l.topics[2].slice(-40),amountRaw:l.data,logIndex:Number(BigInt(l.logIndex))}))}};
}
const classify=name=>classifyAdditionalClaim(fixture(name));
const price=(token,block)=>({price:token===BNB?500:0.2,block,source:'synthetic',route:'synthetic'});
test('reference withdrawYield exact two payout events and mint, no guessed lot',()=>{const r=classify('yield');assert.equal(r.status,'proven');assert.equal(r.kind,'tln_plus_yield_mint');assert.equal(r.reward.token,PLUS);assert.equal(r.reward.raw,'87353793653500000000');assert.equal(r.lotAssignmentStatus,'not_verified');assert.equal(r.gas.raw,'413782500000000');assert.equal(r.nativeCallValue.raw,'1000000000000000');});
test('reference bonus exact self-argument, event and 10,000 TLN+ mint',()=>{const r=classify('bonus');assert.equal(r.status,'proven');assert.equal(r.kind,'tln_plus_bonus_mint');assert.equal(r.reward.raw,'10000000000000000000000');assert.equal(r.gas.raw,'499037500000000');});
test('reference TLN->TLN+ redemption becomes the claim at historical TLN+ price, not TLN',async()=>{const f=fixture('conversion'),r=classifyAdditionalClaim(f);assert.equal(r.status,'proven');assert.equal(r.kind,'tln_plus_redemption');assert.equal(r.reward.raw,'1365449688000000000000');assert.equal(r.reward.token,PLUS);assert.equal(r.redeemed.token,TLN);assert.equal(r.redeemed.raw,r.reward.raw);assert.equal(r.rewardOriginStatus,'not_verified');const review=reviewClaimPayments({...f,claim:r});assert.equal(review.outgoing[0].role,'redemption_input');assert.equal(review.claimStatus,'proven');assert.equal(review.nativeValueRole,'gas_grouped_call_value');const calls=[];const v=await valueProvenClaim(r,(token,block)=>{assert.equal(block,r.block);calls.push(token);return price(token,block)});assert.deepEqual(calls,[PLUS,BNB]);assert.ok(Math.abs(v.reward.valueUsd-273.0899376)<1e-9);assert.equal(v.gasTotalRaw,(BigInt(r.gas.raw)+1000000000000000n).toString());});
test('third-party TLNx receipt is not a self-claim or redemption; no TLNx valuation',()=>{const f=fixture('tlnx_received','0x'+'1'.repeat(40));assert.equal(classifyAdditionalClaim(f).status,'unverified');assert.equal(reviewClaimPayments(f).incoming.filter(t=>t.token===X).length,1);});
for(const [name,raw,credits] of [['gold_1','10933333333333333333',1],['gold_rebound','181379037455942987107',2],['gold_3','39600000000000000000',1]]){
 test(name+' GOLD in/out is not retained payout; credit belongs to a contract, not wallet',()=>{
   const r=classify(name);
   // One Rebound reference has a one-wei residual. Must not invent zero.
   assert.equal(r.status,'unverified');assert.equal(r.reason,name==='gold_rebound'?'gold_processing_residual_not_proven_reward':'gold_received_and_fully_burned_not_wallet_payout');
   assert.equal(r.goldReceived[0].raw,raw);assert.equal(r.netGoldRaw,name==='gold_rebound'?'1':'0');assert.equal(r.observedContractCreditEvents.length,credits);assert.equal(r.creditAccountingStatus,'unresolved');assert.equal(r.reward,undefined);
 });
}
test('both actual TLNx redemption receipts match selector, amount, burn, voucher payout and contract event',()=>{
 for(const [name,raw,withNative] of [['redemption_1','500000000000000000',true],['redemption_2','2612000000000000000000',false]]){
  const f=fixture(name),p=classifyAdditionalClaim(f);assert.equal(p.status,'proven');assert.equal(p.kind,'tlnx_redemption');assert.equal(p.reward.token,VS);assert.equal(p.reward.raw,raw);assert.equal(p.redeemed.token,X);assert.equal(p.redeemed.raw,raw);assert.equal(!!p.nativeCallValue,withNative);assert.equal(p.rewardOriginStatus,'not_verified');assert.equal(reviewClaimPayments({...f,claim:p}).outgoing[0].role,'redemption_burn');
 }
});
test('native call charge grouped with network gas exactly once; only WBNB price requested once',async()=>{
 const p=classify('yield'),tokens=[];
 const v=await valueProvenClaim(p,(token,block)=>{tokens.push(token);return price(token,block)});
 assert.equal(v.gasTotalRaw,'1413782500000000');assert.equal(v.gas.raw,'413782500000000');assert.equal(v.nativeCallValue.raw,'1000000000000000');
 assert.ok(Math.abs(v.gasTotalUsd-0.70689125)<1e-12);assert.equal(v.feeUsd,0);assert.ok(Math.abs(v.netUsd-(v.reward.valueUsd-v.gasTotalUsd))<1e-12);
 assert.equal(tokens.filter(t=>t===BNB).length,1);assert.equal(reviewClaimPayments({...fixture('yield'),claim:p}).nativeValueRole,'gas_grouped_call_value');
});
test('without native charge, network gas total unchanged; missing native/gas price produces no net',async()=>{
 const p=classify('redemption_2'),v=await valueProvenClaim(p,price);assert.equal(v.gasTotalRaw,p.gas.raw);assert.equal(v.gasTotalUsd,v.gas.valueUsd);assert.equal(v.nativeCallValue,null);
 const missing=await valueProvenClaim(classify('redemption_1'),(token,block)=>token===BNB?null:price(token,block));assert.equal(missing.netUsd,null);assert.equal(missing.gasTotalUsd,null);assert.equal(missing.nativeCallValue.valueUsd,null);
});
test('cached claim with gas-grouped native charge uses same WBNB point without RPC or registry',async()=>{
 const p=classify('yield'),calls=[],db={from(table){assert.equal(table,'tln_vow_token_price_points_1085');const filters={};const q={select:()=>q,eq:(k,v)=>{filters[k]=v;return q},maybeSingle:async()=>{calls.push({...filters});return {data:{price_usd:filters.token_address===BNB?500:0.2,price_source:'synthetic',price_route:'synthetic',block_number:p.block,token_address:filters.token_address,price_policy:'tln-vow-1085-v1',chain_key:'bsc'},error:null}}};return q;}};
 const v=await evaluateStagedClaim({claim:p,sb:db,loadEthers:()=>{throw Error('unexpected registry')},fetchFn:()=>{throw Error('unexpected RPC')}});assert.equal(v.status,'valued');assert.equal(v.rpc.calls,0);assert.equal(calls.filter(c=>c.token_address===BNB).length,1);assert.equal(v.gasTotalRaw,'1413782500000000');
});
test('invalid native proof fails before DB and avoids arbitrary new call fee',async()=>{const p=classify('yield');await assert.rejects(evaluateStagedClaim({claim:{...p,nativeCallValue:{...p.nativeCallValue,raw:'1000000000000001'}},sb:{from(){throw Error('unexpected DB')}}}),/invalid_native_call_value/);});
for(const [name,mutate] of [
 ['yield',f=>f.receipt.logs.pop()],
 ['yield',f=>f.receipt.logs[1].data='0x'+'0'.repeat(64)],
 ['yield',f=>f.tx.value='0x2'],
 ['yield',f=>f.receipt.logs[0].topics[1]='0x'+'2'.repeat(64)],
 ['bonus',f=>{f.tx.input=f.tx.input.slice(0,-1)+'2'}],
 ['bonus',f=>f.receipt.logs[1].address='0x'+'2'.repeat(40)],
 ['redemption_1',f=>{f.tx.input=f.tx.input.slice(0,-1)+'1'}],
 ['redemption_1',f=>f.receipt.logs.pop()],
 ['redemption_2',f=>f.receipt.logs[2].data='0x'+'0'.repeat(128)],
 ['conversion',f=>f.receipt.logs.pop()],
 ['conversion',f=>f.tx.value='0x0'],
 ['conversion',f=>{f.receipt.logs[3].topics[1]='0x'+'2'.repeat(64)}],
 ['conversion',f=>f.receipt.logs[2].data='0x'+'0'.repeat(64)],
 ['gold_1',f=>f.receipt.logs[2].data='0x'+'0'.repeat(64)],
]){
 test(name+' altered evidence rejected by strict receipt rule',()=>{const f=fixture(name);mutate(f);const r=classifyAdditionalClaim(f);assert.equal(r.status,'unverified');assert.notEqual(r.reason,'gold_received_and_fully_burned_not_wallet_payout');});
}
test('worker calls new optional classifier for GOLD inputs and all previous cases',()=>{const s=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');const start=s.indexOf('if(!claimProof1085&&transferLogs.some');const hook=s.slice(start,s.indexOf('// Record additional payment evidence',start));assert.match(hook,/aa90a8cdab8b8e902293a2817d1d286f66cbcec5/);assert.match(hook,/classifyAdditionalClaim/);});

// Real request-handler path with encrypted synthetic owner and anonymised
// reference receipt; the worker is not deployed and all transport is mocked.
import {stripTypeScriptTypes} from 'node:module';
import {webcrypto} from 'node:crypto';
import * as valuation from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
import {replayOneHistoricalCandidate} from '../supabase/functions/tln-vow-reward-refresh/claim-history-replay.mjs';
async function actualHandler(name,token,direction){
 const f=fixture(name),{tx,receipt,wallet}=f,uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002';
 // Synthetic common block hash for the mocked transport only; fixture economics are untouched.
 const blockHash='0x'+'9'.repeat(64);tx.blockHash=blockHash;receipt.blockHash=blockHash;for(const l of receipt.logs)l.blockHash=blockHash;
 const enc=new TextEncoder(),master=new Uint8Array(32).fill(7),iv=new Uint8Array(12).fill(3),root=await webcrypto.subtle.importKey('raw',master,'HKDF',false,['deriveKey']);
 const key=await webcrypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:enc.encode(`wallet-tracking:user:${uid}:key-version:1`)},root,{name:'AES-GCM',length:256},false,['encrypt']);
 const aad=enc.encode(`wallet-tracking|enc=1|key=1|user=${uid}|record=${wid}|field=wallets.evm_address_ciphertext`);
 const ct=await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},key,enc.encode(wallet));
 const cipher='wt1.k1.'+Buffer.from(iv).toString('base64url')+'.'+Buffer.from(ct).toString('base64url');
 const t=f.receiptEvidence.transfers.find(t=>t.token===token&&(direction==='in'?t.to:t.from)===wallet);assert.ok(t);
 const row={user_id:uid,wallet_id:wid,tx_hash:tx.hash,event:{hash:tx.hash,from:t.from,to:t.to,blockNum:tx.blockNumber,rawContract:{address:token,value:t.amountRaw},_direction:direction}};
 const calls=[],methods=[];let handler;
 const sb={rpc:async(n,p)=>{calls.push({n,p});return {error:null,data:n.endsWith('lease_1085')?[row]:true}},from(table){const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({error:null,data:table==='wallets'?{id:wid,user_id:uid,encryption_version:1,key_version:1,evm_address_ciphertext:cipher}:null}),limit:async()=>({error:null,data:[]})};return q;}};
 const source=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'}).replace(/^import .*;?$/gm,'').replace(/import\(('(?:\.\/claim-history-replay\.mjs|\.\/claim-valuation\.mjs|\.\/claim-independent-receipt-1097\.mjs|\.\/option-receipt-10110\.mjs)')\)/g,'loadModule($1)');
 vm.runInNewContext('(function(){\n'+code+'\n})()',{
 URL,Request,Response,TextEncoder,TextDecoder,Uint8Array,atob,crypto:webcrypto,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console,
 Deno:{env:{get:k=>({SUPABASE_URL:'https://mock.test',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',ALCHEMY_API_KEY:'mock-key',NODEREAL_BSC_RPC_URL:'https://node.mock/v1/test',WALLET_ENCRYPTION_MASTER_KEY_V1:Buffer.from(master).toString('hex')})[k]||''},serve:f=>handler=f},createClient:()=>sb,
 loadModule:async p=>p==='./option-receipt-10110.mjs'?optionsCore:p==='./claim-history-replay.mjs'?{replayOneHistoricalCandidate}:p==='./claim-independent-receipt-1097.mjs'?{fetchIndependentReceipt1097}:valuation,
 fetch:async(url,opt)=>{const u=new URL(url);if(u.hostname==='mock.test'){if(u.pathname.endsWith('wallettracking_alchemy_gate_1028'))return Response.json({allowed:true});if(u.pathname.endsWith('wallettracking_alchemy_event_1028'))return new Response(null,{status:204});throw Error('unexpected control plane')}
 assert.equal(u.hostname,'node.mock');const req=JSON.parse(opt.body);methods.push(req.method);const responses={eth_getTransactionByHash:tx,eth_getTransactionReceipt:receipt,eth_getBlockByNumber:{hash:blockHash,number:tx.blockNumber,transactions:[tx.hash],timestamp:"0x66c00000"}};if(req.method in responses)return Response.json({jsonrpc:'2.0',id:req.id,result:responses[req.method]});throw Error('unexpected RPC');}
 });
 const response=await handler(new Request('https://mock.test',{method:'POST',headers:{'x-tln-reward-secret':'secret'},body:JSON.stringify({mode:'claim-history-replay-1085'})}));
 const result=await response.json();assert.equal(response.status,200,JSON.stringify(result));assert.equal(result.status,'cached_candidate_replayed');assert.equal(result.historicalCoverageVerified,false);
 assert.equal(calls.length,2);assert.deepEqual(methods.sort(),['eth_getBlockByNumber','eth_getTransactionByHash','eth_getTransactionReceipt']);assert.equal(calls[1].n,'wallettracking_tln_claim_history_finish_1097');assert.equal(calls[1].p.p_evidence.claimReceiptSource1097,'nodereal-bsc-canonical-block');return calls[1].p.p_evidence;
}
for(const [name,token,direction,expected] of [
 ['yield',PLUS,'in','tln_plus_yield_mint'],['bonus',PLUS,'in','tln_plus_bonus_mint'],['redemption_1',X,'out','tlnx_redemption'],
 ['gold_1','0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5','in','tln_gold_processing'],['conversion',PLUS,'in','tln_plus_redemption']
]){
 test('historical worker reference receipt '+name+' stages optional evidence only',async()=>{const e=await actualHandler(name,token,direction);assert.ok(e);assert.equal(e.claimProof1085.kind,expected);assert.equal(e.classificationVerified,false);assert.equal(e.claimValuation1085,undefined);assert.equal(e.claimPayments1085.status,'observed');});
}
const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2',LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995',PCLP='0x72dcf845ae36401e82e681b0e063d0703bac0bba';
for(const [name,kind,raw,native] of [
 ['legacy_lpt_yield','tln_legacy_lpt_yield_mint','82549174500000000000',false],
 ['legacy_pclp_yield','tln_legacy_pclp_yield_mint','2330681364000000000000',true],
]){
 test(name+' exact deferred TLN yield, no premature price or guessed lot',async()=>{
  const r=classify(name),calls=[];
  assert.equal(r.status,'proven');assert.equal(r.kind,kind);assert.equal(r.reward.token,TLN);assert.equal(r.reward.raw,raw);
  assert.equal(!!r.nativeCallValue,native);assert.equal(r.lotAssignmentStatus,'not_verified');
  assert.equal(r.accountingStatus,'deferred_tln_until_redemption');
  await assert.rejects(valueProvenClaim(r,(token,block)=>{calls.push(token);return price(token,block)}),/deferred_tln_until_redemption/);
  assert.deepEqual(calls,[]);
  const v=await evaluateStagedClaim({claim:r,sb:{from(){throw Error('unexpected DB')}},fetchFn:()=>{throw Error('unexpected RPC')}});
  assert.equal(v.status,'deferred_tln');assert.equal(v.rpc.calls,0);
  assert.ok(BigInt(r.gas.raw)>0n);if(native)assert.equal(r.nativeCallValue.raw,'1000000000000000');
 });
 test(name+' worker receipt stages TLN evidence only',async()=>{
  const e=await actualHandler(name,TLN,'in');assert.equal(e.claimProof1085.kind,kind);assert.equal(e.claimProof1085.reward.token,TLN);assert.equal(e.classificationVerified,false);assert.equal(e.claimValuation1085,undefined);
 });
}
test('LPT redemption is the actual claim, historical LPT price required',async()=>{
 const f=fixture('lpt_conversion'),r=classifyAdditionalClaim(f);
 assert.equal(r.status,'proven');assert.equal(r.kind,'tln_lpt_redemption');assert.equal(r.redeemed.token,TLN);assert.equal(r.reward.token,LPT);assert.equal(r.reward.raw,'244000000000000000000');assert.equal(r.rewardOriginStatus,'not_verified');
 const q=reviewClaimPayments({...f,claim:r});assert.equal(q.claimStatus,'proven');assert.equal(q.outgoing[0].role,'redemption_input');
 const seen=[];const v=await valueProvenClaim(r,(token,block)=>{seen.push(token);return price(token,block)});assert.deepEqual(seen,[LPT,BNB]);assert.equal(v.reward.valueUsd,48.800000000000004);
 const pending=await evaluateStagedClaim({claim:r,sb:{from(){throw Error('unexpected DB')}},fetchFn:()=>{throw Error('unexpected RPC')}});
 assert.equal(pending.reason,'legacy_lp_historical_fact_required');assert.equal(pending.rpc.calls,0);
});
test('Cake-LP addLiquidity matches two deposits and pair Mint, not yield',()=>{
 const f=fixture('lp_add'),r=classifyAdditionalClaim(f);assert.equal(r.status,'not_claim',JSON.stringify(r));assert.equal(r.kind,'legacy_lp_liquidity_add');
 assert.equal(r.received.token,PCLP);assert.equal(r.received.raw,'155419427899896281412');assert.equal(r.deposits.length,2);assert.equal(r.reward,undefined);
 const q=reviewClaimPayments({...f,claim:r});assert.equal(q.claimStatus,'not_claim');assert.deepEqual(q.outgoing.map(t=>t.role).sort(),['liquidity_input','liquidity_input','liquidity_related_transfer']);
});
for(const [name,token,raw] of [['lpt_unstake',LPT,'9609963369255798000000'],['lp_unstake',PCLP,'378612873547360819359751']]){
 test(name+' lifecycle return remains unverified even if a related lot exists',()=>{
  const f=fixture(name);f.receiptEvidence.lifecycleLotMatches=1;const r=classifyAdditionalClaim(f);
  assert.equal(r.status,'unverified');assert.equal(r.kind,'legacy_lp_unstake');assert.equal(r.positionReturn.token,token);assert.equal(r.positionReturn.raw,raw);assert.equal(r.principalStatus,'not_verified');assert.equal(r.reward,undefined);
 });
}
for(const [name,token,kind] of [['lp_add',PCLP,'legacy_lp_liquidity_add'],['lpt_unstake',LPT,'legacy_lp_unstake'],['lp_unstake',PCLP,'legacy_lp_unstake']]){
 test(name+' historical replay verifies and stages LP evidence without canonical payout',async()=>{const e=await actualHandler(name,token,'in');assert.equal(e.claimProof1085.kind,kind);assert.notEqual(e.claimProof1085.status,'proven');assert.equal(e.claimPayments1085.status,'observed');assert.equal(e.classificationVerified,false);});
}
for(const [name,mutate] of [
 ['legacy_lpt_yield',f=>f.tx.value='0x38d7ea4c68000'],
 ['legacy_lpt_yield',f=>f.receipt.logs.pop()],
 ['legacy_lpt_yield',f=>f.receipt.logs[0].address=LPT],
 ['legacy_pclp_yield',f=>f.receipt.logs[1].data='0x'+'0'.repeat(64)],
 ['legacy_pclp_yield',f=>f.receiptEvidence.lifecycleLotMatches=1],
 ['legacy_pclp_yield',f=>f.tx.input='0x2def6620'],
 ['lpt_conversion',f=>f.receipt.logs.splice(2,1)],
 ['lp_add',f=>f.receipt.logs.pop()],
 ['lp_add',f=>f.tx.input=f.tx.input.slice(0,10+64*6)+'0'.repeat(64)+f.tx.input.slice(10+64*7)],
 ['lpt_unstake',f=>f.receipt.logs[1].data='0x'+'0'.repeat(64)]
]){
 test(name+' altered legacy receipt excludes exact proof',()=>{
  const f=fixture(name);mutate(f);const r=classifyAdditionalClaim(f);assert.equal(r.status,'unverified');assert.equal(r.kind,undefined);
 });
}

test('historical replay stages exact LPT redemption, no premature valuation',async()=>{
 const e=await actualHandler('lpt_conversion',LPT,'in');assert.equal(e.claimProof1085.kind,'tln_lpt_redemption');assert.equal(e.claimProof1085.status,'proven');assert.equal(e.claimProof1085.reward.token,LPT);assert.equal(e.claimValuation1085,undefined);assert.equal(e.classificationVerified,false);
});
test('reference 2024 PCLP redemption: payout, TLN transfer and burn, wrapper event, gas grouped once',async()=>{
 const f=fixture('pclp_redemption'),r=classifyAdditionalClaim(f);
 assert.equal(r.status,'proven',JSON.stringify(r));assert.equal(r.kind,'tln_pclp_redemption');assert.equal(r.reward.token,PCLP);
 assert.equal(r.reward.raw,'1612529067000000000000');assert.equal(r.redeemed.token,TLN);assert.equal(r.redeemed.raw,r.reward.raw);
 assert.equal(r.reward.logIndex,60);assert.equal(r.redeemed.logIndex,62);assert.equal(r.proof.burnLogIndex,63);assert.equal(r.proof.eventLogIndex,64);
 assert.equal(r.gas.raw,'152172862048602');assert.equal(r.nativeCallValue.raw,'1000000000000000');assert.equal(r.rewardOriginStatus,'not_verified');
 const q=reviewClaimPayments({...f,claim:r});assert.equal(q.outgoing[0].role,'redemption_input');assert.equal(q.nativeValueRole,'gas_grouped_call_value');assert.equal(q.claimStatus,'proven');
 const tokens=[],v=await valueProvenClaim(r,(token,block)=>{tokens.push(token);return price(token,block)});
 assert.deepEqual(tokens,[PCLP,BNB]);assert.equal(v.gasTotalRaw,'1152172862048602');assert.equal(v.feeUsd,0);
});
test('PCLP replay actual handler stages claim, not an immediate valuation',async()=>{
 const e=await actualHandler('pclp_redemption',PCLP,'in');assert.equal(e.claimProof1085.status,'proven');assert.equal(e.claimProof1085.kind,'tln_pclp_redemption');
 assert.equal(e.claimValuation1085,undefined);assert.equal(e.classificationVerified,false);assert.equal(e.claimPayments1085.nativeValueRole,'gas_grouped_call_value');
});
for(const [name,change] of [
 ['wrong selector',f=>{f.tx.input=f.tx.input.replace('220c70ad','53556559');f.receiptEvidence.selector='0x53556559'}],
 ['missing burn',f=>f.receipt.logs.splice(3,1)],
 ['incorrect amount',f=>f.receipt.logs[3].data='0x'+'0'.repeat(64)],
 ['wrong payout token',f=>f.receipt.logs[0].address=LPT],
 ['wrong event amount',f=>f.receipt.logs[4].data='0x'+'0'.repeat(64)],
 ['wrong event wallet',f=>f.receipt.logs[4].topics[1]='0x'+'2'.repeat(64)],
 ['missing call charge',f=>f.tx.value='0x0'],
 ['incorrect call charge',f=>f.tx.value='0x1'],
 ['wrong burn sequence',f=>{f.receipt.logs[3].logIndex='0x38'}],
 ['unrelated extra transfer',f=>{f.receipt.logs.push({...f.receipt.logs[0],logIndex:'0x41'})}]
]){
 test('PCLP reference rejects '+name,()=>{const f=fixture('pclp_redemption');change(f);assert.equal(classifyAdditionalClaim(f).status,'unverified')});
}
