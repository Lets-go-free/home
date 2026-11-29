import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../supabase/migrations/20261129191413_alchemy_usage_schedule_1031.sql',import.meta.url),'utf8');
const js=fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const trade=fs.readFileSync(new URL('../supabase/functions/tln-vow-trade-sync/index.ts',import.meta.url),'utf8');
for(const text of ['FOR UPDATE','60 seconds','wallettracking_is_admin() IS DISTINCT FROM TRUE','NOT manual_hold AND NOT quota_hold','period_end > now()','0,15,30,45 * * * *'])assert.ok(sql.includes(text),text);
assert.ok(!/SET\s+manual_hold/i.test(sql));assert.ok(!sql.includes('cron.alter_job'));
assert.ok(js.includes('wallettracking_alchemy_admin_refresh_1031'));assert.ok(js.includes('clearInterval(adminAlchemyCountdownTimer)'));assert.ok(trade.includes('skipped_alchemy_hold'));console.log('Static assertions PASS (not database or integration tests)');
