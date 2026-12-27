// Only successful, wallet-bound, complete BSC repayment receipts qualify.
import {resolveStoredPoints} from './claim-price-adapter.mjs';
const VUSD='0xc0d8daa6516bab4efce440860987e735bab44160',VOW='0xf585b5b4f22816baf7629aea55b701662630397b';
const BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c',FEE='0x9d4f0572b1e470f7d0a742b06cbf72a04a188414';
const RETURN='0x6d0f8bf20fdbf0501c403fa7863679b821f006a63b09c689ee2687d00220edf9';
const TRANSFER='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const lower=x=>String(x??'').toLowerCase();
const requireProof=x=>{if(!x)throw Error('loan_proof_incomplete')};
const word=a=>'0x'+a.slice(2).padStart(64,'0');
const quantity=x=>{requireProof(/^0x[0-9a-f]{1,64}$/i.test(x));return BigInt(x)};
export function verifyReturn({wallet,contract,hash,tx,r,b}){
 requireProof(/^0x[0-9a-f]{40}$/.test(wallet)&&/^0x[0-9a-f]{40}$/.test(contract)&&/^0x[0-9a-f]{64}$/.test(hash));
 const block=Number(quantity(b.number)),bh=lower(b.hash);
 requireProof(Number.isSafeInteger(block)&&block>0&&/^0x[0-9a-f]{64}$/.test(bh)&&b.transactions.map(lower).includes(hash));
 requireProof(lower(tx.hash)===hash&&lower(r.transactionHash)===hash&&quantity(r.status)===1n&&
  lower(tx.input)==='0x86d1a69f'&&quantity(tx.value)===0n&&[tx,r].every(x=>lower(x.from)===wallet&&lower(x.to)===contract));
 let last=-1n;
 for(const x of [tx,r,...r.logs]){
  requireProof(lower(x.blockHash)===bh&&quantity(x.blockNumber)===BigInt(block));
  if(x===tx||x===r)continue;
  const i=quantity(x.logIndex);
  requireProof(i>last&&lower(x.transactionHash)===hash&&!x.removed);last=i;
 }
 const logs=r.logs.filter(x=>[TRANSFER,RETURN].includes(lower(x.topics[0])));
 requireProof(logs.length===4);
 const event=logs[3];
 requireProof(lower(event.address)===contract&&event.topics.length===2&&lower(event.topics[0])===RETURN&&
  lower(event.topics[1])===word(wallet)&&/^0x[0-9a-f]{192}$/i.test(event.data));
 const [id,principal,collateral]=event.data.slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x));
 function flow(i,token,from,to){
  const l=logs[i];
  requireProof(lower(l.address)===token&&l.topics.length===3&&lower(l.topics[0])===TRANSFER&&
   lower(l.topics[1])===word(from)&&lower(l.topics[2])===word(to)&&/^0x[0-9a-f]{64}$/i.test(l.data));
  return quantity(l.data);
 }
 const reduction=flow(0,VUSD,wallet,FEE),credit=flow(1,VUSD,wallet,contract),returned=flow(2,VOW,contract,wallet);
 const gas=quantity(r.gasUsed)*quantity(r.effectiveGasPrice);
 requireProof(principal>0n&&credit+reduction===principal&&reduction===principal*16n/1000n&&returned===collateral&&collateral>0n&&gas>0n);
 const ms=Number(quantity(b.timestamp))*1000;
 requireProof(ms>=1598659200000&&ms<=Date.now()+60000);
 return {tx:hash,block,blockHash:bh,date:new Date(ms).toISOString(),contract,id:String(id),principal:String(principal),
  collateral:String(collateral),gas:String(gas),credit:String(credit),reduction:String(reduction)};
}
export async function runLoanReturn({sb,decrypt,rpcUrl,fetchFn,loadEthers}){
 const next=await sb.rpc('wallettracking_tln_loan_next_10104');
 if(next.error||!Array.isArray(next.data))throw Error('loan_selection');
 if(!next.data.length)return {ok:true,status:'idle',attempted:0};
 const w=next.data[0],hash=w.tx_hash,contract=w.contract;
 const key={user_id:w.user_id,wallet_id:w.wallet_id,tx_hash:hash};
 let proof=null;
 try{
  const wallet=lower(await decrypt(w));
  async function rpc(method,params){
   const res=await fetchFn(rpcUrl,{method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(6000),
    body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
   requireProof(res.ok);const body=await res.json();requireProof(!body.error&&body.result);return body.result;
  }
  const [tx,r]=await Promise.all([rpc('eth_getTransactionByHash',[hash]),rpc('eth_getTransactionReceipt',[hash])]);
  const b=await rpc('eth_getBlockByNumber',[r.blockNumber,false]);
  proof=verifyReturn({wallet,contract,hash,tx,r,b});
  proof.prices={};
  const {points}=await resolveStoredPoints({sb,block:proof.block,tokens:[VUSD,VOW,BNB],rpcUrl,fetchFn,loadEthers});
  for(const [label,token] of Object.entries({vusd:VUSD,vow:VOW,bnb:BNB})){
   const p=points.get(token);
   if(p?.block===proof.block&&p.source&&p.route&&Number.isFinite(p.price)&&p.price>0)proof.prices[label]=p.price;
  }
 }catch{/* Keep independently proven amounts when archive pricing fails. */}
 const complete=proof&&Object.keys(proof.prices).length===3;
 const retry_at=complete?'infinity':new Date(Date.now()+3600000).toISOString();
 const table=sb.from('tln_vow_loan_returns_10104');
 const saved=await table.upsert({...key,proof,retry_at},{onConflict:'user_id,wallet_id,tx_hash',ignoreDuplicates:!proof});
 if(saved.error)throw Error('loan_persist');
 if(!proof){
  const retry=await sb.from('tln_vow_loan_returns_10104').update({retry_at}).eq('user_id',key.user_id).eq('wallet_id',key.wallet_id).eq('tx_hash',hash).lte('retry_at',new Date().toISOString());
  if(retry.error)throw Error('loan_retry');
 }
 return {ok:!!proof,status:complete?'valued':proof?'price_pending':'receipt_pending',attempted:1};
}
