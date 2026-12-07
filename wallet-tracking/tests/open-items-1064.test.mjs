import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const src=fs.readFileSync(new URL('../admin/ideas.js',import.meta.url),'utf8');
function setup(admin=true){const el={innerHTML:'',replaceChildren(){this.innerHTML=''}};const ctx=vm.createContext({window:{},isAdmin:admin,document:{getElementById:()=>el},chainConfigStatus:{source:'Supabase public.chains',count:1},escapeAttr:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')});vm.runInContext(src+'\nwindow.rows=ADMIN_IDEAS;',ctx);return {ctx,el};}
test('canonical list has all valid statuses and current tasks',()=>{const {ctx}=setup();const rows=ctx.window.rows;assert.equal(rows.length,132);assert.equal(rows.filter(r=>!['done','reverted'].includes(r.status)).length,80);assert.ok(rows.some(r=>r.title.includes('Partnerkäufe serverseitig')));assert.equal(rows.filter(r=>r.title.includes('10.74 · NFT- und Benutzer-Wallet-Integrität')).length,1);assert.equal(rows.filter(r=>r.title==='Wallet-Tagesjob · Historie, Fehler und Retention').length,1);assert.ok(rows.some(r=>r.title.includes('Hilfe und Dokumentation komplett')));assert.equal(rows.filter(r=>r.title.includes('XRPL')).length,1);});
test('admin render, completed checkbox toggles both ways',()=>{const {ctx,el}=setup();ctx.window.renderAdminIdeas();assert.match(el.innerHTML,/DAO-Tagesworker 10.63/);const active=el.innerHTML;ctx.window.setAdminIdeasFilter('showDone',true);assert.notEqual(el.innerHTML,active);ctx.window.setAdminIdeasFilter('showDone',false);assert.equal(el.innerHTML,active);});
test('non-admin cannot render list',()=>{const {ctx,el}=setup(false);ctx.window.renderAdminIdeas();assert.equal(el.innerHTML,'');});
test('generated markdown matches source',()=>{execFileSync(process.execPath,[new URL('../tools/sync-open-items.mjs',import.meta.url).pathname,'--check']);});
