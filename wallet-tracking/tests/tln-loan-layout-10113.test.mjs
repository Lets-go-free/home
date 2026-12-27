import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../projects/tln-vow/tln-vow-discovery.css',import.meta.url),'utf8');
test('Loans and Rebounds have exactly 27 matching nonuniform fixed columns in focusable independent scroll regions',()=>{
  const tables=[...html.matchAll(/<div class="wrap project-data-table loan-detail-scroll" tabindex="0" role="region" aria-label="[^"]+"><table class="loan-detail-table">([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length,2);
  for(const [,inner] of tables){
    const cols=[...inner.matchAll(/<col style="width:(\d+)px">/g)].map(m=>Number(m[1]));
    assert.equal(cols.length,27); assert.equal((inner.match(/<th(?:\s|>)/g)||[]).length,27);
    assert.ok(new Set(cols).size>5); assert.ok(cols.every(w=>w>=100));
    const sum=cols.reduce((a,b)=>a+b,0);
    assert.ok(css.includes('width:'+sum+'px;'));
    assert.ok(css.includes('min-width:'+sum+'px;'));
    assert.match(inner,/colspan="27"/);
  }
  assert.match(css,/#tlnvowDiscoveryHost \.loan-detail-scroll table\.loan-detail-table \{[^}]*table-layout:fixed;/);
  assert.match(css,/#tlnvowDiscoveryHost \.loan-detail-scroll \{[^}]*overflow-x:auto;/);
});
test('Scoped wrapping overrides technical raw nowrap without hiding content',()=>{
  const block=css.slice(css.indexOf('/* 10.113:'));
  assert.match(block,/\.loan-detail-table th,[\s\S]*?\.loan-detail-table td,[\s\S]*?\.loan-detail-table td a \{[^}]*white-space:normal;[^}]*overflow-wrap:anywhere;[^}]*word-break:normal;/);
  assert.doesNotMatch(block,/text-overflow\s*:\s*ellipsis|overflow\s*:\s*hidden/);
});

test('Sticky headers share a bounded two-axis scrollport and remain in the table column layout',()=>{
  const scroll=css.match(/#tlnvowDiscoveryHost \.loan-detail-scroll \{([^}]+)\}/)?.[1];
  assert.ok(scroll);
  assert.match(scroll,/max-height:68vh;/);
  assert.match(scroll,/max-height:min\(68dvh,800px\);/);
  assert.match(scroll,/overflow-x:auto;/);
  assert.match(scroll,/overflow-y:auto;/);
  const table=css.match(/#tlnvowDiscoveryHost \.loan-detail-scroll table\.loan-detail-table \{([^}]+)\}/)?.[1];
  assert.match(table,/border-collapse:separate;/);
  assert.match(table,/border-spacing:0;/);
  const head=css.match(/#tlnvowDiscoveryHost \.loan-detail-scroll \.loan-detail-table thead th \{([^}]+)\}/)?.[1];
  assert.ok(head);
  assert.match(head,/position:sticky;/);
  assert.match(head,/top:0;/);
  assert.match(head,/z-index:5;/);
  assert.match(head,/background:var\(--table-head-bg,var\(--card\)\);/);
  const tables=[...html.matchAll(/<table class="loan-detail-table">([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length,2);
  for(const [,inner] of tables) {
    assert.equal((inner.match(/<thead>/g)||[]).length,1);
    assert.match(inner,/<thead><tr>[\s\S]*?<\/tr><\/thead><tbody/);
  }
});
