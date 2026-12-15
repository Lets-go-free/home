import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const guard=app.match(/^  try \{ setupChatRealtime\(\); \} catch \(e\) \{ console\.warn\("Chat-Realtime nicht verfügbar", e\); \}$/m);
assert.ok(guard);
test('optional chat failure does not interrupt following initialization',()=>{
 let calls=0, warnings=0;
 const run=new Function('setupChatRealtime','console',guard[0]+'\nreturn true;');
 assert.equal(run(()=>{calls++;throw Error('WebSocket blocked')},{warn:()=>warnings++}),true);
 assert.equal(calls,1); assert.equal(warnings,1);
 assert.equal(run(()=>calls++,{warn:()=>warnings++}),true);
 assert.equal(calls,2); assert.equal(warnings,1);
});
