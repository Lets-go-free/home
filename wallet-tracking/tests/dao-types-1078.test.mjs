import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {verifyLegacyNativeMint866,NATIVE_MINTER_866,MINT_SELECTOR_866,NATIVE_MINTED_TOPIC_866} from '../supabase/functions/dao-reward-refresh/legacy-native-mint-866.js';
const src=readFileSync(new URL('../supabase/functions/dao-reward-refresh/index.ts',import.meta.url),'utf8');
function part(a,b){const i=src.indexOf(a);assert.ok(i>=0,a);const j=src.indexOf(b,i);assert.ok(j>i,b);return src.slice(i,j);}
const proofGuard=new Function('proof',part("if(proof.status!=='verified'||proof.reason!=='matched-native-minter-call-and-event')",'const amount=assessHistoricalRawAmount886')+'return proof;');
const wallet='0x'+'11'.repeat(20),sender='0x'+'22'.repeat(20),topic=a=>'0x'+a.slice(2).padStart(64,'0'),raw='1000000000000000000',amount=BigInt(raw).toString(16).padStart(64,'0');
test('native evidence guard accepts real matching trace and event; rejects incomplete and mismatched counts',()=>{
 const proof=verifyLegacyNativeMint866({type:'call',from:sender,to:NATIVE_MINTER_866,input:MINT_SELECTOR_866+topic(wallet).slice(2)+amount},[{address:NATIVE_MINTER_866,topics:[NATIVE_MINTED_TOPIC_866,topic(sender),topic(wallet)],data:'0x'+amount,index:0}],wallet);
 assert.equal(proofGuard(proof).amountRaw,raw);
 for(const field of ['amountRaw','amountAptm','mintCalls','mintEvents']){const missing={...proof};delete missing[field];assert.throws(()=>proofGuard(missing),/Incomplete/);}
 assert.throws(()=>proofGuard({...proof,mintEvents:2}),/Incomplete/);
 assert.throws(()=>proofGuard({...proof,amountRaw:'0'}),/Incomplete/);
 assert.throws(()=>proofGuard({...proof,status:'needs_review'}),/Strict native/);
});
test('price preview and empty batch are successful; blocked batch remains unsuccessful',()=>{
 const expression=part("ok:!('results' in result",',mode:body.mode').slice(3);
 const ok=new Function('result','return '+stripTypeScriptTypes(expression));
 assert.equal(ok({targets:[],processed:0}),true);assert.equal(ok({stopped:'no_pending'}),true);
 assert.equal(ok({results:[{status:'priced'}]}),true);assert.equal(ok({results:[{status:'blocked'}]}),false);
});
test('pagination handles empty selection and 20/21 item boundaries',()=>{
 const expression=part('nextAfter:pending.length>20',',\n     notice:').slice('nextAfter:'.length);
 const next=new Function('pending','selected','lower','return '+expression);
 const rows=Array.from({length:21},(_,i)=>({address:String(i)}));
 assert.equal(next([],[],String),null);assert.equal(next(rows.slice(0,20),rows.slice(0,20),String),null);assert.equal(next(rows,rows.slice(0,20),String),'19');assert.equal(next(rows,[],String),null);
});
test('DAO staging stays partial for incomplete streams or outstanding checks',()=>{
 const code=part('const partial=!result.transactionScan.complete','const transition=');
 const partial=new Function('result',code+'return partial;');
 const complete={transactionScan:{complete:true},flowScan:{complete:true},referralScan:{complete:true}};
 assert.equal(partial(complete),false);
 for(const patch of [{transactionScan:{complete:false}},{flowScan:{complete:false}},{referralScan:{complete:false}},{pendingHistoricalChecks:1},{pendingPayoutChecks:1}])assert.equal(partial({...complete,...patch}),true);
});
test('unregistered token has no assumed decimals, conflicting metadata rejected',()=>{
 const code=part('const registered=rows?.length===1','let observed:any=null;');
 const evaluate=new Function('return '+stripTypeScriptTypes('(function(rows,token,refresh){'+code+'return {cached};})'))();
 const saved=globalThis.WTDaoAssetPolicy;globalThis.WTDaoAssetPolicy={technicalDecimals:v=>Number.isInteger(v)?v:null};
 try{assert.equal(evaluate([],wallet,false).cached,null);assert.equal(evaluate([{decimals:6,decimals_status:'verified'}],wallet,false).decimals,6);assert.equal(evaluate([{decimals:6,decimals_status:'conflict'}],wallet,false).reason,'technical-decimals-conflict');}finally{globalThis.WTDaoAssetPolicy=saved;}
});
