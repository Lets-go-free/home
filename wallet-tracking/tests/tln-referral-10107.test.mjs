import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../js/tln-reward-verification-core.js';
const core=globalThis.WT_TLN_REWARD_VERIFICATION_CORE;
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ui=read('projects/tln-vow/tln-vow-discovery.js');
function part(a,b){const i=ui.indexOf(a),j=ui.indexOf(b,i);assert.ok(i>=0&&j>i);return ui.slice(i,j)}
const wallet='0x'+'1'.repeat(40),sender='0x'+'2'.repeat(40),token='0xf7d142a354322c7560250caa0e2a06c89649e4c2',hash='0x'+'a'.repeat(64);
const norm=a=>String(a||'').toLowerCase(),contract='0x85f82230883693f1bbff65be1f7663ee5f0aa5f8';
const ledger={tx_hash:hash,partner_wallet:sender,token_address:token,staking_contract:contract,referral_level:2,
 wallet_net_raw:'99999000000000000000',block_timestamp:'2023-10-07T18:20:16Z'};
test('dashboard, project and details use one receipt even with duplicate overlapping snapshots',()=>{
 const mint={token,amount:128},manual={sender,hash,referralLevel:3,mints:[mint]};
 const payload={globals:{claimReferenceResult:{strong:[manual,manual]}}};
 const ctx={norm,PROJECT_REFERRAL_LEDGER:new Map([[wallet,[ledger,ledger]]]),PROJECT_REFERRAL_DECIMALS:new Map([[token,18]]),
   PROJECT_WALLET_SNAPSHOTS:new Map([[wallet,payload]]),projectSnapshotsForScope:()=>[{wallet,payload}],
   projectTokenSymbol:()=> 'TLN',projectRewardRowsForPayload:()=>[],projectBonusRowsForPayload:()=>[],
   projectReferralMintHumanAmount:m=>m.netRaw?Number(m.netRaw)/1e18:m.amount,Map};
 vm.runInNewContext(part('function projectAddTokenTotal(','function projectRewardRowsForPayload(')+part('function projectReferralDataForPayload(','function projectChainRefHtml('),ctx);
 const r=ctx.projectAggregateData();
 assert.equal(r.referralClaims,1);assert.equal(r.referralRows.length,1);assert.equal(r.referralRows[0].referralLevel,2);
 assert.equal(r.referralByToken.get(token).amount,99.999);
 assert.equal(ctx.projectDashboardRewardPeriods().referralRewards.total[0].amount,99.999);
 ctx.PROJECT_REFERRAL_LEDGER.clear();assert.equal(ctx.projectAggregateData().referralByToken.get(token).amount,128);
});
test('ledger levels are reused only with matching wallet, partner, contract, token, hash and amount',async()=>{
 let calls=0;
 const ctx={norm,PROJECT_REFERRAL_LEDGER:new Map([[wallet,[ledger]]]),resolveReferralLevel:async()=>{calls++;return {level:5}}};
 vm.runInNewContext(part('async function applyReferralLevels(','async function resolveReferralLevel('),ctx);
 const row={hash,sender,to:contract,mints:[{token,netRaw:ledger.wallet_net_raw}]};
 await ctx.applyReferralLevels([row],wallet);assert.equal(row.referralLevel,2);assert.equal(calls,0);
 await ctx.applyReferralLevels([{...row,sender:wallet}],wallet);assert.equal(calls,1);
});
test('one traversal rejects cycles, incomplete edges and chains beyond 20',async()=>{
 const addr=n=>'0x'+String(n).padStart(40,'0');
 const chain=async(_,i)=>({parent:addr(i+1)});
 assert.equal((await core.referralPath(addr(1),addr(21),chain)).level,20);
 assert.equal((await core.referralPath(addr(1),addr(22),chain,40)).reason,'max_depth');
 assert.equal((await core.referralPath(sender,wallet,()=>({parent:sender}))).reason,'cycle');
 assert.equal((await core.referralPath(sender,wallet,()=>null)).reason,'parent_unresolved');
});
test('generated core matches browser code exactly',()=>{
 const edge=read('supabase/functions/tln-vow-reward-refresh/index.ts');
 assert.ok(edge.includes(read('js/tln-reward-verification-core.js').trimEnd()));
});
