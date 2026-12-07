// Strict normalized history for a single ERC-721. The caller must fetch ALL pages.
// Never guess missing log indices, owners, dates or block numbers.
const addr = v => String(v?.hash || v?.address_hash || v?.address || v || '').toLowerCase();
const ZERO = '0x' + '0'.repeat(40);
const addressPattern = /^0x[0-9a-f]{40}$/;
const hashPattern = /^0x[0-9a-f]{64}$/;
function integer(v){
 if(v==null || !/^(?:[0-9]+|0x[0-9a-f]+)$/i.test(String(v))) return null;
 const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:null;
}
export function normalizeOwnershipTransfer1073(item,contract,nftId,block){
 const id=String(item?.total?.token_id ?? item?.token_id ?? (item?.token_ids?.length===1?item.token_ids[0]:'') ?? '');
 const type=String(item?.token?.type ?? item?.token_type ?? '').toUpperCase();
 const token=addr(item?.token?.address_hash ?? item?.token?.address ?? item?.token_address);
 const tx=addr(item?.transaction_hash ?? item?.tx_hash);
 const index=integer(item?.log_index ?? item?.logIndex);
 const from=addr(item?.from ?? item?.from_address), to=addr(item?.to ?? item?.to_address);
 const date=item?.timestamp ?? item?.block_timestamp ?? null;
 if(type!=='ERC-721'||!/^\d+$/.test(id)||BigInt(id).toString()!==nftId||
    (token&&token!==contract)||!hashPattern.test(tx)||index==null||
    !Number.isSafeInteger(block)||block<=0||!addressPattern.test(from)||!addressPattern.test(to)||
    item?.removed===true||(from===ZERO&&to===ZERO)||
    (date!=null&&(typeof date!=='string'||!Number.isFinite(Date.parse(date)))))return null;
 return {chain_key:'apertum',nft_contract:contract,nft_id:nftId,tx_hash:tx,log_index:index,
  block_number:block,block_timestamp:date==null?null:new Date(date).toISOString(),from_address:from,to_address:to};
}
export function assessOwnershipHistory1073(rows,claimBlock,address){
 if(!Array.isArray(rows)||!rows.length||rows.length>1000||!Number.isSafeInteger(claimBlock)||claimBlock<=0||!addressPattern.test(address)||address===ZERO)
  return {ready:false,reason:'incomplete-history'};
 const ordered=[...rows].sort((a,b)=>a.block_number-b.block_number||a.log_index-b.log_index);
 let owner=ZERO,prior=null,entry=null,exit=null;const positions=new Set(),events=new Set();
 for(const row of ordered){
  if(!row||!addressPattern.test(row.from_address)||!addressPattern.test(row.to_address)||!hashPattern.test(row.tx_hash)||
     !Number.isSafeInteger(row.block_number)||row.block_number<=0||!Number.isSafeInteger(row.log_index)||row.log_index<0||
     (row.from_address===ZERO&&row.to_address===ZERO))return {ready:false,reason:'invalid-transfer'};
  const pos=`${row.block_number}:${row.log_index}`,ev=`${row.tx_hash}:${row.log_index}`;
  if(positions.has(pos)||events.has(ev)||row.from_address!==owner)return {ready:false,reason:'ambiguous-or-incomplete-transfer-chain'};
  positions.add(pos);events.add(ev);owner=row.to_address;
  if(row.block_number===claimBlock)return {ready:false,reason:'same-block-ambiguous'};
  if(row.block_number<claimBlock){prior=row;if(row.to_address===address&&row.from_address!==address)entry=row;}
  else if(!exit&&row.from_address===address&&row.to_address!==address)exit=row;
 }
 if(!prior||prior.to_address!==address||!entry)return {ready:false,reason:'historical-owner-mismatch'};
 return {ready:true,entry,exit,ordered};
}
