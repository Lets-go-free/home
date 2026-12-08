import { readDiagnostic } from './solana-diagnostic-1076.mjs';
// Provider selection for current Solana balances; never publish partial results.
export function independentSolanaUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.username || u.password || u.hash) return null;
    if (/(^|\.)(alchemy\.com|alchemyapi\.io)$/i.test(u.hostname)) return null;
    return u.href;
  } catch { return null; }
}
export async function readSolanaWithFallback({ primary, backup, read, out }) {
  const urls = [...new Set([primary, backup].filter(Boolean))];
  if (!urls.length) throw Error('Solana RPC not configured');
  let last;
  for (const url of urls) {
    const temp = [];
    try { await read(url, temp); out.push(...temp); return; }
    catch (e) {
      last = e;
      // Data/metadata inconsistencies must not be silently replaced by a different provider.
      const msg = String(e instanceof Error ? e.message : e);
      if (!/HTTP (?:403|408|429|500|502|503|504)\b|AbortError|aborted|timed out|timeout|fetch failed|network error|error sending request|Solana transient RPC failure|rate limit|too many requests|Alchemy guard: (?:blocked|local cooldown)|Sol balance missing|Solana token result incomplete|incomplete accounts/i.test(msg)) throw e;
    }
  }
  // Avoid exposing credential-bearing provider URLs in persistent error messages.
  throw Error('Solana RPC providers unavailable: ' + (last instanceof Error && /Alchemy guard:/.test(last.message) ? 'Alchemy guard blocked or cooling down' : 'transient provider failure'));
}

// Same strict, finalized reader that passed the two-provider diagnostic. Convert
// only after summing smallest units; existing portfolio Entry amount is Number.
export async function readSolanaPositions({rpc,url,owner,tokens,units,emit,nativeSymbol,onAllTokens}) {
  const safeRpc=async (u,method,params)=>{
    try{return await rpc(u,method,params)}catch(e){
      const m=String(e?.message??e);
      if(/^Alchemy guard: (?:blocked|local cooldown)$/.test(m))throw Error(m);
      if(/HTTP (?:403|408|429|500|502|503|504)\b|AbortError|aborted|timed out|timeout|fetch failed|network error|error sending request|node is unhealthy|service unavailable|rate limit|too many requests|Alchemy guard: (?:blocked|local cooldown)/i.test(m))throw Error('Solana transient RPC failure');
      throw Error('Solana RPC response rejected');
    }
  };
  const result=await readDiagnostic(safeRpc,url,owner);
  const allow=new Map(tokens.map(t=>[t.address,t]));
  const sums=new Map();
  for(const [key,v] of result.tokens){
    const mint=key.slice(key.indexOf(':')+1);
    if(!onAllTokens&&!allow.has(mint))continue;
    const old=sums.get(mint);
    if(old&&old.decimals!==v.decimals)throw Error('Conflicting Solana account units');
    sums.set(mint,{amount:(old?.amount??0n)+v.amount,decimals:v.decimals});
  }
  const rows=[],all=[];
  for(const [mint,v] of sums){
    const token=allow.get(mint);
    if(token&&(v.decimals>36||await units(token)!==v.decimals))throw Error('Solana mint/account metadata mismatch');
    const amount=Number(v.amount)/10**v.decimals;
    if(!Number.isFinite(amount)||amount<0)throw Error('Solana token amount overflow');
    const symbol=token?(token.symbol||token.label||mint.slice(0,8)):(mint.slice(0,6)+'…'+mint.slice(-4));
    if(token)rows.push([symbol,mint,amount]);
    if(onAllTokens&&v.amount>0n)all.push({address:mint,symbol,name:null,decimals:v.decimals,amount,verified:!!token});
  }
  emit(nativeSymbol,null,Number(result.lamports)/1e9);
  for(const row of rows)emit(...row);
  if(onAllTokens)onAllTokens(all);
}
