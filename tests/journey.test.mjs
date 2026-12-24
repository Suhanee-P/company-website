import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {market,imports,pct} from '../src/data/markets.ts';
import {example,evaluate,unit} from '../src/lib/sheet.ts';
const read=f=>readFileSync('dist/'+f,'utf8');
test('every sample step is rendered in source and ties to real inputs or labelled illustrations',()=>{
 const html=read('trade.html');
 const measurement=evaluate(example);
 for(const n of [0,1,2,3]){
  assert.equal((html.match(new RegExp('id="scene-'+n+'"','g'))||[]).length,1);
  assert.ok(html.includes('aria-controls="scene-'+n+'"'));
 }
 for(const iso of ['DNK','NLD']){
  assert.ok(html.includes('data-country="'+iso+'"'));
  assert.ok(html.includes(pct(market(iso).share)));
 }
 for(const phase of ['before','after']){
   assert.ok(html.includes('data-width="'+unit(measurement.width[phase])+'"'));
   assert.ok(html.includes('data-length="'+unit(measurement.length[phase])+'"'));
 }
 assert.equal((html.match(/data-ready/g)||[]).length,3);
 for(const f of ['cotton-roll-640.webp','cotton-roll-1152.webp','sample-box-640.webp','sample-box-1152.webp','linen-samples-560.webp','linen-samples-900.webp']){
  assert.ok(html.includes('/'+f));
  assert.ok(statSync('dist/'+f).size<190000,f);
 }
 const css=[...html.matchAll(/<link rel="stylesheet" href="\/([^"]+\.css)"/g)].map(([,f])=>read(f)).join('\n');
 assert.match(css, /url\(["']?\/trade-coast\.svg["']?\)/);
 assert.ok(statSync('dist/trade-coast.svg').size<190000);
 assert.doesNotMatch(html,/<img[^>]*trade-coast\.svg/);
});
test('every mapped market has three categories, one selection control and one outline',()=>{
 const html=read('tools/markets.html');
 const actual=[...html.matchAll(/data-market="([A-Z]+)"/g)].map(m=>m[1]);
 const expected=imports.filter(d=>d.year==='2025'&&d.code==='630231'&&d.iso!=='EUN').map(d=>d.iso);
 assert.deepEqual(actual.sort(),expected.sort());
 for(const iso of actual){
  assert.equal((html.match(new RegExp('data-shape="'+iso+'"','g'))||[]).length,1);
  for(const code of ['630231','630260','630291']){
   const row=market(iso,code);
   assert.ok(row.share>0&&row.share<=100);
   assert.ok(row.url.includes('/country/'+iso+'/year/2025/'));
  }
 }
});
