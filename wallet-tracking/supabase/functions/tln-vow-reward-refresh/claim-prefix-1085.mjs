// Independent indexed ERC20 prefix verification. Never treats the absence of a
// pageKey on a truncated/nonempty page as complete history. No database writes.
const MIN_GAIN=100000;
const integer=v=>Number.isSafeInteger(v)&&v>=0;
const addr=v=>typeof v==='string'&&/^0x[0-9a-f]{40}$/i.test(v)?v.toLowerCase():null;
const hash=v=>typeof v==='string'&&/^0x[0-9a-f]{64}$/i.test(v)?v.toLowerCase():null;
const hex=n=>'0x'+n.toString(16);
const number=v=>integer(v)?v:typeof v==='string'&&/^0x[0-9a-f]{1,13}$/i.test(v)?Number(BigInt(v)):NaN;
const raw=v=>typeof v==='string'&&/^0x[0-9a-f]{1,64}$/i.test(v)?BigInt(v):null;
const DIRECTIONS=['incoming','outgoing'];
const blockOf=r=>r?.block??null;
function validateFirst(result,provider,wallet,direction,from,to){
 if(!result||!Array.isArray(result.transfers)||result.transfers.length>1)throw Error('prefix_response');
 const keys=[result.pageKey,result.PageKey].filter(v=>v!==null&&v!==undefined);
 if(keys.some(v=>typeof v!=='string'||!v.length)||new Set(keys).size>1||
   (!result.transfers.length&&keys.length))throw Error('prefix_pagination');
 if(!result.transfers.length)return null;
 const t=result.transfers[0],block=number(t?.blockNum),tx=hash(t?.hash);
 const node=provider==='node';
 const c=addr(node?t?.contractAddress:t?.rawContract?.address),value=raw(node?t?.value:t?.rawContract?.value);
 const sender=addr(t?.from),recipient=addr(t?.to);
 if(!integer(block)||block<from||block>to||!tx||!c||!sender||!recipient||value===null||
    t.category!==(node?'20':'erc20')||(direction==='incoming'?recipient:sender)!==wallet)
   throw Error('prefix_invalid_transfer');
 return {block,tx,token:c,value,sender,recipient,direction};
}
function boundaryContains(rows,r){
 return rows.some(t=>number(t.blockNum)===r.block&&hash(t.hash)===r.tx&&addr(t.rawContract?.address)===r.token&&
   raw(t.rawContract?.value)===r.value&&addr(t.from)===r.sender&&addr(t.to)===r.recipient&&
   (t._direction===(r.direction==='incoming'?'in':'out')||r.sender===r.recipient));
}
export async function verifyInitialRawPrefix({wallet,head,cursor,deadline,alchemyUrl,nodeUrl,fetchFn,inspectBoundary,now=Date.now}){
 if(addr(wallet)!==wallet||!integer(head)||head<1||!(cursor===null||integer(cursor)&&cursor<head)||
   !alchemyUrl||!nodeUrl||typeof inspectBoundary!=='function')return null;
 const previous=cursor??-1;
 if(head-previous<=MIN_GAIN+1)return null;
 let id=0;
 const rpc=async(provider,method,params)=>{
   const remaining=deadline-now();
   if(remaining<=0)throw Error('prefix_deadline');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),Math.min(remaining,6000));
   const requestId=++id;
   try{
     const res=await fetchFn(provider==='node'?nodeUrl:alchemyUrl,{method:'POST',headers:{'content-type':'application/json'},
       body:JSON.stringify({jsonrpc:'2.0',id:requestId,method,params}),signal:controller.signal});
     if(!res.ok)throw Error('prefix_http');
     const body=await res.json();
     if(now()>=deadline||body?.error||body?.jsonrpc!=='2.0'||String(body?.id)!==String(requestId)||!Object.hasOwn(body,'result'))
       throw Error('prefix_rpc');
     return body.result;
   }finally{clearTimeout(timer);}
 };
 const first=async(provider,direction,from=0,to=head)=>{
   const node=provider==='node';
   // NodeReal allows full history with neither block bound, not an explicitly
   // oversized block range. Its first event is compared to Alchemy's fixed head.
   const q={category:[node?'20':'erc20'],order:'asc',maxCount:'0x1',excludeZeroValue:false,
      [direction==='incoming'?'toAddress':'fromAddress']:wallet,
      ...(!node?{fromBlock:hex(from),toBlock:hex(to),withMetadata:false}:{})};
   const r=await rpc(provider,node?'nr_getAssetTransfers':'alchemy_getAssetTransfers',[q]);
   return validateFirst(r,provider,wallet,direction,from,node?Number.MAX_SAFE_INTEGER:to);
 };
 const ensureNoContradiction=r=>{
   if(r&&r.block<=previous){const e=Error('raw_empty_cache_contradiction');e.code='raw_empty_cache_contradiction';e.observedBlock=r.block;throw e;}
 };
 try{
   const a=[];
   for(const direction of DIRECTIONS){const r=await first('alchemy',direction);ensureNoContradiction(r);a.push(r);}
   const observed=a.filter(Boolean);
   // No positive boundary means no jump, even if an index reports no events.
   if(!observed.length)return null;
   const firstBlock=Math.min(...observed.map(r=>r.block));
   if(firstBlock-1-previous<=MIN_GAIN)return null;
   if(number(await rpc('node','eth_chainId',[]))!==56)return null;
   const n=[];
   for(const direction of DIRECTIONS){const r=await first('node',direction);ensureNoContradiction(r);n.push(r);}
   if(a.some((r,i)=>blockOf(r)!==(n[i]&&n[i].block<=head?n[i].block:null)))return null;
   // Full prefix [genesis, first-1] must return an explicitly empty complete page
   // in both directions. This also catches an incorrect ascending minimum.
   for(const direction of DIRECTIONS){
     const r=await first('alchemy',direction,0,firstBlock-1);
     ensureNoContradiction(r);
     if(r!==null)return null;
   }
   // The ordinary raw scanner supplies a complete boundary block, including
   // every token and zero-value events. Both indexes' observed rows must exist.
   const rows=await inspectBoundary(wallet,firstBlock,deadline);
   if(!Array.isArray(rows)||!rows.length||
      [...a,...n].filter(r=>r?.block===firstBlock).some(r=>!boundaryContains(rows,r)))return null;
   const anchorA=await rpc('alchemy','eth_getBlockByNumber',[hex(head),false]);
   const anchorN=await rpc('node','eth_getBlockByNumber',[hex(head),false]);
   const anchor=hash(anchorA?.hash);
   if(!anchor||hash(anchorN?.hash)!==anchor||number(anchorA?.number)!==head||number(anchorN?.number)!==head||now()>=deadline)return null;
   return {head,firstBlock,headHash:anchor,alchemyIn:blockOf(a[0]),alchemyOut:blockOf(a[1]),
     nodeIn:blockOf(n[0]),nodeOut:blockOf(n[1]),rpcCalls:id};
 }catch(e){
   // An observed earlier transfer contradicts an already saved empty cache.
   // It requires review, not a blind continuation after that old cursor.
   if(e?.code==='raw_empty_cache_contradiction')throw e;
   return null;
 }
}
