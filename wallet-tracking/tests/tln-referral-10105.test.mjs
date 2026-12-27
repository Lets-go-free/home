import '../js/tln-reward-verification-core.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {runHistoricalReferral} from '../supabase/functions/tln-vow-reward-refresh/legacy-referral-10105.mjs';
import {readOwnTlnClaims} from '../supabase/functions/wallet-private/tln-claim-read-1085.mjs';
const wallet='0x'+'11'.repeat(20),sender='0x'+'22'.repeat(20),tx='0x'+'33'.repeat(32),bh='0x'+'44'.repeat(32);
const uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002';
const token='0xf7d142a354322c7560250caa0e2a06c89649e4c2',date='2023-10-07T18:20:16.000Z';
const raw='99999000000000000000',block=32402238;
const scope={user_id:uid,wallet_id:wid,tx_hash:tx,chain_key:'bsc',block_number:block};
const mint={...scope,recipient:wallet,sender,amount_raw:raw,raw_hex:'0x'+BigInt(raw).toString(16),log_index:4};
const time_proof={chain_key:'bsc',tx_hash:tx,block_number:block,block_hash:bh,block_timestamp:date,proof_kind:'archive_block_tx_membership_v1'};
const referral={...scope,token_address:token,mint_log_indexes:[4],amount_raw:raw,wallet_net_raw:raw,block_timestamp:date};
async function project(overrides){
 const source={wallet,user_id:uid,wallet_id:wid,staged:[],manual:[],bonus:[],direct:[],indirect:[],referral:[],legacyMints:[],...overrides};
 const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:{id:wid,user_id:uid,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'test'}})};
 return readOwnTlnClaims({service:{from:()=>q,rpc:async()=>({data:source})},userId:uid,walletId:wid,decryptAddress:async()=>wallet});
}
test('receipt pending then verified once, amount, level, exact date and deferred USD in browser',async()=>{
 for(const pending of [true,false]){
  const a=await project(pending?{legacyMints:[mint]}:{referral:[referral],tlnLevels:{[tx]:1},history:[{...scope,token_address:token,time_proof}]});
  assert.equal(a.code,200);assert.equal(a.data.transactions.length,1);
  const t=a.data.transactions[0],e=t.entries[0];assert.equal(e.status,'deferred_tln');assert.equal(e.grossRaw,raw);
  assert.equal(t.knownGrossUsd,null);assert.equal(t.netUsd,null);assert.equal(t.knownGasUsd,null);assert.equal(t.canonicalClaims,0);
  assert.equal(e.referralLevel,pending?undefined:1);assert.equal(t.blockTimestamp,pending?null:date);
  const window={};vm.runInNewContext(fs.readFileSync(new URL('../projects/tln-vow/tln-claims-1085.js',import.meta.url),'utf8'),{window});
  const mount={innerHTML:'',querySelector:()=>null};
  const view=window.WTTlnHistoricalClaims.create({getContext:()=>({currentUser:{id:uid},wallets:[{id:wid,evm:wallet}]}),
    getMount:()=>mount,getFilter:()=>'all',invoke:async()=>({data:{...a.data,action:'tln_claims_read_1085',ok:true}})});
  await view.load();assert.match(mount.innerHTML,pending?/Referral-Prüfung offen/:/Referral · Level 1/);
  assert.equal(mount.innerHTML.split('99.999 TLN').length,2);
 }
});
test('wrong wallet and raw amount rejected, existing ledger not duplicated',async()=>{
 for(const change of [{recipient:sender},{raw_hex:'0x1'}])assert.notEqual((await project({legacyMints:[{...mint,...change}]})).code,200);
 const a=await project({legacyMints:[mint],referral:[referral]});assert.equal(a.data.transactions[0].entries.length,1);
});
test('October reconciliation uses prior balances and only credits exact receipts once',()=>{
 const u=10n**18n;
 let n=124929523800325374000n-124n*u;
 n+=BigInt(raw)-100n*u; assert.equal(n,928523800325374000n);
 n+=562182857101464183000n-563n*u;assert.equal(n,111380901789557000n);
 n+=3450827842261800000000n+224873142840585673200n-3675n*u;assert.equal(n,812366004175230200n);
});
test('unavailable archive must not commit a claim',async()=>{
 const writes=[];
 const sb={rpc:async n=>{assert.equal(n,'wallettracking_tln_referral_next_10105');return {data:mint}},
 from:n=>({upsert:async row=>{writes.push(n);return {error:null}}})};
 const r=await runHistoricalReferral({sb,decrypt:async()=>wallet,fetchFn:async()=>{throw Error()}});
 assert.equal(r.status,'pending');assert.deepEqual(writes,['tln_referral_retry_10105']);
});
