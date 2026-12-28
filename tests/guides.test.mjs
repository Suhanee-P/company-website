import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const page=path=>readFileSync('dist/'+path+'.html','utf8');

test('guide illustrations have specific descriptions and concise link names',()=>{
 const index=page('guides');
 const descriptions=new Set();
 for(const tag of index.match(/<img\b[^>]+>/g)??[]){
   const alt=tag.match(/\balt="([^"]+)"/)?.[1];
   assert.ok(alt?.length>32,'Missing illustration description');
   descriptions.add(alt);
 }
 assert.equal(descriptions.size,6);
 const ids=[...index.matchAll(/aria-labelledby="(guide-[^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,readdirSync('dist/guides').filter(p=>p.endsWith('.html')).length);
 for(const id of ids) assert.ok(index.includes('id="'+id+'"'));
});

test('guides expose their complete checklist, reset, save and dedicated project links',()=>{
 const guides=readdirSync('dist/guides').filter(p=>p.endsWith('.html'));
 assert.ok(guides.length>=6);
 for(const file of guides){
  const slug=file.slice(0,-5);
  const html=page('guides/'+slug);
  assert.ok(html.includes('data-source="https://aresyntechnologies.com/guides/'+slug+'"'));
  const list=html.match(/<aside[^>]*id="field-list"[^>]*>([\s\S]*?)<\/aside>/)?.[1]||'';
  const count=list.match(/type="checkbox"/g)?.length||0;
  const brand='Aresyn Technologies';
  assert.ok(html.includes('"@type":"TechArticle"'));
  assert.ok(html.includes('data-brand="'+brand+'"'),slug);
  assert.ok(count>=3&&html.includes('>0/'+count+'</text>'));
  for(const id of ['save-field','reset-field','field-state']) assert.ok(html.includes('id="'+id+'"'));
  assert.match(html,/href="\/contact\?topic=(software|ai|data|web|cloud|integrations)"/);
 }
 assert.ok(page('guides/when-to-automate-order-entry').includes('Which fields should a reviewer check?'));
});
test('the tools and guide cards have illustrations without JavaScript',()=>{
 const types=['order-check','case-packs','trim-planner','material-stock'];
 for(const [slug,count] of [['guides',readdirSync('dist/guides').filter(p=>p.endsWith('.html')).length],['tools',types.length]]){
  const illustrations=[...page(slug).matchAll(/data-illustration="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(illustrations.length,count);
  assert.ok(illustrations.every(d=>types.includes(d)||slug==='guides'&&['ai','integrations','mobile','data','web','cloud','enquiries','stock','count'].includes(d)));
  if(slug==='tools') assert.deepEqual(illustrations.sort(),types.toSorted());
 }

});

import {fieldScores,fieldExample} from '../src/lib/fieldQuality.ts';

test('field-level precision and recall separate missing and incorrect answers',()=>{
 assert.deepEqual(fieldScores(fieldExample),{predicted:19,expected:20,precision:94.7,recall:90});
 assert.deepEqual(fieldScores({correct:0,extra:0,missed:0}),{predicted:0,expected:0,precision:null,recall:null});
 assert.deepEqual(fieldScores({correct:0,extra:0,missed:5}),{predicted:0,expected:5,precision:null,recall:0});
 assert.deepEqual(fieldScores({correct:0,extra:3,missed:0}),{predicted:3,expected:0,precision:0,recall:null});
 for(const n of [-2,.25,Number.NaN,Infinity,1_000_000,undefined])assert.equal(fieldScores({...fieldExample,extra:n}),null);
});
test('software guides have correct article, service or tool route, sharing image and no redirect',()=>{
 const redirects=readFileSync('dist/_redirects','utf8');
 for(const [slug,topic] of [['test-ai-document-extraction','ai'],['how-to-write-a-software-project-brief','mobile'],['custom-software-vs-saas','integrations']]){
  const html=page('guides/'+slug);
  assert.ok(html.includes('href="/tools/software-brief?topic='+topic+'"'));
  assert.ok(html.includes('"@type":"TechArticle"'));
  assert.ok(html.includes('property="og:image" content="https://aresyntechnologies.com/aresyn-card.jpg"'));
  assert.ok(!redirects.includes('/guides/'+slug+' '));
  assert.ok(page('guides').includes('href="/guides/'+slug+'"'));
  if(topic==='ai')assert.ok(html.includes('94.7%')&&html.includes('90%')&&html.includes('id="count-correct"'));
 }
});
