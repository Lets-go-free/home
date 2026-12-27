
const ensure=(ok,label)=>{if(!ok)throw Error(label)};
const hex=n=>"0x"+n.toString(16);
const addr=v=>typeof v==="string"&&/^0x[0-9a-f]{40}$/i.test(v);
const hash=v=>typeof v==="string"&&/^0x[0-9a-f]{64}$/i.test(v);
const num=v=>typeof v==="string"&&/^0x[0-9a-f]{1,13}$/i.test(v)?Number(BigInt(v)):NaN;
const nodeNum=v=>Number.isSafeInteger(v)&&v>=0?v:num(v);
const raw=v=>typeof v==="string"&&/^0x[0-9a-f]{1,64}$/i.test(v);
const dirs=["incoming","outgoing"];
// A large backlog qualifies for the indexed path, but a positive fully
// verified window can be small in dense history. Do not conflate the two.
const MIN_BACKLOG=100000,MAX_NODE_PAGES=6,MAX_CALLS=20,NODE_PAGE_SIZE=1000;
export function validatePage(result,wallet,direction,from,to){
 ensure(result&&Array.isArray(result.transfers)&&result.transfers.length<=125,"page_shape");
 const key=result.pageKey;
 ensure(key===undefined||key===null||(typeof key==="string"&&key.length>0&&key.length<=2000),"page_key");
 ensure(!key||result.transfers.length>0,"page_empty_key");
 const rows=[],seen=new Set();let previous=from;
 for(const r of result.transfers){
  const block=num(r.blockNum);
  ensure(Number.isSafeInteger(block)&&block>=previous&&block<=to&&hash(r.hash)&&addr(r.from)&&addr(r.to)&&addr(r.rawContract?.address)&&raw(r.rawContract?.value)&&r.category==="erc20","row_shape");
  ensure((direction==="incoming"?r.to:r.from).toLowerCase()===wallet,"row_scope");
  ensure(typeof r.uniqueId==="string"&&r.uniqueId.length>0&&r.uniqueId.length<=300&&!seen.has(r.uniqueId),"row_id");
  seen.add(r.uniqueId);previous=block;
  const event=[r.hash.toLowerCase(),block,r.from.toLowerCase(),r.to.toLowerCase(),r.rawContract.address.toLowerCase(),BigInt(r.rawContract.value).toString()];
  rows.push({block,key:JSON.stringify([r.uniqueId,...event]),signature:JSON.stringify(event),compact:{
    uniqueId:r.uniqueId,hash:r.hash.toLowerCase(),from:r.from.toLowerCase(),to:r.to.toLowerCase(),
    blockNum:r.blockNum.toLowerCase(),metadata:r.metadata?.blockTimestamp?{blockTimestamp:r.metadata.blockTimestamp}:null,
    rawContract:{address:r.rawContract.address.toLowerCase(),value:r.rawContract.value.toLowerCase(),decimal:r.rawContract.decimal??null},
    value:r.value??null,asset:r.asset??null,_direction:direction==="incoming"?"in":"out"
  }});
 }
 return {rows,more:!!key};
}
export function cutoff(pages,head){
 return Math.min(head,...pages.filter(p=>p.more).map(p=>p.rows.at(-1).block-1));
}
export function samePrefix(initial,complete,end){
 const a=initial.rows.filter(r=>r.block<=end).map(r=>r.key).sort();
 const b=complete.rows.map(r=>r.key).sort();
 return !complete.more&&JSON.stringify(a)===JSON.stringify(b);
}
export function validateNodePage(result,wallet,direction){
 ensure(result&&Array.isArray(result.transfers)&&result.transfers.length<=NODE_PAGE_SIZE,"node_page_shape");
 const keys=[result.pageKey,result.PageKey].filter(x=>x!==undefined&&x!==null&&x!=="");
 ensure(keys.every(k=>typeof k==="string"&&k.length>0&&k.length<=2000)&&new Set(keys).size<=1,"node_page_key");
 ensure(!keys.length||result.transfers.length>0,"node_empty_key");
 const rows=[];let previous=0;
 for(const r of result.transfers){
  const block=nodeNum(r.blockNum);
  ensure(Number.isSafeInteger(block)&&block>=previous&&hash(r.hash)&&addr(r.from)&&addr(r.to)&&addr(r.contractAddress)&&raw(r.value)&&r.category==="20","node_row_shape");
  ensure((direction==="incoming"?r.to:r.from).toLowerCase()===wallet,"node_row_scope");
  previous=block;
  rows.push({block,signature:JSON.stringify([r.hash.toLowerCase(),block,r.from.toLowerCase(),r.to.toLowerCase(),r.contractAddress.toLowerCase(),BigInt(r.value).toString()])});
 }
 // A full page without a continuation key is not proof of exhaustion.
 return {rows,more:keys.length>0||rows.length>=NODE_PAGE_SIZE,key:keys[0]??null};
}
export function compareIndependent(alchemy,node,from,end){
 const complete=!node.more||node.rows.at(-1).block>end;
 const earlier=node.rows.filter(r=>r.block<from).length;
 const a=alchemy.rows.map(r=>r.signature),b=node.rows.filter(r=>r.block>=from&&r.block<=end).map(r=>r.signature);
 const counts=new Map();
 for(const k of a)counts.set(k,(counts.get(k)||0)+1);
 for(const k of b)counts.set(k,(counts.get(k)||0)-1);
 let missing=0,extra=0;
 for(const n of counts.values()){if(n>0)missing+=n;else extra-=n;}
 return {complete,earlier,missing,extra,nodeRows:b.length,matched:complete&&missing===0&&extra===0};
}
// Return a candidate only with complete, identical indexed ranges, stable anchors,
// contiguous overlap and bounded RPC use. Do not save or claim global completeness.
export async function verifyIndexedRawWindow({wallet,cursor,head,rawEmpty=false,deadline,alchemyUrl,nodeUrl,fetchFn,now=Date.now}){
 const from=Math.max(0,cursor-23);
 if(!addr(wallet)||wallet!==wallet.toLowerCase()||!Number.isSafeInteger(cursor)||cursor<0||
    !Number.isSafeInteger(head)||head-cursor<=MIN_BACKLOG||!alchemyUrl||!nodeUrl)return null;
 let calls=0;
 const rpc=async(url,method,params)=>{
  const left=deadline-now();ensure(left>0&&calls<MAX_CALLS,"budget");
  const id=++calls,c=new AbortController(),timer=setTimeout(()=>c.abort(),Math.min(6500,left));
  try {
   const r=await fetchFn(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id,method,params}),signal:c.signal});
   ensure(r.ok,"rpc_http");const j=await r.json();
   ensure(j.jsonrpc==="2.0"&&j.id===id&&!j.error&&j.result!==undefined&&j.result!==null&&now()<deadline,"rpc_result");
   return j.result;
  }finally{clearTimeout(timer)}
 };
 const anchor=async url=>{
  const r=await rpc(url,"eth_getBlockByNumber",[hex(head),false]);
  ensure(hash(r.hash)&&num(r.number)===head,"anchor");
  return r.hash.toLowerCase();
 };
 const page=async(direction,to)=>{
  const q={fromBlock:hex(from),toBlock:hex(to),category:["erc20"],withMetadata:true,excludeZeroValue:false,order:"asc",maxCount:"0x7d",[direction==="incoming"?"toAddress":"fromAddress"]:wallet};
  return validatePage(await rpc(alchemyUrl,"alchemy_getAssetTransfers",[q]),wallet,direction,from,to);
 };
 const nodeWindow=async(direction,end)=>{
  let key=null,previous=-1,rows=[],more=true,pages=0,seen=new Set();
  for(;pages<MAX_NODE_PAGES;){
   const q={category:["20"],order:"asc",maxCount:hex(NODE_PAGE_SIZE),excludeZeroValue:false,[direction==="incoming"?"toAddress":"fromAddress"]:wallet,...(key?{pageKey:key}:{})};
   const p=validateNodePage(await rpc(nodeUrl,"nr_getAssetTransfers",[q]),wallet,direction);pages++;
   // Ascending pages must not regress. An opaque continuation is never fabricated.
   ensure(!p.rows.length||p.rows[0].block>=previous,"node_page_order");
   if(p.rows.length)previous=p.rows.at(-1).block;
   rows.push(...p.rows);more=p.more;
   if(previous>end||!more)return {rows,more,pages};
   if(!p.key||seen.has(p.key))return {rows,more:true,pages};
   seen.add(p.key);key=p.key;
  }
  return {rows,more:true,pages};
 };
 try{
  const before=await anchor(alchemyUrl);
  ensure(before===await anchor(nodeUrl),"anchor_disagreement");
  const a=[];for(const d of dirs)a.push(await page(d,head));
  if(rawEmpty){
   const earlier=a.flatMap(p=>p.rows).filter(r=>r.block<=cursor);
   if(earlier.length)return {contradictionBlock:Math.min(...earlier.map(r=>r.block))};
  }
  const end=cutoff(a,head);
  if(end<=cursor)return null;
  const b=[];for(const d of dirs)b.push(await page(d,end));
  ensure(a.every((p,k)=>samePrefix(p,b[k],end)),"range_mismatch");
  const proofs=[];
  for(const [k,d] of dirs.entries()){
   const n=await nodeWindow(d,end);
   if(rawEmpty){
    const earlier=n.rows.filter(r=>r.block<=cursor);
    if(earlier.length)return {contradictionBlock:Math.min(...earlier.map(r=>r.block))};
   }
   const c=compareIndependent(b[k],n,from,end);
   // A demonstrable disagreement cannot be turned into a wide commit.
   if(!c.complete)return null;
   if(!c.matched)return null;
   proofs.push({...c,pages:n.pages});
  }
  ensure(before===await anchor(alchemyUrl)&&before===await anchor(nodeUrl)&&now()<deadline,"anchor_changed");
  const rows=b.flatMap(p=>p.rows.map(r=>r.compact));
  ensure(rows.length<=250,"row_budget");
  return {head,headHash:before,from,to:end,rows,inCount:b[0].rows.length,outCount:b[1].rows.length,
   nodeInCount:proofs[0].nodeRows,nodeOutCount:proofs[1].nodeRows,nodePages:proofs.reduce((n,p)=>n+p.pages,0),rpcCalls:calls};
 }catch{return null}
}
