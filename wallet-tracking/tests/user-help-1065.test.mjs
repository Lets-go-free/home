import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
function fixture(){
 const nodes=new Map();
 const element=()=>({innerHTML:'',textContent:'',value:'',dataset:{},handlers:{},addEventListener(k,v){this.handlers[k]=v},setAttribute(k,v){this[k]=v}});
 const document={readyState:'loading',addEventListener(){},getElementById(id){if(!nodes.has(id)){const root=element(),input=element(),results=element(),count=element(),buttons=['','Dashboard','DAO1 / APTMDAO'].map(t=>Object.assign(element(),{dataset:{topic:t}})); root.querySelector=s=>s==='input'?input:s==='[data-results]'?results:count;root.querySelectorAll=()=>buttons;Object.assign(root,{input,results,count,buttons});nodes.set(id,root)}return nodes.get(id)}};
 const context=vm.createContext({window:{},document});for(const p of ['help/help-general.js','projects/dao1/help.js','projects/tln-vow/help.js'])vm.runInContext(read(p),context);return {w:context.window,document};
}
test('central help shows 29 articles and correct search results',()=>{const {w,document}=fixture();w.renderGeneralHelp();const r=document.getElementById('generalHelpContent');assert.match(r.count.textContent,/29 von 29/);r.input.value='passwort vergessen';r.input.handlers.input();assert.match(r.results.innerHTML,/Anmelden oder Passwort vergessen/);assert.doesNotMatch(r.results.innerHTML,/Mining-Bot Upgrade/);r.input.value='zzzzzz';r.input.handlers.input();assert.match(r.results.innerHTML,/Keine passende Anleitung/)});
test('topic selection filters and can be reset',()=>{const {w,document}=fixture();w.renderGeneralHelp();const r=document.getElementById('generalHelpContent');r.buttons[1].handlers.click();assert.match(r.results.innerHTML,/Daten aktualisieren/);assert.doesNotMatch(r.results.innerHTML,/Wallet erfassen/);r.buttons[0].handlers.click();assert.match(r.count.textContent,/29 von 29/)});
test('project help is scoped to the same shared content',()=>{const {w,document}=fixture();w.renderDAO1Help();w.renderTlnVowHelp();const d=document.getElementById('dao1HelpContent'),t=document.getElementById('tlnVowHelpContent');assert.match(d.count.textContent,/6 von 6/);assert.match(t.count.textContent,/7 von 7/);assert.match(d.results.innerHTML,/Bot-Claims ansehen/);assert.doesNotMatch(d.results.innerHTML,/Member Rewards erfassen/);assert.match(t.results.innerHTML,/Member Rewards erfassen/);assert.doesNotMatch(t.results.innerHTML,/Bot-Claims ansehen/)});
test('all help assets included in HTML and historical source preserved',()=>{const html=read('index.html');assert.match(html,/help\/help\.css\?v=/);assert.match(html,/help\/help-general\.js\?v=/);for(const p of ['general','dao1','tln-vow'])assert.ok(read(`docs/releases/help-10.64-archive/${p}.js.txt`).length>1000)});
