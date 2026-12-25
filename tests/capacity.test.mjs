import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assessCapacity,pieceCount,samplePlan} from '../src/lib/capacity.ts';

test('a single constrained process sets the annual limit even if machining has room',()=>{
 const check=assessCapacity(samplePlan);
 assert.equal(check.perMonth,833334);
 assert.equal(check.total,9600000);
 assert.equal(check.delta,-400000);
 assert.deepEqual(check.limiting,['Plating']);
 assert.equal(check.bars[0],100);
 assert.ok(check.bars[1]<check.marker&&check.bars[0]>check.marker);
 const more=[...samplePlan];more[3]='880,000';
 assert.equal(assessCapacity(more).delta,560000);
 more[1]='10';
 assert.equal(assessCapacity(more).delta,-1200000);
 assert.equal(assessCapacity(more).marker,100);
 more[0]='1,00,00,000';
 assert.equal(assessCapacity(more).target,10_000_000);
});
test('capacity handles zero stages, ties, exact fulfilment and uneven division',()=>{
 const noRun=assessCapacity(['12','3','0','0','0']);
 assert.deepEqual(noRun.bars,[0,0,0]);
 assert.equal(noRun.marker,100);
 assert.equal(noRun.total,0);
 const tied=assessCapacity(['12','3','4','8','4']);
 assert.equal(tied.delta,0);
 assert.deepEqual(tied.limiting,['Machining','Final inspection']);
 assert.match(tied.label,/no spare capacity/);
 assert.equal(assessCapacity(['1','12','1','1','1']).perMonth,1);
 assert.equal(assessCapacity(['10','3','3','3','3']).delta,-1);
 for(let n=1;n<=50;n+=3)for(let m=1;m<=12;m++){
  const r=assessCapacity([String(n),String(m),'3','4','2']);
  assert.equal(r.total,2*m);
  assert.ok(r.perMonth*m>=n&&(r.perMonth-1)*m<n);
  assert.ok(r.bars.every(b=>b>=0&&b<=100));
 }
});
test('invalid input cannot silently turn into zero, a fraction or a different quantity',()=>{
 for(const v of ['','-1','1.5','1e6','NaN','1,5','00,000','1,2,00,000','1,000,000,000','1000000000','1 2','<b>123</b>']){
  assert.equal(pieceCount(v),null,v);
  assert.equal(assessCapacity(['10','1',v,'10','10']),null,v);
 }
 assert.equal(pieceCount(' 99,99,99,999 '),999999999);
 assert.equal(assessCapacity(['0','12','10','1','0']),null);
 for(const v of ['0','13','100','1,000'])assert.equal(assessCapacity(['10',v,'2','0','1']),null);
 assert.equal(assessCapacity(['10','1','1','1']),null);
});
test('the manufacturing guide preserves the dated independent status and works without scripting',()=>{
 const read=page=>readFileSync('dist/'+page+'.html','utf8');
 const route='guides/brass-sleeves-capacity';
 const text=read(route);
 for(const term of ['id="capacity-check"','400,000 pieces short','ISO 9001','CuZn42','0.1%','26 December 2026','only','contact?topic=buyers','indicative','supplier form','confirms','indien.ahk.de/'])assert.ok(text.includes(term),term);
 assert.equal((text.match(/input[^>]+inputmode="numeric"[^>]+readonly/g)??[]).length,5);
 assert.ok(!text.includes('forms.cloud.microsoft'));
 for(const page of ['trade','guides','services/eu-buyer-research','services/india-sourcing'])assert.ok(read(page).includes('href="/'+route+'"'),page);
 assert.match(read('trade'),/data-illustration="sleeve"/);
 for(const key of ['finland','netherlands'])assert.ok(read('trade').includes('/research/distribution-requests?product='+key));
});
