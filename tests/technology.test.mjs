import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import sharp from 'sharp';
import {technology} from '../src/data/technology.ts';
import {services} from '../src/data/services.ts';
import {serviceViews} from '../src/data/serviceViews.ts';

const read=f=>readFileSync('dist/'+f,'utf8');
const page=f=>read(f+'.html');
const base='https://aresyntechnologies.com';
const card=(name,file)=>assert.ok(page(name).includes('property="og:image" content="'+base+'/'+file+'-card.jpg"'),name);

test('six unique keypad buttons control the correct software descriptions and link to in-house services',()=>{
 const home=page('index');
 assert.equal(technology.length,6);
 assert.match(home,/Custom software,[^]*built in-house/);
 assert.equal(home.match(/aria-pressed="true"/g).length,1);
 assert.ok(home.includes('href="/trade"'));
 assert.ok(home.includes('id="sample-journey"')&&home.includes('href="/trade#sample-journey"'));
 assert.ok(!home.includes('id="scene-0"'));
 for(const field of ['topic','slug','icon','short']) assert.equal(new Set(technology.map(s=>s[field])).size,6);
 for(const s of technology){
   assert.ok(home.includes('data-target="'+s.topic+'"'),s.topic);
   assert.ok(home.includes('aria-controls="capability-'+s.topic+'"'));
   assert.ok(home.includes('id="capability-'+s.topic+'"'));
   const path='services/'+s.slug;
   assert.ok(home.includes('href="/'+path+'"'));
   assert.ok(page('services').includes('href="/'+path+'"'));
   assert.ok(page(path).includes('href="/contact?topic='+s.topic+'"'));
   assert.ok(page('contact').includes('value="'+s.topic+'"'));
   assert.ok(page(path).includes('"areaServed":["India","European Union"]'));
   assert.ok(page(path).includes('property="og:image" content="'+base+'/previews/'+s.slug+'.jpg"'));
 }
});

test('all ten services share their own real preview image with an accessible description',async()=>{
 const images=new Set();
 for(const s of [...technology,...services]){
   const html=page('services/'+s.slug);
   const file='previews/'+s.slug+'.jpg';
   const url=base+'/'+file;
   const view=serviceViews[s.topic==='software'?'orders':s.topic];
   const alt=s.short+' · '+view.labels[0]+'. '+view.captions[0]+' Fictional example from Aresyn.';
   for(const name of ['property="og:image','name="twitter:image']){
     assert.ok(html.includes(name+'" content="'+url+'"'),s.slug);
     assert.ok(html.includes(name+':alt" content="'+alt+'"'),s.slug+' alt');
   }
   const bytes=readFileSync('dist/'+file);
   assert.ok(bytes.length>30000&&bytes.length<240000,file);
   const {width,height,format}=await sharp(bytes).metadata();
   assert.deepEqual([width,height,format],[1200,630,'jpeg']);
   images.add(bytes.toString('base64'));
   // Check the rendered product area independently of the coloured headline.
   const sample=await sharp(bytes).extract({left:455,top:77,width:680,height:476}).resize(240).toBuffer();
   assert.ok((await sharp(sample).stats()).entropy>2.6,'Product area looks blank on '+s.slug);
 }
 assert.equal(images.size,10);
});

test('trade remains accessible as a separate service and guides use the correct sharing image',async()=>{
 for(const path of ['index','about','contact','services','guides/when-to-automate-order-entry'])card(path,'aresyn');
 card('trade','trade');
 assert.ok(page('guides/when-to-automate-order-entry').includes('"image":"'+base+'/aresyn-card.jpg"'));
 assert.ok(page('trade').includes('id="sample-journey"'));
 for(const item of services)assert.ok(page('trade').includes('href="/services/'+item.slug+'"'));
 for(const name of ['aresyn','trade']){
   const {width,height,format}=await sharp('dist/'+name+'-card.jpg').metadata();
   assert.deepEqual([width,height,format],[1200,630,'jpeg']);
 }
});

test('software leads public summaries and no retired portfolio remains in visitor-facing content',()=>{
 for(const file of ['llms.txt','llms-full.txt']){
   const txt=read(file);
   assert.ok(txt.indexOf('## Software and IT services')>0);
   assert.ok(txt.indexOf('## Software and IT services')<txt.indexOf('## India–EU trade services'));
   for(const s of technology)assert.ok(txt.includes(base+'/services/'+s.slug));
 }
 for(const file of readdirSync('dist',{recursive:true}).filter(x=>/\.(html|xml|txt)$/i.test(x))){
   assert.doesNotMatch(file,/^work[./]/);
   assert.doesNotMatch(read(file),/href="\/work(?:\/|")|vimsonderma|whatiwear|morphology skincare|>Our portfolio</i,file);
 }
});
