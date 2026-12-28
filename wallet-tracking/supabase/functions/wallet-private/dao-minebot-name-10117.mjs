// Public historic MineBot identity only; no wallet/profile or acquisition-price data.
export const CONTRACT = '0xa1b761890c36e356f49f9df8d495fcffa76857ad';
const BASE = 'https://api.routescan.io/v2/network/mainnet/evm/2786';
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const MINT_MODEL = '0x1abfe2e1a3076da6cf1de407ef8b6b34a3e4ef6e0c85b29b4320366e5cfe2bb9';
const ZERO = '0x' + '0'.repeat(64);
const MODELS = new Map([[1n, 'Lunar'], [2n, 'Solar'], [3n, 'Nebula'], [4n, 'Nova'], [5n, 'Galactic']]);
const lower = x => typeof x === 'string' ? x.toLowerCase() : '';
const hashOK = x => /^0x[0-9a-f]{64}$/.test(lower(x));
const addressOK = x => /^0x[0-9a-f]{40}$/.test(lower(x));
const topicAddress = x => /^0x0{24}[0-9a-f]{40}$/.test(lower(x));
const idOK = x => typeof x === 'string' && /^(0|[1-9][0-9]{0,77})$/.test(x) && BigInt(x) < 2n**256n;
let providerRetryAt = 0;

function selectMint(page, id) {
  if (!Array.isArray(page?.items)||page.items.length>100||page.link?.next||page.link?.nextToken) return null;
  const rows=page.items;
  // Never silently accept inconsistent scope from the public index.
  if (rows.some(x=>String(x.chainId)!=='2786'||lower(x.tokenAddress)!==CONTRACT||String(x.tokenId)!==id)) return null;
  const mints=rows.filter(x=>lower(x.from)==='0x'+'0'.repeat(40));
  if (mints.length!==1) return null;
  const m=mints[0];
  if (!hashOK(m.txHash)||!addressOK(m.to)||lower(m.to)==='0x'+'0'.repeat(40)||
      !Number.isSafeInteger(m.blockNumber)||m.blockNumber<=0) return null;
  return m;
}

export function verifyMineBotMint(id, mint, receipt) {
  if (!idOK(id)||!mint||String(mint.tokenId)!==id||lower(mint.tokenAddress)!==CONTRACT||
      lower(mint.from)!=='0x'+'0'.repeat(40)||String(mint.chainId)!=='2786'||
      !hashOK(mint.txHash)||!addressOK(mint.to)||!Number.isSafeInteger(mint.blockNumber)||mint.blockNumber<=0||
      lower(receipt?.transactionHash)!==lower(mint.txHash)||receipt?.status!=='0x1'||
      !/^0x[0-9a-f]+$/i.test(receipt?.blockNumber)||BigInt(receipt.blockNumber)!==BigInt(mint.blockNumber)||
      !Array.isArray(receipt.logs)||receipt.logs.length>4096) return null;
  const token='0x'+BigInt(id).toString(16).padStart(64,'0');
  const recipient='0x'+'0'.repeat(24)+lower(mint.to).slice(2);
  if(recipient===ZERO)return null;
  const logs=receipt.logs.filter(x=>lower(x?.address)===CONTRACT);
  const matchingTransfers=logs.filter(x=>Array.isArray(x.topics)&&lower(x.topics[0])===TRANSFER&&lower(x.topics[3])===token&&lower(x.topics[1])===ZERO);
  const matchingModels=logs.filter(x=>Array.isArray(x.topics)&&lower(x.topics[0])===MINT_MODEL&&lower(x.topics[2])===token);
  if(matchingTransfers.length!==1||matchingModels.length!==1)return null;
  const [t]=matchingTransfers,[m]=matchingModels;
  const validLog=x=>x.removed!==true&&(!x.transactionHash||lower(x.transactionHash)===lower(mint.txHash))&&
    (!x.blockNumber||lower(x.blockNumber)===lower(receipt.blockNumber));
  if(!validLog(t)||!validLog(m)||t.topics.length!==4||lower(t.topics[2])!==recipient||lower(t.data)!=='0x'||
     m.topics.length!==3||!topicAddress(m.topics[1])||lower(m.topics[1])!==recipient||
     !/^0x[0-9a-f]{256}$/.test(lower(m.data))) return null;
  const data=lower(m.data).slice(2);
  const words=[0,1,2,3].map(i=>BigInt('0x'+data.slice(i*64,(i+1)*64)));
  const name=MODELS.get(words[1]);
  if(!name)return null;
  return {contract:CONTRACT,id,name,modelCode:Number(words[1]),mintTxHash:lower(mint.txHash),source:'apertum-minebot-mint-10117'};
}

async function readJson(fetchFn,url) {
  const response=await fetchFn(url,{method:'GET',headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw Error('minebot-provider-unavailable');
  const max=2_000_000;
  if(Number(response.headers?.get('content-length')||0)>max)throw Error('minebot-response-too-large');
  const reader=response.body?.getReader();
  if(!reader)throw Error('minebot-response-missing');
  let size=0, parts=[];
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>max){await reader.cancel();throw Error('minebot-response-too-large');}
      parts.push(value);
    }
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);
  let at=0;
  for(const p of parts){bytes.set(p,at);at+=p.byteLength;}
  return JSON.parse(new TextDecoder().decode(bytes));
}
const url=(path,params)=>BASE+path+'?'+new URLSearchParams(params).toString();

// Allowlist: one contract and canonical uint256 token ID; no caller-controlled URL or wallet.
export async function readMineBotName(contract,id,{fetchFn=fetch,now=Date.now}={}) {
  if(lower(contract)!==CONTRACT||!idOK(id))return {found:false,status:'unsupported'};
  if(now()<providerRetryAt)return {found:false,status:'provider_backoff'};
  try{
    const page=await readJson(fetchFn,url('/erc721-transfers',{tokenAddress:CONTRACT,tokenId:id,limit:'100'}));
    const mint=selectMint(page,id);
    if(!mint)return {found:false,status:'unresolved_mint'};
    const body=await readJson(fetchFn,url('/etherscan/api',{module:'proxy',action:'eth_getTransactionReceipt',txhash:lower(mint.txHash)}));
    if(body?.error||!body?.result||typeof body.result!=='object')throw Error('minebot-receipt-unavailable');
    const proof=verifyMineBotMint(id,mint,body.result);
    return proof?{found:true,status:'verified',...proof}:{found:false,status:'unresolved_model'};
  }catch{
    providerRetryAt=now()+300000;
    return {found:false,status:'provider_unavailable'};
  }
}
