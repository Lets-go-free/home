import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import {stripTypeScriptTypes} from 'node:module';
const s=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
const ctx=vm.createContext({});vm.runInContext(stripTypeScriptTypes(s.slice(s.indexOf('function rawCadenceClass1039('),s.indexOf('async function handleRewardRequest(')),{mode:'strip'})+';globalThis.classify=rawCadenceClass1039;globalThis.preview=rawCadencePreview1039;',ctx);
const now=Date.parse('2026-11-30T12:00:00Z'),row={user_id:'u',wallet_id:'w',complete_from_block:0,last_scanned_block:1000000,updated_at:new Date(now-1000).toISOString()};
assert.equal(ctx.classify(row,1000000,now),'near_reference_recent_candidate');
assert.equal(ctx.classify(row,1100000,now),'catchup_backlog');
assert.equal(ctx.classify({...row,updated_at:new Date(now-86400000).toISOString()},1000000,now),'near_reference_refresh_due');
assert.equal(ctx.classify({...row,complete_from_block:1},1000000,now),'invalid_metadata');
assert.equal(ctx.classify({...row,updated_at:new Date(now+1).toISOString()},1000000,now),'invalid_metadata');
assert.equal(ctx.classify(row,999999,now),'ahead_of_reference');
function mock(data,error=null){const q={select(){return q},eq(){return q},order(){return q},limit(){return Promise.resolve({data,error})}};return {from(){return q}}}
const result=await ctx.preview(mock([row,{...row,wallet_id:'z',last_scanned_block:1}]),now);assert.equal(result.walletsSampled,2);assert.equal(result.statuses.catchup_backlog,1);assert.equal(result.productionDeferralAuthorized,false);assert.equal(result.blockchainRpcCalls,0);assert.equal(result.persisted,false);
assert.equal((await ctx.preview(mock([row,row]),now)).ok,false);assert.equal((await ctx.preview(mock(Array(101).fill(row)),now)).ok,false);assert.equal((await ctx.preview(mock(null,'error'),now)).ok,false);assert.equal((await ctx.preview(mock([]),now)).ok,false);
stripTypeScriptTypes(s,{mode:'strip'});console.log('1039 cadence preview mock and syntax PASS');
