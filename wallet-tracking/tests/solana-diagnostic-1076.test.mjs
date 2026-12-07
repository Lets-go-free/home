import {test} from 'node:test';import assert from 'node:assert/strict';import {readDiagnostic,compareDiagnostic} from '../supabase/functions/wallet-daily-refresh/solana-diagnostic-1076.mjs';
const rpc=(amount='9007199254740993',native=49902684)=>async(u,m,p)=>m==='getBalance'?{context:{slot:1},value:native}:{context:{slot:2},value:[{pubkey:p[1].programId,account:{owner:p[1].programId,data:{parsed:{info:{owner:'owner',mint:'mint',tokenAmount:{amount,decimals:9}}}}}}]};
test('exact large raw balances and both programs',async()=>{const a=await readDiagnostic(rpc(),'url','owner');assert.equal(a.tokens.size,2);assert.equal(compareDiagnostic(a,a).positiveTokenMints,2);assert.equal(compareDiagnostic(a,a).tokenAmountsMatch,true)});
test('one base unit difference',async()=>{const a=await readDiagnostic(rpc(),'url','owner'),b=await readDiagnostic(rpc('9007199254740994'),'url','owner');assert.equal(compareDiagnostic(a,b).tokenDifferences,2)});
test('unsafe native number rejected',async()=>assert.rejects(readDiagnostic(rpc('1',9007199254740992),'url','owner')));
test('incomplete result rejected',async()=>assert.rejects(readDiagnostic(async()=>({context:{slot:1},value:null}),'url','owner')));
test('no addresses in output',async()=>{const a=await readDiagnostic(rpc(),'url','owner');assert.doesNotMatch(JSON.stringify(compareDiagnostic(a,a)),/owner|mint|Tokenkeg/)});
import {discoverPublicReference} from '../supabase/functions/wallet-daily-refresh/solana-diagnostic-1076.mjs';
const mint='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', owner='11111111111111111111111111111111', program='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const discovery=(amount='1', actualMint=mint)=>async(u,m,p)=>{if(m==='getTokenLargestAccounts'){assert.equal(p[0],mint);return {value:[{address:owner,amount}]}};assert.equal(m,'getAccountInfo');return {value:{owner:program,data:{parsed:{info:{owner,mint:actualMint,tokenAmount:{amount}}}}}}};
test('public reference discovered from fixed positive mint',async()=>assert.equal(await discoverPublicReference(discovery(),'url'),owner));
test('zero reference rejected',async()=>assert.rejects(discoverPublicReference(discovery('0'),'url')));
test('wrong mint rejected',async()=>assert.rejects(discoverPublicReference(discovery('1','other'),'url')));

import {fixedPublicReference,diagnosticError} from '../supabase/functions/wallet-daily-refresh/solana-diagnostic-1076.mjs';
test('fixed public reference',()=>assert.equal(fixedPublicReference(),'1nc1nerator11111111111111111111111111111111'));
test('safe RPC error',()=>{assert.equal(diagnosticError('getBalance',Error('HTTP 429: secret')).message,'RPC getBalance: HTTP 429');assert.equal(diagnosticError('getBalance',Error('secret')).message,'RPC getBalance: RPC failure')});
test('positive USDC exact match required',()=>{const key=program+':'+mint;const a={lamports:'0',tokens:new Map([[key,{amount:1192341084n,decimals:6}]])};assert.equal(compareDiagnostic(a,a).positiveUsdcMatch,true);assert.equal(compareDiagnostic(a,{...a,tokens:new Map()}).positiveUsdcMatch,false)});
