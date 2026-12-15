import assert from 'node:assert/strict';
import {runTlnEdgeMock} from './tln-edge-mock-1079.mjs';
// Record even attempted mutations that the Edge handler might catch.
export function runTlnReadOnlyMock(source,ctx){
  const create=ctx.createClient;
  const writes=[];
  function guard(value){
    if(!value||typeof value!=='object'||typeof value.then==='function')return value;
    return new Proxy(value,{get(target,key,receiver){
      if(['insert','upsert','update','delete','rpc'].includes(key))return (...args)=>{writes.push(key);throw Error('Unexpected application DB mutation: '+key);};
      const member=Reflect.get(target,key,receiver);
      return typeof member==='function'?(...args)=>guard(member.apply(target,args)):member;
    }});
  }
  ctx.createClient=(...args)=>guard(create(...args));
  runTlnEdgeMock(source,ctx);
  return ()=>assert.deepEqual(writes,[],'Read-only mode attempted a DB mutation');
}
