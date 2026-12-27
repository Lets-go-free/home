import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyAdditionalClaim,reviewClaimPayments,verifiedMixedStakeReward,valueProvenClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs';
import {projectClaimLedger} from '../supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs';
import {readOwnTlnClaims} from '../supabase/functions/wallet-private/tln-claim-read-1085.mjs';
import {evaluateStagedClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs';
import {scanOneHistoricalRawWindow} from '../supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs';
const W='0x'+'11'.repeat(20), OTHER='0x'+'22'.repeat(20), PAY='0x'+'33'.repeat(20), ZERO='0x'+'0'.repeat(40);
const WR='0x1f4361b24ce4080ca9699ef3f9430fe5d3ce55e8',POOL='0x4857d369e18aba003ff6ec934cf046148df5d590',LP='0xc51c99af9d5c31d0c37d028500b2b344debdf188',PLUS='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736',X='0x3dda9ea88136ecede768cd374a2af37219da55e7',USDT='0x55d398326f99059ff775485246999027b3197955';
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',STAKE='0x5af417134f72a9d41143ace85b0a26dce6f550f894f2cbc1eeee8810603d91b6';
const H='0x'+'44'.repeat(32),BH='0x'+'55'.repeat(32),B=43914121,A=500n*10n**18n,R=A/2n,L=0x23812b57d9e86d8af3n;
const word=n=>BigInt(n).toString(16).padStart(64,'0'),topic=n=>'0x'+word(n);
const UID='00000000-0000-4000-8000-000000000001',WID='00000000-0000-4000-8000-000000000002';
function fixture(){
 const tx={from:W,to:WR,hash:H,blockNumber:'0x'+B.toString(16),blockHash:BH,value:'0x38d7ea4c68000',input:'0xa7d545db'+[A,PAY,USDT].map(word).join('')};
 const log=(i,address,topics,data)=>({address,topics,data,logIndex:'0x'+i.toString(16),blockNumber:tx.blockNumber,blockHash:BH,transactionHash:H,removed:false});
 const tr=(i,t,f,to,n)=>log(i,t,[TRANSFER,topic(f),topic(to)],topic(n));
 const event=(i,c,a,b)=>log(i,c,[STAKE,topic(W)],'0x'+word(a)+word(b));
 const logs=[tr(126,USDT,W,PAY,A),log(127,USDT,['0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925',topic(W),topic(WR)],topic(0)),tr(128,LP,WR,W,L),tr(129,LP,W,POOL,L),tr(130,PLUS,ZERO,W,R),
 event(131,POOL,L,A)];
 const other=[OTHER,'0x'+'66'.repeat(20),'0x'+'77'.repeat(20),'0x'+'88'.repeat(20),PAY];
 const amounts=[0x2b5e3af16b1880000n,0x2086ac35105260000n,0x15af1d78b58c40000n,0xad78ebc5ac620000n,0xad78ebc5ac620000n];
 for(let i=0;i<5;i++)logs.push(tr(132+2*i,PLUS,ZERO,other[i],amounts[i]),tr(133+2*i,X,ZERO,other[i],amounts[i]));
 logs.push(tr(142,PLUS,ZERO,'0x'+'99'.repeat(20),amounts[2]),event(143,WR,A,L));
 return {wallet:W,tx,receipt:{transactionHash:H,blockNumber:tx.blockNumber,blockHash:BH,status:'0x1',gasUsed:'0x12345',effectiveGasPrice:'0x5',logs},receiptEvidence:{receiptVerified:true,knownBridge:false,transactionSender:W,calledContract:WR,selector:'0xa7d545db'}};
}
test('anonymized historical receipt pattern: only wallet bonus is reward; principal and mixed costs excluded',async()=>{
 const f=fixture(),p=classifyAdditionalClaim(f);
 assert.equal(p.status,'proven',JSON.stringify(p));assert.equal(p.kind,'tln_plus_stake_bonus_mint');assert.equal(p.reward.raw,R.toString());
 assert.equal(p.reward.logIndex,130);assert.equal(p.stakePrincipal.payment.raw,A.toString());assert.equal(p.stakePrincipal.received.raw,L.toString());assert.equal(p.stakePrincipal.staked.raw,L.toString());
 assert.equal(p.observedMixedNativeValueRaw,'1000000000000000');assert.equal(p.nativeCallValue,undefined);
 assert.equal(verifiedMixedStakeReward(p),true);
 const pay=reviewClaimPayments({...f,claim:p});assert.equal(pay.status,'observed');assert.equal(pay.unclassifiedOutgoing,0);
 assert.deepEqual(pay.outgoing.map(x=>x.role),['stake_principal_payment','stake_principal_lp']);
 assert.equal(pay.nativeValueRole,'mixed_transaction_unallocated');
 await assert.rejects(valueProvenClaim(p,()=>{throw Error('no RPC')}),/mixed_transaction_cost_unallocated/);
 assert.equal((await evaluateStagedClaim({claim:p})).status,'cost_allocation_pending');
 const time='2024-11-28T12:00:00.000Z';
 const scope={user_id:UID,wallet_id:WID,chain_key:'bsc',tx_hash:H,block_number:B};
 const source={user_id:UID,wallet_id:WID,wallet:W,direct:[],indirect:[],bonus:[],referral:[],manual:[],
  staged:[{...scope,claim_proof:p,receipt_verified:true,reward_classification_verified:false}],
  history:[{tx_hash:H,token_address:PLUS,block_number:B,
  time_proof:{chain_key:'bsc',tx_hash:H,block_number:B,block_hash:BH,block_timestamp:time,proof_kind:'archive_block_tx_membership_v1'},
  price_point:{price_policy:'tln-vow-1085-v1',chain_key:'bsc',token_address:PLUS,block_number:B,price_usd:'0.25',price_source:'synthetic test',price_route:'synthetic test'}}]};
 const result=await projectClaimLedger(source);
 const row={id:WID,user_id:UID,is_own_wallet:true,encryption_version:1,key_version:1,evm_address_ciphertext:'fixture'};
 const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:row,error:null})};
 const read=await readOwnTlnClaims({service:{from:()=>q,rpc:async()=>({data:source,error:null})},userId:UID,walletId:WID,decryptAddress:async()=>W});
 assert.equal(read.code,200);
 assert.equal(read.data.transactions[0].entries[0].claimType,'tln_plus_stake_bonus_mint');
 assert.equal(read.data.transactions[0].entries[0].category,'bonus');
 assert.equal(read.data.transactions[0].netUsd,null);
 assert.equal(result.status,'projected');assert.equal(result.entries.length,1);assert.equal(result.entries[0].grossRaw,R.toString());
 assert.equal(result.entries[0].claimType,'tln_plus_stake_bonus_mint');assert.equal(result.entries[0].costAllocationStatus,'mixed_transaction_unallocated');assert.equal(result.transactions[0].grossUsd,62.5);
 assert.equal(result.transactions[0].netUsd,null);assert.equal(result.transactions[0].knownFeeUsd,null);assert.equal(result.transactions[0].knownGasUsd,null);
});
for(const [label,mutate] of [
 ['no actual wallet mint',f=>f.receipt.logs[4].topics[2]=topic(OTHER)],
 ['no stake event',f=>f.receipt.logs.splice(5,1)],
 ['no wrapper event',f=>f.receipt.logs.pop()],
 ['mismatched principal',f=>f.receipt.logs[3].data=topic(L+1n)],
 ['wrong bonus amount',f=>f.receipt.logs[4].data=topic(R+1n)],
 ['wallet also receives unrelated mint',f=>f.receipt.logs[6].topics[2]=topic(W)],
 ['wrong payment address',f=>f.receipt.logs[0].topics[2]=topic(OTHER)],
 ['different selector',f=>f.tx.input=f.tx.input.replace('a7d545db','00000000')],
 ['invalid bridge context',f=>f.receiptEvidence.knownBridge=true],
 ['unrecognized native value',f=>f.tx.value='0x1'],
 ['wrong receipt status',f=>f.receipt.status='0x0'],
 ['receipt identity conflict',f=>f.receipt.logs[0].transactionHash=BH],
 ['receipt block hash mismatch',f=>f.receipt.blockHash=H],
 ['log block hash mismatch',f=>f.receipt.logs[0].blockHash=H]
])test(label+' is not a proven mixed claim',()=>{const f=fixture();mutate(f);assert.notEqual(classifyAdditionalClaim(f).status,'proven')});
const cursor=7833138,from=cursor-23,head=140292184;
const target={user_id:UID,wallet_id:WID,ciphertext:'opaque',raw_cursor:cursor,updated_at:'2026-12-19T19:00:00Z'};
const empty={complete:true,directions:[{direction:'incoming',complete:true},{direction:'outgoing',complete:true}],rawDiscardedMissingContract:0,cacheRows:[]};
function rawSetup(){const saves=[];return {saves,args:{head,selectedTarget:target,leaseId:UID,commit:true,resolveWallet:async()=>W,probeIndexed:async()=>null,retryable:()=>true,now:()=>0,sb:{rpc:async(name,params)=>{saves.push({name,params});return {data:true}}}}}}
test('dense range shrinks to full overlap plus one block, saving only verified prefix',async()=>{
 const {saves,args}=rawSetup(),sizes=[];
 const r=await scanOneHistoricalRawWindow({...args,inspect:async(w,f,t)=>{assert.equal(f,from);sizes.push(t-f+1);if(t-f+1>25)throw Error('row budget');return empty}});
 assert.deepEqual(sizes,[100000,25000,6250,1562,390,97,25]);assert.equal(r.toBlock,cursor+1);assert.equal(saves.length,1);assert.equal(saves[0].params.p_from,from);assert.equal(saves[0].params.p_to,cursor+1);
});
test('minimum still dense: do not discard overlap or advance cursor',async()=>{
 const {saves,args}=rawSetup(),sizes=[];
 await assert.rejects(scanOneHistoricalRawWindow({...args,inspect:async(w,f,t)=>{sizes.push(t-f+1);throw Error('row budget')}}));
 assert.equal(sizes.at(-1),25);assert.equal(saves.length,0);
});
test('minimum fallback remains bounded after wide probe consumed time',async()=>{
 const {saves,args}=rawSetup();let t=0;const sizes=[];
 const r=await scanOneHistoricalRawWindow({...args,now:()=>t,probeIndexed:async({deadline})=>{assert.equal(deadline,14500);t=14000;return null},inspect:async(w,f,e)=>{sizes.push(e-f+1);if(e-f+1>25){t+=4000;throw Error('timeout')}return empty}});
 assert.deepEqual(sizes,[100000,25]);assert.equal(r.toBlock,cursor+1);assert.equal(saves.length,1);
});
