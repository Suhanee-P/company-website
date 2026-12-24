import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audit,blankTrail,cottonTrail,emptyStep,maxSteps,readTrail,trailExport } from '../src/lib/trace.ts';
import { asCsv } from '../src/lib/files.ts';
const complete=()=>{
 const t=cottonTrail();
 Object.assign(t.steps[1],{record:'FIN-02',date:'2026-12-05'});
 return t;
};
test('cotton example isolates one missing record and one missing date',()=>{
 const t=cottonTrail(),a=audit(t);
 assert.equal(a.held,1);
 assert.deepEqual(a.general,[]);
 assert.deepEqual(a.steps[1],['Find the supporting record.','Add a record date between 1900 and 2099.']);
 assert.equal(audit(complete()).held,0);
 assert.equal(trailExport(t)[2][13],'Finishing partner');
 assert.match(trailExport(t)[2][14],/supporting record/);
 assert.match(trailExport(complete())[2][14],/Review original documents/);
});
test('checks quantities at handover while allowing a process to change units',()=>{
 const t=complete();
 t.steps[1].inQty='1020.000';
 assert.equal(audit(t).held,0);
 t.steps[2].inQty='989.995';
 assert.match(audit(t).steps[2].join(' '),/Quantity differs/);
 t.steps[2].inUnit='kg';
 assert.match(audit(t).steps[2].join(' '),/Units change/);
 t.steps[3].outQty='2.5';
 assert.match(audit(t).steps[3].join(' '),/positive quantities/);
 const z=emptyStep(t.steps.at(-1));assert.deepEqual([z.input,z.inQty,z.inUnit],['D-26','30','ctn']);
});
test('holds repeated outputs, broken links, date conflicts and missing identifiers',()=>{
 const t=complete();
 t.steps[1].input='W-25';t.steps[3].output='S-07';t.steps[3].date='2026-11-09';
 t.steps[4].output='Y-12';t.item='  ';
 const a=audit(t);
 assert.match(a.general.join(' '),/product/);
 assert.match(a.steps[1].join(' '),/Input lot/);
 assert.match(a.steps[2].join(' '),/repeats/);
 assert.match(a.steps[3].join(' '),/Date precedes/);
 assert.match(a.steps[4].join(' '),/initial input.*dispatch reference/);
 assert.equal(audit(blankTrail()).held,1);
 assert.throws(()=>audit({...t,steps:[]}),/stages/);
});
test('local JSON round-trips, rejects broken copies and drops unknown properties',()=>{
 const t=complete(),copy=o=>readTrail(JSON.stringify(o));
 assert.deepEqual(copy(t),t);assert.deepEqual(copy(blankTrail()),blankTrail());
 const outside=complete();outside.steps[4].date='2100-02-25';
 assert.equal(audit(copy(outside)).held,1);
 t.steps[0].unknown='extra';assert.equal(copy(t).steps[0].unknown,undefined);
 t.steps[0].record='=SUM(1,1)';assert.match(asCsv(trailExport(t)),/"'=SUM/);
 for(const invalid of [null,{},'wrong', {...t,version:2},{...t,steps:[]},{...t,steps:Array(maxSteps+1).fill(t.steps[0])},
 {...t,steps:[{...t.steps[0],date:'2026-02-29'}]},{...t,item:34},{...t,item:'bad\nref'},
 {...t,dispatch:'x'.repeat(71)},{...t,steps:[{...t.steps[0],inUnit:'unknown'}]}])assert.throws(()=>copy(invalid),/valid Aresyn/);
 assert.throws(()=>readTrail('bad JSON'),/valid Aresyn/);
 assert.throws(()=>readTrail(' '.repeat(48001)),/smaller/);
});
