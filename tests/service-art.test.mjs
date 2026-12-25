import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import sharp from 'sharp';
import {technology} from '../src/data/technology.ts';
import {services} from '../src/data/services.ts';
import {serviceViews} from '../src/data/serviceViews.ts';
import {artAlt,artKeys,illustration} from '../src/lib/serviceArt.ts';

const read=file=>readFileSync('dist/'+file,'utf8');
const serviceList=[...technology,...services];
const topics=serviceList.map(s=>s.topic==='software'?'orders':s.topic);
const listing=read('services.html');
test('ten illustrated services, ordered by service catalog, each have an example sequence and four capabilities',()=>{
 assert.deepEqual(topics,artKeys);
 assert.deepEqual(topics.toSorted(),Object.keys(serviceViews).sort());
 assert.equal(new Set(topics).size,10);
 assert.equal(readdirSync('dist/illustrations').length,10);
 assert.ok(!existsSync('dist/screens'));
 let prior=-1;
 for(const [i,s] of serviceList.entries()){
  const topic=topics[i],url='/illustrations/'+topic+'.svg';
  const page=read('services/'+s.slug+'.html');
  const position=listing.indexOf('src="'+url+'"');
  assert.ok(position>prior,s.slug);
  prior=position;
  for(const view of [page,listing]){
   assert.ok(view.includes('alt="'+artAlt(topic)+'"'));
   assert.ok(view.includes('src="'+url+'"'));
  }
  assert.ok(page.includes('"contentUrl":"https://aresyntechnologies.com'+url+'"'));
  assert.equal(page.match(/<figcaption[^>]*>[\s\S]*?<\/figcaption>/)?.[0].match(/<li\b/g)?.length,3);
  assert.ok(page.includes('aria-label="Example workflow"'));
  const {includes,heading}=serviceViews[topic];
  assert.equal(includes.length,4);
  const scope=page.split('id="capabilities"')[1].split('</section>')[0];
  assert.ok(scope.includes(heading));
  let prev=-1;
  for(const [label,desc] of includes){
   const now=scope.indexOf('>'+label+'<');
   assert.ok(now>prev&&scope.includes(desc),s.slug+' '+label);
   prev=now;
  }
 }
});
test('old mockups are absent, including guides, summaries and sitemaps, with working links for old image URLs',()=>{
 for(const f of readdirSync('dist',{recursive:true}).filter(f=>/\.(html|txt|js|xml)$/.test(f))){
  assert.doesNotMatch(read(f),/\/screens\/|sample screens?|data-preview="|data-screen=|Service screens show/i,f);
 }
 const redirects=read('_redirects');
 for(const id of artKeys)for(const n of [1,2]){
  assert.ok(redirects.includes('/screens/'+id+'-'+n+'.svg /illustrations/'+id+'.svg 301'));
 }
});
test('original vectors have limited, optional movement and unique statically rendered subjects',async()=>{
 const silhouettes=new Set();
 const titles=new Set();
 for(const id of artKeys){
  const svg=read('illustrations/'+id+'.svg');
  assert.equal(svg,illustration(id));
  assert.ok(svg.includes('<title id="title">'+artAlt(id)+'</title>'));
  titles.add(artAlt(id));
  assert.ok(svg.includes('prefers-reduced-motion:no-preference'));
  assert.ok(svg.includes('animation-duration:1.65s'));
  assert.doesNotMatch(svg,/animation-iteration-count|infinite|<image|<script|onload|<foreignObject|<text|href=|data:|base64|NaN|undefined/);
  assert.ok(svg.length<12000);
  const still=illustration(id,false);
  assert.doesNotMatch(still,/animation|@keyframes/);
  const ras=await sharp(Buffer.from(still)).resize(240).greyscale().png().toBuffer();
  assert.ok((await sharp(ras).stats()).entropy>1.9,id);
  silhouettes.add(ras.toString('base64'));
 }
 assert.equal(titles.size,10);assert.equal(silhouettes.size,10);
});
test('resources have searchable HTML context and live alternatives to downloads',()=>{
 const html=read('resources.html');
 for(const path of ['/aresyn-software-and-it.pdf','/order-review-pilot.pdf','/cotton-bedding-brief.pdf','/cotton-lot-handover.pdf']){
  assert.ok(html.includes('href="'+path+'"')&&existsSync('dist'+path));
  assert.ok(html.includes('"contentUrl":"https://aresyntechnologies.com'+path+'"'));
 }
 for(const phrase of ['SO-1042','W-24','F-10','17.8%','4.6%','96 pieces','/tools/order-reader','/tools/markets','/tools/field-notes'])assert.ok(html.includes(phrase));
 for(const file of ['llms.txt','llms-full.txt','sitemap-0.xml'])assert.ok(read(file).includes('aresyntechnologies.com/resources'));
});
