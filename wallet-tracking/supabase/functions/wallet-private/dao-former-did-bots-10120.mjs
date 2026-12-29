// Bounded, read-only evidence for legacy MineBot mints during former DID ownership.
import { CONTRACT, verifyMineBotMint } from './dao-minebot-name-10117.mjs';
export const DID='0xde72695e54bb44beb1844c35cd3ea50f4f785f2d';
export const MODEL='0x1abfe2e1a3076da6cf1de407ef8b6b34a3e4ef6e0c85b29b4320366e5cfe2bb9';
const BASE='https://api.routescan.io/v2/network/mainnet/evm/2786';
const ZERO='0x'+'0'.repeat(40), TOKEN='0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f';
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const lower=x=>typeof x==='string'?x.toLowerCase():'';
const address=x=>/^0x[0-9a-f]{40}$/.test(lower(x));
const hash=x=>/^0x[0-9a-f]{64}$/.test(lower(x));
const idOK=x=>typeof x==='string'&&/^[1-9][0-9]{0,77}$/.test(x)&&BigInt(x)<2n**256n;
const topic=x=>'0x'+BigInt(x).toString(16).padStart(64,'0');
const hex=x=>/^0x[0-9a-f]+$/.test(lower(x));
const words=x=>/^0x(?:[0-9a-f]{64}){4}$/.test(lower(x))?lower(x).slice(2).match(/.{64}/g).map(w=>BigInt('0x'+w)):[];
const num=x=>hex(x)?Number(BigInt(x)):NaN;
const validBlock=b=>Number.isSafeInteger(b)&&b>0;
export function transferChain(page,contract,id){
  if(!Array.isArray(page?.items)||!page.link||page.link.next||page.link.nextToken||page.link.prev||page.link.prevToken||page.items.length>100||!page.items.length)throw Error('incomplete history');
  const rows=page.items.map(r=>{
    if(String(r.chainId)!=='2786'||lower(r.tokenAddress)!==contract||String(r.tokenId)!==id||
      !address(r.from)||!address(r.to)||!hash(r.txHash)||!validBlock(r.blockNumber)||
      !Number.isFinite(Date.parse(r.timestamp)))throw Error('transfer identity');
    return {from:lower(r.from),to:lower(r.to),hash:lower(r.txHash),block:r.blockNumber,at:r.timestamp};
  }).sort((a,b)=>a.block-b.block);
  let owner=ZERO,block=0;
  for(const r of rows){
    // API lacks log order. Same-block transfers cannot be ordered safely.
    if(r.from!==owner||r.block<=block||(block>0&&r.from===ZERO))throw Error('ambiguous sequence');
    owner=r.to;block=r.block;
  }
  if(rows[0].to===ZERO)throw Error('invalid mint');
  return rows;
}
export function mintCandidates(logs,did,interval){
  if(!Array.isArray(logs)||logs.length>=100)throw Error('incomplete mint page');
  const found=[],seen=new Set();
  for(const l of logs){
    const w=words(l.data),b=num(l.blockNumber),idx=num(l.logIndex);
    if(lower(l.address)!==CONTRACT||l.removed===true||l.topics?.length!==3||lower(l.topics[0])!==MODEL||
      lower(l.topics[1])!==topic(interval.wallet)||!/^0x[0-9a-f]{64}$/.test(lower(l.topics[2]))||
      !hash(l.transactionHash)||!validBlock(b)||!Number.isSafeInteger(idx)||idx<0||b<=interval.from||b>=interval.to||w.length!==4)throw Error('invalid mint log');
    const id=BigInt(l.topics[2]).toString();
    if(!idOK(id)||seen.has(id))throw Error('duplicate mint');seen.add(id);
    if(w[0].toString()===did)found.push({id,wallet:interval.wallet,hash:lower(l.transactionHash),block:b});
  }
  return found;
}
export function proveMint(did,candidate,receipt,chain){
  try{
    const m=chain[0],id=candidate.id;
    if(m.from!==ZERO||m.to!==candidate.wallet||m.hash!==candidate.hash||m.block!==candidate.block)return null;
    const proof=verifyMineBotMint(id,{chainId:'2786',tokenAddress:CONTRACT,tokenId:id,from:m.from,to:m.to,txHash:m.hash,blockNumber:m.block},receipt);
    if(!proof)return null;
    const model=receipt.logs.find(l=>lower(l.address)===CONTRACT&&lower(l.topics?.[0])===MODEL&&lower(l.topics?.[2])===topic(id));
    if(words(model.data)[0].toString()!==did)return null;
    // Only an unambiguous single NFT mint and actual wUSDT debits by the buyer.
    // Do not allocate a batch payment or referral amount to an individual NFT.
    let paid=null;
    const allMints=receipt.logs.filter(l=>lower(l.topics?.[0])===TRANSFER&&l.topics.length===4&&lower(l.topics[1])===topic(ZERO)&&l.data==='0x');
    if(allMints.length===1&&lower(receipt.from)===m.to){
      const payments=receipt.logs.filter(l=>lower(l.address)===TOKEN&&lower(l.topics?.[0])===TRANSFER&&lower(l.topics?.[1])===topic(m.to));
      if(payments.length&&payments.every(l=>l.removed!==true&&l.topics.length===3&&/^0x[0-9a-f]{64}$/.test(lower(l.data))&&(!l.transactionHash||lower(l.transactionHash)===m.hash)&&(!l.blockNumber||num(l.blockNumber)===m.block))){
        const raw=payments.reduce((sum,l)=>sum+BigInt(l.data),0n);if(raw>0n)paid=raw.toString();
      }
    }
    const last=chain.at(-1);
    return {id,name:proof.name,modelCode:proof.modelCode,hash:m.hash,block:m.block,at:m.at,wallet:m.to,owner:last.to,lastHash:last.hash,lastAt:last.at,paid};
  }catch{return null;}
}
async function get(path,params,fetchFn){
  const r=await fetchFn(BASE+path+'?'+new URLSearchParams(params),{redirect:'error',signal:AbortSignal.timeout(7000),headers:{accept:'application/json'}});
  if(!r.ok)throw Error('provider');
  const reader=r.body?.getReader();if(!reader)throw Error('provider');
  let bytes=0,parts=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2_000_000){await reader.cancel();throw Error('size');}parts.push(value);}}finally{reader.releaseLock();}
  const out=new Uint8Array(bytes);let at=0;for(const part of parts){out.set(part,at);at+=part.length;}return JSON.parse(new TextDecoder().decode(out));
}
const history=async(contract,id,f)=>transferChain(await get('/erc721-transfers',{tokenAddress:contract,tokenId:id,limit:'100'},f),contract,id);
let retryAt=0;
export async function readFormerDidMints(did,{fetchFn=fetch}={}){
  if(!idOK(did))return {status:'unsupported'};
  if(Date.now()<retryAt)return {status:'provider_backoff'};
  try{
    const chain=await history(DID,did,fetchFn);
    const current=chain.at(-1).to;
    const intervals=chain.slice(0,-1).map((r,i)=>({wallet:r.to,from:r.block,to:chain[i+1].block})).filter(r=>r.wallet!==current&&r.wallet!==ZERO);
    if(intervals.length>5)return {status:'incomplete'};
    const candidates=[];
    for(const r of intervals){
      if(r.to-r.from<=1)continue;
      const b=await get('/etherscan/api',{module:'logs',action:'getLogs',address:CONTRACT,topic0:MODEL,topic1:topic(r.wallet),topic0_1_opr:'and',fromBlock:String(r.from+1),toBlock:String(r.to-1),page:'1',offset:'100'},fetchFn);
      if(b.status==='0'&&/no records|no logs/i.test(String(b.message)+' '+String(b.result))&&(!Array.isArray(b.result)||!b.result.length))continue;
      if(b.status!=='1')throw Error('provider logs');
      candidates.push(...mintCandidates(b.result,did,r));
    }
    if(new Set(candidates.map(c=>c.id)).size!==candidates.length||candidates.length>20)return {status:'incomplete'};
    return {status:'verified',current,former:intervals.length,candidates};
  }catch{retryAt=Date.now()+60000;return {status:'unavailable_or_incomplete'};}
}
export async function readFormerDidBot(did,c,{fetchFn=fetch}={}){
  if(!idOK(did)||!idOK(c?.id)||!address(c?.wallet)||!hash(c?.hash)||!validBlock(c?.block))return {status:'unsupported'};
  if(Date.now()<retryAt)return {status:'provider_backoff'};
  try{
    // Independent DID ownership proof, never trust a browser-supplied candidate.
    const owners=await history(DID,did,fetchFn),current=owners.at(-1).to;
    if(c.wallet===current||!owners.slice(0,-1).some((r,i)=>r.to===c.wallet&&r.block<c.block&&c.block<owners[i+1].block))return {status:'unresolved'};
    const chain=await history(CONTRACT,c.id,fetchFn);
    const b=await get('/etherscan/api',{module:'proxy',action:'eth_getTransactionReceipt',txhash:c.hash},fetchFn);
    const proof=proveMint(did,c,b.result,chain);
    return proof?{status:'verified',proof}:{status:'unresolved'};
  }catch{retryAt=Date.now()+60000;return {status:'unavailable_or_incomplete'};}
}
