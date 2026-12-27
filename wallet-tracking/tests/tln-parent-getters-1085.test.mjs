import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../projects/tln-vow/tln-vow-discovery.js',import.meta.url),'utf8');
const start=source.indexOf('async function smartNodeParentFromGetter(');
const end=source.indexOf('async function smartNodeParentFromJoin(',start);
const helper=source.slice(start,end);
const zero='0x'+'0'.repeat(40),child='0x'+'1'.repeat(40),parent='0x'+'2'.repeat(40);
const word=x=>x.slice(2).padStart(64,'0');
function setup({mainId=1,addId=2,pairParent=parent,pairChild=child,fail=false,directParent=parent}={}){
 let calls=[];
 const rpc=async(method,params)=>{
   if(method==='eth_blockNumber')return '0x64';
   const [{to,data},tag]=params;calls.push([to,data,tag]);assert.equal(tag,'0x58');
   if(data.startsWith('0x380940fb')){if(fail&&to==='main')throw Error('rpc');return '0x'+(to==='main'?mainId:addId).toString(16).padStart(64,'0');}
   if(data.startsWith('0x1972ba3a'))return '0x'+word(directParent);
   if(data.startsWith('0xd1af1fe5'))return '0x'+word(pairChild)+word(pairParent);
   throw Error('unexpected call');
 };
 const ids={'nodeIdOf(address)':'0x380940fb','nodeRefererOf(address)':'0x1972ba3a','nodeUserReferrerOf(uint256)':'0xd1af1fe5'};
 const ctx=vm.createContext({rpc,norm:s=>String(s).toLowerCase(),ZERO:zero,TLN_SMARTNODE_CONTRACT:'main',
   TEAM_ADDITIONAL_SMARTNODE_REGISTRIES:['additional'],REFERRAL_PARENT_GETTER:'nodeRefererOf(address)',
   REFERRAL_PARENT_PAIR_GETTER:'nodeUserReferrerOf(uint256)',ethers:{id:s=>ids[s]},addrCall:(s,w)=>ids[s]+word(w)});
 vm.runInContext(readFileSync(new URL('../js/tln-reward-verification-core.js',import.meta.url),'utf8'),ctx);
 vm.runInContext(helper,ctx);
 return {read:()=>ctx.smartNodeParentFromGetter(child),calls};
}
test('confirmed main identity and matching double getter return main parent',async()=>{
 const s=setup();const r=await s.read();assert.equal(r.parent,parent);assert.equal(r.contract,'main');assert.equal(s.calls.length,3);
});
test('explicit zero primary identity permits supplemental registry',async()=>{
 const s=setup({mainId:0});const r=await s.read();assert.equal(r.contract,'additional');assert.equal(s.calls.length,4);
});
test('primary failure is not treated as absent',async()=>{
 const s=setup({fail:true});assert.equal(await s.read(),null);assert.equal(s.calls.length,1);
});
test('mismatched pair, foreign pair, zero or self parent are not accepted',async()=>{
 for(const options of [{pairParent:child},{pairChild:parent},{directParent:zero,pairParent:zero},{directParent:child,pairParent:child}]){
  const s=setup(options);assert.equal(await s.read(),null);assert.equal(s.calls.length,3);
 }
});
test('both zero identities never invent parent',async()=>{
 const s=setup({mainId:0,addId:0});assert.equal(await s.read(),null);assert.equal(s.calls.length,2);
});
