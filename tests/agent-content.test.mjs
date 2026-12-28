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
test('visitors and agents can read about the available services and handover',()=>{
 assert.match(content('/freelance'),/Acceptance test/);
 assert.match(content('/services'),/We work from Gujarat/);
 for(const path of ['/','/services','/freelance','/contact'])assert.doesNotMatch(content(path),/href="\/(?:tools|resources)\b/);
});
