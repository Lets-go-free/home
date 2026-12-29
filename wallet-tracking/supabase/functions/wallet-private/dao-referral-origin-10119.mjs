// Read-only public Apertum evidence. Never creates rewards or infers a partner from a transfer alone.
export const REWARD='0xcd40d3bcfc29c51edb1fdd78580578362366f856';
export const CREDIT='0xcefca7e86faa77e447ac2d1df47b46b8ee305ddc9c80cc28fc784028e9a47b4a';
export const WITHDRAW='0x2b4ab32855bb3dde01dd3c697d916113de9d9f58c920ddf300fd174b59851880';
const OLD='0x563129944135c288ca4eda2a4d855a2bb7793a940c0108d7fb957494127f907d';
const DIST='0x00b1b2f9b212f42fc16317f2c4aa5d3f9523517f963580454f3a24431d8467f4';
const NEW='0xbaa86636dfb99a9030aa502930742a71ed733e3feb12106a791699d019f2b7e6';
const legacy=new Set(['0x5e3ae9a058276e5a40833493e2276eef5c01a6f2','0xa4e26dd131c528d44194b5fe17a7b0fd1c5f63dd','0x7e8fc712ad38fa6b12165da424c70c58d1933769']);
const modern='0xf04df2be07690860689dea4df94f7eb8c7aa8294';
const TOKEN='0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f';
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const API='https://api.routescan.io/v2/network/mainnet/evm/2786/etherscan/api';
const lower=x=>typeof x==='string'?x.toLowerCase():'';
const hash=x=>/^0x[0-9a-f]{64}$/.test(lower(x));
const hex=x=>/^0x[0-9a-f]+$/.test(lower(x));
const id=x=>typeof x==='string'&&/^[1-9][0-9]{0,76}$/.test(x);
const topic=x=>'0x'+BigInt(x).toString(16).padStart(64,'0');
const addr=x=>/^0x0{24}[0-9a-f]{40}$/.test(lower(x))?'0x'+lower(x).slice(-40):'';
const words=x=>/^0x(?:[0-9a-f]{64})+$/.test(lower(x))?lower(x).slice(2).match(/.{64}/g):[];
const n=w=>BigInt('0x'+w);
const reason=(w,i)=>{
  if(!w[i])return '';
  const off=n(w[i]);if(off%32n||off>BigInt(w.length*32-32))return '';
  const at=Number(off/32n),len=n(w[at]);if(len>128n||len>BigInt((w.length-at-1)*32))return '';
  const bytes=w.slice(at+1).join('').slice(0,Number(len)*2);
  return String.fromCharCode(...(bytes.match(/../g)||[]).map(x=>parseInt(x,16)));
};
function row(l,did){
  if(lower(l.address)!==REWARD||l.removed===true||!hash(l.transactionHash)||!hex(l.blockNumber)||!hex(l.logIndex)||l.topics?.length!==3||lower(l.topics[2])!==topic(did)||!addr(l.topics[1]))throw Error('invalid ledger');
  const w=words(l.data),sig=lower(l.topics[0]),credit=sig===CREDIT;
  if(!credit&&sig!==WITHDRAW)throw Error('unknown ledger event');
  if(w.length<(credit?7:6)||n(w[5])!==18n||(!credit&&(w.length!==6||addr('0x'+w[1])!==addr(l.topics[1]))))throw Error('invalid amount');
  const amount=n(w[credit?1:2]);if(amount<=0n||amount!==n(w[credit?2:3]))throw Error('unsupported partial amount');
  return {credit,hash:lower(l.transactionHash),block:Number(BigInt(l.blockNumber)),index:Number(BigInt(l.logIndex)),wallet:addr(l.topics[1]),amount:amount.toString(),reason:credit?reason(w,3):''};
}
export function reconcile(logs,did,maxBlock){
  if(!id(did)||!Array.isArray(logs))throw Error('invalid request');
  const rows=logs.map(l=>row(l,did)).sort((a,b)=>a.block-b.block||a.index-b.index);
  const seen=new Set(),groups=[];let pending=[],balance=0n;
  for(const r of rows){
    if(!Number.isSafeInteger(r.block)||r.block<1||r.block>maxBlock||!Number.isSafeInteger(r.index)||r.index<0)throw Error('invalid position');
    const key=r.block+':'+r.index;if(seen.has(key))throw Error('duplicate ledger');seen.add(key);
    if(r.credit){pending.push(r);balance+=BigInt(r.amount);continue;}
    // No FIFO speculation: only a complete, exact withdrawal interval is accepted.
    if(balance!==BigInt(r.amount))throw Error('unreconciled ledger');
    groups.push({hash:r.hash,block:r.block,wallet:r.wallet,amount:r.amount,credits:pending});
    pending=[];balance=0n;
  }
  return groups;
}
export function verifyCredit(receipt,did,expected){
  try{
    if(!id(did)||!hash(expected.hash)||lower(receipt.transactionHash)!==lower(expected.hash)||receipt.status!=='0x1'||!hex(receipt.blockNumber)||Number(BigInt(receipt.blockNumber))!==expected.block||!Array.isArray(receipt.logs)||receipt.logs.length>4096)return null;
    const logs=receipt.logs, valid=l=>!l.removed&&(!l.transactionHash||lower(l.transactionHash)===lower(expected.hash))&&(!l.blockNumber||BigInt(l.blockNumber)===BigInt(receipt.blockNumber));
    const matches=logs.filter(l=>lower(l.address)===REWARD&&lower(l.topics?.[0])===CREDIT&&lower(l.topics?.[2])===topic(did)&&hex(l.logIndex)&&Number(BigInt(l.logIndex))===expected.index);
    if(matches.length!==1||!valid(matches[0]))return null;
    const c=row({...matches[0],transactionHash:receipt.transactionHash,blockNumber:receipt.blockNumber},did);
    if(c.amount!==expected.amount||c.wallet!==lower(expected.wallet)||c.reason!==expected.reason||!['Membership Purchase','Active Affiliate subscription'].includes(c.reason))return null;
    const source=c.wallet,old=legacy.has(source);
    if(!old&&source!==modern)return null;
    const purchases=logs.filter(l=>lower(l.address)===source&&lower(l.topics?.[0])===(old?OLD:NEW));
    if(purchases.length!==1||!valid(purchases[0]))return null;
    const p=purchases[0],w=words(p.data),buyer=addr(p.topics[1]);
    if(p.topics.length!==(old?4:3)||w.length<(old?7:6)||!buyer||buyer!==lower(receipt.from)||buyer!==addr('0x'+w[2])||reason(w,4)!==c.reason||n(w[0])!==n(words(matches[0].data)[0])||n(w[3])<BigInt(c.amount))return null;
    const sourceDid=n(w[1]).toString();if(!id(sourceDid)||sourceDid===did)return null;
    if(old){
      const d=logs.filter(l=>lower(l.address)===source&&lower(l.topics?.[0])===DIST&&lower(l.topics?.[2])===topic(did));
      if(d.length!==1||!valid(d[0])||d[0].topics.length!==3||lower(d[0].topics[1])!==lower(p.topics[3]))return null;
      const dw=words(d[0].data);if(!dw.length||n(dw[0]).toString()!==c.amount||reason(dw,1)!==c.reason)return null;
    }
    // Require the actual funding transfer in the same receipt immediately preceding credit.
    const funding=logs.filter(l=>lower(l.address)===TOKEN&&lower(l.topics?.[0])===TRANSFER&&addr(l.topics?.[1])===source&&addr(l.topics?.[2])===REWARD&&hex(l.logIndex)&&Number(BigInt(l.logIndex))===expected.index-1);
    if(funding.length!==1||!valid(funding[0])||words(funding[0].data).length!==1||n(words(funding[0].data)[0]).toString()!==c.amount)return null;
    return {did:sourceDid,wallet:buyer,amount:c.amount,reason:c.reason,hash:c.hash,block:c.block,index:c.index};
  }catch{return null;}
}
let retryAt=0;
async function get(params,fetchFn){
  const r=await fetchFn(API+'?'+new URLSearchParams(params),{redirect:'error',signal:AbortSignal.timeout(7000),headers:{accept:'application/json'}});
  if(!r.ok)throw Error('provider');
  const reader=r.body?.getReader();if(!reader)throw Error('provider');let size=0,parts=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2_000_000){await reader.cancel();throw Error('size');}parts.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length;}
  return JSON.parse(new TextDecoder().decode(bytes));
}
export async function readReferralLedger(did,maxBlock,{fetchFn=fetch}={}){
  if(!id(did)||!Number.isSafeInteger(maxBlock)||maxBlock<1||maxBlock>1e9)return {status:'unsupported'};
  if(Date.now()<retryAt)return {status:'provider_backoff'};
  try{
    // A full page is never assumed complete; split ranges until unsaturated.
    let calls=0;
    async function range(from,to){
      if(++calls>7)throw Error('range limit');
      const b=await get({module:'logs',action:'getLogs',address:REWARD,fromBlock:String(from),toBlock:String(to),topic2:topic(did),page:'1',offset:'100'},fetchFn);
      if(b.status==='0'&&/no records|no logs/i.test(String(b.message)+' '+String(b.result))&&(!Array.isArray(b.result)||!b.result.length))return [];
      if(b.status!=='1'||!Array.isArray(b.result))throw Error('provider');
      if(b.result.length>=100){if(from===to)throw Error('saturated block');const mid=Math.floor((from+to)/2);return [...await range(from,mid),...await range(mid+1,to)];}
      if(b.result.some(l=>!hex(l.blockNumber)||Number(BigInt(l.blockNumber))<from||Number(BigInt(l.blockNumber))>to))throw Error('range mismatch');
      return b.result;
    }
    const logs=await range(0,maxBlock);
    return {status:'verified',groups:reconcile(logs,did,maxBlock)};
  }catch{retryAt=Date.now()+60000;return {status:'unavailable_or_incomplete'};}
}
export async function readReferralCredit(did,credit,{fetchFn=fetch}={}){
  if(!id(did)||!credit||!hash(credit.hash)||!Number.isSafeInteger(credit.block)||credit.block<1||!Number.isSafeInteger(credit.index)||credit.index<0||!id(credit.amount))return {status:'unsupported'};
  if(Date.now()<retryAt)return {status:'provider_backoff'};
  try{
    const b=await get({module:'proxy',action:'eth_getTransactionReceipt',txhash:lower(credit.hash)},fetchFn);
    if(b.error||!b.result)throw Error('missing receipt');
    const proof=verifyCredit(b.result,did,credit);
    return proof?{status:'verified',proof}:{status:'unresolved'};
  }catch{retryAt=Date.now()+60000;return {status:'provider_unavailable'};}
}
