import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../supabase/migrations/20261218220000_tln_claim_wallet_scope_1089.sql',import.meta.url),'utf8');
const pattern="w.evm_address_ciphertext !~ '^wt1[.]k1[.][A-Za-z0-9_-]{16}[.][A-Za-z0-9_-]{22}$'";
test('all ten updated SQL functions enforce own nonempty wallet scope and keep invoker security',()=>{
 const funcs=[...sql.matchAll(/create or replace function public\.(\w+)\([\s\S]*?\$\$;/g)];
 assert.equal(funcs.length,10);
 for(const [body,name] of funcs){
  assert.ok(body.includes('w.is_own_wallet is distinct from false'),name);
  assert.ok(body.includes(pattern),name);
  assert.ok(body.includes("w.evm_address_ciphertext <> ''"),name);
  assert.ok(body.includes('security invoker'),name);
  assert.ok(body.includes('w.encryption_version=1'),name);
  assert.ok(body.includes('w.key_version=1'),name);
 }
 assert.doesNotMatch(sql,/\bsecurity definer\b/i);
 assert.doesNotMatch(sql,/\b(?:grant|create table|alter table|drop table)\b/i);
});
