// Read-only diagnostic; never return wallet or token-account addresses.
const programs = ['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA','TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'];
const uint = x => { if(typeof x === 'number' && (!Number.isSafeInteger(x)||x<0)) throw Error('unsafe integer'); if(!/^\d+$/.test(String(x))) throw Error('invalid integer'); return BigInt(x); };
export async function readDiagnostic(rpc, url, owner) {
  const start = Date.now();
  const slots = [];
  const slot = r => { const s=r?.context?.slot; if(!Number.isSafeInteger(s)||s<0)throw Error('invalid slot'); slots.push(s); };
  const native = await rpc(url,'getBalance',[owner,{commitment:'finalized'}]); slot(native);
  const lamports = uint(native.value).toString();
  const tokens = new Map(), accounts = new Set();
  for(const programId of programs){
    const r=await rpc(url,'getTokenAccountsByOwner',[owner,{programId},{encoding:'jsonParsed',commitment:'finalized'}]); slot(r);
    if(!Array.isArray(r.value))throw Error('incomplete accounts');
    for(const row of r.value){
      const i=row?.account?.data?.parsed?.info, a=i?.tokenAmount;
      if(!row.pubkey||accounts.has(row.pubkey)||row.account.owner!==programId||i?.owner!==owner||!i.mint||!Number.isInteger(a?.decimals)||a.decimals<0||a.decimals>255||typeof a.amount!=='string')throw Error('invalid account');
      accounts.add(row.pubkey); const amount=uint(a.amount); const key=programId+':'+i.mint; const old=tokens.get(key);
      if(old&&old.decimals!==a.decimals)throw Error('conflicting decimals');
      tokens.set(key,{decimals:a.decimals,amount:(old?.amount??0n)+amount});
    }
  }
  return {lamports,tokens,slots,accounts:accounts.size,elapsedMs:Date.now()-start};
}
export function compareDiagnostic(a,b){
  let differences=0, positive=0;
  for(const k of new Set([...a.tokens.keys(),...b.tokens.keys()])){
    const x=a.tokens.get(k),y=b.tokens.get(k); if((x?.amount??0n)>0n||(y?.amount??0n)>0n)positive++;
    if((x?.amount??0n)!==(y?.amount??0n)||(x&&y&&x.decimals!==y.decimals))differences++;
  }
  const usdc=programs[0]+':EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'; const x=a.tokens.get(usdc),y=b.tokens.get(usdc);
  return {positiveUsdcMatch:!!(x&&y&&x.amount>0n&&x.amount===y.amount&&x.decimals===6&&y.decimals===6),nativeMatch:a.lamports===b.lamports,tokenAmountsMatch:differences===0,tokenDifferences:differences,positiveTokenMints:positive,independent:{lamports:a.lamports,slots:a.slots,accounts:a.accounts,elapsedMs:a.elapsedMs},alchemy:{lamports:b.lamports,slots:b.slots,accounts:b.accounts,elapsedMs:b.elapsedMs},nonAtomicComparison:true};
}

// Fixed public mint, no caller-supplied address or URL. Read-only discovery.
export async function discoverPublicReference(rpc,url){
  const mint='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
  const valid=x=>typeof x==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x);
  const largest=await rpc(url,'getTokenLargestAccounts',[mint,{commitment:'finalized'}]);
  if(!Array.isArray(largest?.value))throw Error('Invalid largest accounts');
  const candidate=largest.value.find(x=>valid(x?.address)&&typeof x.amount==='string'&&uint(x.amount)>0n);
  if(!candidate)throw Error('No positive reference');
  const account=await rpc(url,'getAccountInfo',[candidate.address,{encoding:'jsonParsed',commitment:'finalized'}]);
  const value=account?.value, info=value?.data?.parsed?.info;
  if(value?.owner!==programs[0]||info?.mint!==mint||!valid(info?.owner)||typeof info?.tokenAmount?.amount!=='string'||uint(info.tokenAmount.amount)<=0n)throw Error('Invalid reference account');
  return info.owner;
}

export function fixedPublicReference(){return '1nc1nerator11111111111111111111111111111111';}
export function diagnosticError(method,error){
 const safe=['getBalance','getTokenAccountsByOwner'].includes(method)?method:'unknown';
 const status=/^HTTP ([1-5][0-9]{2}):/.exec(String(error?.message??''));
 return Error(`RPC ${safe}: ${status?'HTTP '+status[1]:'RPC failure'}`);
}
