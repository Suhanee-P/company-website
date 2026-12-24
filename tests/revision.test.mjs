import {test} from 'node:test';
import assert from 'node:assert/strict';
import {correctedSample,masterSample,orderSample} from '../src/lib/order.ts';
import {compareVersions,updatedSample,needsReview,questions,changesLog} from '../src/lib/revision.ts';
import {asCsv} from '../src/lib/files.ts';
const demo=(b=updatedSample,a=correctedSample)=>compareVersions(a,b,masterSample);
test('stable line identifiers distinguish additions, omissions and changed requests',()=>{
 const v=demo();
 assert.deepEqual(v.map(r=>[r.line,r.kind]),[['01','Same'],['02','Edited'],['03','Missing'],['04','Edited'],['05','Added']]);
 assert.equal(v.filter(needsReview).length,4);
 assert.deepEqual(v[1].changes,['Quantity','Due date']);
 assert.equal(v[1].prior.pieces,96);assert.equal(v[1].update.pieces,112);
 assert.match(v[2].question,/still stand/);assert.doesNotMatch(v[2].question,/cancelled|removed/);
 assert.match(v[4].question,/replace/);
 assert.equal(questions(v).includes('Line 01'),false);
 assert.ok(changesLog(v).every(r=>r.length===17));
});
test('packaging changes remain visible even if the total pieces match',()=>{
 const r=demo()[3];
 assert.equal(r.prior.pieces,r.update.pieces);assert.equal(r.prior.pieces,18);
 assert.deepEqual(r.changes,['Quantity','Unit']);assert.match(r.question,/18 pieces/);
 const swapped=demo(updatedSample.replace('04,FLAT-WH','04,BATH-NV'))[3];
 assert.ok(swapped.changes.includes('Item code'));assert.doesNotMatch(swapped.question,/Both versions/);
});
test('row reordering and repeated product codes never by themselves imply a change',()=>{
 const [head,...rest]=correctedSample.split('\n');
 const rows=demo([head,...rest.reverse()].join('\r\n'));
 assert.ok(rows.every(r=>!needsReview(r)));assert.equal(questions(rows),'');
 assert.equal(demo(correctedSample.replace('01,','1,')).filter(needsReview).length,2);
});
test('incomplete identities and duplicates stop a comparison, even on only one side',()=>{
 assert.throws(()=>demo(updatedSample.replace('02,',',')),/New copy.+line ID/);
 assert.throws(()=>demo(updatedSample,correctedSample.replace('02,','03,')),/Earlier copy repeats line 03/);
 assert.throws(()=>demo(''),/New copy/);
 assert.throws(()=>compareVersions(correctedSample,updatedSample,masterSample+'\nFLAT-WH,3'),/Product list repeats/);
});
test('unchanged errors still require human review and do not invent counts',()=>{
 const uncertain=demo(orderSample,orderSample);
 assert.equal(uncertain.filter(needsReview).length,2);
 assert.ok(uncertain.every(r=>r.kind==='Same'));
 assert.equal(uncertain[3].update.pieces,null);
 assert.match(questions(uncertain),/Confirm unit/);
 const v=demo(updatedSample.replace('PILLOW-XL','=invalid'));
 assert.equal(v[4].update.pieces,null);
 assert.match(asCsv(changesLog(v)),/"'=invalid"/);
 assert.doesNotMatch(asCsv(changesLog(v)),/approved|proceed automatically/i);
});
test('copies with no shared identifiers require an explicit source check',()=>{
 assert.throws(()=>demo('line,sku,quantity,unit,required_by\nNEW1,FLAT-WH,1,CTN,2027-03-04'),/No line ID/);
 assert.match(questions(demo()),/14 cartons of BATH-NV due 1 Mar 2027/);
 const missing=demo(updatedSample.replace('2,CTN,2027-04-03','2,CTN,03\/04\/2027'));
 assert.match(questions(missing),/03\/04\/2027/);
});
