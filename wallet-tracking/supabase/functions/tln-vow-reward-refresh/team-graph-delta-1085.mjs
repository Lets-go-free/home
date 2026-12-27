// One leased, confirmed BSC event window. Neither full graph coverage nor a
// migration-derived parent is asserted by a successful scan.
export const GRAPH_REGISTRIES=Object.freeze([
 '0x028c911c10c9e346158206991e02d09bd0a8a35b','0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c'
]);
export const JOIN_TOPIC='0x51c7c8e178c8f2c6baba1d9e4a030adb8f877950319c7ba8a9d0a0eb4ff731df';
export const REVIEW_TOPICS=Object.freeze([
 '0x99800fa6e8e6d4606f4b37c07532d1d4bf0040b5b11ad75b7a50f25da2d5cbc4',
 '0x62375c88a591388a56512d7d9f28699aea356b23ff233209ecd41b7b8f96e309',
 '0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b'
]);
const MULTICALL='0xca11bde05977b3631167028862be2a173976ca11';
const ABI=['function aggregate3(tuple(address target,bool allowFailure,bytes callData)[] calls) payable returns (tuple(bool success,bytes returnData)[] returnData)'];
const address=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x)&&x!=='0x'+'0'.repeat(40);
const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/.test(x);
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const hex=n=>'0x'+n.toString(16);
const word=x=>x.padStart(64,'0');
const need=(ok,reason)=>{if(!ok)throw Error(reason)};
function quantity(x){
 need(typeof x==='string'&&/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(x),'bad_quantity');
 const n=Number(BigInt(x));need(integer(n),'bad_quantity');return n;
}
function readHash(x){const s=typeof x==='string'?x.toLowerCase():null;need(hash(s),'bad_hash');return s}
function wordAddress(x){need(typeof x==='string'&&/^0{24}[0-9a-f]{40}$/.test(x),'bad_address_word');const w='0x'+x.slice(24);need(address(w),'zero_address');return w}
function parseWord(x){need(typeof x==='string'&&/^0x[0-9a-f]{64}$/i.test(x),'bad_call_word');return x.slice(2).toLowerCase()}
export function parseGraphLog(log,registry,lo,hi){
 need(log&&typeof log.address==='string'&&log.address.toLowerCase()===registry&&(log.removed===undefined||log.removed===false),'wrong_registry_or_removed');
 need(Array.isArray(log.topics)&&log.topics.length>=1&&log.topics.length<=4,'bad_topics');
 const topics=log.topics.map(readHash),topic=topics[0];
 need(topic===JOIN_TOPIC||REVIEW_TOPICS.includes(topic),'unknown_event');
 const block=quantity(log.blockNumber),log_index=quantity(log.logIndex);
 need(block>=lo&&block<=hi,'out_of_window');
 const event={kind:topic===JOIN_TOPIC?'join':'review',block,block_hash:readHash(log.blockHash),
  tx_hash:readHash(log.transactionHash),log_index,topic,topics,data:log.data?.toLowerCase()};
 need(typeof event.data==='string'&&/^0x(?:[0-9a-f]{2})*$/.test(event.data)&&event.data.length<=8194,'bad_data');
 if(event.kind==='review')return event;
 need(topics.length===1&&event.data.length===194,'bad_join_layout');
 event.child=wordAddress(event.data.slice(2,66));event.parent=wordAddress(event.data.slice(66,130));
 event.node_id=BigInt('0x'+event.data.slice(130)).toString();
 need(event.child!==event.parent&&event.node_id!=='0','bad_join');
 return event;
}
async function proveJoins(events,registry,tag,rpc,loadEthers){
 const joins=events.filter(e=>e.kind==='join');
 if(!joins.length)return;
 need(new Set(joins.map(e=>e.child)).size===joins.length&&new Set(joins.map(e=>e.node_id)).size===joins.length&&
  new Set(joins.map(e=>e.tx_hash)).size===joins.length,'duplicate_join_identity_or_tx');
 const ethers=await loadEthers(),iface=new ethers.Interface(ABI);
 for(let i=0;i<joins.length;i+=10){
  const chunk=joins.slice(i,i+10),calls=chunk.flatMap(e=>{
   const w=word(e.child.slice(2)),id=word(BigInt(e.node_id).toString(16));
   return ['0x380940fb'+w,'0x60410fbb'+id,'0x1972ba3a'+w,'0xd1af1fe5'+id]
    .map(callData=>({target:registry,allowFailure:true,callData}));
  });
  const data=iface.encodeFunctionData('aggregate3',[calls]);
  const raw=await rpc('eth_call',[{to:MULTICALL,data},tag]);
  const [rows]=iface.decodeFunctionResult('aggregate3',raw);
  need(rows?.length===calls.length&&rows.every(r=>r.success===true),'getter_failure');
  for(let j=0;j<chunk.length;j++){
   const e=chunk[j],r=rows.slice(j*4,j*4+4),pair=r[3].returnData;
   need(BigInt('0x'+parseWord(r[0].returnData)).toString()===e.node_id,'identity_mismatch');
   need(wordAddress(parseWord(r[1].returnData))===e.child,'reverse_identity_mismatch');
   need(wordAddress(parseWord(r[2].returnData))===e.parent,'parent_mismatch');
   need(typeof pair==='string'&&/^0x[0-9a-f]{128}$/i.test(pair),'bad_parent_pair');
   need(wordAddress(pair.slice(2,66).toLowerCase())===e.child&&wordAddress(pair.slice(66).toLowerCase())===e.parent,'parent_pair_mismatch');
  }
 }
}
export async function scanGraphWindow({cursor,rpc,loadEthers}){
 const registry=cursor.registry_contract,previous=Number(cursor.last_scanned_block),previousHash=cursor.last_block_hash;
 need(GRAPH_REGISTRIES.includes(registry)&&integer(previous)&&previous>0&&hash(previousHash),'invalid_cursor');
 need(quantity(await rpc('eth_chainId',[]))===56,'wrong_chain');
 const readBlock=async n=>{const b=await rpc('eth_getBlockByNumber',[hex(n),false]);need(b&&quantity(b.number)===n,'missing_block');return readHash(b.hash)};
 need(await readBlock(previous)===previousHash,'cursor_reorg');
 const head=quantity(await rpc('eth_blockNumber',[])),confirmed=head-12;
 need(confirmed>=previous,'head_behind_cursor');
 if(confirmed===previous)return {previous,previousHash,to:previous,toHash:previousHash,caughtUp:true,events:[]};
 const lo=previous+1;
 let span=Math.min(50000,confirmed-previous),to,toHash,events;
 for(let attempt=0;attempt<8;attempt++){
  to=lo+span-1;toHash=await readBlock(to);
  const logs=await rpc('eth_getLogs',[{address:registry,fromBlock:hex(lo),toBlock:hex(to),topics:[[JOIN_TOPIC,...REVIEW_TOPICS]]}]);
  need(Array.isArray(logs),'bad_logs');
  if(logs.length>=40){need(span>1,'dense_block');span=Math.max(1,Math.floor(span/2));continue}
  events=logs.map(l=>parseGraphLog(l,registry,lo,to));break;
 }
 need(events!==undefined,'dense_window');
 need(new Set(events.map(e=>e.tx_hash+':'+e.log_index)).size===events.length,'duplicate_event');
 const blocks=new Map();
 for(const e of events){need(!blocks.has(e.block)||blocks.get(e.block)===e.block_hash,'inconsistent_block_hash');blocks.set(e.block,e.block_hash)}
 // Verify actual block hashes in bounded parallel groups; no per-wallet history calls.
 const pairs=[...blocks];
 for(let i=0;i<pairs.length;i+=4)await Promise.all(pairs.slice(i,i+4).map(async ([b,h])=>need(await readBlock(b)===h,'event_block_mismatch')));
 await proveJoins(events,registry,hex(to),rpc,loadEthers);
 need(await readBlock(to)===toHash&&await readBlock(previous)===previousHash,'window_reorg');
 return {previous,previousHash,to,toHash,caughtUp:to===confirmed,events};
}
export function createGraphRpc({rpcUrl,fetchFn=fetch,now=Date.now,deadline=now()+35000}){
 const url=new URL(rpcUrl);
 need(url.protocol==='https:'&&!url.username&&!url.password&&!!url.hostname,'invalid_rpc_url');
 let seq=0;
 return async(method,params)=>{
  const remaining=deadline-now();need(remaining>0&&seq<70,'rpc_budget');
  const id=++seq,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),Math.min(6000,remaining));
  try{
   const res=await fetchFn(url.toString(),{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({jsonrpc:'2.0',id,method,params}),signal:controller.signal});
   need(res.ok,'rpc_http');
   const body=await res.json();need(body?.jsonrpc==='2.0'&&body.id===id&&!body.error&&body.result!==undefined,'rpc_response');
   return body.result;
  }finally{clearTimeout(timer)}
 };
}
async function dbRpc(sb,name,args){const r=await sb.rpc('wallettracking_tln_graph_delta_'+name+'_1085',args);if(r.error)throw Error('graph_'+name+'_failed');return r.data}
export async function runGraphDelta({sb,rpcUrl,fetchFn,loadEthers,leaseId=crypto.randomUUID(),scan=scanGraphWindow}){
 const leased=await dbRpc(sb,'lease',{p_lease:leaseId});
 need(Array.isArray(leased)&&leased.length<=1,'invalid_graph_lease');
 if(!leased.length)return {ok:true,status:'no_due_registry',coverageComplete:false};
 const cursor=leased[0];
 try{
  need(GRAPH_REGISTRIES.includes(cursor.registry_contract)&&cursor.lease_id===leaseId,'lease_mismatch');
  const rpc=createGraphRpc({rpcUrl,fetchFn});
  const w=await scan({cursor,rpc,loadEthers});
  const done=await dbRpc(sb,'finish',{p_lease:leaseId,p_registry:cursor.registry_contract,p_previous:w.previous,
   p_previous_hash:w.previousHash,p_to:w.to,p_to_hash:w.toHash,p_caught_up:w.caughtUp,p_events:w.events});
  need(done?.committed===true,'finish_not_committed');
  return {ok:true,status:'window_committed',block:w.to,joins:done.inserted_joins,review:done.review_events,caughtUp:w.caughtUp,coverageComplete:false};
 }catch{
  // No provider details/URLs or wallet addresses in responses or failure records.
  await dbRpc(sb,'fail',{p_lease:leaseId}).catch(()=>{});
  return {ok:false,status:'window_pending',coverageComplete:false};
 }
}
