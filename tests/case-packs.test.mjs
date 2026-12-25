import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blank,examples,comparePack,cases,counted,palletText,packNote,impact} from '../src/lib/casePacks.ts';

test('one fewer full carton of B creates a shortage, an extra carton needs customer review',()=>{
 const r=comparePack(examples.parts);
 assert.ok(r.ok);
 assert.equal(r.a.cartons,10n);assert.equal(r.a.qty,1000n);assert.equal(r.a.over,0n);
 assert.equal(r.b.cartons,11n);assert.equal(r.b.qty,1056n);assert.equal(r.b.over,56n);
 assert.equal(r.b.loose,40n);
 assert.equal(impact(r),'Keeping 10 cartons with B leaves you 40 pieces short.');
 assert.equal(palletText(r.a),'1 full pallet');assert.equal(palletText(r.b),'0 full pallets + 11 cartons');
 assert.match(packNote(r,'Fictional example'),/56 pieces extra/);
});
test('two different inner packs can have identical totals and unknown pallet counts',()=>{
 const r=comparePack(examples.paper);assert.ok(r.ok);
 assert.equal(r.a.factor,4000n);assert.equal(r.a.factor,r.b.factor);
 assert.equal(r.a.cartons,8n);assert.equal(r.gap,2000n);
 assert.equal(palletText(r.b),'Pallet count unknown');
 assert.match(impact(r),/2,000 sheets above target/);
 const single=comparePack({...examples.paper,target:'4000'});assert.ok(single.ok);
 assert.match(impact(single),/1 carton with B meets the target exactly/);
 assert.equal(cases(1n),'1 carton');assert.equal(counted(1n,'pairs'),'1 pair');
});
test('invalid and ambiguous quantities never produce exportable comparisons',()=>{
 assert.equal(comparePack(blank).ok,false);
 for(const [name,value] of [['unit','unknown'],['unit','constructor'],['target','1,000'],['target','0'],['target','-1'],
  ['a-packs','4.2'],['b-inside','1e2'],['a-perPallet','00'],['b-perPallet','2/3'],['a-inside','9999999'],['target','9999999999']]){
  const r=comparePack({...examples.parts,[name]:value});assert.equal(r.ok,false);
  assert.deepEqual(r.errors,[name]);assert.ok(!('a' in r));
 }
 const r=comparePack({...examples.parts,'a-perPallet':'  '});
 assert.ok(r.ok);assert.equal(r.a.pallet,null);
});
test('integer arithmetic preserves full pallet counts beyond JavaScript’s safe number range',()=>{
 const r=comparePack({...examples.parts,target:'999999999','a-inside':'999999','a-packs':'999999','a-perPallet':'999999'});
 assert.ok(r.ok);assert.equal(r.a.pallet.capacity,999999n**3n);
 assert.equal(r.a.cartons,1n);assert.equal(r.a.over,999999n**2n-999999999n);
 for(let count=1;count<=303;count++){
  const sample=comparePack({...examples.parts,target:String(count)});
  for(const side of [sample.a,sample.b]){
   assert.ok(side.qty>=sample.target&&side.qty-side.factor<sample.target);
   assert.equal(side.over,side.qty-sample.target);
  }
 }
});
test('case pack tool is discoverable with a worked example even without scripts',()=>{
 const page=readFileSync('dist/tools/case-packs.html','utf8');
 for(const label of ['1,000 pieces','Ten cartons hold 960','56 extra pieces','4,000 sheets','Confirm any overage'])assert.ok(page.includes(label));
 for(const item of ['tools.html','services/trade-workflow-software.html','tools/order-check.html','resources.html','research/distribution-requests.html','llms.txt','llms-full.txt'])assert.ok(readFileSync('dist/'+item,'utf8').includes('/tools/case-packs'),item);
 assert.ok(page.includes('id="save" disabled'));
});
