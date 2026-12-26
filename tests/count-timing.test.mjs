import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkCount,countNote,shelfExample,timings} from '../src/lib/countTiming.ts';
import {searchPages} from '../src/lib/siteSearch.ts';
import {findAresyn} from '../src/lib/assistantSearch.ts';
import {site} from '../src/data/site.ts';
import {stockLimit} from '../src/lib/stock.ts';
import {diagramFor} from '../src/lib/exampleDiagrams.ts';
import {examples} from '../src/lib/matching.ts';
import {firstContact} from '../src/lib/firstContact.ts';

const calc=diff=>checkCount({...shelfExample,...diff});
const page='/guides/physical-stock-count',path=page+'#count-check';
const read=s=>readFileSync(s,'utf8');
test('a movement already included at count time cannot be subtracted twice',()=>{
 const match=calc({});
 assert.deepEqual([match.equation,match.difference,match.status],['120 − 12 = 108',0,'explained']);
 const early=calc({posting:'before',book:108});
 assert.deepEqual([early.expected,early.difference,early.status],[108,0,'explained']);
 assert.match(early.detail,/twice/);
 const late=calc({movement:'after'});
 assert.deepEqual([late.expected,late.difference,late.status],[120,-12,'review']);
 assert.equal(late.label,'12 pieces short after the timing check');
 const open=calc({movement:'after',posting:'before',book:108,shelf:120});
 assert.deepEqual([open.equation,open.difference,open.status],['108 + 12 = 120',0,'explained']);
 assert.match(calc({shelf:109}).label,/^1 piece over /);
 assert.match(calc({shelf:107}).label,/^1 piece short /);
});
test('the observed count follows actual movements independently of ledger posting',()=>{
 for(const start of [1,17,245,8231199])for(const sent of [1,start])
 for(const movement of ['before','after'])for(const posting of ['before','after']){
  const shelf=start-(movement==='before'?sent:0),book=start-(posting==='before'?sent:0);
  for(const extra of [0,1,3]){
   const r=checkCount({shelf:shelf+extra,book,movement,posting,sent});
   assert.equal(r.expected,shelf);
   assert.equal(r.difference,extra);
   assert.equal(r.status,extra?'review':'explained');
  }
 }
});
test('uncertain times and impossible negative stock hold the comparison even when amounts match',()=>{
 for(const movement of timings)for(const posting of timings){
  if(![movement,posting].includes('unsure'))continue;
  const status=calc({movement,posting});
  assert.deepEqual([status.status,status.expected,status.difference,status.equation],['unknown',null,null,'']);
  const note=countNote({...shelfExample,movement,posting});
  assert.match(note,/Unknown/);
  assert.doesNotMatch(note,/Expected on shelf|timing fits/);
 }
 const conflict=calc({sent:121});
 assert.deepEqual([conflict.status,conflict.expected,conflict.difference],['conflict',null,null]);
 assert.equal(calc({sent:120,shelf:0}).expected,0);
 assert.equal(calc({book:0,movement:'after',posting:'before',shelf:12}).difference,0);
 assert.equal(calc({book:stockLimit,sent:stockLimit,movement:'after',posting:'before'}).expected,2*stockLimit);
});
test('invalid amounts or options never produce an export or a decision',()=>{
 for(const key of ['sent','book','shelf'])for(const bad of [-1,NaN,Infinity,1.1,stockLimit+1,'4',{},null,undefined,...key==='sent'?[0]:[]]){
  const d={...shelfExample,[key]:bad};
  const r=checkCount(d);
  assert.deepEqual([r.status,r.fields],['invalid',[key]]);
  assert.equal(countNote(d),'');
 }
 for(const option of ['__proto__','before ',null,'9',''])assert.equal(calc({posting:option}).status,'invalid');
 const valid=countNote(shelfExample);
 for(const term of ['ERP at count time','Before the count','After the count','120 − 12 = 108','Counted less expected · 0',site.url+page])assert.ok(valid.includes(term),term);
});
test('a readable example, sources and the same read-only check are available from all public entry points',async()=>{
 const html=read('dist'+page+'.html');
 assert.ok(html.includes('id="count-check"')&&html.includes('120 − 12 = 108'));
 assert.match(html,/The timing fits the gap/);
 assert.match(html,/Nothing is posted or uploaded/);
 assert.equal((html.match(/type="radio"/g)||[]).length,6);
 assert.doesNotMatch(html,/stock-line"|id="stock-check"/);
 for(const url of ['https://www.zoho.com/inventory/help/items/stock-counting.html','https://docs.frappe.io/erpnext/stock-reconciliation','https://learn.microsoft.com/en-us/dynamics365/business-central/inventory-how-count-adjust-reclassify'])assert.ok(html.includes('href="'+url+'"'),url);
 for(const route of ['/guides','/services/mobile-app-development','/guides/inventory-stock-sync','/tools/material-stock'])assert.ok(read('dist'+route+'.html').includes('href="'+page),route);
 for(const name of ['llms.txt','llms-full.txt','sitemap-0.xml'])assert.ok(read('dist/'+name).includes(site.url+page),name);
 for(const q of ['cycle count','physical stock count','stocktaking','स्टॉक गिनती','સ્ટોક ગણતરી']){
  assert.equal(searchPages(q)[0][1],path,q);
  assert.equal((await findAresyn.execute({query:q})).matches[0].url,site.url+path,q);
 }
 assert.equal(searchPages('missing receipt')[0][1],'/tools/material-stock');
 assert.equal(searchPages('shipment numbers')[0][1],'/tools/match-records');
});
test('shared images reflect the same timeline and conflicting proofs as the examples',()=>{
 const chart=diagramFor(page),proof=diagramFor('/tools/match-records');
 for(const term of ['09:06','09:10','09:18','12 dispatched','ERP 120','Shelf 108'])assert.ok(chart.includes(term),term);
 for(const term of ['D-704','P-907','P-909'])assert.ok(proof.includes(term)&&examples.proof.join('\\n').includes(term),term);
});
test('only fixed questions go to the three new shortcuts and input values remain local',()=>{
 for(const [route,key] of [[page,'count'],['/guides/website-enquiries-to-crm','crm'],['/tools/match-records','matching']]){
  const html=read('dist'+route+'.html'),c=firstContact(key);
  assert.ok(html.includes('data-contact-surface="'+key+'"'));
  assert.ok(html.includes('href="'+c.route+'"'));
  assert.equal(new URL(c.chat).searchParams.get('text'),c.message);
  assert.doesNotMatch(c.message,/108|120|F-3|D-704|@/);
 }
 for(const path of ['src/lib/countTiming.ts','src/components/CountTiming.astro']){
  const code=read(path);
  assert.doesNotMatch(code,/innerHTML|XMLHttpRequest|fetch\(|clipboard|\.location|sessionStorage|localStorage|console\.|sendBeacon|WebSocket|indexedDB|\.href\s*=|addEventListener\(['"]submit/);
 }
});
