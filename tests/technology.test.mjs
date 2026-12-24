import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import sharp from 'sharp';
import {technology} from '../src/data/technology.ts';
import {services} from '../src/data/services.ts';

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
   card(path,'aresyn');
 }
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
