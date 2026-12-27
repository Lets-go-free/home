import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
const s=fs.readFileSync(new URL('../supabase/functions/tln-vow-reward-refresh/index.ts',import.meta.url),'utf8');
const ctx=vm.createContext({});
vm.runInContext(stripTypeScriptTypes(s.slice(s.indexOf('function stagedReceiptMemo1035('),s.indexOf('// Receipt proof for previously staged transfers.')),{mode:'strip'})+';globalThis.make=stagedReceiptMemo1035;',ctx);
const hash='0x'+'a'.repeat(64), tx={hash,blockNumber:'0xa'}, receipt={transactionHash:hash,blockNumber:'0xa',status:'0x1',logs:[]};
let calls=0; const call=async m=>{calls++;return m==='eth_getTransactionByHash'?tx:receipt};
let m=ctx.make();await m.get(hash,10,call);await m.get(hash,10,call);assert.equal(calls,2);assert.equal(m.stats.pairHits,1);assert.equal(m.stats.transactionRpcAttempts,1);assert.equal(m.stats.receiptRpcAttempts,1);
await m.get(hash,11,call);await m.get(hash,11,call);assert.equal(calls,6); // wrong block never cached
m=ctx.make();await m.get(hash,10,call);assert.equal(calls,8); // separate invocation
m=ctx.make(0);await m.get(hash,10,call);await m.get(hash,10,call);assert.equal(m.stats.pairHits,0);
m=ctx.make();const bad=async method=>method==='eth_getTransactionByHash'?tx:{...receipt,status:'0x0'};await m.get(hash,10,bad);await m.get(hash,10,bad);assert.equal(m.stats.pairHits,0);
m=ctx.make();await assert.rejects(m.get(hash,10,async()=>{throw Error('RPC failed')}));await m.get(hash,10,call);assert.equal(m.stats.pairHits,0);
assert.equal((s.match(/await verifyStagedReceipt\([^\n]*receiptMemo,stakingContracts\)/g)||[]).length,2);
assert.match(s,/const \{tx,receipt\}=independentPair\?\?await memo.get\(hash,block,call\)/);
stripTypeScriptTypes(s,{mode:'strip'});console.log('1035 memo tests and TypeScript syntax PASS');
