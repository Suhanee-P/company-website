import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluate,transaction,reviewCopy,undoReview,receive,replaceBlurredCopy,handoff,groupEvents} from '../pilot/receipt-review/model.mjs';
import {example,firstKey,blurredKey,changedReading,clearerCopy} from '../pilot/receipt-review/synthetic.mjs';
import {renderApp} from '../pilot/receipt-review/build.mjs';

const get=(state,key=firstKey)=>evaluate(state).rows.find(r=>r.key===key);
const use=(state,key=firstKey)=>reviewCopy(state,key,get(state,key).stamp);

test('one record per purchase, including the same receipt number at another till or on another day',()=>{
 const {rows,records,stats}=evaluate(example());
 assert.deepEqual(stats,{messages:9,retries:1,purchases:6,ready:2,review:2,outside:2});
 assert.equal(rows[1].events.length,2);
 assert.equal(rows[1].replays,1);
 assert.equal(rows[1].source.ticket,rows[4].source.ticket);
 assert.notEqual(rows[0].key,rows[3].key);
 assert.equal(rows[0].source.ticket,rows[3].source.ticket);
 assert.equal(rows[4].inPeriod,false);
 assert.equal(rows[5].label,'Incomplete pair');
 assert.deepEqual(records.map(r=>r.purchase),[rows[1].key,rows[3].key]);
 assert.deepEqual(records[0].events,['E-102','E-103']);
});

test('retries leave review decisions intact while a changed reading requires a fresh check',()=>{
 const original=example(),stamp=get(original).stamp;
 const one=use(original);
 const two=receive(one,original.events[0]);
 const three=receive(two,changedReading);
 assert.equal(get(original).status,'review');
 assert.equal(get(two).status,'ready');
 assert.equal(get(two).stamp,stamp);
 assert.equal(get(three).status,'review');
 assert.equal(get(three).checked,false);
 assert.equal(three.reviews.size,0);
 assert.throws(()=>reviewCopy(three,firstKey,stamp),/changed/);
 assert.equal(evaluate(three).records.some(r=>r.purchase===firstKey),false);
 assert.deepEqual(evaluate(two).records,evaluate(one).records);
 const four=use(three);
 const report=handoff(four);
 assert.deepEqual(report.actions.map(e=>e.action),['checked_copy','retry_ignored','new_reading','checked_copy']);
 assert.equal(report.stats.ready,3);
 assert.deepEqual(report.records[0].events,['E-101','E-108']);
 assert.equal(report.records[0].products[1].code,'PN-07');
 assert.equal(report.records[0].method,'checked_against_copy');
 assert.equal(evaluate(undoReview(four,firstKey)).stats.review,2);
 assert.throws(()=>undoReview(original,firstKey),/No review/);
});

test('a blurred item cannot be approved, and a clearer copy still needs review',()=>{
 const s=example();
 assert.throws(()=>use(s,blurredKey),/unavailable/);
 const updated=replaceBlurredCopy(s,clearerCopy);
 assert.equal(get(updated,blurredKey).status,'review');
 assert.equal(get(updated,blurredKey).legible,true);
 assert.equal(get(updated,blurredKey).conflict,true);
 const ready=use(use(updated,blurredKey));
 assert.equal(evaluate(ready).records.length,4);
 assert.equal(handoff(ready).withheld.length,2);
 assert.throws(()=>replaceBlurredCopy(ready,clearerCopy),/clearer/);
 assert.throws(()=>use(ready,blurredKey),/decision/);
 assert.throws(()=>use(ready,evaluate(s).rows[4].key),/decision/);
 assert.throws(()=>reviewCopy(ready,'missing',''),/Choose a purchase/);
});

test('dates use store days, include both boundaries and reject impossible or ambiguous identities',()=>{
 const e=example().events[1];
 const single=patch=>{
   const event={...e,...patch};
   return evaluate({sources:[event],events:[event],reviews:new Map()}).rows[0];
 };
 for(const day of ['2026-05-14','2026-05-20'])assert.equal(single({day}).status,'ready');
 for(const day of ['2026-05-13','2026-05-21'])assert.equal(single({day}).status,'outside');
 for(const patch of [{day:'2026-04-31'},{day:'2026-05-14T12:00'},{day:'2026-2-4'},{till:'2'},{shop:'A/2'},{ticket:4125},{ticket:''}]){
  assert.throws(()=>transaction({...e,...patch}),/date|ticket/);
 }
 assert.notEqual(transaction(e),transaction({...e,shop:'S-15'}));
 assert.throws(()=>groupEvents([{...e,channel:'phone'}]),/source/);
 assert.throws(()=>groupEvents([{...e,event:'12'}]),/event number/);
});

test('no partial results for invalid or inconsistent copies and reused event numbers',()=>{
 const s=example(),e=s.events[1];
 assert.throws(()=>evaluate({...s,sources:s.sources.slice(1)}),/Missing store/);
 assert.throws(()=>evaluate({...s,sources:s.sources.concat(s.sources[1])}),/Two store/);
 for(const units of [-1,0,'1',1.5,NaN,100])assert.throws(()=>receive(s,{...e,lines:[{code:'PN-07',units}]}),/units/);
 assert.throws(()=>receive(s,{...e,lines:[]}),/lines/);
 assert.throws(()=>receive(s,{...e,lines:[{code:'<b>',units:1}]}),/product/);
 assert.throws(()=>receive(s,{...e,lines:e.lines.slice(1)}),/reused/);
 assert.throws(()=>receive(s,{...e,channel:'chat'}),/reused/);
 assert.equal(evaluate(s).stats.messages,9);
 const reordered=receive(s,{...e,lines:[...e.lines].reverse()});
 assert.deepEqual(evaluate(reordered).records,evaluate(s).records);
});

test('all arrival orders of retry, correction and channel updates preserve one review per purchase',()=>{
 const start=example();
 const events=[start.events[0],changedReading,start.events[1],start.events[2],start.events[3]];
 function* permutations(events){
  if(!events.length){yield [];return}
  for(const event of events){
    for(const tail of permutations(events.filter(e=>e!==event)))yield [event,...tail];
  }
 }
 let count=0;
 for(const list of permutations(events)){
   const s={...start,events:list};
   const e=evaluate(s);
   assert.equal(e.stats.purchases,2);
   assert.equal(e.stats.retries,1);
   assert.equal(e.records.length,1);
   assert.equal(get(s).status,'review');
   const report=handoff(use(s));
   assert.equal(new Set(report.records.map(x=>x.purchase)).size,2);
   count++;
 }
 assert.equal(count,120);
});

test('a self-contained read-only example with no live source, private data or transmission',async()=>{
 const out=await renderApp();
 assert.doesNotMatch(out,/LOCAL_POLICY|<form|<input|<iframe|<img|<script[^>]+src|fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|sendBeacon|WebSocket|postMessage|innerHTML|https?:\/\/|@import|\burl\(|₹|€|\bpricing\b/i);
 for(const s of ["connect-src 'none'","form-action 'none'","default-src 'none'","Fictional records only","Use the printed codes","Show a clearer copy","Simulate a conflict","Save sample report","mailto:hardik@aresyntechnologies.com"])assert.ok(out.includes(s),s);
 const js=out.match(/<script>([\s\S]+)<\/script>/)[1];
 const digest=createHash('sha256').update(js).digest('base64');
 assert.ok(out.includes("script-src 'sha256-"+digest+"'"));
 const ids=[...out.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 const view=readFileSync('pilot/receipt-review/view.mjs','utf8');
 assert.equal(ids.length,new Set(ids).size);
 for(const [,id] of view.matchAll(/\b(?:el|put)\('([a-z-]+)'/g))assert.ok(ids.includes(id),id);
});
