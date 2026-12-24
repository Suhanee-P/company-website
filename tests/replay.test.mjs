import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {approve,decide,messages,newOrder,receive,runTryout,testNote} from '../src/lib/orderReplay.ts';
const cases={repeat:'repeat',earlier:'older',conflict:'conflict',later:'gap'};
const sample=(id,revision,pieces)=>({id,snapshot:{order:'SO-1042',revision,pieces}});
test('the replay reproduces the illustrated order with exactly one approved write for every second delivery',()=>{
 for(const [action,verdict] of Object.entries(cases)){
  const {start,queued,saved,final}=runTryout(action);
  assert.equal(start.saved.pieces,96);assert.equal(start.writes,0);
  assert.equal(queued.report.decision,'review');assert.equal(queued.writes,0);
  assert.equal(saved.saved.pieces,112);assert.equal(saved.writes,1);assert.equal(saved.report.decision,'accepted');
  assert.equal(final.saved.revision,2);assert.equal(final.saved.order,'SO-1042');
  assert.equal(final.writes,1);assert.equal(final.received,2);assert.equal(final.report.decision,verdict);
  assert.deepEqual(final.saved,saved.saved);assert.equal(final.pending,null);
  assert.equal(approve(final),final);
  const note=testNote(action);
  assert.ok(note.includes(final.report.detail));assert.ok(note.includes('Fictional'));
  assert.match(note,/1 ERP write in total/);assert.match(note,/112 pieces/);
 }
});
test('a queued duplicate cannot cause a write and conflicting detail invalidates the open decision',()=>{
 const origin=newOrder();
 const event=sample('change',2,112);
 const model=receive(origin,event);
 event.snapshot.pieces=1000;
 assert.equal(model.pending.snapshot.pieces,112);assert.equal(origin.pending,null);
 const duplicate=receive(model,sample('again',2,112));assert.equal(duplicate.report.decision,'repeat');
 assert.equal(duplicate.writes,0);assert.equal(approve(duplicate).writes,1);
 for(const invalid of [sample('change',2,170),sample('change',3,120),sample('other',2,119)]){
  const conflict=receive(model,invalid);assert.equal(conflict.report.decision,'conflict');
  assert.equal(conflict.pending,null);assert.equal(approve(conflict).writes,0);
 }
});
test('records must belong to the specified order and use consecutive revisions and absolute counts',()=>{
 const {saved}=runTryout('repeat');
 const wrong=sample('other',3,140);wrong.snapshot.order='SO-1043';
 assert.equal(decide(saved,wrong).decision,'wrongOrder');
 assert.equal(decide(saved,sample(' ',3,130)).decision,'invalid');
 for(const n of [NaN,0,-1,Infinity,12.3,Number.MAX_SAFE_INTEGER+1]){
  assert.equal(decide(saved,sample('bad',3,n)).decision,'invalid');
  assert.equal(decide(saved,sample('bad',n,124)).decision,'invalid');
 }
 const applied=approve(receive(saved,sample('fresh',3,88)));
 assert.equal(applied.saved.pieces,88);assert.equal(applied.writes,2);
 assert.equal(approve(applied).writes,2);
 assert.equal(decide(applied,sample('fresh',4,12)).decision,'conflict');
 assert.equal(decide(applied,sample('other',4,12)).decision,'review');
 assert.equal(decide(applied,messages.update).decision,'older');
});
test('deliveries with new message IDs for the same order and version are still repeats',()=>{
 let {saved}=runTryout('repeat');
 for(let i=0;i<100;i++)saved=approve(receive(saved,sample('repeat-'+i,2,112)));
 assert.equal(saved.writes,1);assert.equal(saved.saved.pieces,112);assert.equal(saved.received,101);
});
test('the replay is reachable on the intended service and needs no account or live request',()=>{
 const read=f=>readFileSync(f,'utf8');
 const page=read('dist/services/erp-api-integration.html');
 assert.match(page,/id="replay"/);assert.match(page,/href="#replay"/);
 assert.match(page,/SO-1042/);assert.match(page,/No live system/);
 for(const key of Object.keys(cases))assert.ok(page.includes('data-try="'+key+'"'));
 assert.doesNotMatch(read('dist/services/ai-solutions.html'),/id="replay"/);
 for(const f of ['dist/llms.txt','dist/llms-full.txt'])assert.match(read(f),/order replay check/);
 for(const f of ['src/components/OrderReplay.astro','src/lib/orderReplay.ts']){
  assert.doesNotMatch(read(f),/fetch\(|XMLHttpRequest|innerHTML|localStorage|sessionStorage|sendBeacon|<form/);
 }
});
