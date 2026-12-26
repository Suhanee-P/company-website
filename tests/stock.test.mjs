import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {sampleStock,readStock,stockFields,stockLimit,reconcile,receive,stockNote} from '../src/lib/stock.ts';
import {firstContact} from '../src/lib/firstContact.ts';
const read=path=>readFileSync('dist/'+path,'utf8');
const guide='/guides/inventory-stock-sync';
const evidence=reconcile(sampleStock);
test('one warehouse separates unavailable, committed, saleable and incoming pieces',()=>{
 assert.equal(evidence.available,90);assert.equal(evidence.gap,6);
 assert.match(evidence.clues[0],/missed a hold/);
 assert.equal(evidence.formula,'120 − 24 − 6 = 90');
 assert.equal(reconcile({...sampleStock,incoming:935}).available,90);
 assert.equal(reconcile({...sampleStock,shop:90}).gap,0);
 assert.match(reconcile({...sampleStock,shop:126}).clues[0],/transit/);
 assert.match(reconcile({...sampleStock,shop:66}).clues[0],/counted twice/);
 assert.equal(reconcile({...sampleStock,reserved:25,held:5,shop:89}).label,'The shop shows 1 piece too few.');
 assert.equal(reconcile({...sampleStock,shop:91}).label,'The shop shows 1 piece too many.');
 assert.equal(reconcile({...sampleStock,reserved:6,held:6,shop:114,incoming:6}).clues.length,3);
});
test('a receipt makes incoming goods available only once, without changing the shop or the initial record',()=>{
 const after=receive(sampleStock);
 assert.deepEqual(after,{...sampleStock,hand:156,incoming:0});
 assert.equal(reconcile(after).available,126);assert.equal(reconcile(after).gap,-30);
 assert.equal(receive(after),null);
 assert.equal(sampleStock.hand,120);assert.equal(sampleStock.incoming,36);
 assert.equal(receive({...sampleStock,hand:stockLimit}),null);
 assert.match(stockNote(after),/156 − 24 − 6 = 126/);
});
test('counts reject missing, non-whole or impossible stock and permit an empty warehouse',()=>{
 for(const s of ['-1','2e6','', '1.0','0.1','3,2','10 000','0x06','1,008','1000000000'])assert.ok(Number.isNaN(readStock(s)));
 for(const s of ['0','1',' 13 ','999999999','0017'])assert.equal(readStock(s),Number(s));
 for(const [name] of stockFields)for(const value of [null, '37', undefined,NaN,Infinity,12.5,-1,stockLimit+1]){
  const invalid={...sampleStock,[name]:value};
  assert.equal(reconcile(invalid).ok,false);
  assert.ok(reconcile(invalid).fields.includes(name));
  assert.equal(receive(invalid),null);assert.throws(()=>stockNote(invalid));
 }
 const empty={hand:0,reserved:0,held:0,incoming:3,shop:0};
 assert.equal(reconcile(empty).available,0);assert.equal(reconcile(empty).gap,0);
 assert.equal(reconcile({...empty,held:1}).ok,false);
 assert.equal(reconcile({...sampleStock,hand:30}).available,0);
 assert.equal(reconcile({...sampleStock,hand:29}).ok,false);
});
test('stock arithmetic is consistent across reservations and receipts',()=>{
 for(let n=0;n<=40;n++)for(let reserved=0;reserved<=n;reserved++)for(let held=0;held<=n-reserved;held++){
  const v={hand:n,reserved,held,shop:15,incoming:2};
  const before=reconcile(v),after=reconcile(receive(v));
  assert.equal(before.available+held+reserved,n);
  assert.equal(before.gap+before.available,v.shop);
  assert.equal(after.available-before.available,2);
  assert.equal(after.gap,before.gap-2);
 }
});
test('the exercise is linked, understandable without scripts and the contact links contain no stock figures',()=>{
 const html=read(guide.slice(1)+'.html');
 assert.match(html,/id="stock-check"/);assert.ok(html.includes(evidence.formula));
 assert.ok(html.includes('The shop shows 6 pieces too many.'));
 assert.ok(html.includes('https://help.shopify.com/'));assert.ok(html.includes('https://www.zoho.com/'));
 assert.match(html,/<noscript>.*?raise availability to 126/);
 assert.ok(html.includes('/talk/whatsapp/stock'));
 assert.ok(!/\d/.test(firstContact('stock').message));
 for(const p of ['services/data-analytics.html','services/erp-api-integration.html','guides.html','sitemap-0.xml','llms.txt','llms-full.txt'])assert.ok(read(p).includes(guide),p);
});
test('all 30 retired feature URLs redirect directly to a matching service or exercise',()=>{
 const redirects=read('_redirects').trim().split('\n').filter(row=>/^\/cost\/[a-z]/.test(row)).map(r=>r.split(' '));
 assert.equal(new Set(redirects.map(([from])=>from)).size,30);
 for(const [from,to,status] of redirects){
  assert.equal(status,'301');assert.ok(!existsSync('dist'+from+'.html'));
  assert.ok(to.startsWith('/services/')||to===guide,from);
  assert.ok(existsSync('dist'+to+'.html'),to);
 }
 assert.equal(redirects.find(([from])=>from==='/cost/inventory-management')[1],guide);
});
