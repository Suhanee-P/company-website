import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {renderApp} from '../pilot/catalogue-links/build.mjs';
import {review} from '../pilot/catalogue-links/model.mjs';
import {locale,sample,revised} from '../pilot/catalogue-links/sample.mjs';

const byId=(data,id)=>data.destination.find(d=>d._id===id);
const first=data=>byId(data,'product-01');
const identify=report=>report.rows.flatMap(r=>r.checks.filter(c=>c.status!=='ok')
  .map(c=>[r.from,c.field,c.status])).sort((a,b)=>a[0].localeCompare(b[0]));
const clean=()=>revised(['01','02']);

test('identical counts can hide a picture pointing to the wrong record and an absent guide',()=>{
  const original=sample(),copy=structuredClone(original),result=review(original);
  assert.equal(result.sourceRecords,8);
  assert.equal(result.targetRecords,8);
  assert.equal(result.products,3);
  assert.equal(result.checked,6);
  assert.equal(result.held,2);
  assert.equal(result.affectedProducts,2);
  assert.deepEqual(identify(result),[['light-01','photo','different'],['light-02','care','missing']]);
  assert.equal(result.rows[0].checks[0].expected,'image-01');
  assert.equal(result.rows[0].checks[0].observed,'image-02');
  assert.equal(result.rows[1].checks[1].expected,'guide-ceiling');
  assert.equal(result.rows[1].checks[1].observed,'guide-old');
  assert.deepEqual(original,copy);
  assert.deepEqual(review(original),result);
});

test('one correction affects only the intended record, and deliberate reuse is allowed',()=>{
  for(const ids of [[],['01'],['02'],['01','02'],['02','01'],['03'],['01','01']]){
    const result=review(revised(ids));
    const problems=[['01','photo','different'],['02','care','missing']]
       .filter(([id])=>!ids.includes(id)).map(([id,...rest])=>['light-'+id,...rest]);
    assert.deepEqual(identify(result),problems);
    assert.equal(result.held,problems.length);
  }
  const result=review(clean());
  assert.equal(result.rows[2].checks[1].observed,result.rows[0].checks[1].observed);
  assert.equal(result.held,0);
  assert.equal(review(sample()).held,2);
});

test('matching uses exact IDs, field type and locale rather than row order or title',()=>{
  const data=sample();
  data.source.reverse();
  data.mapping.reverse();
  data.destination.reverse();
  first(data).title=byId(data,'product-02').title;
  assert.deepEqual(identify(review(data)),identify(review(sample())));
  const ids=clean();
  first(ids).hero.asset._ref='image-1';
  assert.deepEqual(identify(review(ids)),[['light-01','photo','missing']]);
  first(ids).hero.asset._ref='image-01 ';
  assert.deepEqual(identify(review(ids)),[['light-01','photo','empty']]);
});

test('bad, weak and missing fields cannot give the editor an all-clear',()=>{
  const cases=[
    ['empty',r=>delete r.hero],
    ['type',r=>r.hero.asset._ref='guide-surface'],
    ['weak',r=>r.hero.asset._weak=true],
    ['structure',r=>r.hero._type='text'],
    ['structure',r=>r.hero.asset._type='image'],
    ['missing',r=>r.hero.asset._ref='image-retired']
  ];
  for(const [status,edit] of cases){
    const data=clean();
    edit(first(data));
    assert.deepEqual(identify(review(data)),[['light-01','photo',status]]);
  }
  const data=clean();
  first(data).instructions._ref='guide-ceiling';
  byId(data,'guide-ceiling').language='de-DE';
  assert.deepEqual(identify(review(data)),[['light-01','care','language'],['light-02','care','mapping']]);
});

test('no fallback across languages and no hidden cross-type ID substitution',()=>{
  for (const change of [
    row=>delete row.fields.photo[locale],
    row=>row.fields.photo[locale].sys.id='art-1',
    row=>row.fields.photo[locale].sys.linkType='Entry',
    row=>row.fields.photo[locale].sys.id='notes-surface',
    row=>row.fields.photo[locale].sys.type='Asset'
  ]){
    const data=clean();
    const row=data.source.find(r=>r.sys.id==='light-01');
    row.fields.photo.fr=structuredClone(row.fields.photo[locale]);
    change(row);
    assert.deepEqual(identify(review(data)),[['light-01','photo','source']]);
  }
  const mapped=clean();
  byId(mapped,'image-01')._type='guide';
  assert.deepEqual(identify(review(mapped)),[['light-01','photo','mapping']]);
});

test('unreconciled inventories and uncertain mappings stop the comparison',()=>{
  for(const edit of [
    d=>d.source.push(d.source[0]),d=>d.destination.push(d.destination[0]),
    d=>d.source.pop(), d=>d.destination.pop(),d=>d.mapping.pop(),
    d=>d.mapping.push(d.mapping[0]),d=>d.mapping[0][0]=d.mapping[1][0],
    d=>d.mapping[0][1]=d.mapping[1][1],d=>d.mapping[0].push('extra'),
    d=>d.mapping[0][0]='unknown',d=>d.mapping[2][1]='not-present',
    d=>d.locale='',d=>d.locale='fr',d=>first(d).language='de',
    d=>first(d)._type='article',d=>d.source=[],d=>d.source[0].sys.id=''
  ]){
    const data=clean();
    edit(data);
    assert.throws(()=>review(data),/ID|product|mapping|inventory|locale/);
  }
});

test('the sample is a single offline page without customer files or outbound requests',async()=>{
  const page=await renderApp();
  assert.doesNotMatch(page,/LOCAL_POLICY|<form|<input|<iframe|<img|<script[^>]+src|fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|sendBeacon|WebSocket|postMessage|innerHTML|https?:\/\/|@import|\burl\(|₹|€|\bpricing\b/i);
  const script=page.match(/<script>([\s\S]+)<\/script>/)[1];
  const digest=createHash('sha256').update(script).digest('base64');
  for(const phrase of ["script-src 'sha256-"+digest+"'","connect-src 'none'","default-src 'none'",
   'Fictional catalogue','Save sample JSON','mailto:hardik@aresyntechnologies.com','See the field mapping',
   'Try the corrected picture','Try the corrected guide','Aresyn-catalogue-check.json'])
    assert.ok(page.includes(phrase),phrase);
  const ids=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  const code=readFileSync('pilot/catalogue-links/view.mjs','utf8');
  for(const [,id] of code.matchAll(/\b(?:put|get)\('([a-z-]+)'/g))assert.ok(ids.includes(id),id);
});
