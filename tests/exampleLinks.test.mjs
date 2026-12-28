import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
import sharp from 'sharp';
import { exampleLinks,examplePreview } from '../src/data/exampleLinks.ts';
import { diagramFor } from '../src/lib/exampleDiagrams.ts';
const paths=Object.keys(exampleLinks);
const origin='https://aresyntechnologies.com';
test('shared guides point to static, descriptive diagrams in every format',()=>{
 const files=new Set();
 for(const path of paths){
  const {ogImage,ogAlt}=examplePreview(path);
  const url=origin+ogImage;
  const page=readFileSync('dist'+path+'.html','utf8');
  assert.ok(ogAlt.startsWith('Fictional example. '));
  assert.equal(ogAlt,'Fictional example. '+exampleLinks[path]);
  for(const prefix of ['property="og:image','name="twitter:image']){
   assert.ok(page.includes(prefix+'" content="'+url+'"'),path);
   assert.ok(page.includes(prefix+':alt" content="'+ogAlt+'"'),path);
  }
  const graph=JSON.parse(page.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'];
  const type='TechArticle';
  assert.equal(graph.find(node=>node['@type']===type).image,url);
  assert.ok(!page.includes('<img src="'+ogImage+'"'),'Do not request a share preview as a page image');
  files.add(ogImage.split('/').at(-1));
 }
 assert.equal(files.size,4);
 assert.deepEqual(new Set(readdirSync('dist/previews/examples')),files);
 for(const path of ['/','__proto__','/tools/case-packs?units=12','/tools/case-packs#pack','/services','/guides/unknown'])assert.equal(examplePreview(path),undefined);
});

test('four fictional examples remain distinct and visible at messaging sizes',async()=>{
 const rendered=new Set();
 for(const path of paths){
  const {ogImage}=examplePreview(path);
  const image=readFileSync('dist'+ogImage);
  const {format,width,height}=await sharp(image).metadata();
  assert.deepEqual([format,width,height],['jpeg',1200,630]);
  assert.ok(image.length>22000&&image.length<215000,ogImage);
  const src=diagramFor(path);
  assert.match(src,/Fictional example/);
  assert.doesNotMatch(src,/href=|foreignObject|script|https:\/\/|price|₹|€|\$\d/i);
  const small=await sharp(image).resize(320,168).png().toBuffer();
  rendered.add(small.toString('base64'));
  for(const left of [12,172]){
   const sample=await sharp(small).extract({left,top:34,width:136,height:109}).greyscale().raw().toBuffer();
   assert.ok(Math.max(...sample)-Math.min(...sample)>130,'Missing contrast in '+path);
  }
 }
 assert.equal(rendered.size,paths.length);
});
