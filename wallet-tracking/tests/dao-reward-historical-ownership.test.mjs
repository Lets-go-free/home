import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import '../supabase/functions/dao-reward-refresh/miner-claim-evidence.js';
const minerClaimEvidence=globalThis.WTDaoMinerClaimEvidence;
const src=fs.readFileSync(new URL('../supabase/functions/dao-reward-refresh/index.ts',import.meta.url),'utf8');
const begin=src.indexOf('async function historicalNftOwnership(');
const end=src.indexOf('\n// Read-only end-to-end evidence:',begin);
assert.ok(begin>0&&end>begin);
const code=stripTypeScriptTypes(src.slice(begin,end));
const addr='0x'+'a'.repeat(40),other='0x'+'b'.repeat(40),contract='0x'+'c'.repeat(40);
const make=(b,to,type='ERC-721')=>({block_number:b,transaction_hash:'0x'+'d'.repeat(64),token:{type},token_id:'42',to:{hash:to}});
async function check(pages,block=100,nftContract=contract){
 const json=async url=>pages.shift()??{items:[],next_page_params:null};
 const itemBlock=async x=>x.block_number;
 const lower=x=>String(x?.hash||x?.address_hash||x?.address||x||'').toLowerCase();
 const EXPLORER='https://explorer.example/api/v2';
 return await new Function('json','itemBlock','lower','EXPLORER','minerClaimEvidence',code+'; return historicalNftOwnership;')(json,itemBlock,lower,EXPLORER,minerClaimEvidence)({_contract:nftContract,tokenId:'42'},addr,block)
}
assert.equal((await check([{items:[make(99,addr)],next_page_params:null}])).verified,true);
assert.equal((await check([{items:[make(99,other)],next_page_params:null}])).verified,false);
assert.equal((await check([{items:[make(100,addr)],next_page_params:null}])).reason,'same-block-ambiguous');
assert.equal((await check([{items:[make(101,other)],next_page_params:{index:1}},{items:[make(98,addr)],next_page_params:null}])).verified,true);
assert.equal((await check([{items:[make(99,addr,'ERC-1155')],next_page_params:null}])).verified,false);
assert.equal((await check([{items:[make(101,other)],next_page_params:{index:1}}],100)).reason,'no-prior-transfer');
assert.equal((await check([{items:[make(99,addr),make(99,other)],next_page_params:null}])).reason,'prior-block-ambiguous');
assert.equal((await check([{items:[make(99,addr)],next_page_params:{index:1}},{items:[make(99,other),make(98,addr)],next_page_params:null}])).reason,'prior-block-ambiguous');
assert.equal((await check([{items:[make(99,addr)],next_page_params:{index:1}},{items:[make(98,other)],next_page_params:null}])).verified,true);
assert.match(src,/historicallyVerifiedCandidates/);
assert.match(src,/Persist candidate work before moving raw scan cursors/);
const forward={...make(99,other),from:{hash:addr},log_index:0};
const back={...make(99,addr),from:{hash:other},log_index:7};
assert.equal((await check([{items:[back],next_page_params:{index:7}},
 {items:[forward,make(98,addr)],next_page_params:null}],100,minerClaimEvidence.contract)).verified,true);
assert.equal((await check([{items:[{...back,log_index:0},forward],next_page_params:null}],100,minerClaimEvidence.contract)).reason,'prior-block-ambiguous');
assert.equal((await check([{items:[{...back,from:{hash:addr}},forward],next_page_params:null}],100,minerClaimEvidence.contract)).reason,'prior-block-ambiguous');
console.log('12 NFT ownership evidence regression cases passed');
