import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import '../supabase/functions/dao-reward-refresh/miner-claim-evidence.js';

const evidence = globalThis.WTDaoMinerClaimEvidence;
const staker = '0x' + 'a'.repeat(40);
const hash = '0x' + 'b'.repeat(64);
const word = value => '0x' + BigInt(value).toString(16).padStart(64, '0');
const tx = {
  tx_hash: hash, from_address: staker, to_address: evidence.contract,
  block_number: 16532874, status: 'ok', raw_input: '0x19da4078' + word(21).slice(2) + word(500).slice(2)
};
const log = (index, amount, id = 21) => ({
  address: evidence.contract, blockNumber: '0x' + tx.block_number.toString(16),
  transactionHash: hash, logIndex: word(index), removed: false, data: word(amount),
  topics: [
    '0xa8325f46ec9623d7ced8f695ff820511a4acef4f5d5c4933bd5d992141a2b905',
    word(index + 1), word(id), word(staker)
  ]
});
const total = '8845951760571721623';
const logs = [log(0, 8845951760571721620n), log(1, 3)];

test('binds multiple collections to the call, wallet, exact wei and one bot without inventory', () => {
  assert.equal(evidence.verifyRewardLogs(logs, tx, staker, total), '21');
  const explorer = logs.map((entry, index) => ({
    ...entry, address: { hash: entry.address }, transactionHash: undefined,
    transaction_hash: hash, blockNumber: undefined, block_number: tx.block_number,
    logIndex: undefined, index
  }));
  assert.equal(evidence.verifyRewardLogs(explorer, tx, staker, total), '21');
  assert.equal(evidence.verifyRewardLogs(logs, tx, staker, '8845951760571721624'), null);
});

test('rejects ambiguous, malformed, wrong-wallet and failed evidence', () => {
  assert.equal(evidence.verifyRewardLogs([logs[0], log(0, 3)], tx, staker, total), null);
  assert.equal(evidence.verifyRewardLogs([logs[0], log(1, 3, 500)], tx, staker, total), null);
  assert.equal(evidence.verifyRewardLogs([{ ...logs[0], transactionHash: '0x' + 'c'.repeat(64) }, logs[1]], tx, staker, total), null);
  assert.equal(evidence.verifyRewardLogs(logs, { ...tx, status: 'error' }, staker, total), null);
  assert.equal(evidence.verifyRewardLogs(logs, tx, '0x' + 'c'.repeat(40), total), null);
  assert.equal(evidence.tokenFromCall({ ...tx, to_address: staker }), null);
});

test('normal browser and server paths use the same evidence before assignment', () => {
  const browser = readFileSync(new URL('../projects/dao1/dao1.js', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../supabase/functions/dao-reward-refresh/index.ts', import.meta.url), 'utf8');
  assert.match(browser, /miner\.verifyRewardLogs\(logs,t,lower\(address\),primary\.amount_raw\)/);
  assert.match(browser, /existing\?\.nft_id \?\? t\.claim_nft_id/);
  assert.match(worker, /minerClaimEvidence\.tokenFromCall\(row\)/);
  assert.match(worker, /minerClaimEvidence\.verifyRewardLogs\(logs,tx,address,paid\.payout_amount_raw\)/);
});

test('browser first import with an empty inventory writes both IDs; refresh is idempotent', async () => {
  const browser = readFileSync(new URL('../projects/dao1/dao1.js', import.meta.url), 'utf8');
  const start = browser.indexOf('  async function enrichTransactionsWithClaims(');
  const end = browser.indexOf('  function transactionClaimDescriptor(', start);
  const txs = [{ ...tx, selector: '0x19da4078' }];
  const stored = new Map();
  let receiptCalls = 0;
  const flow = {
    tx_hash: hash, block_number: tx.block_number, direction: 'eingang', token_address: 'native',
    token_decimals: 18, token_symbol: 'APTM', flow_key: 'claim-native:' + hash,
    counterparty_address: evidence.contract, amount_raw: total, amount: '8.845951760571721623',
    price_usd: 0.05, value_usd: 0.44, price_source: 'Fixture'
  };
  const deps = {
    loadTransactionRows: async () => txs, loadWalletNftMap: async () => new Map(),
    loadCachedClaims: async () => [...stored.values()], loadAssetFlowRows: async () => [flow],
    transactionJobToken: 1, setTransactionStatus: () => {},
    lower: value => String(value ?? '').toLowerCase(),
    words: () => [21n, 500n], CLAIM_SELECTOR: '0x86bb8f37', NEW_MINER_CLAIM_SELECTOR: '0x19da4078',
    window: { WTDaoMinerClaimEvidence: evidence }, DEFAULT_MINER_NFT_CONTRACT: 'legacy',
    nativeClaimFlowKey: value => 'claim-native:' + value,
    fetchClaimTransferLogs: async () => { receiptCalls++; return logs; },
    isWrappedAptmSymbol: () => false,
    getContext: () => ({currentUser: {id: 'user'}}),
    PROJECT_KEY: 'dao1', CHAIN_KEY: 'apertum', walletIdForAddress: () => 'wallet',
    saveClaimRows: async rows => rows.forEach(row => stored.set(row.tx_hash, row)),
    saveTransactionClaimPatches: async rows => rows.forEach(row => Object.assign(txs[0], row)),
    console: {info: () => {}}
  };
  const run = new Function(...Object.keys(deps),
    browser.slice(start, end) + '\nreturn enrichTransactionsWithClaims;')(...Object.values(deps));
  await run(staker);
  assert.equal(stored.get(hash).nft_id, '21');
  assert.equal(txs[0].claim_nft_id, '21');
  assert.equal((await run(staker)).updatedClaims, 0);
  assert.equal(stored.size, 1);
  assert.equal(receiptCalls, 1);
  // A lost companion update can be retried without revaluing the persisted claim.
  txs[0].claim_nft_id = null;
  flow.value_usd = 999;
  await run(staker);
  assert.equal(txs[0].claim_nft_id, '21');
  assert.equal(stored.get(hash).reward_asset_usd, 0.44);
  assert.equal(receiptCalls, 1);
});
