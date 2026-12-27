import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const app = read('js/app.js');
const dao = read('projects/dao1/dao1.js');
const html = read('index.html');
const take = (s, a, b) => {
  const i = s.indexOf(a), j = s.indexOf(b, i + a.length);
  assert.ok(i >= 0 && j > i, a);
  return s.slice(i, j);
};
const evm = '0x' + 'a'.repeat(40);
const ids = ['tlnVowTabBtn','dao1TabBtn','tlnVowProjectSwitchBtn','dao1ProjectSwitchBtn',
  'tlnVowProjectSwitchBtnDao','dao1ProjectSwitchBtnDao','tab-tlnvow','tab-dao1',
  'defiProjectsNavGroup','defiProjectsNavEmpty'];
function setup() {
  const nodes = Object.fromEntries(ids.map(id => [id,{style:{display:'none'},active:false,
    classList:{contains(x){return x === 'active' && nodes[id].active;}}}]));
  nodes.defiProjectsNavGroup.querySelectorAll = () => [nodes.tlnVowTabBtn,nodes.dao1TabBtn];
  const tabs = [];
  const deny = () => {throw Error('Unexpected network or provider call');};
  const ctx = vm.createContext({
    console, currentUser:{id:'user1'}, wallets:[], walletCounter:0, isAdmin:false,
    walletData:{}, snapshots:[], CHAIN_META:{bsc:{},apertum:{}}, DUST_THRESHOLD:1e-8,
    predefinedTokenCategory:{}, predefinedTokenProject:{},
    isSafeTokenAddress:()=>true, normalizeAddress:x=>x.toLowerCase(),
    document:{getElementById:id=>nodes[id]||null}, window:{showTab:name=>tabs.push(name)},
    ethers:{id:()=> "0x"+"0".repeat(64)}, fetch:deny, sb:{from:deny,rpc:deny}, markRequestAudit:()=>{}
  });
  vm.runInContext(take(app,'function newWallet(', '\nfunction walletOwnerLabel('),ctx);
  vm.runInContext(take(app,'function hasTlnVowTokenInSummary(', '\nfunction renderResults('),ctx);
  // Actual direct-navigation guard, before the existing tab loaders.
  vm.runInContext(take(app,'function showTab(name)', '\n  updateContextNavigation(name);')+'\nreturn name;\n}',ctx);
  ctx.window.updateDefiProjectsNavGroupVisibility = ctx.updateDefiProjectsNavGroupVisibility;
  // Load the actual DAO module; intentionally fail any attempt to access a network.
  vm.runInContext(dao,ctx);
  const project = ctx.window.DAO1Project;
  project.configure({sb:ctx.sb,getContext:()=>({
    currentUser:ctx.currentUser, isAdmin:ctx.isAdmin, wallets:ctx.wallets,
    walletData:ctx.walletData, snapshots:ctx.snapshots, chainMeta:ctx.CHAIN_META,
    predefinedTokenProject:ctx.predefinedTokenProject, predefinedTokenCategory:ctx.predefinedTokenCategory,
    normalizeAddress:ctx.normalizeAddress,dustThreshold:ctx.DUST_THRESHOLD,
    hasOwnEvmProjectAccess:ctx.hasOwnEvmProjectAccess,canOpenTlnVowProject:ctx.canOpenTlnVowProject
  })});
  const wallet = (id='db1',address=evm,own=true) => ctx.newWallet('Test',address,'','','','','',id,own);
  const refresh=()=>[ctx.updateTlnVowTabVisibility(),project.updateVisibility()];
  return {ctx,nodes,tabs,wallet,refresh,project};
}

test('both project entrances with owned persisted EVM wallet and completely empty caches',()=>{
  const {ctx,nodes,wallet,refresh}=setup();
  ctx.wallets=[wallet()];
  assert.deepEqual(refresh(),[true,true]);
  assert.equal(ctx.showTab('tlnvow'),'tlnvow');
  assert.equal(ctx.showTab('dao1'),'dao1');
  for(const id of ids.slice(0,6)) assert.equal(nodes[id].style.display,'inline-block',id);
  assert.equal(nodes.defiProjectsNavGroup.style.display,'flex');
  assert.equal(nodes.defiProjectsNavEmpty.hidden,true);
});

test('empty, Solana-only, unpersisted, invalid and partner-only do not qualify from wallet alone',()=>{
  const {ctx,nodes,wallet,refresh}=setup();
  for(const wallets of [[],[wallet('sol','')],[wallet(null)],[wallet('bad','0x1234')],[wallet('partner',evm,false)]]){
    ctx.wallets=wallets;
    assert.deepEqual(refresh(),[false,false]);
    assert.equal(ctx.showTab('tlnvow'),'tracking');
    assert.equal(nodes.defiProjectsNavGroup.style.display,'none');
    assert.equal(nodes.defiProjectsNavEmpty.hidden,false);
  }
});

test('logged-out state never exposes the navigation, even with retained wallet/admin state',()=>{
  const {ctx,wallet,refresh}=setup();
  ctx.wallets=[wallet()];ctx.isAdmin=true;ctx.currentUser=null;
  assert.deepEqual(refresh(),[false,false]);assert.equal(ctx.showTab('tlnvow'),'tracking');
});

test('legacy TLN admin access remains available without wallet',()=>{
  const {ctx,nodes,refresh}=setup();ctx.isAdmin=true;
  assert.deepEqual(refresh(),[true,false]);
  assert.equal(nodes.tlnVowProjectSwitchBtnDao.style.display,'inline-block');
});

test('legacy TLN and DAO asset-based access remains for partner wallet',()=>{
  const {ctx,wallet,refresh}=setup();const w=wallet('p',evm,false);ctx.wallets=[w];
  ctx.walletData={p:{bsc:{tokens:[{address:evm,amount:3}]},apertum:{tokens:[{address:evm,amount:2}]}}};
  ctx.predefinedTokenProject={['bsc|'+evm]:'tln_vow',['apertum|'+evm]:'dao1'};
  ctx.predefinedTokenCategory={['bsc|'+evm]:'reward',['apertum|'+evm]:'reward'};
  assert.deepEqual(refresh(),[true,true]);
  assert.equal(ctx.showTab('tlnvow'),'tlnvow');
});

test('missing token metadata and repeated cache reset do not hide the projects or redirect',()=>{
  const {ctx,nodes,tabs,wallet,refresh}=setup();ctx.wallets=[wallet()];
  nodes['tab-tlnvow'].active=true;nodes['tab-dao1'].active=true;
  ctx.walletData={db1:{apertum:{error:'unverified decimals'}}};
  assert.deepEqual(refresh(),[true,true]);
  ctx.walletData={};ctx.snapshots=[];ctx.predefinedTokenProject={};
  assert.deepEqual(refresh(),[true,true]);assert.deepEqual(tabs,[]);
});

test('unsaved edits to existing wallets cannot change saved-EVM access',()=>{
  const {ctx,wallet,refresh}=setup();const w=wallet('db1','',true);ctx.wallets=[w];
  w.evm=evm;
  assert.deepEqual(refresh(),[false,false]);
  const saved=wallet();ctx.wallets=[saved];saved.evm='';saved.isOwnWallet=false;
  assert.deepEqual(refresh(),[true,true]);
});

test('successful save refreshes both navigations without relying on targeted data initialization',async()=>{
  const {ctx,nodes,wallet,refresh}=setup();const w=wallet(null);ctx.wallets=[w];
  assert.deepEqual(refresh(),[false,false]);
  Object.assign(ctx,{
    isValidAddressFormat:()=>true,findDuplicateWalletLabels:()=>[],
    invokeWalletPrivate:async(action)=>{assert.equal(action,'wallet_save');return {id:'saved'};},
    sortWalletsByLabel:()=>{},renderWalletInputs:()=>{},renderGlobalWalletPersonFilter:()=>{},
    renderDiscoveryWalletSelect:()=>{},renderDashboard:()=>{}
  });
  vm.runInContext(take(app,'async function saveWallet(id)', '\n  // Der Wallet-Aufbau ist fachlich Teil')+'\n}',ctx);
  await ctx.saveWallet(w.id);
  assert.equal(w.dbId,'saved');assert.equal(w.savedOwnEvm,true);
  assert.equal(nodes.tlnVowTabBtn.style.display,'inline-block');
  assert.equal(nodes.dao1TabBtn.style.display,'inline-block');
  assert.deepEqual(refresh(),[true,true]);
  ctx.invokeWalletPrivate=async()=>{throw Error('save failed');};
  w.isOwnWallet=false;w.ownerName='Partner';await ctx.saveWallet(w.id);
  assert.deepEqual(refresh(),[true,true]);
  ctx.invokeWalletPrivate=async()=>({id:'saved'});await ctx.saveWallet(w.id);
  assert.deepEqual(refresh(),[false,false]);
});

test('regression coverage: actual startup, mount, data-render and both project-switch paths wired',()=>{
  assert.match(app,/hasOwnEvmProjectAccess,\s*canOpenTlnVowProject,\s*wallets,/);
  assert.match(app,/await window\.DAO1Project\.ensureMounted\(\)/);
  assert.match(dao,/mounted = true;\s*updateVisibility\(\)/);
  assert.match(take(app,'function renderResults()', '\nasync function renderProjectLpTab('),
    /updateTlnVowTabVisibility\(\);\s*window\.DAO1Project\?\.updateVisibility\?\.\(\)/);
  assert.match(html,/id="tlnVowTabBtn"[^>]*showTab\('tlnvow'\)/);
  assert.match(html,/id="dao1TabBtn"[^>]*showTab\('dao1'\)/);
  assert.match(dao,/id="tlnVowProjectSwitchBtnDao"[^>]*showTab\('tlnvow'\)/);
  assert.match(dao,/id="dao1ProjectSwitchBtnDao"[^>]*showTab\('dao1'\)/);
});
