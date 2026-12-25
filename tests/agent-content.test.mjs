import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {revisions} from '../src/data/revisions.ts';

const page=path=>readFileSync('dist'+(path==='/'?'/index':path)+'.html','utf8');
// A conservative check on our static markup, independent of any vendor parser.
function content(path){
 const mains=[...page(path).matchAll(/<main\b[^>]*>([\s\S]+?)<\/main>/gi)];
 assert.equal(mains.length,1,path);
 return mains[0][1].replace(/<(header|footer|nav|script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
}
test('every listed page keeps its heading and an introduction when headers and navigation are skipped',()=>{
 for(const path of Object.keys(revisions)){
  const main=content(path);
  assert.equal(main.match(/<h1\b/g)?.length,1,path);
  const intro=main.split('</h1>')[1].match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]?.replace(/<[^>]+>/g,'').trim();
  assert.ok(intro?.length>40,path+' needs a readable introduction');
 }
});
test('key tasks have an explanation outside the interactive workspace',()=>{
 const field=content('/tools/field-notes');
 assert.match(field.split('class="fn-app"')[0],/SRT or WebVTT/);
 assert.match(field.split('class="fn-app"')[1],/<\/div>\s*<details class="fn-about"/);
 assert.match(field,/text classifier/);
 assert.match(content('/tools/software-brief'),/Change one order from 96 to 112 pieces/);
 assert.match(content('/tools/tracker'),/Specification requested/);
 assert.match(content('/services'),/Our engineers in Gujarat/);
 assert.match(content('/resources'),/Software and trade examples/);
 assert.match(content('/tools/match-records'),/Compare two CSV files/);
 assert.match(content('/tools/order-reader'),/PDF purchase order line/);
});
