import { test } from 'node:test';
import assert from 'node:assert/strict';
import { masterSample, orderSample, correctedSample, reviewOrder, orderExport } from '../src/lib/order.ts';
import { asCsv } from '../src/lib/files.ts';
const sample=(body, master=masterSample)=>reviewOrder('line,sku,quantity,unit,required_by\n'+body,master);
test('checks four example order lines and holds the entire reviewed export until corrected',()=>{
  const rows=reviewOrder(orderSample,masterSample);
  assert.deepEqual(rows.map(r=>r.pieces),[24,96,null,null]);
  assert.equal(rows[1].pack,8);
  assert.match(rows[2].issue,/item code/);
  assert.match(rows[3].issue,/unit.*date/);
  assert.throws(()=>orderExport(rows,true),/flagged/);
  assert.throws(()=>orderExport([],true),/first/);
  assert.match(asCsv(orderExport(rows,false)),/No rule triggered/);
  const good=reviewOrder(correctedSample,masterSample);
  assert.equal(good.reduce((n,x)=>n+(x.pieces??0),0),148);
  assert.equal(orderExport(good,true).length,5);
});
test('accepts spreadsheet tabs, quoted fields and reordered headers with common aliases',()=>{
  const rows=reviewOrder('\uFEFF"Product code"\tRequired by\tPO line\tOrder quantity\tUOM\r\n"FLAT-WH"\t2028-02-29\tA-2\t2\tCartons\r\n',masterSample);
  assert.equal(rows[0].pieces,12);
  assert.equal(sample('01,PILLOW-XL,2,EA,2027-05-02')[0].pieces,2);
  assert.equal(sample('01,flat-wh,2,PCS,2027-05-02')[0].pieces,null);
});
test('rejects broken templates and conflicting master records',()=>{
  assert.throws(()=>sample('a,missing,cells'),/cells/);
  assert.throws(()=>sample('a,"missing,2,pcs,2027-03-12'),/quotation/);
  assert.throws(()=>reviewOrder('line,line,quantity,unit,required_by',masterSample),/columns/);
  assert.throws(()=>sample('a,FLAT-WH,2,pcs,2027-03-12',masterSample+'\nFLAT-WH,9'),/repeats/);
  assert.throws(()=>sample('a,FLAT-WH,2,pcs,2027-03-12','sku,pieces_per_carton\nFLAT-WH,0'),/pack size/);
  assert.throws(()=>sample('a,FLAT-WH,2,pcs,2027-03-12\n'.repeat(251)),/250/);
  assert.throws(()=>sample(' ' .repeat(64001)),/64,000/);
});
test('quarantines repeated IDs, bad units, unknown items, ambiguous dates and spreadsheet formulas',()=>{
 const r=sample('01,FLAT-WH,1,pcs,2027-02-29\n01,FLAT-WH,-1,PCS,2025-01-01\n02,=1+1,1.5,PALLET,01/01/2027');
 assert.ok(r.every(e=>e.pieces===null));
 assert.ok(r.slice(0,2).every(e=>e.issue.includes('Repeated')));
 assert.match(r[0].issue,/date/);
 assert.match(r[1].issue,/quantity/);
 assert.match(r[2].issue,/unit/);
 assert.match(asCsv(orderExport(r,false)),/"'=1\+1"/);
});
