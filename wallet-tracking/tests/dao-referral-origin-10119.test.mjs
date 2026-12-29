import test from 'node:test';
import assert from 'node:assert/strict';
import {REWARD,CREDIT,WITHDRAW,reconcile,verifyCredit,readReferralLedger} from '../supabase/functions/wallet-private/dao-referral-origin-10119.mjs';
const source='0x5e3ae9a058276e5a40833493e2276eef5c01a6f2', modern='0xf04df2be07690860689dea4df94f7eb8c7aa8294';
const payer='0x'+'1'.repeat(40), recipient='0x'+'2'.repeat(40);
const did='123',buyerDid='456',wei=10n**18n;
const word=x=>BigInt(x).toString(16).padStart(64,'0');
const t=x=>'0x'+word(x);
const title='Membership Purchase';
const reason=Buffer.from(title).toString('hex').padEnd(64,'0');
const data=(...w)=>'0x'+w.map(word).join('');
const hh=x=>t(x), log=(address,topics,data,idx)=>({address,topics,data,logIndex:'0x'+idx.toString(16)});
function led(block,idx,tx,a,credit=true,contract=source){
 const raw=credit?data(100,a,a,192,100000000,18,title.length)+reason:data(110,recipient,a,a,100000000,18);
 return {...log(REWARD,[credit?CREDIT:WITHDRAW,t(credit?contract:recipient),t(did)],raw,idx),blockNumber:'0x'+block.toString(16),transactionHash:hh(tx)};
}
function receipt(isModern=false){
 const s=isModern?modern:source;
 const c=led(100,5,1,wei*10n,true,s);
 const p=log(s,[isModern?'0xbaa86636dfb99a9030aa502930742a71ed733e3feb12106a791699d019f2b7e6':'0x563129944135c288ca4eda2a4d855a2bb7793a940c0108d7fb957494127f907d',t(payer),t(1),...(!isModern?[t(777)]:[])],data(100,buyerDid,payer,wei*50n,isModern?160:192,...(!isModern?[776]:[]),title.length)+reason,2);
 const transfer=log('0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f',['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',t(s),t(REWARD)],data(wei*10n),4);
 const dist=log(s,['0x00b1b2f9b212f42fc16317f2c4aa5d3f9523517f963580454f3a24431d8467f4',t(777),t(did)],data(wei*10n,64,title.length)+reason,6);
 return [{transactionHash:hh(1),blockNumber:'0x64',status:'0x1',from:payer,logs:[p,transfer,c,...(!isModern?[dist]:[])]},reconcile([c,led(101,1,2,wei*10n,false)],did,101)[0].credits[0]];
}
test('complete history: two credits, one withdrawal, exact integer token units',()=>{
 const g=reconcile([led(1,5,1,wei*2n),led(2,6,2,wei*3n),led(3,1,3,wei*5n,false)],did,3);
 assert.equal(g[0].amount,(wei*5n).toString());assert.equal(g[0].credits.length,2);
});
test('incomplete history, partial withdrawal, duplicate or wrong DID fails closed',()=>{
 const a=led(1,5,1,wei*2n),b=led(3,1,3,wei*5n,false);
 for(const rows of [[b],[a,b],[a,a],[{...a,topics:[CREDIT,t(source),t(999)]}]])assert.throws(()=>reconcile(rows,did,3));
});
test('legacy and newer purchase formats resolve the real DID, not purchase sequence number',()=>{
 for(const modern of [false,true]){const [r,c]=receipt(modern);assert.equal(verifyCredit(r,did,c)?.did,buyerDid);assert.equal(verifyCredit(r,did,c)?.wallet,payer);}
});
test('wrong amount, payer, receipt status, topic, missing transfer or duplicate purchase fails closed',()=>{
 const [r,c]=receipt();
 assert.equal(verifyCredit(r,did,{...c,amount:'1'}),null);
 for(const mutate of [
  r=>r.from=recipient,r=>r.status='0x0',r=>r.logs[0].topics[3]=t(778),
  r=>r.logs.splice(1,1),r=>r.logs.push(r.logs[0]),r=>r.logs[0].data=data(100,999,recipient,wei,192,1,0)
 ]){const copy=structuredClone(r);mutate(copy);assert.equal(verifyCredit(copy,did,c),null);}
});
test('public ledger scope and provider response checks',async()=>{
 let called=0;
 const result=await readReferralLedger(did,101,{fetchFn:async url=>{
  called++;const u=new URL(url);assert.equal(u.hostname,'api.routescan.io');assert.equal(u.searchParams.get('topic2'),t(did));assert.equal(u.searchParams.get('address'),REWARD);
  return new Response(JSON.stringify({status:'1',result:[led(100,5,1,wei),led(101,1,2,wei,false)]}));
 }});
 assert.equal(called,1);assert.equal(result.status,'verified');assert.equal(result.groups.length,1);
});
test('browser result is tied to exact wallet, DID, block, hash and raw amount; combined credits stay display-only',async()=>{
 const fs=await import('node:fs'), vm=await import('node:vm');
 const src=fs.readFileSync(new URL('../projects/dao1/dao1.js',import.meta.url),'utf8');
 const start=src.indexOf('  let referralOriginUser='),end=src.indexOf('  function renderReferralRewardsTab(){',start);
 assert.ok(start>0&&end>start);
 const [r,c]=receipt();
 const p=verifyCredit(r,did,c);
 const payout={raw_input:'0x2e1a7d4d'+word(did),to_address:REWARD,tx_hash:hh(2),wallet_address:recipient,block_number:101,_referralFlows:[{token_decimals:18,amount_raw:(wei*10n).toString()}]};
 let calls=0;
 const ctx=vm.createContext({getContext:()=>({currentUser:{id:'user1'}}),lower:x=>String(x||'').toLowerCase(),rowWalletAddress:r=>r.wallet_address,REFERRAL_REWARD_CONTRACT:REWARD,isVerifiedReferralFlow:()=>true,verifiedReferralRewards:x=>x,tabWalletFilteredRows:x=>x,transactionRows:[payout],referralFilterWallet:'__all',renderReferralRewardsTab:()=>{},dao1TeamAliasFor:()=>'',escapeHtml:String,EXPLORER:'https://example.test',dao1WalletPrivate:async(action)=>{
  calls++;
  if(action==='dao_referral_ledger_10119')return {status:'verified',groups:[{hash:hh(2),block:101,wallet:recipient,amount:(wei*10n).toString(),credits:[c]}]};
  return {status:'verified',proof:p};
 }});
 vm.runInContext(src.slice(start,end),ctx);
 await vm.runInContext('loadReferralOrigins()',ctx);
 const good=vm.runInContext('referralOriginHtml(transactionRows[0])',ctx);
 assert.match(good,/DID #456/);assert.match(good,/10\.00 wUSDT/);
 await vm.runInContext('loadReferralOrigins()',ctx);assert.equal(calls,2);
 assert.doesNotMatch(vm.runInContext('referralOriginHtml({...transactionRows[0],wallet_address:"0x"+"3".repeat(40)})',ctx),/DID #456/);
 assert.equal(payout._referralFlows.length,1);assert.equal(payout._referralFlows[0].amount_raw,(wei*10n).toString());
});
