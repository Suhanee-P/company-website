import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
import sharp from 'sharp';
import { exampleLinks,examplePreview } from '../src/data/exampleLinks.ts';
import { diagramFor } from '../src/lib/exampleDiagrams.ts';
import { reconcile,sampleStock } from '../src/lib/stock.ts';
import { comparePack,examples as packs } from '../src/lib/casePacks.ts';
import { reviewMaterials,materialExamples } from '../src/lib/materials.ts';
import { scenario,exact } from '../src/lib/fieldNotes.ts';
import { arrivals,evaluateEnquiries } from '../src/lib/enquiries.ts';
import { compareDocs,examples as orders } from '../src/lib/order-reader.ts';
import { exampleTrim } from '../src/lib/trim.ts';

const paths=Object.keys(exampleLinks);
const origin='https://aresyntechnologies.com';
test('shared guides and tools point to static, descriptive diagrams in every format',()=>{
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
  const type=path.startsWith('/tools/')?'WebApplication':'TechArticle';
  assert.equal(graph.find(node=>node['@type']===type).image,url);
  assert.ok(!page.includes('<img src="'+ogImage+'"'),'Do not request a share preview as a page image');
  files.add(ogImage.split('/').at(-1));
 }
 assert.equal(files.size,7);
 assert.deepEqual(new Set(readdirSync('dist/previews/examples')),files);
 for(const path of ['/','__proto__','/tools/case-packs?units=12','/tools/case-packs#pack','/services','/guides/unknown'])assert.equal(examplePreview(path),undefined);
});

test('seven static examples remain distinct and visible at messaging sizes',async()=>{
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

test('the quantities, dates, routing and shift cues are the ones in the exercises',()=>{
 const stock=reconcile(sampleStock);
 assert.deepEqual([sampleStock.hand,sampleStock.reserved,sampleStock.held,sampleStock.shop,stock.available],[120,24,6,96,90]);
 const pack=comparePack(packs.parts);
 assert.deepEqual([pack.target,pack.a.cartons,pack.a.factor,pack.b.factor,pack.sameCount,pack.gap],[1000n,10n,100n,96n,960n,-40n]);
 const materials=reviewMaterials(materialExamples.missing);
 assert.deepEqual([materials.sheet.closing,materials.erp.closing,materials.count],[320000,355000,320000]);
 const {reel,widthA,widthB}=exampleTrim;
 assert.deepEqual([reel,widthA,widthB,+reel-widthA-2*widthB],['1800','740','505',50]);
 const cue=scenario('en').find(x=>x.body.includes('blue dot'));
 assert.equal(exact(cue.start),'00:13');
 const date=compareDocs(orders.date).rows.find(r=>r.key==='delivery');
 assert.deepEqual([date.order,date.email],['6 March 2027','4 March 2027']);
 const {results}=evaluateEnquiries({byReference:true,fallback:true});
 assert.deepEqual(arrivals.slice(0,3).map((x,i)=>[x.reference,x.person,results[i].status]),[['F-31','A','assigned'],['F-31','A','repeat'],['F-32','A','assigned']]);
});
