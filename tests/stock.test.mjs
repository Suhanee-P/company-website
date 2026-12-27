import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {sampleStock,readStock,readShopLimit,stockFields,stockLimit,reconcile,receive,stockNote} from '../src/lib/stock.ts';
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
test('a blank shop limit, zero and a remaining marketplace allowance are distinct',()=>{
 assert.equal(readShopLimit('   '),undefined);
 assert.equal(readShopLimit(' 0 '),0);
 assert.equal(readShopLimit('0030'),30);
 for(const raw of ['-1','1.2','two','1e2','30%','1,500','1000000000'])assert.ok(Number.isNaN(readShopLimit(raw)));
 for(const limit of [null,NaN,-1,Infinity,0.5,'10',false,stockLimit+1]){
  const invalid={...sampleStock,limit};
  const result=reconcile(invalid);
  assert.equal(result.ok,false);assert.deepEqual(result.fields,['limit']);
  assert.equal(receive(invalid),null);assert.throws(()=>stockNote(invalid));
 }
 assert.deepEqual(reconcile({...sampleStock,shop:-1,limit:-1}).fields,['shop','limit']);
 const zero=reconcile({...sampleStock,limit:0,shop:0});
 assert.deepEqual([zero.available,zero.target,zero.outside,zero.gap],[90,0,90,0]);
 assert.deepEqual([evidence.target,evidence.outside],[90,0]);
 const v={...sampleStock,limit:30,shop:30};
 const before=reconcile(v);
 assert.equal(before.label,'The shop matches its limit.');
 const after=receive(v);
 assert.equal(after.limit,30);assert.equal(after.shop,30);
 const received=reconcile(after);
 assert.deepEqual([received.available,received.target,received.outside,received.gap],[126,30,96,0]);
 const note=stockNote(after);
 for(const phrase of ['156 − 24 − 6 = 126','Shop limit · 30 pieces','Shop target · 30 pieces','matches its limit'])assert.ok(note.includes(phrase));
 assert.match(stockNote({...v,limit:0}),/Shop limit · 0 pieces/);
 assert.match(stockNote(sampleStock),/Shop limit · None/);
 assert.equal(reconcile({...after,limit:undefined}).gap,-96);
});
test('a shop allocation never increases physical stock or causes an incorrect hold diagnosis',()=>{
 const short=reconcile({...sampleStock,limit:30,shop:29});
 assert.equal(short.label,'The shop shows 1 piece below its limit.');
 const six=reconcile({...sampleStock,limit:30,shop:36});
 assert.equal(six.gap,6);
 assert.doesNotMatch(six.clues.join(' '),/hold|committed|transit/);
 const high=reconcile({...sampleStock,limit:30});
 assert.equal(high.gap,66);
 assert.match(high.clues.join(' '),/exceeds available stock by 6 pieces/);
 const safe=reconcile({...sampleStock,limit:100,shop:90});
 assert.deepEqual([safe.target,safe.outside,safe.gap],[90,0,0]);
 assert.equal(reconcile({...sampleStock,limit:90,shop:90}).gap,0);
 assert.equal(reconcile({...sampleStock,hand:30,limit:100}).target,0);
 assert.equal(reconcile({...sampleStock,hand:29,limit:0}).ok,false);
 for(let hand=30;hand<=135;hand+=3)for(const limit of [0,1,30,hand-30,80,100,stockLimit]){
  const v={...sampleStock,hand,limit};
  const a=reconcile(v),b=reconcile(receive(v));
  for(const r of [a,b]){
   assert.equal(r.available,r.target+r.outside);
   assert.equal(r.target,Math.min(limit,r.available));
   assert.equal(r.gap+r.target,v.shop);
  }
  assert.ok(b.target>=a.target&&b.target-a.target<=v.incoming);
 }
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
 for(const s of ['id="stock-limit"','id="stock-target"','id="stock-outsideBar"','Try a limit of 30','When is a lower shop count correct?','https://support.easyecom.io/portal/en/kb/articles/add-dedicated-inventory-for-different-marketplaces'])assert.ok(html.includes(s),s);
 assert.ok(read('llms-full.txt').includes('remaining allowance'));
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
