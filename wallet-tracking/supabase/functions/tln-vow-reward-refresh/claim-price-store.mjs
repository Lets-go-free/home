// Global public-chain price points, independent of user/wallet. Exact block-end
// state only, never a current price, bucket estimate or failed lookup.
export const PRICE_POLICY='tln-vow-1085-v1';
const TABLE='tln_vow_token_price_points_1085';
const validToken=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x);
const validBlock=x=>Number.isSafeInteger(x)&&x>0;
const validText=x=>typeof x==='string'&&x.trim().length>0&&x.length<=512;
function validatePoint(p,block){return p&&p.block===block&&Number.isFinite(p.price)&&p.price>0&&validText(p.source)&&validText(p.route);}
function decode(row,token,block){
  if(!row)return null;
  const p={price:Number(row.price_usd),block:Number(row.block_number),source:row.price_source,route:row.price_route};
  if(row.token_address!==token||row.chain_key!=='bsc'||row.price_policy!==PRICE_POLICY||!validatePoint(p,block))throw Error('invalid_persisted_price');
  return p;
}
export function createClaimPriceStore(sb){
  const key=(token,block)=>({chain_key:'bsc',token_address:token,block_number:block,price_policy:PRICE_POLICY});
  async function read(token,block){
    let q=sb.from(TABLE).select('chain_key,token_address,block_number,price_policy,price_usd,price_source,price_route');
    for(const [k,v] of Object.entries(key(token,block)))q=q.eq(k,v);
    const {data,error}=await q.maybeSingle();if(error)throw Error('historical_price_read_failed');return decode(data,token,block);
  }
  return async(token,block,load)=>{
    if(!validToken(token)||!validBlock(block))return null;
    const existing=await read(token,block);if(existing)return existing;
    const point=await load(token,block);if(!validatePoint(point,block))return null;
    // First successful point wins within this price policy. Concurrent writers
    // converge on the stored point; no silent overwrite of historical prices.
    const {error}=await sb.from(TABLE).upsert({...key(token,block),price_usd:String(point.price),price_source:point.source,price_route:point.route},{onConflict:'chain_key,token_address,block_number,price_policy',ignoreDuplicates:true});
    if(error)throw Error('historical_price_save_failed');
    const stored=await read(token,block);if(!stored)throw Error('historical_price_missing_after_save');return stored;
  };
}
