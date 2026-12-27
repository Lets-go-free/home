import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('js/app.js'),dao=read('projects/dao1/dao1.js');
const a='0x'+'a'.repeat(40),b='0x'+'b'.repeat(40);
function fixture(){
  const stored=new Map(),cached=[],history=[],cls=new Map(),requests=[];
  let mode='ok',now=1000;
  const window={getAllCachedNfts:()=>cached,getCentralNftOwnershipRows:()=>history,WalletTrackingBrowserCache:{
    getByKeys:async(ns,k,keys)=>keys.map(key=>stored.get(key)).filter(Boolean),
    merge:async(ns,k,rows)=>{for(const r of rows)stored.set(r.key,r);}
  }};
  const s={window,Date:{now:()=>now},AbortSignal,console:{warn:()=>{}},
    lowerAddressForNft:x=>String(x||'').toLowerCase(),lower:x=>String(x||'').toLowerCase(),
    configuredNftBase:()=> 'https://example.invalid/api/v2',
    normalizeNftImageUrl:()=>null,nftMetadataImage:()=>null,
    fetchExternalNftMetadata:async()=>null,wtTrackNftMigrationIssue:()=>{},
    enrichNftFromTokenUri:()=>{throw Error('No RPC in name-only mode');},
    fetch:async url=>{
      requests.push(url);const parts=url.split('/'),id=parts.at(-1),contract=parts.at(-3);
      if(mode==='403')return {ok:false,status:403};
      if(mode==='network')throw Error('Load failed');
      return {ok:true,json:async()=>({id:mode==='mismatch'?'999':id,token:{address:contract,name:'MineBot',symbol:'MB'},metadata:{name:'NFT #'+id,attributes:mode==='generic'?[]:[{trait_type:'Model',value:'Example Model'}]}})};
    },
    nftMetaById:new Map(),classificationFor:(c,i)=>cls.get(c+'|'+i),
    dao1TeamIsBot:n=>['Mining-Bot','Trading-Bot'].includes(n.subtype)
  };
  vm.createContext(s);
  vm.runInContext(app.slice(app.indexOf('function nftMetadataNameCandidates('),app.indexOf('let apertureProjectNftNameCache=')),s);
  vm.runInContext(app.slice(app.indexOf('function blockscoutNftSpam('),app.indexOf('// Apertum: eigene Blockscout-API')),s);
  vm.runInContext(dao.slice(dao.indexOf('  // Names and purchase evidence'),dao.indexOf('  async function enrichHistoricalNftNames')),s);
  vm.runInContext(dao.slice(dao.indexOf('  function dao1MergeWalletBotCandidates('),dao.indexOf('  function dao1BindDetailsModalEscape')),s);
  return {s,window,stored,cached,history,cls,requests,mode:m=>mode=m,advance:()=>now+=300001};
}
test('specific cached names beat placeholders, scoped by chain, contract and NFT ID',async()=>{
  const f=fixture();
  f.cached.push({chain:'apertum',tokenAddress:a,tokenId:'42',name:'Verified model'},{chain:'bsc',tokenAddress:b,tokenId:'42',name:'Foreign chain'});
  f.cls.set(a+'|42',{nft_name:'NFT #42'});
  assert.equal(f.s.dao1KnownBotName(a,42,'NFT #42'),'Verified model');
  assert.equal(f.s.dao1KnownBotName(b,42,'NFT #42'),'');
  assert.equal(await f.window.resolveApertumNftName(a,42),'Verified model');
  assert.equal(f.requests.length,0);
});
test('instance metadata works without purchase, exact identity, dedup and persistent public cache',async()=>{
  const f=fixture();
  const results=await Promise.all([f.window.resolveApertumNftName(a,42),f.window.resolveApertumNftName(a,42)]);
  assert.deepEqual(results,['Example Model','Example Model']);assert.equal(f.requests.length,1);
  assert.equal(f.stored.get(a+'|42').name,'Example Model');
  assert.deepEqual(Object.keys(f.stored.get(a+'|42')).sort(),['checkedAt','collection','contract','id','key','name'].sort());
  f.mode('mismatch');assert.equal(await f.window.resolveApertumNftName(b,42),'');
  f.mode('generic');assert.equal(await f.window.resolveApertumNftName(b,43),'');
  assert.equal(f.stored.size,1);
});
test('provider blocked: bounded requests, known names preserved, no fabricated names, no cached failure',async()=>{
  const f=fixture();f.mode('403');
  assert.equal(await f.window.resolveApertumNftName(a,1),'');
  assert.equal(await f.window.resolveApertumNftName(a,2),'');
  assert.equal(f.requests.length,1);assert.equal(f.stored.size,0);
  f.cached.push({chain:'apertum',tokenAddress:a,tokenId:'3',name:'Previously known'});
  assert.equal(await f.window.resolveApertumNftName(a,3),'Previously known');
  f.advance();f.mode('network');
  assert.equal(await f.window.resolveApertumNftName(a,2),'');
  assert.equal(await f.window.resolveApertumNftName(a,4),'');
  assert.equal(f.requests.length,2);
});
test('DAO name hydration and merge never change purchase evidence or ownership',async()=>{
  const f=fixture();
  const row={contract:a,id:'42',name:'NFT #42',subtype:'Mining-Bot',purchase:null,acquisition_kind:'mint',current:true};
  const paid={contract:b,id:'42',name:'NFT #42',subtype:'Trading-Bot',purchase:{amount:600,symbol:'wUSDT'},acquisition_kind:'purchase',current:false};
  const before=JSON.stringify([row,paid].map(({name,...rest})=>rest));
  await f.s.dao1HydrateBotNames([row,paid]);
  assert.equal(row.name,'Example Model');assert.equal(paid.name,'Example Model');
  assert.equal(JSON.stringify([row,paid].map(({name,...rest})=>rest)),before);
  const merged=f.s.dao1MergeWalletBotCandidates([{...paid,name:'NFT #42'},{...paid,name:'Example Model',purchase:null}]);
  assert.equal(merged.length,1);assert.equal(merged[0].name,'Example Model');assert.deepEqual(merged[0].purchase,paid.purchase);
  const blocked=fixture();blocked.mode('403');
  await blocked.s.dao1HydrateBotNames([{...row,name:'NFT #42'}]);
  assert.equal(blocked.requests.length,1);
});
