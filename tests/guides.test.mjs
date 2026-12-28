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

test('guides have readable checklists, references and next steps without a widget',()=>{
 for(const file of readdirSync('dist/guides').filter(p=>p.endsWith('.html'))){
  const html=page('guides/'+file.slice(0,-5));
  const list=html.match(/<aside class="checklist"[^>]*>([\s\S]*?)<\/aside>/)?.[1]||'';
  assert.match(list,/<h2/);
  assert.ok((list.match(/<li\b/g)||[]).length>=3,file);
  assert.ok(html.includes('"@type":"TechArticle"'));
  assert.match(html,/<li[^>]*>\s*<a href="https:\/\//);
  assert.match(html,/href="\/contact\?topic=/);
  assert.doesNotMatch(html,/id="(?:save-field|reset-field|field-state)"|type="checkbox"/);
 }
});
