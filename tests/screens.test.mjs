import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {services} from '../src/data/services.ts';
import {technology} from '../src/data/technology.ts';
import {serviceViews} from '../src/data/serviceViews.ts';

const read=f=>readFileSync('dist/'+f,'utf8');
const all=[...technology,...services];
const topicOf=s=>s.topic==='software'?'orders':s.topic;

test('each service has two original sample screens, an accessible viewer and four ordered capabilities',()=>{
 const topics=all.map(topicOf);
 assert.equal(new Set(topics).size,10);
 assert.deepEqual(topics.slice(0,6),['ai','integrations','data','web','cloud','mobile']);
 assert.deepEqual(topics.toSorted(),Object.keys(serviceViews).sort());
 const listing=read('services.html');
 const extended=read('llms-full.txt');
 assert.equal(readdirSync('dist/screens').length,20);
 let previous=0;
 for(const s of all){
   const topic=topicOf(s);
   const page=read('services/'+s.slug+'.html');
   const meta=serviceViews[topic];
   assert.equal(meta.includes.length,4);
   const pos=listing.indexOf('src="/screens/'+topic+'-1.svg"');
   assert.ok(pos>previous,'services overview · '+s.slug);previous=pos;
   assert.ok(page.includes('data-preview="'+topic+'"'));
   assert.ok(page.includes('Sample screen · Fictional data'));
   assert.ok(page.includes('<dialog')&&page.includes('data-scale')&&page.includes('aria-haspopup="dialog"'));
   const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
   const service=graph.find(n=>n['@type']==='Service');
   assert.equal(service.image.length,2);
   assert.deepEqual(service.serviceType,[s.short,...meta.includes.map(row=>row[0])]);
   for(const [name,body] of meta.includes){
     assert.ok(page.includes('>'+name+'</h3>'),name);
     assert.ok(extended.includes(body),name);
   }
   for(const [i,label] of meta.labels.entries()){
     const url='/screens/'+topic+'-'+(i+1)+'.svg';
     assert.equal(new URL(service.image[i].contentUrl).pathname,url);
     const img=read(url.slice(1));
     assert.ok(page.includes('src="'+url+'"'));
     assert.ok(page.includes(meta.captions[i])&&page.includes('>'+label+'</button>'));
     assert.match(img,/viewBox="0 0 840 600"/);
     assert.match(img,/<title[^>]*>.+sample screen<\/title>/);
     assert.match(img,/<desc[^>]*>.+Fictional data.<\/desc>/);
     const markup=img.replace(/data:image\/webp;base64,[0-9a-zA-Z+/=]+/g,'image');
     assert.doesNotMatch(markup,/<script|foreignObject|href="https?:|\b(?:pricing|price|INR|EUR|USD)\b|[₹€$]|NaN|undefined/i);
     assert.ok(Buffer.byteLength(img)<120000);
   }
 }
});
test('sample calculations and operational decisions match across both views',()=>{
 const pair=id=>[1,2].map(i=>read('screens/'+id+'-'+i+'.svg'));
 const [before,after]=pair('integrations');
 assert.ok(before.includes('96 pieces')&&before.includes('112 pieces')&&before.includes('+16 pieces'));
 assert.ok(after.includes('Applied once')&&after.includes('Skipped')&&after.includes('112 pieces'));
 const [weekly,rows]=pair('data');
 for(const n of [120,8,112])assert.ok(weekly.includes('>'+n+'</text>')&&rows.includes('>'+n+'</text>'));
 const amounts=[...rows.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(x=>x[1]).slice(-20);
 const tot=[0,0,0];
 for(let i=0;i<20;i+=5){
   const [qty,ret,net]=amounts.slice(i+2,i+5).map(Number);
   assert.equal(qty-ret,net);
   [qty,ret,net].forEach((n,j)=>tot[j]+=n);
 }
 assert.deepEqual(tot,[120,8,112]);
 const [offline,online]=pair('mobile');
 assert.ok(offline.includes('3 saved on device')&&online.includes('3 of 3 received'));
 for(const img of [offline,online])assert.equal(img.match(/CTN-0\d+/g).length,4);
});
