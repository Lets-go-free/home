import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {CONTRACT,verifyMineBotMint,readMineBotName} from '../supabase/functions/wallet-private/dao-minebot-name-10117.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const groups=JSON.parse(read('tests/fixtures/dao-minebot-mints-10117.json'));
const app=read('js/app.js'),edge=read('supabase/functions/wallet-private/index.ts');
const transfer='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const zero='0x'+'0'.repeat(40),foreign='0x'+'b'.repeat(40);
const word=n=>BigInt(n).toString(16).padStart(64,'0');
function fixture(id){
  const [hash,logs]=Object.entries(groups).find(([,logs])=>logs.some(l=>l.topics[0]===transfer&&BigInt(l.topics[3])===BigInt(id)));
  const t=logs.find(l=>l.topics[0]===transfer&&BigInt(l.topics[3])===BigInt(id));
  // Actual NFT log snapshots supplied 28 Dec; synthetic envelope to exercise guards.
  const mint={chainId:'2786',tokenAddress:CONTRACT,tokenId:String(id),txHash:hash,from:zero,to:'0x'+t.topics[2].slice(-40),blockNumber:1609005};
  const receipt={transactionHash:hash,blockNumber:'0x'+mint.blockNumber.toString(16),status:'0x1',logs:structuredClone(logs)};
  return {mint,receipt};
}
function model(id,receipt){return receipt.logs.find(l=>l.topics[0]!==transfer&&BigInt(l.topics[2])===BigInt(id));}
test('actual purchase and batch mint events prove Solar independently for every ID, paid or not',()=>{
  for(const id of [89892,89905,89906,89907,89908,90065,90066,90067,90068]){
    const {mint,receipt}=fixture(id);
    const p=verifyMineBotMint(String(id),mint,receipt);
    assert.equal(p?.name,'Solar');assert.equal(p.id,String(id));assert.equal(p.modelCode,2);
  }
});
// Synthetic model-word variants of an existing receipt; live reference IDs are documented separately.
test('all five proven model words mapped; other codes not invented',()=>{
  for(const [code,name] of [[1,'Lunar'],[2,'Solar'],[3,'Nebula'],[4,'Nova'],[5,'Galactic'],[6,null],[0,null],[7,null]]){
    const {mint,receipt}=fixture(89905);
    const m=model(89905,receipt);
    m.data=m.data.slice(0,66)+word(code)+m.data.slice(130);
    assert.equal(verifyMineBotMint('89905',mint,receipt)?.name??null,name);
  }
});
test('wrong NFT, contract, receiver, chain, mint hash/block, failed or duplicate events and invalid shape fail closed',()=>{
  for(const alter of [
    (m,r)=>m.tokenAddress=foreign,(m,r)=>m.chainId='56',(m,r)=>m.tokenId='89908',
    (m,r)=>m.to=foreign,(m,r)=>m.from=foreign,(m,r)=>m.txHash='0x'+'f'.repeat(64),
    (m,r)=>r.blockNumber='0x2',(m,r)=>r.status='0x0',(m,r)=>r.logs.push(model(89905,r)),
    (m,r)=>model(89905,r).topics[2]='0x'+word(89908),
    (m,r)=>model(89905,r).topics[1]='0x'+word(1),
    (m,r)=>model(89905,r).data+='00',
    (m,r)=>model(89905,r).address=foreign,
    (m,r)=>model(89905,r).removed=true,
    (m,r)=>r.logs=r.logs.filter(l=>l.topics[0]!==transfer),
  ]){
    const {mint,receipt}=fixture(89905);alter(mint,receipt);
    assert.equal(verifyMineBotMint('89905',mint,receipt),null);
  }
});
test('fixed two public GETs, strict identity, no redirect or private fields; incomplete pages not treated as full proof',async()=>{
  const {mint,receipt}=fixture(89905);let calls=[],page={items:[mint],link:{}};
  const fetchFn=async(u,o)=>{
    calls.push([new URL(u),o]);
    return Response.json(u.includes('/erc721-transfers?')?page:{result:receipt});
  };
  assert.equal((await readMineBotName(CONTRACT,'89905',{fetchFn,now:()=>0})).name,'Solar');
  assert.equal(calls.length,2);
  for(const [u,o] of calls){assert.equal(u.origin,'https://api.routescan.io');assert.equal(o.method,'GET');assert.equal(o.redirect,'error');}
  assert.equal(calls[0][0].searchParams.get('tokenId'),'89905');
  assert.equal(calls[1][0].searchParams.get('txhash'),mint.txHash);
  assert.equal((await readMineBotName(foreign,'89905',{fetchFn})).found,false);
  assert.equal((await readMineBotName(CONTRACT,'89905&url=x',{fetchFn})).found,false);
  assert.equal(calls.length,2);
  page={items:[mint],link:{next:'/untrusted'}};
  assert.equal((await readMineBotName(CONTRACT,'89905',{fetchFn,now:()=>0})).status,'unresolved_mint');
  assert.equal(calls.length,3);
  page={items:[{...mint,tokenId:'90065'}],link:{}};
  assert.equal((await readMineBotName(CONTRACT,'89905',{fetchFn,now:()=>0})).status,'unresolved_mint');
});
test('provider failure backoff avoids repeated GETs',async()=>{
  let calls=0;const fetchFn=async()=>{calls++;return new Response('',{status:429});};
  assert.equal((await readMineBotName(CONTRACT,'89905',{fetchFn,now:()=>1000})).status,'provider_unavailable');
  assert.equal((await readMineBotName(CONTRACT,'89906',{fetchFn,now:()=>1001})).status,'provider_backoff');
  assert.equal(calls,1);
});
function browser(){
  const stored=new Map(),known=[],calls=[];let mode='generic',backend='ok',now=1_000_000;
  const window={getAllCachedNfts:()=>known,getCentralNftOwnershipRows:()=>[],
    WalletTrackingBrowserCache:{getByKeys:async(ns,k,keys)=>keys.map(key=>stored.get(key)).filter(Boolean),merge:async(ns,k,rows)=>rows.forEach(r=>stored.set(r.key,r))},
    invokeWalletPrivate:async(action,args)=>{
      calls.push(['edge',action,args]);
      if(backend==='down')return {found:false,status:'provider_unavailable'};
      return {found:true,status:'verified',contract:args.contract,id:backend==='wrong'?'0':args.id,name:'Solar',modelCode:2,mintTxHash:'0x'+'1'.repeat(64),source:'apertum-minebot-mint-10117',...(typeof backend==='object'?backend:{})};
    }};
  const c={window,Date:{now:()=>now},AbortSignal,console:{warn:()=>{}},lowerAddressForNft:x=>String(x||'').toLowerCase(),
    configuredNftBase:()=> 'https://example.invalid/api/v2',normalizeNftImageUrl:()=>null,nftMetadataImage:()=>null,fetchExternalNftMetadata:async()=>null,
    wtTrackNftMigrationIssue:()=>{},enrichNftFromTokenUri:()=>{throw Error('No direct RPC');},
    fetch:async url=>{calls.push(['explorer',url]);if(mode==='403')return {ok:false,status:403};
      const p=url.split('/'),id=p.at(-1),contract=p.at(-3);
      return {ok:true,json:async()=>({id,token:{address:contract,name:'MineBot'},is_spam:mode==='spam',metadata:{name:mode==='known'?'Nova':'NFT #'+id}})};
    }
  };
  vm.createContext(c);
  vm.runInContext(app.slice(app.indexOf('function nftMetadataNameCandidates('),app.indexOf('let apertureProjectNftNameCache=')),c);
  vm.runInContext(app.slice(app.indexOf('function blockscoutNftSpam('),app.indexOf('// Apertum: eigene Blockscout-API')),c);
  return {window,stored,known,calls,mode:x=>mode=x,backend:x=>backend=x,advance:()=>now+=300001};
}
test('browser fallback for old MineBot even if Explorer blocked, deduplicated and cached by exact key',async()=>{
  const f=browser();f.mode('403');
  const result=await Promise.all([f.window.resolveApertumNftName(CONTRACT,'89905'),f.window.resolveApertumNftName(CONTRACT,'89905')]);
  assert.deepEqual(result,['Solar','Solar']);assert.equal(f.calls.length,2);
  await f.window.resolveApertumNftName(CONTRACT,'89906');
  assert.equal(f.calls.filter(x=>x[0]==='explorer').length,1);
  assert.equal(f.stored.get(CONTRACT+'|89905').source,'apertum-minebot-mint-10117');
  assert.equal(f.window.knownApertumNftName(CONTRACT,'89905'),'Solar');
});
test('known/upgraded/trading names unchanged; other contracts never use old MineBot endpoint',async()=>{
  const f=browser();f.known.push({chain:'apertum',tokenAddress:CONTRACT,tokenId:'42',name:'Galactic'});
  assert.equal(await f.window.resolveApertumNftName(CONTRACT,'42'),'Galactic');assert.equal(f.calls.length,0);
  f.mode('known');assert.equal(await f.window.resolveApertumNftName(CONTRACT,'43'),'Nova');
  f.mode('generic');assert.equal(await f.window.resolveApertumNftName(foreign,'43'),'');
  assert.equal(f.calls.filter(x=>x[0]==='edge').length,0);
});
test('browser rejects wrong returned identity and provider cooldown, never caches failures',async()=>{
  const f=browser();f.backend('wrong');assert.equal(await f.window.resolveApertumNftName(CONTRACT,'1'),'');assert.equal(f.stored.size,0);
  f.backend('down');assert.equal(await f.window.resolveApertumNftName(CONTRACT,'2'),'');
  assert.equal(await f.window.resolveApertumNftName(CONTRACT,'3'),'');
  assert.equal(f.calls.filter(x=>x[0]==='edge').length,2);
  assert.equal(f.stored.size,0);
});
test('new Edge action is behind existing user JWT identity and accesses only contract and ID',()=>{
  assert.ok(edge.indexOf("fetch: withSupabase({ auth: 'user' }")<edge.indexOf("if (action === 'dao_minebot_name_10117')"));
  assert.match(edge,/readMineBotName\(body\.contract, body\.id\)/);
});

test('browser accepts verified Lunar and Nebula, never mislabels or caches unknown models',async()=>{
  const f=browser();f.mode('403');
  for(const [id,name,modelCode] of [['37174','Lunar',1],['88298','Nebula',3],['88299','Nebula',3]]){
    f.backend({name,modelCode});
    assert.equal(await f.window.resolveApertumNftName(CONTRACT,id),name);
    assert.equal(f.stored.get(CONTRACT+'|'+id).source,'apertum-minebot-mint-10117');
  }
  for(const [id,name,modelCode] of [['90000','Nebula',1],['90001','Lunar',3],['90002','Solar',6]]){
    f.backend({name,modelCode});
    assert.equal(await f.window.resolveApertumNftName(CONTRACT,id),'');
    assert.equal(f.stored.has(CONTRACT+'|'+id),false);
  }
  f.known.push({chain:'apertum',tokenAddress:CONTRACT,tokenId:'90003',name:'MinerBot MB3'});
  assert.equal(await f.window.resolveApertumNftName(CONTRACT,'90003'),'MinerBot MB3');
});
