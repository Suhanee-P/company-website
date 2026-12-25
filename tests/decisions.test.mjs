import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {checkDrill, drill} from '../src/lib/recovery.ts';
import {revisions} from '../src/data/revisions.ts';

const page=path=>readFileSync('dist'+(path==='/'?'/index':path)+'.html','utf8');

test('independent recovery targets handle both limits, equality, zero and bad data',()=>{
 const {time,data,takeaway}=checkDrill(drill);
 assert.deepEqual(time,{limit:60,actual:52,met:true,message:'8 min inside target'});
 assert.deepEqual(data,{limit:15,actual:20,met:false,message:'5 min over target'});
 assert.match(takeaway,/more recent copy/);
 assert.match(checkDrill({...drill,pause:61,gap:12}).takeaway,/find the delay/);
 assert.match(checkDrill({...drill,pause:61}).takeaway,/Both limits were exceeded/);
 for (const n of [0,1,40,10080]){
   const result=checkDrill({allowedPause:n,pause:n,allowedGap:n,gap:n});
   for (const metric of [result.time,result.data]){
     assert.equal(metric.met,true);
     assert.equal(metric.message,'Exactly at target');
   }
   assert.match(result.takeaway,/Both time limits are met/);
 }
 for(const key of Object.keys(drill)) for(const value of [undefined,null,NaN,Infinity,'2',-1,.3,10081]){
   assert.equal(checkDrill({...drill,[key]:value}),null);
 }
});

test('each worked guide links the task to the relevant service, next action and enquiry',()=>{
 for(const [slug,topic,service,next] of [
  ['check-erp-import-files','data','data-analytics','/tools/match-records'],
  ['check-erp-import-files','data','erp-api-integration','/tools/match-records'],
  ['customer-portal-requirements','web','custom-web-applications','/tools/software-brief?topic=web'],
  ['test-a-backup-restore','cloud','cloud-it-support','/tools/software-brief?topic=cloud']
 ]){
   const url='/guides/'+slug;
   const html=page(url);
   for(const path of ['/guides','/services/'+service]) assert.ok(page(path).includes('href="'+url+'"'),path);
   assert.ok(html.includes('href="/services/'+service));
   assert.ok(html.includes('href="/contact?topic='+topic+'"'));
   assert.ok(html.includes('href="'+next+'"'));
   assert.ok(html.includes('"@type":"TechArticle"'));
   assert.equal(html.match(/type="checkbox"/g).length,5);
   for(const path of ['llms','llms-full'])assert.ok(readFileSync('dist/'+path+'.txt','utf8').includes(url));
 }
});

test('rendered decisions have useful sample results with scripting turned off',()=>{
 const stock=page('/guides/check-erp-import-files');
 assert.equal(stock.match(/name="stock-line"/g).length,5);
 for(const fact of ['GR-214.2','CT-024','CT-042','CT-044 or CT-404','52 to review','52 on hold'])assert.ok(stock.includes(fact),fact);
 const portal=page('/guides/customer-portal-requirements');
 for(const id of [0,1,2]){
   assert.ok(portal.includes('aria-controls="audience-'+id+'"'));
   assert.ok(!portal.match(new RegExp('<section id="audience-'+id+'"[^>]*>'))[0].includes('hidden'));
 }
 for(const text of ['SR-018','Check the wider fabric','Keep this shipment on hold','Can I use the new size?'])assert.ok(portal.includes(text));
 const check=page('/guides/test-a-backup-restore');
 assert.equal(new Set([...check.matchAll(/<input id="drill-[^"]+" aria-label="([^"]+)"/g)].map(m=>m[1])).size,4);
 for(const text of ['52 / 60 min','20 / 15 min','5 min over target'])assert.ok(check.includes(text));
});

test('sitemap dates match the editorial record, with each service illustration on its page',()=>{
 const roots=readFileSync('dist/sitemap-index.xml','utf8');
 const xml=readFileSync('dist/sitemap-0.xml','utf8');
 const pages=[...xml.matchAll(/<url><loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>(.*?)<\/url>/g)];
 assert.equal(pages.length,Object.keys(revisions).length);
 assert.ok(roots.includes('<lastmod>'+pages.map(m=>m[2]).sort().at(-1)+'</lastmod>'));
 assert.doesNotMatch(xml,/<image:(?:caption|title|license)>/);
 const all=new Set();
 for(const [,href,last,images] of pages){
   const {pathname,origin}=new URL(href);
   const html=page(pathname);
   const {published,updated}=revisions[pathname];
   assert.equal(last,updated);
   assert.ok(published<=updated&&Date.parse(updated)<=Date.now());
   if(pathname.startsWith('/guides/')||pathname==='/research'){
    assert.ok(html.includes('property="article:published_time" content="'+published+'"'));
    assert.ok(html.includes('property="article:modified_time" content="'+updated+'"'));
    assert.ok(html.includes('datetime="'+updated+'"'));
   }
   const urls=[...images.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(m=>m[1]);
   assert.equal(new Set(urls).size,urls.length);
   if(pathname.startsWith('/services/'))assert.equal(urls.filter(url=>url.includes('/illustrations/')).length,1);
   for(const url of urls){
     const image=new URL(url);
     assert.equal(image.origin,origin);
     assert.ok(html.includes('src="'+image.pathname+'"'));
     assert.ok(existsSync('dist'+image.pathname));
     all.add(image.pathname);
   }
 }
 assert.equal([...all].filter(x=>x.startsWith('/illustrations/')).length,10);
 assert.ok(all.has('/field-note.webp'));
});
