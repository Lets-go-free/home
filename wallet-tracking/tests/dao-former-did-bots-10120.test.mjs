import test from 'node:test';
import assert from 'node:assert/strict';
import {DID,MODEL,transferChain,mintCandidates,proveMint,readFormerDidMints,readFormerDidBot} from '../supabase/functions/wallet-private/dao-former-did-bots-10120.mjs';
import {CONTRACT} from '../supabase/functions/wallet-private/dao-minebot-name-10117.mjs';
const zero='0x'+'0'.repeat(40),old='0x025893f37f6e55ab6f6731808d50b4d3a20b1e46',current='0x15501050e0b4723f1d7799e74b663b68190f1961',other='0x16d57ad00a5674a95fe8acd65fd85434099f1e29';
const did='32934',id='54621',hash='0x4b624dad3ae6cf6dd19c82a0237624128233307d81d66d5b60038207a3dfdcd4';
const topic=x=>'0x'+BigInt(x).toString(16).padStart(64,'0'),data=(...x)=>'0x'+x.map(x=>topic(x).slice(2)).join('');
const transfer='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',token='0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f';
const row=(contract,id,from,to,block,txHash)=>({chainId:'2786',tokenAddress:contract,tokenId:id,from,to,blockNumber:block,txHash,timestamp:'2025-03-31T18:57:11.000Z'});
const page=(items)=>({items,link:{}});
const owners=page([row(DID,did,old,current,12010669,topic(3)),row(DID,did,zero,old,348636,topic(1))]);
const bots=page([row(CONTRACT,id,old,other,12010649,topic(2)),row(CONTRACT,id,zero,old,389659,hash)]);
const event={address:CONTRACT,topics:[MODEL,topic(old),topic(id)],data:data(did,5,31557600,22),blockNumber:'0x'+(389659).toString(16),logIndex:'0x2b',transactionHash:hash};
const r={transactionHash:hash,status:'0x1',blockNumber:event.blockNumber,from:old,logs:[{address:CONTRACT,topics:[transfer,topic(zero),topic(old),topic(id)],data:'0x',logIndex:'0x2a'},event,{address:token,topics:[transfer,topic(old),topic(other)],data:data(10000n*10n**18n),logIndex:'0x01'}]};
const c={id,wallet:old,hash,block:389659},interval={wallet:old,from:348636,to:12010669};
test('historical DID and bot transfer paths independent; actual reference IDs and model event, synthetic payment',()=>{
 assert.equal(transferChain(owners,DID,did).at(-1).to,current);
 assert.deepEqual(mintCandidates([event],did,interval),[c]);
 const p=proveMint(did,c,r,transferChain(bots,CONTRACT,id));assert.equal(p.name,'Galactic');assert.equal(p.owner,other);assert.equal(p.paid,'10000000000000000000000');
});
test('wrong DID, duplicate log, incomplete pages and broken ownership cannot be promoted',()=>{
 assert.deepEqual(mintCandidates([event],'1',interval),[]);
 assert.throws(()=>mintCandidates([event,event],did,interval));
 assert.throws(()=>mintCandidates(Array(100).fill(event),did,interval));
 assert.throws(()=>transferChain({...bots,link:{next:'x'}},CONTRACT,id));
 assert.throws(()=>transferChain(page([bots.items[0]]),CONTRACT,id));
 assert.throws(()=>transferChain(page([{...bots.items[0],from:current},bots.items[1]]),CONTRACT,id));
 assert.equal(proveMint('1',c,r,transferChain(bots,CONTRACT,id)),null);
});
test('no inferred price for multiple mints; bad receipt is rejected',()=>{
 const copy=structuredClone(r);copy.logs.push({...copy.logs[0],topics:[transfer,topic(zero),topic(old),topic(999)]});
 assert.equal(proveMint(did,c,copy,transferChain(bots,CONTRACT,id)).paid,null);
 copy.status='0x0';assert.equal(proveMint(did,c,copy,transferChain(bots,CONTRACT,id)),null);
});
test('bounded public API and independent re-verification of browser candidates',async()=>{
 let calls=0;
 const fetchFn=async url=>{calls++;const u=new URL(url);assert.equal(u.hostname,'api.routescan.io');
 let body;if(u.searchParams.get('tokenAddress')===DID)body=owners;
 else if(u.searchParams.get('tokenAddress')===CONTRACT)body=bots;
 else if(u.searchParams.get('action')==='getLogs'){assert.equal(u.searchParams.get('topic1'),topic(old));assert.equal(u.searchParams.get('fromBlock'),'348637');body={status:'1',result:[event]};}
 else {assert.equal(u.searchParams.get('txhash'),hash);body={result:r};}
 return new Response(JSON.stringify(body));};
 const d=await readFormerDidMints(did,{fetchFn});assert.deepEqual(d,{status:'verified',current,former:1,candidates:[c]});
 assert.equal((await readFormerDidBot(did,c,{fetchFn})).proof.owner,other);
 assert.equal(calls,5);assert.equal((await readFormerDidBot(did,{...c,wallet:current},{fetchFn})).status,'unresolved');
});
test('three actual reference model codes and distinct current owners',()=>{
 for(const [n,code,b,h,holder] of [
  ['54618',1,389620,'0xe4fc22919acd04db82ffc32346ef28897b6c6d916fac40ab448db52a0eca6b42',old],
  ['54621',5,389659,hash,other],
  ['61610',4,936017,'0xb343c1ded143a01b4d5c4908428b732ec7ccb3a5f686749f42e72d9b73b53775',other]
 ]){
  const m={id:n,wallet:old,hash:h,block:b},mint=row(CONTRACT,n,zero,old,b,h),blockNumber='0x'+b.toString(16);
  const ev={...event,topics:[MODEL,topic(old),topic(n)],data:data(did,code,31557600,22),blockNumber,transactionHash:h};
  const receipt={transactionHash:h,status:'0x1',blockNumber,from:old,logs:[{...r.logs[0],topics:[transfer,topic(zero),topic(old),topic(n)]},ev]};
  const chain=transferChain(page(holder===old?[mint]:[mint,row(CONTRACT,n,old,other,12010649,topic(9))]),CONTRACT,n);
  const proof=proveMint(did,m,receipt,chain);assert.equal(proof.name,{1:'Lunar',4:'Nova',5:'Galactic'}[code]);assert.equal(proof.owner,holder);assert.equal(proof.paid,null);
 }
});
