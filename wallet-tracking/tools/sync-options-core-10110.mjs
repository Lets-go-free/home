import fs from 'node:fs';
const core=new URL('../supabase/functions/tln-vow-reward-refresh/option-receipt-10110.mjs',import.meta.url);
const browser=new URL('../projects/tln-vow/tln-vow-loans.js',import.meta.url);
const body=fs.readFileSync(core,'utf8').split('\nexport {')[0];
const start='// BEGIN generated Options core (option-receipt-10110.mjs)\n',end='// END generated Options core\n';
const text=fs.readFileSync(browser,'utf8'),a=text.indexOf(start),b=text.indexOf(end);
if(a<0||b<a)throw Error('Options core boundaries missing');
fs.writeFileSync(browser,text.slice(0,a)+start+body+end+text.slice(b+end.length));

const api=new URL('../supabase/functions/wallet-private/tln-options-read-10110.mjs',import.meta.url);
const source=fs.readFileSync(api,'utf8'),va='// BEGIN generated Extended validator\n',vb='// END generated Extended validator\n';
const i=source.indexOf(va),j=source.indexOf(vb);
if(i<0||j<i)throw Error('Extended validator markers missing');
const validator=body.slice(body.indexOf('const extRaw='),body.indexOf('function optionExtendedProof'));
fs.writeFileSync(api,source.slice(0,i)+va+validator+vb+source.slice(j+vb.length));

const sa=fs.readFileSync(api,'utf8'),la='// BEGIN generated Original validator\n',lb='// END generated Original validator\n';
const li=sa.indexOf(la),lj=sa.indexOf(lb);
if(li<0||lj<li)throw Error('Original validator markers missing');
const legacy=body.slice(body.indexOf('function validLegacyOpening'),body.indexOf('function legacyOpeningProof'));
fs.writeFileSync(api,sa.slice(0,li)+la+legacy+lb+sa.slice(lj+lb.length));
