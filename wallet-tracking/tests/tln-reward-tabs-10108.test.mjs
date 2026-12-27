import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=file=>fs.readFileSync(new URL('../projects/tln-vow/'+file+'.js',import.meta.url),'utf8');
const ui=src('tln-vow-discovery');
const part=(a,b)=>{const i=ui.indexOf('function '+a+'('),j=ui.indexOf('function '+b+'(',i);assert.ok(i>=0&&j>i,a);return ui.slice(i,j)};
const token='0xf7d142a354322c7560250caa0e2a06c89649e4c2',wallet='0x'+'a'.repeat(40),other='0x'+'b'.repeat(40);
const id=n=>'00000000-0000-4000-8000-00000000000'+n;
function fixture(){
 const mounts={projectReferralAggregate:{style:{}},projectStakingsAggregate:{style:{}}};
 const ctx={window:{},Map,Date,PROJECT_WALLET_FILTER:wallet,tlnWallets:[wallet,other].map(evm_address=>({evm_address})),
 PROJECT_WALLET_SNAPSHOTS:new Map(),PROJECT_REFERRAL_LEDGER:new Map(),PROJECT_INDIRECT_LEDGER:new Map(),
 PROJECT_REFERRAL_DECIMALS:new Map([[token,18]]),PROJECT_REWARD_SUMMARY_FALLBACK_SCOPE:'',PROJECT_REWARD_SUMMARY_FALLBACK:null,
 norm:v=>String(v||'').toLowerCase(),esc:String,projectWalletLabel:String,projectTokenSymbol:()=> 'TLN',
 projectStakingPositionOverviewHtml:lots=>'positions='+lots.length,projectBonusRowsForPayload:()=>[],
 projectReferralMintHumanAmount:m=>Number(m.netRaw)/1e18,short:String,projectChainRefHtml:String,referralStakeAmountHtmlDiscovery:()=>'',displayTokenAmount:String,
 $:name=>mounts[name],mounts};
 vm.runInNewContext(src('tln-claims-1085'),ctx);
 vm.runInNewContext([part('collectAllWalletRewardRows','collectReferralRewardRows'),part('projectSnapshotsForScope','projectTokenSymbol'),
 part('projectAddTokenTotal','projectBonusRowsForPayload'),part('projectReferralDataForPayload','projectChainRefHtml'),
 part('projectReferralDetailHtml','projectRewardSummaryHasData'),part('renderProjectAggregateDetails','projectPayloadFromGlobalOnchainDetail'),
 ui.match(/function projectSnapshotForWallet\(wallet\).*$/m)[0]].join('\n'),ctx);
 return ctx;
}
const tx=(i,category,grossRaw,status='deferred_tln')=>({tx:'0x'+String(i).padStart(64,'0'),blockTimestamp:'2023-10-07T18:20:16Z',block:1,blockHash:'0x'+'f'.repeat(64),
 grossStatus:'deferred_only',costStatus:'pending',canonicalClaims:0,pricedClaims:0,pendingClaims:0,deferredEntries:1,unresolvedEntries:0,
 knownGrossUsd:null,grossUsd:null,knownFeeUsd:null,knownGasUsd:null,knownCollateralDepositUsd:null,feeUsd:null,gasUsd:null,netUsd:null,
 entries:[{token,category,status,grossRaw,referralLevel:1}]});
test('checked wallet response to both tabs without snapshots, exclusions and scope changes',async()=>{
 const c=fixture(),session={currentUser:{id:id(1)},wallets:c.tlnWallets.map((w,i)=>({...w,id:id(i+2)}))};
 let calls=0;
 c.historicalClaimsView=c.window.WTTlnHistoricalClaims.create({getContext:()=>session,getFilter:()=>c.PROJECT_WALLET_FILTER,getMount:()=>null,
 invoke:async({action,wallet_id})=>{
 calls++;assert.equal(action,'tln_claims_read_1085');
 return {data:{action,ok:true,userId:id(1),walletId:wallet_id,wallet:wallet_id===id(2)?wallet:other,historyComplete:false,
 transactions:wallet_id===id(2)?[tx(1,'staking','124929523800325374000'),tx(2,'referral','99999000000000000000'),
 tx(3,'redemption','100000000000000000000','canonical'),tx(4,'staking','1','conflict'),tx(5,'transfer','1'),tx(6,'swap','1'),tx(7,'referral','1','manual_only_needs_proof')]:[]}};
 }});
 await c.historicalClaimsView.load();await c.historicalClaimsView.load();assert.equal(calls,1);
 c.renderProjectAggregateDetails();
 assert.match(c.mounts.projectStakingsAggregate.innerHTML,/124\.929523800325374<.*positions=0/s);
 assert.match(c.mounts.projectReferralAggregate.innerHTML,/99\.999<.*Level 1/s);
 c.PROJECT_WALLET_FILTER=other;assert.equal(c.historicalClaimsView.rewardRead(),null);
 await c.historicalClaimsView.load();c.renderProjectAggregateDetails();assert.doesNotMatch(c.mounts.projectReferralAggregate.innerHTML,/99\.999/);
 c.PROJECT_WALLET_FILTER='all';await c.historicalClaimsView.load();c.renderProjectAggregateDetails();
 assert.match(c.mounts.projectReferralAggregate.innerHTML,/99\.999/);
 session.currentUser.id=id(8);assert.equal(c.historicalClaimsView.rewardRead(),null);
});
test('one receipt across sources and no older total masking details',()=>{
 const c=fixture(),r=tx(1,'referral','99999000000000000000'),s=tx(2,'staking','1000000000000000000');
 c.historicalClaimsView={rewardRead:()=>({rows:[r,s].map(t=>({...t,wallet}))})};
 c.PROJECT_REFERRAL_LEDGER.set(wallet,[{token_address:token,tx_hash:r.tx,wallet_net_raw:r.entries[0].grossRaw,block_timestamp:r.blockTimestamp,referral_level:1}]);
 c.PROJECT_REWARD_SUMMARY_FALLBACK_SCOPE=wallet;c.PROJECT_REWARD_SUMMARY_FALLBACK={referralRewards:{total:[{address:token,amount:300}]}};
 c.renderProjectAggregateDetails();assert.match(c.mounts.projectReferralAggregate.innerHTML,/99\.999<.*Level 1/s);
 c.PROJECT_WALLET_SNAPSHOTS.set(wallet,{globals:{claimReferenceResult:{strong:[{hash:r.tx,mints:[{token,netRaw:'1'}]}]}}});
 c.projectRewardRowsForPayload=()=>[{claim:{token,hash:s.tx,amount:1}}];
 const d=c.projectAggregateData({wallets:[wallet],read:c.historicalClaimsView.rewardRead()});
 assert.equal(d.stakingClaims,1);assert.equal(d.referralRows.length,1);assert.equal(c.projectRewardDisplay(d.referralByToken.get(token)),'99.999');
});
