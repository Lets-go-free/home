import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
// Load the full worker, not just the guard fragment: detects lexical shadowing.
const source=stripTypeScriptTypes(fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8'),{mode:'strip'}).replace(/^import .*;?$/gm,'');
const row={user_id:'u',wallet_id:'w',updated_at:'2026-11-17T00:00:00Z',last_scanned_block:900,payload:{kind:'verified_discovery_results',completedStep:5,lastCheckedAt:'2026-11-17T00:00:00Z',lastCheckedBlock:900,process:{done:{rewards:true,referral:true}}}};
function worker({gate=true,gateDown=false,eventDown=false,rateLimit=false}={}){
 let handler;const calls=[];const db={from:()=>({select:()=>({eq:()=>({eq:()=>({eq:()=>({order:()=>({range:async()=>({data:[row],error:null})})})})})})})};
 const ctx={URL,Response,Request,TextEncoder,Date,Intl,Number,BigInt,AbortController,setTimeout,clearTimeout,JSON,Map,Set,Object,console,
  Deno:{env:{get:k=>({SUPABASE_URL:'https://mock.test',SUPABASE_SERVICE_ROLE_KEY:'service',TLN_REWARD_CRON_SECRET:'secret',ALCHEMY_API_KEY:'test-key'})[k]},serve:f=>handler=f},createClient:()=>db,
  fetch:async (url,opts)=>{
   const u=new URL(url);const body=JSON.parse(opts.body);
   if(u.origin==='https://mock.test'){
    assert.equal(opts.headers.apikey,'service');assert.equal(opts.headers.Authorization,'Bearer service');
    if(u.pathname.endsWith('/wallettracking_alchemy_gate_1028')){calls.push('gate');return Response.json({allowed:gate},{status:gateDown?503:200});}
    if(u.pathname.endsWith('/wallettracking_alchemy_event_1028')){calls.push('event:'+body.p_event);return new Response(null,{status:eventDown?503:204});}
   }
   assert.equal(u.hostname,'bnb-mainnet.g.alchemy.com');assert.equal(body.method,'eth_blockNumber');calls.push('provider');
   return Response.json(rateLimit?{error:{code:-32005,message:'rate limit'}}:{result:'0x3e8'});
  }};
 vm.runInNewContext('(function(){\n'+source+'\n})()',ctx);
 return {calls,call:async(secret='secret')=>{const r=await handler(new Request('https://mock.test',{method:'POST',headers:{'x-tln-reward-secret':secret},body:JSON.stringify({mode:'delta-preview'})}));return r.status;}};
}
let w=worker({gate:false});assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate']);
w=worker({gateDown:true});assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate']);
w=worker();assert.equal(await w.call('wrong'),401);assert.deepEqual(w.calls,[]);assert.equal(await w.call(),200);assert.deepEqual(w.calls,['gate','provider','event:success']);
w=worker({rateLimit:true});assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate','provider','event:rate-limit']);assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate','provider','event:rate-limit']);
w=worker({eventDown:true});assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate','provider','event:success']);assert.equal(await w.call(),503);assert.deepEqual(w.calls,['gate','provider','event:success']);
console.log('Full worker: denied gate, gate outage, authentication, success event, rate-limit cooldown, failed event persistence all enforced');
