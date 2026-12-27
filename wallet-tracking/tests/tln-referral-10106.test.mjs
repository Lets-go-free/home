import '../js/tln-reward-verification-core.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {proveLegacyReferral,runHistoricalReferral} from '../supabase/functions/tln-vow-reward-refresh/legacy-referral-10105.mjs';
const addr=c=>'0x'+c.repeat(40),word=n=>BigInt(n).toString(16).padStart(64,'0'),pad=a=>'0x'+word(a);
const user=addr('1'),wallet=addr('2'),parent=addr('3'),zero=addr('0'),payee=addr('4');
const lp='0x72dcf845ae36401e82e681b0e063d0703bac0bba',tln='0xf7d142a354322c7560250caa0e2a06c89649e4c2';
const pool='0x4a050fa27861ae2f0d63fb5da986e56ac510b201',wrapper='0x98e2c67a060441eda304b960d06e12048e8f3703',direct='0x85f82230883693f1bbff65be1f7663ee5f0aa5f8';
function fixture(w,depth){
 const block=40000000,hash='0x'+word(9),bh='0x'+word(8),tag='0x'+block.toString(16);
 const to=w?wrapper:direct,logs=[],fields={transactionHash:hash,blockHash:bh};
 const flow=(address,a,b,n)=>logs.push({...fields,address,logIndex:logs.length,topics:['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',pad(a),pad(b)],data:pad(n)});
 const event=(address,a,b)=>logs.push({...fields,address,logIndex:logs.length,topics:['0x5af417134f72a9d41143ace85b0a26dce6f550f894f2cbc1eeee8810603d91b6',pad(user)],data:'0x'+word(a)+word(b)});
 const usd='0x55d398326f99059ff775485246999027b3197955',v='0xc0d8daa6516bab4efce440860987e735bab44160';
 if(w){flow(usd,user,payee,1000);flow(v,user,addr('5'),16);flow(v,user,payee,984);flow(lp,to,user,2500);flow(lp,user,pool,2500)}
 else flow(lp,user,to,1000);
 const chain=depth===1?[wallet]:[parent,wallet];
 for(const p of chain)flow(tln,zero,p,150);
 const index=logs.length-1;
 if(w)event(pool,2500,2000);event(to,1000,2500);
 const base={...fields,from:user,to,blockNumber:tag};
 const data=[{number:tag,hash:bh,transactions:[hash],timestamp:'0x66000000'},{...base,status:'0x1',logs},{...base,hash,value:w?'0x1':'0x0',input:w?'0xa7d545db'+word(1000)+word(payee)+word(usd):'0xa694fc3a'+word(1000)}];
 let prev=user;
 for(const p of chain){data.push(pad(1),pad(p),'0x'+word(prev)+word(p));prev=p}
 const opts={row:{hash,block},wallet,selector:()=>'',fetchFn:async(_,o)=>{const {id,params,method}=JSON.parse(o.body);if(method==='eth_call')assert.equal(params[1],tag);return {ok:true,json:async()=>({id,result:data[id-1]})}}};
 return {data,opts,c:{sender:user,recipient:wallet,block_number:block,tx_hash:hash,contract:to,log_index:index,raw_hex:pad(150),amount_raw:'150'}};
}
for(const wrapped of [false,true])for(const depth of [1,2]){
 test('historical stake '+(wrapped?'wrapper':'direct')+' level '+depth,async()=>{
  const {opts,c}=fixture(wrapped,depth);let committed=0;
  const sb={rpc:async(name,args)=>{if(name==='wallettracking_tln_referral_next_10105')return {data:c};
   assert.equal(name,'wallettracking_tln_referral_commit_10105');assert.equal(args.p_level,depth);committed++;return {data:true}}};
  assert.equal((await runHistoricalReferral({...opts,sb,decrypt:async()=>wallet})).status,'recorded');assert.equal(committed,1);
 });
}
test('wallet transfer, other contract, VOW swap, self-payment, path, event and amount conflicts excluded',async()=>{
 for(const change of [d=>d[1].logs[5].topics[1]=pad(user),d=>d[1].to=addr('6'),d=>{d[1].logs[0].address='0xf585b5b4f22816baf7629aea55b701662630397b';d[1].logs[0].topics[1]=pad(wallet);d[1].logs[5].address='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736'},d=>d[1].from=wallet,d=>d[5]='0x',d=>d[1].logs.pop(),d=>d[1].logs[1].data=pad(17),d=>d[1].logs[2].topics[1]=pad(wallet)]){
  const {opts,data}=fixture(true,1);change(data);assert.equal((await proveLegacyReferral(opts)).claim,undefined)
 }
});
