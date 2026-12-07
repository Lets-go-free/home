import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
import {independentSolanaUrl,readSolanaWithFallback,readSolanaPositions} from '../supabase/functions/wallet-daily-refresh/solana-provider-1076.mjs';
import {readDiagnostic,compareDiagnostic,fixedPublicReference,diagnosticError} from '../supabase/functions/wallet-daily-refresh/solana-diagnostic-1076.mjs';
const source=readFileSync(new URL('../supabase/functions/wallet-daily-refresh/index.ts',import.meta.url),'utf8');
const code=stripTypeScriptTypes(source).replace(/^import .*$/gm,'');
const primary='https://api.mainnet.solana.com',archive='https://solana-mainnet.g.alchemy.com/v2',owner='public-owner-fixture',p1='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',p2='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const chain={chain_key:'sol',wallet_type:'sol',native_symbol:'SOL',balance_provider:'solana_rpc',rpc_url:primary,archive_rpc_url:archive,archive_rpc_provider:'alchemy'};
const tokens=[{address:'classic-mint',symbol:'USDC',decimals:6},{address:'2022-mint',symbol:'T22',decimals:3}];
const row=(program,pubkey,mint,amount,decimals,who=owner)=>({pubkey,account:{owner:program,data:{parsed:{info:{owner:who,mint,tokenAmount:{amount,decimals}}}}}});
function worker({failPrimary=false,failBackup=false,guard=true,empty=false,malformed=false,wrongUnits=false,wrongOwner=false,unsafeNative=false}={}){
 let handler;const calls=[],logs=[],env={WALLET_DAILY_REFRESH_SECRET:'mock-refresh-secret',WALLET_ENCRYPTION_MASTER_KEY_V1:'mock-master',SUPABASE_URL:'https://test-db.example',SUPABASE_SERVICE_ROLE_KEY:'mock-service-secret',ALCHEMY_API_KEY:'mock-alchemy-secret'};
 const ctx={URL,Response,Request,AbortController,setTimeout,clearTimeout,TextEncoder,TextDecoder,createClient:()=>({}),Deno:{env:{get:k=>env[k]},serve:fn=>{handler=fn}},console:{info:x=>logs.push(x),warn:()=>{},error:()=>{}},independentSolanaUrl,readSolanaWithFallback,readSolanaPositions,readDiagnostic,compareDiagnostic,fixedPublicReference,diagnosticError,fetch:async(url,options)=>{
  const u=new URL(url), req=JSON.parse(options.body||'{}');
  if(u.hostname==='test-db.example'){
   if(u.pathname.endsWith('wallettracking_alchemy_gate_1028')){calls.push('guard');return Response.json({allowed:guard});}
   if(u.pathname.endsWith('wallettracking_alchemy_event_1028')){calls.push('event:'+req.p_event);return new Response(null,{status:204});}
   throw Error('unexpected guard request');
  }
  const alchemy=u.hostname.endsWith('.alchemy.com');calls.push((alchemy?'alchemy:':'primary:')+req.method);
  if(req.method==='getTokenAccountsByOwner'&&req.params[1].programId===p2&&((!alchemy&&failPrimary)||(alchemy&&failBackup)))return new Response('rate limited',{status:503});
  if(req.method==='getBalance'){
   assert.equal(req.params[1].commitment,'finalized');
   return Response.json({result:{context:{slot:11},value:empty?0:unsafeNative?9007199254740992:49902684}});
  }
  assert.equal(req.method,'getTokenAccountsByOwner');assert.equal(req.params[2].commitment,'finalized');
  const p=req.params[1].programId;assert.ok([p1,p2].includes(p));
  const value=empty?[]:p===p1?[row(p1,'a','classic-mint','1000001',6,wrongOwner?'other':owner),row(p1,'b','classic-mint','2000002',6),row(p1,'c','unlisted','10',0)]:[row(p2,'d','2022-mint','5555',wrongUnits?4:3)];
  return Response.json({result:{context:{slot:12},value:malformed&&p===p2?null:value}});
 }};vm.createContext(ctx);vm.runInContext('(function(){\n'+code+'\n globalThis.readSol=readSol;\n})()',ctx);return {ctx,calls,logs,handler};
}
test('production readSol uses independent configured RPC, finalized native and both token programs, aggregates known tokens only',async()=>{
 const x=worker(),out=[];assert.equal(await x.ctx.readSol(chain,owner,tokens,{},out),'independent');
 assert.deepEqual(JSON.parse(JSON.stringify(out.map(e=>[e.address,e.amount]))),[[null,0.049902684],['classic-mint',3.000003],['2022-mint',5.555]]);
 assert.deepEqual(x.calls,['primary:getBalance','primary:getTokenAccountsByOwner','primary:getTokenAccountsByOwner']);
 assert.deepEqual(x.logs,['Daily refresh: Solana provider independent']);
});
test('production readSol keeps zero native position for empty wallet, no guard calls even when guard blocked',async()=>{const x=worker({empty:true,guard:false}),out=[];assert.equal(await x.ctx.readSol(chain,owner,tokens,{},out),'independent');assert.equal(out.length,1);assert.equal(out[0].amount,0);assert.ok(!x.calls.includes('guard'));});
test('production transient failure on last request retries entire Solana chain through guarded Alchemy once',async()=>{const x=worker({failPrimary:true}),out=[];assert.equal(await x.ctx.readSol(chain,owner,tokens,{},out),'alchemy');assert.equal(out.length,3);assert.equal(x.calls.filter(c=>c==='guard').length,3);assert.equal(x.calls.filter(c=>c.startsWith('alchemy:')).length,3);assert.equal(x.calls.filter(c=>c.startsWith('primary:')).length,3);assert.equal(x.calls.filter(c=>c==='event:success').length,3);});
test('production guard block prevents fallback provider network calls and leaves no partial positions',async()=>{const x=worker({failPrimary:true,guard:false}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),/guard blocked/);assert.equal(out.length,0);assert.equal(x.calls.filter(c=>c.startsWith('alchemy:')).length,0);assert.equal(x.calls.filter(c=>c==='guard').length,1);});
test('production failure of both providers leaves no partial positions or credential in error',async()=>{const x=worker({failPrimary:true,failBackup:true}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),e=>/providers unavailable/.test(e.message)&&!e.message.includes('mock-alchemy-secret'));assert.equal(out.length,0);});
test('production rejects metadata mismatch without fallback, even after native and first token succeeded',async()=>{const x=worker({wrongUnits:true}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),/metadata mismatch/);assert.equal(out.length,0);assert.ok(!x.calls.includes('guard'));});
test('production rejects wrong token account owner without fallback',async()=>{const x=worker({wrongOwner:true}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),/invalid account/);assert.equal(out.length,0);assert.ok(!x.calls.includes('guard'));});
test('production rejects unsafe native integer, no imprecise balance is published',async()=>{const x=worker({unsafeNative:true}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),/unsafe integer/);assert.equal(out.length,0);});
test('production incomplete token result cannot be interpreted as empty wallet',async()=>{const x=worker({malformed:true}),out=[];await assert.rejects(x.ctx.readSol(chain,owner,tokens,{},out),/providers unavailable/);assert.equal(out.length,0);});
test('preview reuses production scan and returns before claim/complete/finalize',()=>{const block=source.slice(source.indexOf("if(body?.mode==='solana-production-preview-1076')"),source.indexOf("if(body?.mode==='solana-provider-diagnostic-1076'"));assert.match(block,/await scanWallet\(/);assert.match(block,/snapshotWritten:false/);assert.doesNotMatch(block,/wallettracking_daily_(claim|complete|finalize|fail)/);assert.ok(source.indexOf("req.headers.get('x-wallet-refresh-secret')")<source.indexOf(block));});

test('production preview rejects missing server secret before DB or RPC operations',async()=>{const x=worker();const res=await x.handler(new Request('https://edge.test',{method:'POST',body:JSON.stringify({mode:'solana-production-preview-1076'})}));assert.equal(res.status,401);assert.equal(x.calls.length,0);});
test('production preview rejects invalid wallet scope with server secret before DB or RPC operations',async()=>{const x=worker();const res=await x.handler(new Request('https://edge.test',{method:'POST',headers:{'x-wallet-refresh-secret':'mock-refresh-secret'},body:JSON.stringify({mode:'solana-production-preview-1076',wallet_id:'invalid'})}));assert.equal(res.status,400);assert.equal(x.calls.length,0);});
