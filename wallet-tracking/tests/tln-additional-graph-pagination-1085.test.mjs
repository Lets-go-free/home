import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../projects/tln-vow/tln-vow-discovery.js',import.meta.url),'utf8');
const begin=source.indexOf('async function teamLoadAdditionalRegistryGraphRows(');
const end=source.indexOf('async function teamRestoreAdditionalRegistryGraph(',begin);
assert(begin>=0&&end>begin);
const helper=source.slice(begin,end);
const all=Array.from({length:1892},(_,i)=>({
  child_wallet:'0x'+(i+1).toString(16).padStart(40,'0'),
  parent_wallet:'0x'+'1'.repeat(40),verified_at:'2026-12-17T00:00:00Z'
}));
function create({serverMax=1000,failAt=0,repeatAt=0,rows=all}={}){
  let calls=0;
  const sb={from(table){
    assert.equal(table,'graph');
    let cursor=null,requested=0;
    const q={
      select(s){assert.match(s,/verified_at/);return q;},
      eq(){return q;},
      not(c,op,v){assert.deepEqual([c,op,v],['verified_at','is',null]);return q;},
      order(c,o){assert.equal(c,'child_wallet');assert.equal(o.ascending,true);return q;},
      limit(n){requested=n;return q;},
      gt(c,v){assert.equal(c,'child_wallet');cursor=v;return q;},
      then(resolve){calls++;
        if(calls===failAt)return resolve({data:null,error:Error('network')});
        let page=rows.filter(r=>cursor===null||r.child_wallet>cursor).slice(0,Math.min(serverMax,requested));
        if(calls===repeatAt)page=[rows[0],...page];
        return resolve({data:page,error:null});
      }
    };return q;
  }};
  const ctx=vm.createContext({sb,TEAM_GRAPH_CACHE_TABLE:'graph',TEAM_GRAPH_CACHE_PAGE_SIZE:1000});
  vm.runInContext(helper,ctx);
  return {read:()=>ctx.teamLoadAdditionalRegistryGraphRows('registry'),calls:()=>calls};
}
test('all 1892 edges restored without truncation',async()=>{
  const c=create();const r=await c.read();assert.equal(r.length,1892);assert.equal(c.calls(),3);
});
test('short server pages never truncate graph',async()=>{
  const c=create({serverMax:500});assert.equal((await c.read()).length,1892);assert.equal(c.calls(),5);
});
test('empty verified cache returns no edges',async()=>{
  const c=create({rows:[]});assert.equal((await c.read()).length,0);
});
test('failure and repeated page never return partial graph',async()=>{
  await assert.rejects(create({failAt:2}).read(),/network/);
  await assert.rejects(create({repeatAt:2}).read(),/inkonsistente/);
});
test('caller skips registry on read failure instead of running historic scan',()=>{
  const caller=source.slice(end,source.indexOf('if(!rows.length&&!allowHistoryScan)',end));
  assert.match(caller,/rows=await teamLoadAdditionalRegistryGraphRows\(registry\)/);
  assert.match(caller,/catch\(e\).*?continue\}/s);
});
