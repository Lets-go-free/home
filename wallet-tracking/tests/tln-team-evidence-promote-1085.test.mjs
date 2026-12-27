import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const sql=readFileSync(new URL('../supabase/migrations/20261217221000_tln_team_evidence_promote_1085.sql',import.meta.url),'utf8').toLowerCase();
const source=readFileSync(new URL('../projects/tln-vow/tln-vow-discovery.js',import.meta.url),'utf8');
const helpers=source.slice(source.indexOf('function teamGraphContentMatches('),source.indexOf('async function teamLoadRelevantGraphSlice('));
const setup=({legacyMeta,legacyRows}={})=>{
 const writes=[];
 const ctx=vm.createContext({window:{WalletTrackingBrowserCache:{getMeta:async()=>legacyMeta,getAll:async()=>legacyRows,replace:async(...args)=>writes.push(args)}},
   TEAM_GRAPH_BROWSER_NAMESPACE:'tln-vow',TEAM_GRAPH_BROWSER_KEY:'graph',TEAM_GRAPH_SLICE_BROWSER_KEY:'slice',
   TEAM_GRAPH_PAYLOAD_SCHEMA_VERSION:1,TEAM_GRAPH_BROWSER_STORAGE_VERSION:1,TLN_TEAM_MAX_LEVELS:20,
   teamRowsToRelevantSlice:r=>r,log:()=>{}});
 vm.runInContext(helpers,ctx);return {ctx,writes};
};
test('staged digest and conflict check under cache locks before writes; repeat promotion idempotent',()=>{
 assert.match(sql,/lock table public\.tln_vow_smartnode_graph_cache,public\.tln_vow_identity_global_cache/);
 assert.ok(sql.indexOf('lock table')<sql.indexOf('wallettracking_tln_graph_stage_evidence_1085(v_seed.raw_evidence)'));
 assert.ok(sql.indexOf("'conflicting_registry_wallets'")<sql.indexOf('insert into public.tln_vow_smartnode_graph_cache'));
 assert.match(sql,/if found then return v_existing\|\|jsonb_build_object\('already_promoted',true\)/);
 assert.match(sql,/on conflict\(chain_key,contract_address,child_wallet\) do nothing/);
 assert.match(sql,/on conflict\(chain_key,registry_contract,wallet_address\) do nothing/);
 assert.doesNotMatch(sql,/update public\.tln_vow_(smartnode_graph_cache|identity_global_cache)/);
});
test('getter source has no invented join metadata; event cursor separate and legacy freshness preserved',()=>{
 assert.match(sql,/e->>'registry',e->>'wallet',e->>'parent',null::text,null::bigint/);
 assert.match(sql,/v_main,121153599,v_seed.anchor_block,v_seed.anchor_hash,false/);
 assert.match(sql,/v_add,55973694,v_seed.anchor_block,v_seed.anchor_hash,false/);
 assert.match(sql,/update public.tln_vow_smartnode_graph_state set edge_count=v_main_count/);
 assert.doesNotMatch(sql,/set last_verified_block\s*=/);
 assert.match(sql,/data_version=v_version.data_version/);
 assert.match(sql,/sync_cursor=v_version.sync_cursor/);
 assert.match(sql,/where cycle or depth=1000/);
 assert.match(sql,/revoke all on function .* from public,anon,authenticated/);
});
test('slice misses if remote edge count changes without a block change',()=>{
 const {ctx}=setup();
 const remote={data_version:121153663,row_count:12956};
 assert.equal(ctx.teamGraphContentMatches({dataVersion:121153663,remoteRowCount:12924},remote),false);
 assert.equal(ctx.teamGraphContentMatches({dataVersion:121153663,remoteRowCount:12956},remote),true);
 assert.equal(ctx.teamGraphContentMatches({dataVersion:121153663},remote),false);
 assert.equal(ctx.teamGraphContentMatches({dataVersion:0,remoteRowCount:0},{data_version:0,row_count:0}),true);
 assert.equal(ctx.teamGraphContentMatches({dataVersion:121153663,remoteRowCount:12956},{...remote,data_version:121153664}),false);
});
test('old global snapshot cannot be relabelled with newly imported remote count',async()=>{
 const {ctx,writes}=setup({legacyMeta:{dataVersion:121153663,rowCount:1},legacyRows:[{child_wallet:'one'}]});
 assert.equal(await ctx.teamTryMigrateLegacyBrowserGraph(['root'],{data_version:121153663,row_count:2}),null);
 assert.equal(writes.length,0);
});
test('legacy migration checks actual cached row count and labels matching snapshot',async()=>{
 const remote={data_version:121153663,row_count:2};
 const stale=setup({legacyMeta:{dataVersion:121153663,rowCount:2},legacyRows:[{}]});
 assert.equal(await stale.ctx.teamTryMigrateLegacyBrowserGraph(['root'],remote),null);
 const good=setup({legacyMeta:{dataVersion:121153663,rowCount:2},legacyRows:[{},{}]});
 assert.equal((await good.ctx.teamTryMigrateLegacyBrowserGraph(['root'],remote)).length,2);
 assert.equal(good.writes[0][3].meta.remoteRowCount,2);
});
