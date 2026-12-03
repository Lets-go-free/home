import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../projects/dao1/dao1.js', import.meta.url), 'utf8');
const start = source.indexOf('  const PRELAUNCH_PRICE_STATUS =');
const end = source.indexOf('  function historicalPriceQualityCounts', start);
const functions = new Function(
  'APTM_MARKET_START_BLOCK', 'PRICE_PRELAUNCH_TAG',
  source.slice(start, end) + '\nreturn { transactionExportStatus, historicalPriceQuality };'
)(88356, 'prelaunch-no-market-v13');

test('a prelaunch row is labelled even when no price-source flag was persisted', () => {
  const row = { block_number: 81700, status: 'ok', aptm_usd: null };
  assert.match(functions.transactionExportStatus(row), /^ok · Prelaunch-Phase/);
  assert.equal(functions.historicalPriceQuality(row), 'prelaunch');
});

test('market start, later missing prices and unknown blocks stay distinct', () => {
  for (const block_number of [88356, 223950, null, 0]) {
    const row = { block_number, status: 'ok', aptm_usd: null };
    assert.equal(functions.transactionExportStatus(row), 'ok');
    assert.equal(functions.historicalPriceQuality(row), 'missing');
  }
  assert.equal(functions.historicalPriceQuality({
    block_number: 81700, aptm_usd: 1, price_is_manual: true
  }), 'manual');
});

test('both exports include the same status label', () => {
  const excel = source.slice(source.indexOf('  function exportTransactionsExcel'), source.indexOf('  function exportTransactionsPdf'));
  const pdf = source.slice(source.indexOf('  function exportTransactionsPdf'), source.indexOf('  async function getScanState'));
  assert.match(excel, /transactionExportStatus\(r\)/);
  assert.match(pdf, /transactionExportStatus\(r\)/);
  assert.match(excel, /isPrelaunchTransaction\(r\)\?"":0/);
});
