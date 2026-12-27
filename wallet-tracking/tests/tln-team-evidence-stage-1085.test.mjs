import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const sqlPath=new URL('../supabase/migrations/20261217220000_tln_team_evidence_stage_1085.sql',import.meta.url);
const sql=readFileSync(sqlPath,'utf8').toLowerCase();
const pyPath=new URL('../docs/diagnostics/tln-team-evidence-stage-1085.py',import.meta.url);
test('staging migration pins checked batch and explicitly preserves incomplete coverage',()=>{
 assert.match(sql,/67b5a44486ce5dfdf38fef51e8e88b1cdb1979c2141e51da2a9cdd4327d7b08e/);
 assert.match(sql,/sha256\(convert_to\(p_raw,'utf8'\)\)/);
 assert.match(sql,/jsonb_array_length\(v_doc->'join_events'\)<>1892/);
 assert.match(sql,/jsonb_array_length\(v_doc->'getter_relationships'\)<>141/);
 assert.match(sql,/check\(not coverage_complete\)/);
 assert.match(sql,/'coverage_complete',false/);
 assert.match(sql,/'promoted',false/);
});
test('stage imports only the immutable batch and reports live-cache conflicts',()=>{
 assert.match(sql,/on conflict\(batch_sha\) do nothing/);
 assert.match(sql,/join public\.tln_vow_smartnode_graph_cache g/);
 assert.match(sql,/join public\.tln_vow_identity_global_cache i/);
 assert.match(sql,/conflicting_registry_wallets/);
 const mutations=[...sql.matchAll(/\b(?:insert\s+into|update|delete\s+from)\s+public\.([a-z_0-9]+)/g)].map(x=>x[1]);
 assert.deepEqual(mutations,['tln_team_evidence_stage_1085']);
 assert.match(sql,/enable row level security/);
 assert.match(sql,/revoke all on function .* from public,anon,authenticated/);
 assert.match(sql,/grant execute on function .* to service_role/);
});
test('local preparer rejects nonmatching evidence without creating SQL or connecting',()=>{
 const modulePath=decodeURIComponent(pyPath.pathname);
 const code=`import runpy\nm=runpy.run_path(${JSON.stringify(modulePath)},run_name="stage_test")\ntry:\n m["prepare"](b"{}")\nexcept ValueError:\n print("rejected")\nelse:\n raise SystemExit(1)`;
 const r=spawnSync('python3',['-c',code],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);
 assert.equal(r.stdout.trim(),'rejected');
});
