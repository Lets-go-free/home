import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readPartnerVusdBatch,runPartnerVusdCheck,VUSD_CHAINS} from '../supabase/functions/tln-vow-reward-refresh/partner-vusd-1085.mjs';
const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40),day='2026-12-17',lease='00000000-0000-4000-8000-000000000001';
const word=n=>'0x'+BigInt(n).toString(16).padStart(64,'0');
function mockRpc({chainId='0x38',answers=[{success:true,returnData:word(18)},{success:true,returnData:word(5n*10n**18n)},{success:false,returnData:'0x'}],badId=false}={}){
 let calls=[],encoded=[];
 const fetchFn=async(url,opts)=>{
  const q=JSON.parse(opts.body);calls.push({url,...q});return Response.json({jsonrpc:'2.0',id:badId?-1:q.id,result:q.method==='eth_chainId'?chainId:q.method==='eth_blockNumber'?'0x100':'0x1234'});
 };
 const loadEthers=async()=>({Interface:class{
  encodeFunctionData(name,[data]){encoded=data;assert.equal(name,'aggregate3');return '0x9999';}
  decodeFunctionResult(name,x){assert.equal(name,'aggregate3');assert.equal(x,'0x1234');return [answers];}
 }});
 return {fetchFn,loadEthers,calls,get encoded(){return encoded}};
}
test('bounded BSC multicall reads exact raw amount and failed call stays null',async()=>{
 const mock=mockRpc();
 const r=await readPartnerVusdBatch({chain:'bsc',wallets:[A,B],apiKey:'not-a-real-key',...mock});
 assert.deepEqual(r,{block:256,rows:[{wallet_address:A,balance_raw:'5000000000000000000'},{wallet_address:B,balance_raw:null}]});
 assert.equal(mock.calls.length,3);assert.equal(mock.calls[2].params[1],'0x100');
 assert.equal(mock.encoded[0].callData,'0x313ce567');assert.equal(mock.encoded[1].callData,'0x70a08231'+A.slice(2).padStart(64,'0'));
 assert.ok(mock.encoded.every(c=>c.target===VUSD_CHAINS.bsc.token));
});
test('ETH correct fixed contract; actual zero is confirmed, not failure',async()=>{
 const mock=mockRpc({chainId:'0x1',answers:[{success:true,returnData:word(18)},{success:true,returnData:word(0)}]});
 const r=await readPartnerVusdBatch({chain:'eth',wallets:[A],apiKey:'dummy',...mock});
 assert.equal(r.rows[0].balance_raw,'0');assert.equal(mock.encoded[1].target,VUSD_CHAINS.eth.token);assert.match(mock.calls[0].url,/eth-mainnet/);
});
test('wrong chain, malformed result, wrong decimals and broken transport cannot manufacture zero',async()=>{
 for(const mock of [mockRpc({chainId:'0x1'}),mockRpc({badId:true}),mockRpc({answers:[{success:true,returnData:word(6)},{success:true,returnData:word(0)}]}),mockRpc({answers:[]})]){
  const r=await readPartnerVusdBatch({chain:'bsc',wallets:[A],apiKey:'dummy',...mock});assert.equal(r.rows[0].balance_raw,null);
 }
 const mock=mockRpc({answers:[{success:true,returnData:word(18)},{success:true,returnData:'0x12'}]});
 assert.equal((await readPartnerVusdBatch({chain:'bsc',wallets:[A],apiKey:'dummy',...mock})).rows[0].balance_raw,null);
});
test('invalid or duplicate targets cannot reach provider',async()=>{
 for(const wallets of [[A,A],[],Array(41).fill(A),['invalid']]){
  await assert.rejects(readPartnerVusdBatch({chain:'bsc',wallets,apiKey:'dummy',fetchFn:()=>{assert.fail('RPC called')}}),/invalid_partner_batch/);
 }
});
const sbMock=({planned=false,leased=[{wallet_address:A,chain_key:'bsc',scan_day:day}]}={})=>{
 const calls=[],sb={rpc:async(name,args)=>{
  const suffix=name.replace('wallettracking_tln_partner_vusd_','').replace('_1085','');calls.push([suffix,args]);
  return {data:{state:{planned,day},plan:{planned:true,new_plan:true,partners:1},lease:leased,finish:leased.length}[suffix]};
 }};
 return {sb,calls};
};
test('one global plan per day; root dedup and one leased batch; no address in response',async()=>{
 const {sb,calls}=sbMock();
 const r=await runPartnerVusdCheck({sb,loadRoots:async()=>[A,B,A],leaseId:()=>lease,readBatch:async({wallets})=>({block:256,rows:wallets.map(wallet_address=>({wallet_address,balance_raw:'0'}))})});
 assert.deepEqual(calls.map(c=>c[0]),['state','plan','lease','finish']);assert.deepEqual(calls[1][1].p_roots,[A,B]);assert.equal(r.succeeded,1);assert.ok(!JSON.stringify(r).includes(A));
});
test('already planned day does not decrypt roots; idle job makes no provider call',async()=>{
 const {sb,calls}=sbMock({planned:true,leased:[]});
 const r=await runPartnerVusdCheck({sb,loadRoots:async()=>assert.fail('roots'),readBatch:async()=>assert.fail('provider'),leaseId:()=>lease});
 assert.equal(r.attempted,0);assert.deepEqual(calls.map(c=>c[0]),['state','lease']);
});
test('lease scope rejects mixed chains; incorrect result rejected before finish; provider error finishes null',async()=>{
 let m=sbMock({planned:true,leased:[{wallet_address:A,chain_key:'bsc',scan_day:day},{wallet_address:B,chain_key:'eth',scan_day:day}]});
 await assert.rejects(runPartnerVusdCheck({sb:m.sb,leaseId:()=>lease,readBatch:async()=>assert.fail('provider')}),/invalid_lease_scope/);
 m=sbMock({planned:true});
 await assert.rejects(runPartnerVusdCheck({sb:m.sb,leaseId:()=>lease,readBatch:async()=>({block:1,rows:[{wallet_address:B,balance_raw:'0'}]})}),/invalid_batch_result/);
 assert.ok(!m.calls.some(c=>c[0]==='finish'));
 m=sbMock({planned:true});
 const r=await runPartnerVusdCheck({sb:m.sb,leaseId:()=>lease,readBatch:async()=>{throw new Error('provider')}});
 assert.equal(r.failed,1);assert.equal(m.calls.at(-1)[1].p_rows[0].balance_raw,null);
});
test('SQL is service-only, scope is verified downline 20 levels, lease recovery and independent disabled cron',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261217120000_tln_partner_vusd_1085.sql',import.meta.url),'utf8');
 assert.match(sql,/d\.depth<20/);assert.match(sql,/i\.node_id>0 and i\.verified_at is not null/);assert.match(sql,/g\.verified_at is not null/);
 assert.match(sql,/revoke all on public\.tln_partner_vusd_daily_1085,public\.tln_partner_vusd_plan_1085 from public,anon,authenticated/);
 assert.match(sql,/limit 40 for update skip locked/);assert.match(sql,/q\.attempts<3/);assert.match(sql,/coalesce\(\(x\.v->>'balance_raw'\)::numeric,q\.balance_raw\)/);
 assert.match(sql,/not\(s\.wallet_address=any\(coalesce\(p_tracked/);
 assert.doesNotMatch(sql,/cron\.schedule/);
 const cron=fs.readFileSync(new URL('../docs/diagnostics/tln-partner-vusd-cron-disabled-1085.sql',import.meta.url),'utf8');
 assert.match(cron,/active:=false/);assert.match(cron,/Europe\/Zurich/);assert.match(cron,/q\.attempts<3/);
 const privateEdge=fs.readFileSync(new URL('../supabase/functions/wallet-private/index.ts',import.meta.url),'utf8');
 const branch=privateEdge.slice(privateEdge.indexOf("if (action === 'team_vusd_balances_1085')"),privateEdge.indexOf("if (action === 'team_alias_list')"));
 assert.match(branch,/\.eq\('user_id', userId\)/);assert.match(branch,/row\.user_id !== userId/);assert.match(branch,/Object\.keys\(body\)\.some/);assert.match(branch,/p_roots:\[\.\.\.roots\],p_tracked:\[\.\.\.tracked\]/);
});
test('both configured SmartNode registries included, canonical parent always preferred; stale graph independent of balance coverage',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/20261217120000_tln_partner_vusd_1085.sql',import.meta.url),'utf8');
 assert.match(sql,/0x028c911c10c9e346158206991e02d09bd0a8a35b','0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c'/);
 assert.match(sql,/then 0 else 1 end as priority/);
 assert.match(sql,/select child,min\(priority\) as priority/);
 assert.match(sql,/having count\(distinct e\.parent\)=1/);
 assert.match(sql,/'graph_pending',exists\(/);
 assert.match(sql,/\(g\.verified_at at time zone 'Europe\/Zurich'\)::date=\(now\(\) at time zone 'Europe\/Zurich'\)::date/);
});
