import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {profiles} from '../src/data/profiles.ts';
import {services} from '../src/data/services.ts';
const page=path=>readFileSync('dist/'+path+'.html','utf8');

test('guides expose their complete checklist, reset, save and dedicated project links',()=>{
 const guides=readdirSync('dist/guides').filter(p=>p.endsWith('.html'));
 assert.ok(guides.length>=6);
 for(const file of guides){
  const slug=file.slice(0,-5);
  const html=page('guides/'+slug);
  assert.ok(html.includes('data-source="https://aresyntechnologies.com/guides/'+slug+'"'));
  const count=html.match(/type="checkbox"/g)?.length||0;
  assert.ok(count>=3&&html.includes('>0/'+count+'</text>'));
  for(const id of ['save-field','reset-field','field-state']) assert.ok(html.includes('id="'+id+'"'));
  assert.match(html,/href="\/contact\?topic=(buyers|suppliers|software|orders|documents)"/);
 }
 assert.ok(page('guides/when-to-automate-order-entry').includes('Where do orders get stuck?'));
 for(const slug of ['guides/india-supplier-rfq','services/india-sourcing'])
  assert.ok(page(slug).includes('href="/tools/brief?goal=suppliers"'));
});
test('the tools, service and guide cards have illustrations and all sample decisions work without JavaScript',()=>{
 const types=['lot-trace','brief','markets','order-check','tracker','sheet-size'];
 for(const [slug,count] of [['services',services.length],['guides',readdirSync('dist/guides').filter(p=>p.endsWith('.html')).length],['tools',types.length]]){
  const illustrations=[...page(slug).matchAll(/data-illustration="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(illustrations.length,count);
  assert.ok(illustrations.every(d=>types.includes(d)));
  if(slug==='tools') assert.deepEqual(illustrations.sort(),types.toSorted());
 }
 const research=page('research');
 for(const profile of profiles){
  assert.ok(research.includes(profile.name));
  assert.ok(research.includes('data-group="'+profile.group+'"'));
  assert.ok(research.includes('href="'+profile.url+'"'));
 }
 assert.equal((research.match(/data-step=/g)||[]).length,profiles.length);
 assert.doesNotMatch(research,/<article[^>]*hidden/);
});
