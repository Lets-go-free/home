import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),app=read('js/app.js'),discovery=read('projects/tln-vow/tln-vow-discovery.js');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return s.slice(i,j);};
const main=slice(html,'<div class="project-subtabs tln-vow-main-subtabs">','</div>');
const internal=slice(html,'<div class="project-user-tabs" id="projectUserTabs">','</div>');
const mainKeys=[...main.matchAll(/onclick="openTlnDiscoveryTab\('([^']+)',this\)"/g)].map(m=>m[1]);
const innerKeys=[...internal.matchAll(/data-project-panel="([^"]+)"/g)].map(m=>m[1]);

test('each internal discovery tab has a corresponding visible main navigation route',()=>{
  assert.equal(new Set(mainKeys).size,mainKeys.length);
  assert.equal(new Set(innerKeys).size,innerKeys.length);
  for(const key of innerKeys){
    // Prices intentionally use the separately mounted pool view.
    if(key==='prices'){assert.match(main,/onclick="openTlnPoolsTab\(this\)"/);continue;}
    assert.ok(mainKeys.includes(key),'Missing visible route: '+key);
    assert.ok(html.includes('id="projectPanel-'+key+'"'),'Missing target panel: '+key);
  }
  for(const key of mainKeys) assert.ok(innerKeys.includes(key),'Orphan main route: '+key);
});

test('Claims is a non-admin visible peer of Staking/Rewards, with existing panel and loader',()=>{
  const buttons=[...main.matchAll(/<button\b([^>]+)>([^<]+)<\/button>/g)];
  const claim=buttons.filter(m=>m[2]==='Claims');
  assert.equal(claim.length,1);
  assert.match(claim[0][1],/class="tab-btn"/);
  assert.doesNotMatch(claim[0][1],/hidden|display\s*:\s*none|admin|disabled/i);
  assert.match(claim[0][1],/onclick="openTlnDiscoveryTab\('claims',this\)"/);
  assert.ok(main.indexOf('>Staking/Rewards<')<main.indexOf('>Claims<'));
  assert.ok(main.indexOf('>Claims<')<main.indexOf('>Loans<'));
  assert.match(html,/id="projectPanel-claims"[^>]*><div id="projectHistoricalClaims"/);
});

function environment(){
  const make=(id,key,active=false)=>{
    const el={id,dataset:{projectPanel:key},style:{display:'none'},textContent:''};
    el.classList={contains:c=>c==='active'&&active,toggle:(c,v)=>{assert.equal(c,'active');active=v;},add:c=>{assert.equal(c,'active');active=true;},remove:c=>{assert.equal(c,'active');active=false;}};
    return el;
  };
  const top=Object.fromEntries(mainKeys.map(k=>[k,make(k,k,k==='overview')]));
  const buttons=Object.fromEntries(innerKeys.map(k=>[k,make(k,k,k==='overview')]));
  const panels=Object.fromEntries(innerKeys.map(k=>[k,make('projectPanel-'+k,k,k==='overview')]));
  const wrappers=Object.fromEntries(['discovery','overview','trading','help'].map(k=>[k,make('tlnvow-subtab-'+k,k)]));
  wrappers.discovery.style.display='block';
  const note=make('projectWalletFilterNote');
  const ids=Object.fromEntries([...Object.values(panels),...Object.values(wrappers),note].map(x=>[x.id,x]));
  const calls=[];
  const unexpected=()=>{throw Error('Unexpected initialization, provider call or unrelated loader');};
  const context=vm.createContext({
    window:{},document:{
      getElementById:id=>ids[id]||null,
      querySelectorAll:s=>({
        '#tab-tlnvow .project-subtab-panel':Object.values(wrappers),
        '#tab-tlnvow .project-subtabs .tab-btn':Object.values(top),
        '.project-user-tab':Object.values(buttons),
        '.project-user-panel':Object.values(panels)
      }[s]||unexpected())
    },
    $:id=>ids[id]||null,console,
    populateProjectWalletFilter:()=>calls.push('populate'),
    renderProjectUserView:()=>calls.push('render'),
    getHistoricalClaimsView:()=>({load:force=>calls.push(['claims-load',force])}),
    applyProjectWalletFilter:()=>calls.push('restore'),
    renderProjectAdminContractRegistry:unexpected,ensureInitialized:unexpected,
    fetch:unexpected,loadProjectWalletSnapshots:unexpected,refreshProjectRewardSummaryFallback:unexpected
  });
  vm.runInContext(slice(app,'function switchProjectSubtab(', '\nfunction renderTlnTradeAutomation('),context);
  vm.runInContext(slice(discovery,'async function switchProjectUserTab(', '\nfunction setupProjectUserTabs('),context);
  context.window.TLNVOWDiscovery={switchProjectUserTab:context.switchProjectUserTab};
  const click=key=>{
    const route=[...main.matchAll(/onclick="(openTlnDiscoveryTab\('([^']+)',this\))"/g)].find(m=>m[2]===key);
    assert.ok(route,'Missing actual click route: '+key);
    context.button=top[key];
    vm.runInContext('(function(){'+route[1]+'}).call(button)',context);
  };
  return {context,top,buttons,panels,wrappers,note,calls,click};
}
test('actual main Claims onclick routes to existing panel, selects both active buttons and makes only the lazy claims read',()=>{
  const {top,buttons,panels,wrappers,note,calls,click}=environment();
  click('claims');
  assert.equal(wrappers.discovery.style.display,'block');
  for(const [key,el] of Object.entries(wrappers)) if(key!=='discovery')assert.equal(el.style.display,'none');
  for(const group of [top,buttons,panels]) for(const [key,el] of Object.entries(group))assert.equal(el.classList.contains('active'),key==='claims',key);
  assert.match(note.textContent,/eigene gespeicherte EVM-Wallets/);
  assert.deepEqual(calls,['populate','render',['claims-load',true]]);
});
test('leaving Claims for overview restores normal filter and active state; reopening works',()=>{
  const {top,panels,calls,click}=environment();
  click('claims');click('overview');
  assert.equal(top.overview.classList.contains('active'),true);
  assert.equal(panels.overview.classList.contains('active'),true);
  assert.equal(panels.claims.classList.contains('active'),false);
  assert.deepEqual(calls,['populate','render',['claims-load',true],'populate','render','restore']);
  click('claims');assert.equal(panels.claims.classList.contains('active'),true);
  assert.equal(calls.filter(c=>Array.isArray(c)&&c[0]==='claims-load').length,2);
});
