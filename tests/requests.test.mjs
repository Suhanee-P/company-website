import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assess,briefs,requestText} from '../src/data/requests.ts';
import {categories} from '../src/data/brief.ts';

test('published trade requests preserve source, territory exclusion and expiry',()=>{
 const page=readFileSync('dist/research/distribution-requests.html','utf8');
 assert.equal(briefs.length,3);
 for(const r of briefs){
  assert.match(r.code,/^BR[A-Z]{2}\d{11}$/);
  assert.ok(page.includes('href="'+r.url+'"')&&page.includes(r.code)&&page.includes('datetime="'+r.expires+'"'));
  assert.ok(page.includes('data-choice="'+r.id+'"'));
  assert.equal(assess(r,'2030-02-03',true,true).state,'expired');
  assert.match(requestText(r,'expired'),/alternative/);
  assert.ok(requestText(r,'ask').includes(r.code));
  if(r.id==='bath-linen'){
   for(const a of [true,false])for(const b of [true,false])assert.equal(assess(r,r.expires,a,b).state,'hold');
  }else{
   assert.equal(assess(r,r.expires,false,true).state,'authority');
   assert.equal(assess(r,r.expires,true,false).state,'evidence');
   assert.equal(assess(r,r.expires,true,true).state,'ask');
  }
 }
 assert.ok(categories.paper.questions.some(q=>q.includes('pallet')));
});
