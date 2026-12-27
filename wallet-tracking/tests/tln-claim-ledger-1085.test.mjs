import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {webcrypto} from 'node:crypto';
import {projectClaimLedger,previewClaimLedgers} from '../supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs';
import {valueProvenClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
const PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736', GOLD='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',
 X='0x3dda9ea88136ecede768cd374a2af37219da55e7', VS='0x9c23942ca2c35e06d1d20747f33705983a18d2ab',
 BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c',VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002';
const wallet='0x'+'11'.repeat(20),tx='0x'+'22'.repeat(32),lot='0x'+'33'.repeat(32),tx2='0x'+'44'.repeat(32),raw='87353793653500000001';
const scope={user_id:uid,wallet_id:wid,chain_key:'bsc',tx_hash:tx,block_number:100};
const row=(extra={})=>({...scope,token_address:PLUS,log_index:7,amount_raw:raw,lot_stake_tx:lot,...extra});
const sources=(extra={})=>({user_id:uid,wallet_id:wid,wallet,direct:[],indirect:[],bonus:[],referral:[],staged:[],manual:[],...extra});
const p=(extra={})=>({status:'proven',kind:'tln_plus_yield_mint',chain:'bsc',hash:tx,block:100,reward:{token:PLUS,raw,decimals:18,logIndex:7},fees:[],gas:{raw:'100000000000000',decimals:18,payer:wallet},proof:{contract:'0x43e457164eff66d1f975dcb9d2504ab29e36264e'},...extra});
const staged=(proof=p(),extra={})=>({...scope,claim_proof:proof,receipt_verified:true,reward_classification_verified:false,...extra});
const valuation=async proof=>({status:'valued',precision:'block_end',stableReference:'existing_engine_usd_approximation',...await valueProvenClaim(proof,async(token,block)=>({price:token===BNB?500:0.25,block,source:'synthetic test',route:'synthetic test'}))});
const manual=(source,claims=[],ref=null)=>({source,payload:{kind:source==='private'?'verified_discovery_results':'global_onchain_detail_snapshot',wallet,process:{lots:[{rewardClaims:claims}]},globals:{claimReferenceResult:ref}}});
test('empty stored inventory is not evidence of completed history',async()=>{const r=await projectClaimLedger(sources());assert.equal(r.status,'projected');assert.equal(r.historyComplete,false);assert.deepEqual(r.entries,[])});
test('direct, indirect, stage and both manual sources count one exact payout',async()=>{
 const proof=p(),v=await valuation(proof),m={hash:tx,token:PLUS,amount:999999};
 const r=await projectClaimLedger(sources({direct:[row()],indirect:[row({block_timestamp:'2024-01-01T00:00:00Z'})],staged:[staged(proof,{retry_state:'valued',retry_valuation:v})],manual:[manual('global',[m]),manual('private',[m])]}));
 assert.equal(r.entries.length,1);const e=r.entries[0];
 assert.equal(e.status,'canonical');assert.equal(e.claimType,'tln_plus_yield_mint');assert.equal(e.grossRaw,raw);assert.deepEqual(e.sources,['direct','indirect','stage']);assert.deepEqual(e.manual,['global','private']);assert.equal(e.valuation.netUsd,v.netUsd);assert.equal(e.blockTimestamp,'2024-01-01T00:00:00.000Z');
});
test('exact multiple-log sum with compatible source order, no floating precision loss',async()=>{
 const a=row(),b=row({log_index:8,amount_raw:'9'});
 const r=await projectClaimLedger(sources({direct:[a,b],indirect:[b,a]}));
 assert.equal(r.entries[0].grossRaw,(BigInt(raw)+9n).toString());assert.deepEqual(r.entries[0].logIndexes,[7,8]);
});
for(const [name,change] of [
 ['mismatched gross',r=>r.amount_raw='2'],['disjoint indexes',r=>r.log_index=8],
 ['mismatched block',r=>r.block_number=101],['different lot',r=>r.lot_stake_tx=tx2]
]){
 test(name+' held, never double summed',async()=>{const b=row();change(b);const e=(await projectClaimLedger(sources({direct:[row()],indirect:[b]}))).entries[0];assert.equal(e.status,'conflict');assert.equal(e.grossRaw,undefined);assert.equal(e.valuation,undefined)});
}
test('equal aggregate but mismatched per-log amounts conflict',async()=>{
 const e=(await projectClaimLedger(sources({direct:[row({amount_raw:'5'}),row({log_index:8,amount_raw:'3'})],indirect:[row({amount_raw:'3'}),row({log_index:8,amount_raw:'5'})]}))).entries[0];
 assert.equal(e.status,'conflict');assert.ok(e.issues.includes('log_amount_conflict'));
});
test('bonus/referral category conflict, preserve unknown net in individual legacy referral',async()=>{
 const bonus=row({log_indexes:[7],wallet_net_raw:'7'}),ref=row({mint_log_indexes:[7],wallet_net_raw:null});
 const e=(await projectClaimLedger(sources({bonus:[bonus],referral:[ref]}))).entries[0];assert.equal(e.status,'conflict');
 const single=(await projectClaimLedger(sources({referral:[ref]}))).entries[0];assert.equal(single.walletNetRaw,null);assert.equal(single.grossRaw,raw);assert.equal(single.valuation,null);
});
test('same exact proven bonus and legacy bonus counts once; differing legacy wallet net conflicts',async()=>{
 const proof=p({kind:'tln_plus_bonus_mint'}),v=await valuation(proof);
 const b=row({log_indexes:[7],wallet_net_raw:raw});
 const e=(await projectClaimLedger(sources({bonus:[b],staged:[staged(proof,{initial_valuation:v})]}))).entries[0];assert.equal(e.status,'canonical');assert.equal(e.valuation.netUsd,v.netUsd);
 b.wallet_net_raw='1';assert.equal((await projectClaimLedger(sources({bonus:[b],staged:[staged(proof)]}))).entries[0].status,'conflict');
});
test('cross-token shared log index holds both entries',async()=>{
 const r=await projectClaimLedger(sources({direct:[row(),row({token_address:GOLD})]}));assert.equal(r.entries.length,2);assert.ok(r.entries.every(e=>e.status==='conflict'));
});
test('TLNx original remains deferred, v$ only realized at proven redemption',async()=>{
 const proof=p({kind:'tlnx_redemption',hash:tx2,reward:{token:VS,raw,decimals:18,logIndex:8},redeemed:{token:X,raw,decimals:18,logIndex:7}});
 const e=(await projectClaimLedger(sources({referral:[row({token_address:X,mint_log_indexes:[7]})],staged:[staged(proof,{tx_hash:tx2,initial_valuation:await valuation(proof)})]}))).entries;
 assert.equal(e.find(x=>x.token===X).status,'deferred_tlnx');assert.equal(e.find(x=>x.token===X).valuation,null);
 assert.equal(e.find(x=>x.token===VS).status,'canonical');assert.equal(e.find(x=>x.token===VS).rewardOriginStatus,'not_verified');assert.ok(e.find(x=>x.token===VS).valuation);
});
test('manual-only quantities not included and aggregate-only references counted as warning',async()=>{
 const e=await projectClaimLedger(sources({manual:[manual('private',[{hash:tx,token:PLUS,amount:12}],{tokenTotals:{[PLUS]:{total:123}}})]}));
 assert.equal(e.entries[0].status,'manual_only_needs_proof');assert.equal(e.entries[0].grossRaw,undefined);assert.equal(e.warnings.manual_aggregate_without_identity,1);
});
test('manual strong referral rows use hash/token identity, not amounts',async()=>{
 const e=await projectClaimLedger(sources({manual:[manual('private',[],{strong:[{hash:tx,mints:[{token:PLUS,amount:999}]}]})]}));assert.equal(e.entries[0].status,'manual_only_needs_proof');
});
test('conversion or gold processing contradicting a legacy payout blocks summation',async()=>{
 for(const [kind,token,status] of [['tln_to_plus_conversion',PLUS,'not_claim'],['tln_gold_processing',GOLD,'unverified']]){
 const r=await projectClaimLedger(sources({direct:[row({token_address:token})],staged:[staged({kind,hash:tx,chain:'bsc',block:100,status})]}));assert.equal(r.entries[0].status,'conflict');}
});
const tlnToken='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
const plusRedemption=()=>p({kind:'tln_plus_redemption',reward:{token:PLUS,raw,decimals:18,logIndex:7},
 redeemed:{token:tlnToken,raw,decimals:18,logIndex:5},
 nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,payer:wallet,recipient:'0x6ffd09c80d845de1616f76b4ff3354258a2c6958',role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'},
 proof:{contract:'0x6ffd09c80d845de1616f76b4ff3354258a2c6958',selector:'0x94b918de',eventTopic:'0x405426d39d8e779e767431271111e0c0410a44f0775f32656a11194427cfbeeb',wrapperEventTopic:'0x3485e3e847a747abda684200722ce53a12e2cec8bd6c324854357552aa7f491e',burnLogIndex:6,eventLogIndex:8,wrapperEventLogIndex:9}});
test('TLN+ redemption enters canonical ledger once, original proven deferred TLN mint stays unvalued',async()=>{
 const proof=plusRedemption(),v=await valuation(proof);
 const original=p({hash:tx2,kind:'tln_legacy_lpt_yield_mint',block:90,reward:{token:tlnToken,raw,decimals:18,logIndex:2}});
 const s=sources({staged:[staged(proof,{initial_valuation:v}),staged(original,{tx_hash:tx2,block_number:90})],manual:[manual('private',[{hash:tx,token:PLUS,amount:999},{hash:tx2,token:tlnToken,amount:999}])]});
 const e=(await projectClaimLedger(s)).entries;assert.equal(e.length,2);
 const payout=e.find(x=>x.token===PLUS),deferred=e.find(x=>x.token===tlnToken);
 assert.equal(payout.status,'canonical');assert.equal(payout.category,'redemption');assert.equal(payout.valuation.reward.token,PLUS);assert.equal(payout.valuation.gasTotalRaw,'1100000000000000');
 assert.equal(deferred.status,'deferred_tln');assert.equal(deferred.valuation,null);
});
test('TLN+ redemption requires matching TLN burn, wrapper events and observed native charge in stored proof',async()=>{
 for(const mutate of [p=>p.redeemed.raw='1',p=>p.proof.burnLogIndex=7,p=>p.proof.wrapperEventLogIndex=8,p=>delete p.nativeCallValue,p=>p.nativeCallValue.recipient=wallet]){
  const proof=plusRedemption();mutate(proof);
  const r=await projectClaimLedger(sources({staged:[staged(proof)]}));assert.equal(r.status,'invalid_proven_stage');assert.deepEqual(r.entries,[]);
 }
});
test('new historical price queue recognizes proven TLN+ redemption',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261217103000_tln_claim_historical_facts_1085.sql',import.meta.url),'utf8');
 assert.match(sql,/tln_plus_bonus_mint','tln_plus_redemption','tlnx_redemption/);
});
test('retry valuation takes precedence and stale block or wrong fee remains unvalued',async()=>{
 const proof=p(),v=await valuation(proof);
 const r=await projectClaimLedger(sources({staged:[staged(proof,{initial_valuation:v,retry_state:'pending'})]}));assert.equal(r.entries[0].valuation,null);
 for(const mutate of [v=>v.reward.priceBlock++,v=>v.netUsd+=1,v=>v.gasTotalRaw='1',v=>v.reward.raw='1']){
 const bad=structuredClone(v);mutate(bad);const x=await projectClaimLedger(sources({staged:[staged(proof,{retry_state:'valued',retry_valuation:bad})]}));
 assert.equal(x.entries[0].valuation,null);assert.equal(x.warnings.invalid_or_stale_valuation,1);}
});
test('Cave fee and gas remain separate, valid persisted valuation recomputed',async()=>{
 const proof=p({kind:'cave_gold_payout',reward:{token:GOLD,raw,decimals:18,logIndex:7},fees:[{token:VOW,raw:'1000000000000000000',decimals:18,logIndex:6}]});
 const v=await valuation(proof);const e=(await projectClaimLedger(sources({staged:[staged(proof,{retry_state:'valued',retry_valuation:v})]}))).entries[0];
 assert.equal(e.valuation.feeUsd,v.feeUsd);assert.equal(e.valuation.gasTotalUsd,v.gasTotalUsd);
});
test('native 0.001 BNB charge still included exactly once',async()=>{
 const proof=p({nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,payer:wallet,recipient:p().proof.contract,role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'}});
 const v=await valuation(proof);const e=(await projectClaimLedger(sources({staged:[staged(proof,{initial_valuation:v})]}))).entries[0];
 assert.equal(e.valuation.gasTotalRaw,'1100000000000000');assert.equal(e.valuation.netUsd,v.netUsd);
});
test('scope mismatch and truncation fail closed',async()=>{
 for(const s of [sources({direct:[row({user_id:'foreign'})]}),sources({manual:[{source:'private',payload:null}]}),sources({staged:[staged(p(),{receipt_verified:false})]}),sources({direct:Array(5001).fill(row())}),sources({manual:[manual('private'),manual('private')]})]){
 const r=await projectClaimLedger(s);assert.notEqual(r.status,'projected');assert.deepEqual(r.entries,[]);}
});
test('read-only SQL source scope and no canonical inserts or client grants',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261217110000_tln_claim_ledger_projection_1085.sql',import.meta.url),'utf8');
 assert.match(sql,/stable security invoker/);assert.match(sql,/w.user_id=p_user_id and w.id=p_wallet_id and w.evm_address_ciphertext=p_ciphertext/);
 assert.equal((sql.match(/r.user_id=w.user_id and r.wallet_id=w.id and r.chain_key='bsc'/g)||[]).length,6);
 assert.match(sql,/r.scope_address=p_wallet_address/);assert.match(sql,/from public,anon,authenticated/);
 assert.doesNotMatch(sql,/\b(insert into|update public|delete from|create table|security definer)\b/i);
});
test('own-wallet preview only returns aggregate metadata, rejects oversized inventory',async()=>{
 const w={id:wid,user_id:uid,is_own_wallet:true,evm_address_ciphertext:'cipher',encryption_version:1,key_version:1};
 let listed=[w];const q={select:()=>q,not:()=>q,neq:()=>q,or:()=>q,order:()=>q,limit:async()=>({data:listed})};const calls=[];
 const sb={from:()=>q,rpc:async(n,p)=>{calls.push([n,p]);return {data:sources({direct:[row()]})}}};
 const r=await previewClaimLedgers({sb,resolveWallet:async()=>wallet});assert.equal(r.status,'projected');assert.equal(r.statuses.canonical,1);
 assert.equal(r.blockchainRpcCalls,0);assert.ok(!JSON.stringify(r).includes(wallet)&&!JSON.stringify(r).includes(tx));assert.equal(calls[0][1].p_ciphertext,'cipher');
 listed=Array(51).fill(w);const lim=await previewClaimLedgers({sb,resolveWallet:async()=>wallet});assert.equal(lim.ok,false);assert.equal(calls.length,1);
});
test('actual request handler validates existing secret, rejects custom scope and decrypts only owned wallet',async()=>{
 const enc=new TextEncoder(),master=new Uint8Array(32).fill(7),iv=new Uint8Array(12).fill(3),root=await webcrypto.subtle.importKey('raw',master,'HKDF',false,['deriveKey']);
 const k=await webcrypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('wallet-tracking/private-data/hkdf-salt/v1'),info:enc.encode('wallet-tracking:user:'+uid+':key-version:1')},root,{name:'AES-GCM',length:256},false,['encrypt']);
 const aad=enc.encode('wallet-tracking|enc=1|key=1|user='+uid+'|record='+wid+'|field=wallets.evm_address_ciphertext');
 const ct=await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},k,enc.encode(wallet));
 const cipher='wt1.k1.'+Buffer.from(iv).toString('base64url')+'.'+Buffer.from(ct).toString('base64url');
 const w={id:wid,user_id:uid,is_own_wallet:true,evm_address_ciphertext:cipher,encryption_version:1,key_version:1};
 const q={select:()=>q,not:()=>q,neq:()=>q,or:()=>q,order:()=>q,limit:async()=>({data:[w]})};let handler,rpcs=0,fetches=0;
 const sb={from:()=>q,rpc:async(n,args)=>{rpcs++;assert.equal(n,'wallettracking_tln_claim_sources_10105');assert.equal(args.p_wallet_address,wallet);assert.equal(args.p_ciphertext,cipher);return {data:sources({direct:[row()]})}}};
 const source=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'}).replace(/^import .*;?$/gm,'').replace(/import\(('\.\/claim-ledger\.mjs')\)/g,'loadModule($1)');
 vm.runInNewContext('(function(){\n'+code+'\n})()',{URL,Request,Response,TextEncoder,TextDecoder,Uint8Array,atob,crypto:webcrypto,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console,
 Deno:{env:{get:k=>({SUPABASE_URL:'https://mock.test',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',WALLET_ENCRYPTION_MASTER_KEY_V1:Buffer.from(master).toString('hex')})[k]||''},serve:f=>handler=f},createClient:()=>sb,loadModule:async()=>({previewClaimLedgers}),fetch:async()=>{fetches++;throw Error('unexpected network')}});
 const call=(secret,options={})=>handler(new Request('https://mock.test',{method:'POST',headers:{'x-tln-reward-secret':secret},body:JSON.stringify({mode:'claim-ledger-preview-1085',...options})}));
 assert.equal((await call('wrong')).status,401);assert.equal((await call('secret',{wallet})).status,400);assert.equal(rpcs,0);
 const response=await call('secret');const r=await response.json();assert.equal(response.status,200,JSON.stringify(r));assert.equal(r.statuses.canonical,1);assert.equal(rpcs,1);assert.equal(fetches,0);assert.ok(!JSON.stringify(r).includes(wallet));
});
test('invalid gas or duplicate payment log cannot make a canonical stage payout',async()=>{
 for(const proof of [p({gas:{...p().gas,raw:'-1'}}),p({fees:[{token:VOW,raw:'1',decimals:18,logIndex:7}]})]){
  const r=await projectClaimLedger(sources({staged:[staged(proof)]}));assert.equal(r.status,'invalid_proven_stage');assert.deepEqual(r.entries,[]);
 }
});
test('unknown legacy token is flagged, not silently translated into another token',async()=>{
 const r=await projectClaimLedger(sources({direct:[row({token_address:'0x'+'ee'.repeat(20)})]}));assert.equal(r.warnings.legacy_token_outside_projection,1);assert.deepEqual(r.entries,[]);
});
test('budget exhaustion reports partial wallet coverage and starts no RPC',async()=>{
 const w={id:wid,user_id:uid,is_own_wallet:true,evm_address_ciphertext:'cipher',encryption_version:1,key_version:1};
 const q={select:()=>q,not:()=>q,neq:()=>q,or:()=>q,order:()=>q,limit:async()=>({data:[w]})};let calls=0;
 const r=await previewClaimLedgers({sb:{from:()=>q,rpc:async()=>{throw Error('unexpected')}},resolveWallet:async()=>{throw Error('unexpected')},now:()=>calls++===0?0:25000});
 assert.equal(r.ok,false);assert.equal(r.statuses.wallets_not_attempted_time_budget,1);assert.equal(r.projected,0);
});
test('legacy LPT/PCLP yield and prior TLN row remain deferred, never valued',async()=>{
 const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
 for(const [kind,contract] of [['tln_legacy_lpt_yield_mint','0x9a9e97a015ca65f48973835b45d4e28a99f89191'],['tln_legacy_pclp_yield_mint','0xeae7ed373a00fae1dd8b88f1b97033938e0d0cdf']]){
  const proof=p({kind,reward:{token:TLN,raw,decimals:18,logIndex:7},proof:{contract}});
  const r=await projectClaimLedger(sources({direct:[row({token_address:TLN})],staged:[staged(proof)]}));
  assert.equal(r.entries.length,1);assert.equal(r.entries[0].status,'deferred_tln');assert.equal(r.entries[0].grossRaw,raw);assert.equal(r.entries[0].valuation,null);assert.equal(r.entries[0].historicalTokenValue,null);assert.deepEqual(r.entries[0].sources,['direct','stage']);
 }
});

test('LPT redemption raw counts once, USD waits for the exact LP price adapter',async()=>{
 const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2',LPT='0x30812dbe89b40b5b7ac1bc9134e82ebbc0b57995';
 const proof=p({kind:'tln_lpt_redemption',reward:{token:LPT,raw,decimals:18,logIndex:7},redeemed:{token:TLN,raw,decimals:18,logIndex:5},proof:{contract:'0x695d4d5a2f2f456742664f3ca7d34840c91f4f67',selector:'0x53556559',burnLogIndex:6}});
 const r=await projectClaimLedger(sources({staged:[staged(proof)]}));
 assert.equal(r.entries.length,1);assert.equal(r.entries[0].status,'canonical');assert.equal(r.entries[0].grossRaw,raw);assert.equal(r.entries[0].historicalValueStatus,'timestamp_pending');assert.equal(r.entries[0].historicalTokenValue,null);
 const missing=await projectClaimLedger(sources({direct:[row({token_address:LPT})]}));assert.equal(missing.entries[0].status,'manual_only_needs_proof');
});

// Transaction accounting is sourced from verified historical facts, not a
// sum of stage valuations or independently repeated legacy reward rows.
const time1085='2024-11-28T12:00:00.000Z', blockHash1085='0x'+'a1'.repeat(32);
const fact1085=(token=PLUS,over={})=>({tx_hash:tx,token_address:token,block_number:100,
 time_proof:{chain_key:'bsc',tx_hash:tx,block_number:100,block_hash:blockHash1085,block_timestamp:time1085,proof_kind:'archive_block_tx_membership_v1'},
 price_point:{price_policy:'tln-vow-1085-v1',chain_key:'bsc',token_address:token,block_number:100,price_usd:'0.25',price_source:'synthetic test',price_route:'synthetic test'},...over});
test('transaction accounting counts duplicate evidence once and groups native charge with gas',async()=>{
 const proof=p({nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,payer:wallet,recipient:p().proof.contract,role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'}});
 const v=await valuation(proof),r=await projectClaimLedger(sources({direct:[row()],indirect:[row()],staged:[staged(proof,{initial_valuation:v})],history:[fact1085()]}));
 assert.equal(r.transactions.length,1);const t=r.transactions[0];
 assert.equal(t.canonicalClaims,1);assert.equal(t.pricedClaims,1);assert.equal(t.grossUsd,v.reward.valueUsd);
 assert.equal(t.gasTotalRaw,'1100000000000000');assert.equal(t.gasUsd,v.gasTotalUsd);assert.equal(t.feeUsd,0);
 assert.ok(Math.abs(t.netUsd-v.netUsd)<1e-12);assert.equal(r.accounting.knownGasUsd,t.gasUsd);assert.equal(r.accounting.knownNetUsd,t.netUsd);
 assert.equal(t.blockTimestamp,time1085);assert.equal(r.accounting.historyComplete,false);
});
test('Cave fee and collateral remain distinct from gas and only fee is deducted',async()=>{
 const proof=p({kind:'cave_gold_payout',reward:{token:GOLD,raw,decimals:18,logIndex:7},
 fees:[{token:VOW,raw:'2000000000000000000',decimals:18,logIndex:6}],
 collateralDeposits:[{token:VOW,raw:'3000000000000000000',decimals:18,logIndex:9,block:100,role:'collateral_deposit',status:'proven',proof:'synthetic future receipt'}]});
 const v=await valuation(proof),r=await projectClaimLedger(sources({staged:[staged(proof,{initial_valuation:v})],history:[fact1085(GOLD)]}));
 const t=r.transactions[0];assert.equal(t.feeUsd,0.5);assert.equal(t.knownCollateralDepositUsd,0.75);assert.equal(t.gasUsd,0.05);
 assert.equal(t.netUsd,v.reward.valueUsd-0.5-0.05);assert.equal(r.accounting.knownCollateralDepositUsd,0.75);
});
test('multi-token TX has one known gas observation, but unknown total costs and net',async()=>{
 const proof=p(),v=await valuation(proof);
 const r=await projectClaimLedger(sources({direct:[row(),row({token_address:GOLD,log_index:9})],staged:[staged(proof,{initial_valuation:v})],history:[fact1085(),fact1085(GOLD)]}));
 const t=r.transactions[0];assert.equal(t.canonicalClaims,2);assert.equal(t.grossUsd,v.reward.valueUsd*2);
 assert.equal(t.knownGasUsd,v.gasTotalUsd);assert.equal(t.gasUsd,null);assert.equal(t.feeUsd,null);assert.equal(t.netUsd,null);
 assert.equal(t.costStatus,'partial');assert.equal(r.accounting.knownGasUsd,v.gasTotalUsd);assert.equal(r.accounting.knownNetUsd,null);
});
test('legacy-only dated reward exposes gross and token net, but never invented zero costs',async()=>{
 const r=await projectClaimLedger(sources({referral:[row({mint_log_indexes:[7],wallet_net_raw:'1000000000000000000'})],history:[fact1085()]}));
 const t=r.transactions[0];assert.equal(t.grossStatus,'valued');assert.equal(t.knownWalletNetTokenUsd,0.25);
 assert.equal(t.netUsd,null);assert.equal(t.gasUsd,null);assert.equal(t.feeUsd,null);assert.equal(r.accounting.knownNetUsd,null);
});
test('unconfirmed timestamp with a stage valuation cannot enter any USD accounting',async()=>{
 const proof=p(),v=await valuation(proof);
 const r=await projectClaimLedger(sources({direct:[row({block_timestamp:time1085})],staged:[staged(proof,{initial_valuation:v})],history:[fact1085(PLUS,{time_proof:null})]}));
 const t=r.transactions[0];assert.equal(t.grossUsd,null);assert.equal(t.knownGasUsd,null);assert.equal(t.netUsd,null);assert.equal(t.blockTimestamp,null);
 assert.equal(r.accounting.pendingClaims,1);assert.equal(r.accounting.knownGrossUsd,null);
});
test('partial historical pricing and unverified manual references cannot imply complete TX gross',async()=>{
 const r=await projectClaimLedger(sources({direct:[row(),row({token_address:GOLD,log_index:9})],history:[fact1085()],manual:[manual('private',[{hash:tx,token:VS,amount:12345}])]}));
 const t=r.transactions[0];assert.equal(t.pricedClaims,1);assert.equal(t.pendingClaims,1);assert.equal(t.unresolvedEntries,1);
 assert.equal(t.grossUsd,null);assert.ok(t.knownGrossUsd>0);assert.equal(t.netUsd,null);
});
test('conflicting archive anchors across token groups hold all TX amounts',async()=>{
 const g=fact1085(GOLD);g.time_proof={...g.time_proof,block_hash:'0x'+'b1'.repeat(32)};
 const r=await projectClaimLedger(sources({direct:[row(),row({token_address:GOLD,log_index:9})],history:[fact1085(),g]}));
 const t=r.transactions[0];assert.equal(t.grossStatus,'conflict');assert.equal(t.costStatus,'conflict');assert.equal(t.knownGrossUsd,null);
 assert.equal(r.accounting.conflictTransactions,1);assert.equal(r.accounting.knownGrossUsd,null);
});
test('fee log overlapping a different reward is a transaction evidence conflict',async()=>{
 const proof=p({kind:'cave_gold_payout',reward:{token:GOLD,raw,decimals:18,logIndex:7},fees:[{token:VOW,raw:'1000000000000000000',decimals:18,logIndex:6}]});
 const v=await valuation(proof),r=await projectClaimLedger(sources({direct:[row({token_address:VOW,log_index:6})],staged:[staged(proof,{initial_valuation:v})],history:[fact1085(GOLD),fact1085(VOW)]}));
 assert.equal(r.transactions[0].grossStatus,'conflict');assert.equal(r.accounting.knownGrossUsd,null);assert.equal(r.accounting.knownFeeUsd,null);
});
test('deferred original rewards and empty wallets do not create zero-dollar claims',async()=>{
 const TLN='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
 const r=await projectClaimLedger(sources({direct:[row({token_address:TLN}),row({token_address:X,log_index:8})],history:[fact1085(TLN),fact1085(X)]}));
 assert.equal(r.accounting.canonicalClaims,0);assert.equal(r.accounting.deferredEntries,2);assert.equal(r.transactions[0].grossStatus,'deferred_only');
 assert.equal(r.accounting.knownGrossUsd,null);assert.equal(r.accounting.knownNetUsd,null);
 const empty=await projectClaimLedger(sources());assert.equal(empty.accounting.knownGrossUsd,null);assert.equal(empty.accounting.historyComplete,false);
});
test('transaction totals do not convert partly known gross less partly known costs into net',async()=>{
 const proof=p(),v=await valuation(proof);
 const other=fact1085(GOLD,{tx_hash:tx2});other.time_proof={...other.time_proof,tx_hash:tx2};
 const r=await projectClaimLedger(sources({direct:[row({token_address:GOLD,tx_hash:tx2})],staged:[staged(proof,{initial_valuation:v})],history:[fact1085(),other]}));
 assert.equal(r.transactions.length,2);assert.equal(r.accounting.netValuedTransactions,1);
 assert.equal(r.accounting.knownGrossUsd,v.reward.valueUsd*2);assert.ok(Math.abs(r.accounting.knownNetUsd-v.netUsd)<1e-12);
 assert.equal(r.accounting.knownGasUsd,v.gasTotalUsd);
});

test('10.88 Cave stored proof with service payment projects one gas total, separate VOW fee',async()=>{
 const contract='0x8ab468a067983e617c37f2ee15419395caba73fb';
 const proof=p({kind:'cave_gold_payout',reward:{token:GOLD,raw,decimals:18,logIndex:7},
  fees:[{token:VOW,raw:'2000000000000000000',decimals:18,logIndex:6}],
  proof:{contract,selector:'0xdb3367ed',eventTopic:'0x36fb6035bb065831067d504e2ed7232779d11cb2c95162622d241d536713a657'},
  nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,payer:wallet,recipient:contract,
    role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'}});
 const v=await valuation(proof),r=await projectClaimLedger(sources({staged:[staged(proof,{initial_valuation:v})],history:[fact1085(GOLD)]}));
 assert.equal(r.status,'projected');assert.equal(r.entries.length,1);const t=r.transactions[0];
 assert.equal(t.gasTotalRaw,'1100000000000000');assert.equal(t.gasUsd,0.55);assert.equal(t.feeUsd,0.5);
 assert.ok(Math.abs(t.netUsd-(v.reward.valueUsd-0.55-0.5))<1e-12);
 assert.equal(r.accounting.knownGasUsd,t.gasUsd);
 const bad={...proof,nativeCallValue:{...proof.nativeCallValue,raw:'1'}};
 assert.equal((await projectClaimLedger(sources({staged:[staged(bad)]}))).status,'invalid_proven_stage');
});


// 10.89: the server inventory excludes partners before the limit, just like
// the normal own-wallet history and browser read. Never decrypt partner data.
test('own wallet filter includes legacy NULL and excludes partners before the limit',async()=>{
 const owned={id:wid,user_id:uid,is_own_wallet:true,evm_address_ciphertext:'own',encryption_version:1,key_version:1};
 const legacy={...owned,id:'00000000-0000-4000-8000-000000000003',is_own_wallet:null,evm_address_ciphertext:'legacy'};
 const partners=Array.from({length:60},(_,i)=>({...owned,id:'partner-'+i,is_own_wallet:false,evm_address_ciphertext:'partner'}));
 const empty='wt1.k1.'+'A'.repeat(16)+'.'+'B'.repeat(22);
 let rows=[...partners,owned,legacy,{...owned,id:'no-evm',evm_address_ciphertext:null},
  ...Array.from({length:60},(_,i)=>({...owned,id:'solana-only-'+i,evm_address_ciphertext:empty})),
  {...owned,id:'legacy-empty',evm_address_ciphertext:''}];
 const q={select:fields=>{assert.ok(fields.split(',').includes('is_own_wallet'));return q;},
  not:(field,op,value)=>{assert.equal(field,'evm_address_ciphertext');
   if(op==='is'){assert.equal(value,null);rows=rows.filter(w=>w.evm_address_ciphertext!==null);}
   else{assert.equal(op,'match');assert.equal(value,'^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$');
    rows=rows.filter(w=>!new RegExp(value).test(w.evm_address_ciphertext));}return q;},
  neq:(field,value)=>{assert.deepEqual([field,value],['evm_address_ciphertext','']);rows=rows.filter(w=>w.evm_address_ciphertext!==value);return q;},
  or:filter=>{assert.equal(filter,'is_own_wallet.is.null,is_own_wallet.eq.true');rows=rows.filter(w=>w.is_own_wallet!==false);return q;},
  order:field=>{assert.equal(field,'id');return q;},limit:async count=>({data:rows.slice(0,count)})};
 const resolved=[],reads=[];
 const result=await previewClaimLedgers({sb:{from:table=>{assert.equal(table,'wallets');return q;},
  rpc:async(name,args)=>{assert.equal(name,'wallettracking_tln_claim_sources_10105');reads.push(args.p_wallet_id);return {data:sources({wallet_id:args.p_wallet_id})};}},
  resolveWallet:async w=>{resolved.push(w.id);return wallet;}});
 assert.equal(result.ok,true);assert.equal(result.wallets,2);assert.equal(result.projected,2);
 assert.deepEqual(resolved,[owned.id,legacy.id]);assert.deepEqual(reads,resolved);
 assert.equal(result.historyComplete,false);assert.equal(result.blockchainRpcCalls,0);
});
test('unexpected partner or missing scope from inventory fails closed without decrypting or reading',async()=>{
 const w={id:wid,user_id:uid,is_own_wallet:false,evm_address_ciphertext:'partner',encryption_version:1,key_version:1};
 for(const own of [false,undefined]){
  const q={select:()=>q,not:()=>q,neq:()=>q,or:()=>q,order:()=>q,limit:async()=>({data:[{...w,is_own_wallet:own}]})};
  const result=await previewClaimLedgers({sb:{from:()=>q,rpc:()=>assert.fail('unexpected claim read')},resolveWallet:()=>assert.fail('unexpected decrypt')});
  assert.equal(result.ok,false);assert.equal(result.projected,0);assert.equal(result.statuses.invalid_wallet_scope,1);
 }
});

test('unexpected encrypted empty or null EVM field fails closed without decryption',async()=>{
 const w={id:wid,user_id:uid,is_own_wallet:true,encryption_version:1,key_version:1};
 for(const ciphertext of [null,'','wt1.k1.'+'A'.repeat(16)+'.'+'B'.repeat(22)]){
  const q={select:()=>q,not:()=>q,neq:()=>q,or:()=>q,order:()=>q,limit:async()=>({data:[{...w,evm_address_ciphertext:ciphertext}]})};
  const r=await previewClaimLedgers({sb:{from:()=>q,rpc:()=>assert.fail('unexpected read')},resolveWallet:()=>assert.fail('unexpected decrypt')});
  assert.equal(r.ok,false);assert.equal(r.statuses.invalid_wallet_scope,1);
 }
});

test('10.98 known no-route costs are reconstructed from exact price points, without reward or net',async()=>{
 const proof=p({nativeCallValue:{token:BNB,raw:'1000000000000000',decimals:18,payer:wallet,recipient:p().proof.contract,role:'gas_grouped_call_value',status:'observed',accountingPolicy:'user_confirmed_gas_grouping'}});
 const h=fact1085(PLUS,{price_point:null,price_absence_verified:true});
 const cost={...fact1085(BNB).price_point,price_usd:'500'};
 const make=(rows,history=h)=>projectClaimLedger(sources({staged:[staged(proof,{retry_state:'pending',retry_valuation:{status:'price_incomplete',gasTotalUsd:999},no_route_cost_points:rows})],history:[history]}));
 const r=await make([cost]),t=r.transactions[0];
 assert.equal(r.entries[0].historicalValueStatus,'price_route_unavailable');
 assert.equal(t.knownGasUsd,0.55);assert.equal(t.knownFeeUsd,0);
 assert.equal(t.knownGrossUsd,null);assert.equal(t.netUsd,null);assert.equal(t.costStatus,'partial');
 assert.equal(r.accounting.knownGasUsd,0.55);assert.equal(r.accounting.knownNetUsd,null);
 for(const rows of [[{...cost,block_number:101}],[{...cost,token_address:PLUS}],[cost,cost],[{...cost,price_policy:'wrong'}],[]]){
  const a=await make(rows);assert.equal(a.transactions[0].knownGasUsd,null);assert.equal(a.transactions[0].netUsd,null);
 }
 for(const history of [{...h,price_absence_verified:false},{...h,time_proof:null},fact1085(),{...h,time_conflict:true}]){
  const a=await make([cost],history);assert.equal(a.transactions[0].knownGasUsd,null);assert.equal(a.transactions[0].netUsd,null);
 }
});
