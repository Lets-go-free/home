import test from 'node:test';
import assert from 'node:assert/strict';
import {createClaimPriceStore,PRICE_POLICY} from '../supabase/functions/tln-vow-reward-refresh/claim-price-store.mjs';
import {retryOneStagedClaim} from '../supabase/functions/tln-vow-reward-refresh/claim-price-retry.mjs';
import fs from 'node:fs';
const gold='0xaa90a8cdab8b8e902293a2817d1d286f66cbcec5',vow='0xf585b5b4f22816baf7629aea55b701662630397b',bnb='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c',block=139503553;
const hash='0x'+'a'.repeat(64),uid='00000000-0000-4000-8000-000000000001',wid='00000000-0000-4000-8000-000000000002',leaseId='00000000-0000-4000-8000-000000000003';
const claim={status:'proven',chain:'bsc',hash,block,reward:{token:gold,raw:'2000000000000000000',decimals:18},fees:[{token:vow,raw:'1000000000000000000',decimals:18}],gas:{raw:'10000000000000',decimals:18}};
const point=(price,b=block)=>({price,block:b,source:'direct-v2',route:'test route'});
function mock({failRead=false,failSave=false,conflict=false,rows=[],leaseRows=[],finish=true}={}){
 const records=[...rows],calls=[];const key=p=>[p.chain_key,p.token_address,p.block_number,p.price_policy].join('|');
 const sb={from(name){assert.equal(name,'tln_vow_token_price_points_1085');const filters={};const q={select:()=>q,eq:(k,v)=>{filters[k]=v;return q},maybeSingle:async()=>({data:records.find(p=>key(p)===key(filters))||null,error:failRead?{}:null}),upsert:async(p,opt)=>{assert.equal(opt.ignoreDuplicates,true);if(!failSave&&!records.some(r=>key(r)===key(p)))records.push(conflict?{...p,price_usd:'3'}:p);return {error:failSave?{}:null}}};return q},rpc:async(name,args)=>{calls.push({name,args});return {data:name.endsWith('lease_1085')?leaseRows:finish,error:null}}};return {sb,records,calls};
}
const row=(token,price,b=block)=>({chain_key:'bsc',token_address:token,block_number:b,price_policy:PRICE_POLICY,price_usd:String(price),price_source:'direct-v2',price_route:'test route'});
const unreachable=()=>{throw Error('unexpected live price request')};
const jobRow={user_id:uid,wallet_id:wid,tx_hash:hash,block_number:block,claim_proof:claim};
test('stores successful exact point; reuses across resolver instances without RPC',async()=>{const m=mock();let loads=0;const load=async()=>{loads++;return point(2)};assert.equal((await createClaimPriceStore(m.sb)(gold,block,load)).price,2);assert.equal((await createClaimPriceStore(m.sb)(gold,block,unreachable)).price,2);assert.equal(loads,1);assert.equal(m.records.length,1);assert.equal(m.records[0].price_policy,PRICE_POLICY);});
test('different tokens and blocks cannot reuse cached point',async()=>{const m=mock({rows:[row(gold,2)]});const s=createClaimPriceStore(m.sb);assert.equal(await s(gold,block+1,async()=>null),null);assert.equal(await s(vow,block,async()=>null),null);assert.equal(m.records.length,1);});
test('does not cache missing, zero, non-finite or wrong-block results',async()=>{const m=mock(),s=createClaimPriceStore(m.sb);for(const p of [null,point(0),point(Infinity),point(NaN),point(1,block-1),{price:1,block,source:'',route:'x'}])assert.equal(await s(gold,block,async()=>p),null);assert.equal(m.records.length,0);});
test('does not query chain when cache read fails; does not report unsaved result',async()=>{await assert.rejects(createClaimPriceStore(mock({failRead:true}).sb)(gold,block,unreachable),/read_failed/);await assert.rejects(createClaimPriceStore(mock({failSave:true}).sb)(gold,block,async()=>point(2)),/save_failed/);});
test('first writer wins on conflict; uses persisted value not local calculation',async()=>{const m=mock({conflict:true});assert.equal((await createClaimPriceStore(m.sb)(gold,block,async()=>point(2))).price,3);});
test('fully cached retry values claim without registry, RPC or ethers',async()=>{const m=mock({rows:[row(gold,2),row(vow,0.8),row(bnb,500)],leaseRows:[jobRow]});const r=await retryOneStagedClaim({sb:m.sb,leaseId,loadEthers:unreachable,fetchFn:unreachable});assert.deepEqual(r,{ok:true,status:'valued',attempted:1,rpcCalls:0});assert.equal(m.calls.length,2);const args=m.calls[1].args;assert.equal(args.p_user_id,uid);assert.equal(args.p_wallet_id,wid);assert.equal(args.p_tx_hash,hash);assert.equal(args.p_lease_id,leaseId);assert.ok(Math.abs(args.p_valuation.netUsd-3.195)<1e-12);});
test('partially cached retry leaves other values missing, no fabricated net',async()=>{const m=mock({rows:[row(gold,2)],leaseRows:[jobRow]});const r=await retryOneStagedClaim({sb:m.sb,leaseId,loadEthers:unreachable,fetchFn:unreachable});assert.equal(r.status,'price_incomplete');const v=m.calls[1].args.p_valuation;assert.equal(v.reward.valueUsd,4);assert.equal(v.feeUsd,null);assert.equal(v.netUsd,null);});
test('no due claim does not invoke RPC or finish',async()=>{const m=mock();assert.deepEqual(await retryOneStagedClaim({sb:m.sb,leaseId,loadEthers:unreachable,fetchFn:unreachable}),{ok:true,status:'no_due_claim',attempted:0});assert.equal(m.calls.length,1);});
test('mismatched proof is not valued; expired/stolen lease finish fails',async()=>{const m=mock({leaseRows:[{...jobRow,block_number:block+1}]});assert.equal((await retryOneStagedClaim({sb:m.sb,leaseId})).status,'pending');assert.equal(m.calls[1].args.p_valuation.reason,'staged_proof_mismatch');const other=mock({leaseRows:[jobRow],finish:false});await assert.rejects(retryOneStagedClaim({sb:other.sb,leaseId}),/finish_failed/);});
test('migration guardrails: scoped FK, RLS, no cron, immutable prices and lease CAS',()=>{const sql=fs.readFileSync(new URL('../supabase/migrations/20261216130000_tln_claim_price_points_1085.sql',import.meta.url),'utf8');assert.match(sql,/primary key \(chain_key, token_address, block_number, price_policy\)/);assert.match(sql,/foreign key \(user_id,wallet_id,chain_key,tx_hash\) references public.tln_vow_reward_receipt_stage/);assert.match(sql,/r\.lease_id=p_lease_id and r\.lease_until>now\(\)/);assert.match(sql,/grant select, insert on public.tln_vow_token_price_points_1085 to service_role/);assert.equal((sql.match(/enable row level security/g)||[]).length,2);assert.doesNotMatch(sql,/cron\.schedule|update public\.tln_vow_reward_receipt_stage/i);});

test('10.98 verified no-route skips reward archive lookup, retains exact native cost without net',async()=>{
 const plus='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 const proof={...claim,kind:'tln_plus_yield_mint',reward:{...claim.reward,token:plus},fees:[]};
 const m=mock({rows:[row(bnb,500)],leaseRows:[{...jobRow,claim_proof:proof}]});
 const old=m.sb.from;let registry=0;
 m.sb.from=name=>{if(name!=='tln_vow_token_price_points_1085'){registry++;throw Error('not a cached point')}return old(name)};
 const r=await retryOneStagedClaim({sb:m.sb,leaseId,loadEthers:unreachable,fetchFn:unreachable});
 assert.equal(r.status,'price_incomplete');assert.equal(registry,0);
 assert.equal(m.calls[1].name,'wallettracking_tln_claim_reward_no_route_1098');
 const v=m.calls[2].args.p_valuation;
 assert.equal(v.reward.valueUsd,null);assert.equal(v.netUsd,null);assert.equal(v.gasTotalUsd,0.005);
 assert.equal(m.records.length,1);
});
test('10.98 no-route check is not used as a fake price; actual stored price takes precedence',async()=>{
 const plus='0x29280091fa7f3abe4739ad5f1f7c5287feaf7736';
 const proof={...claim,kind:'tln_plus_yield_mint',reward:{...claim.reward,token:plus},fees:[]};
 const m=mock({rows:[row(bnb,500),row(plus,2)],leaseRows:[{...jobRow,claim_proof:proof}]});
 const r=await retryOneStagedClaim({sb:m.sb,leaseId,loadEthers:unreachable,fetchFn:unreachable});
 assert.equal(r.status,'valued');assert.equal(m.calls[2].args.p_valuation.reward.valueUsd,4);
});
