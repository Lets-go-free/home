// NodeReal receipt and canonical block proof, independent of Alchemy discovery.
// No transfer-index query and no fall back to the discovery provider.
const hash=v=>typeof v==='string'&&/^0x[0-9a-f]{64}$/i.test(v)?v.toLowerCase():null;
const number=v=>typeof v==='string'&&/^0x[0-9a-f]{1,13}$/i.test(v)?Number(BigInt(v)):NaN;
const ensure=(ok)=>{if(!ok)throw Error('independent_receipt_unavailable')};
export async function fetchIndependentReceipt1097({txHash,block,rpcUrl,fetchFn,now=Date.now}){
 ensure(hash(txHash)===txHash&&Number.isSafeInteger(block)&&block>0&&typeof rpcUrl==='string'&&rpcUrl.length>0);
 const deadline=now()+12000;
 const rpc=async(method,params,id)=>{
  const left=deadline-now();ensure(left>0);
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),left);
  try{
   const res=await fetchFn(rpcUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id,method,params}),signal:c.signal});
   ensure(res.ok);const j=await res.json();
   ensure(j?.jsonrpc==='2.0'&&j.id===id&&!j.error&&j.result&&now()<deadline);
   return j.result;
  }catch{throw Error('independent_receipt_unavailable')}finally{clearTimeout(timer)}
 };
 const [tx,receipt,canonical]=await Promise.all([
  rpc('eth_getTransactionByHash',[txHash],1),
  rpc('eth_getTransactionReceipt',[txHash],2),
  rpc('eth_getBlockByNumber',['0x'+block.toString(16),false],3)
 ]);
 const blockHash=hash(canonical.hash);
 ensure(blockHash&&number(canonical.number)===block&&hash(tx.hash)===txHash&&hash(receipt.transactionHash)===txHash&&
  number(tx.blockNumber)===block&&number(receipt.blockNumber)===block&&hash(tx.blockHash)===blockHash&&hash(receipt.blockHash)===blockHash&&
  receipt.status==='0x1'&&Array.isArray(receipt.logs)&&receipt.logs.length<=2000&&
  Array.isArray(canonical.transactions)&&canonical.transactions.some(h=>hash(h)===txHash));
 const logIndexes=new Set();
 for(const l of receipt.logs){
  const i=number(l?.logIndex);
  ensure(Number.isSafeInteger(i)&&i>=0&&!logIndexes.has(i)&&l.removed!==true&&hash(l.transactionHash)===txHash&&
   hash(l.blockHash)===blockHash&&number(l.blockNumber)===block);
  logIndexes.add(i);
 }
 const timestamp=number(canonical.timestamp);
 const blockTimestamp=Number.isSafeInteger(timestamp)&&timestamp>0&&timestamp<253402300800?new Date(timestamp*1000).toISOString():null;
 return {tx,receipt,blockHash,blockTimestamp,source:'nodereal-bsc-canonical-block'};
}
