import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {site} from '../src/data/site.ts';
import worker, {retired} from '../worker/index.js';

const env={ASSETS:{fetch:async()=>new Response('asset')}};
const plain='http://'+new URL(site.url).host;
const headers={'sec-fetch-mode':'navigate','sec-fetch-user':'?1','sec-fetch-dest':'document'};
const request=(path,method='GET',host=plain)=>worker.fetch(new Request(host+path,{method,headers}),env);
test('every canonical page goes through the Worker and upgrades HTTP on the website only', async t=>{
 const log=[];t.mock.method(console,'log',v=>log.push(v));
 const config=readFileSync('wrangler.jsonc','utf8');
 const routes=JSON.parse(config.match(/"run_worker_first":\s*(\[[^\]]+\])/)[1]);
 const sitemap=readFileSync('dist/sitemap-0.xml','utf8');
 const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 assert.ok(pages.length>=30);
 for(const path of [...pages,'/downloads/aresyn.vcf','/llms.txt','/llms-full.txt','/sitemap-index.xml','/sitemap-0.xml','/talk/whatsapp/voice']){
   assert.ok(routes.some(p=>p===path || (p.endsWith('*')&&path.startsWith(p.slice(0,-1)))),path);
   for(const method of ['GET','HEAD']){
     const res=await request(path,method);
     assert.equal(res.status,308,path);
     assert.equal(res.headers.get('Location'),site.url+path);
     assert.equal(res.body,null);
   }
 }
 assert.deepEqual(log,[]);
 assert.equal((await request('/contact','GET','http://127.0.0.1:8829')).status,200);
 assert.equal((await request('/contact','GET',site.url)).status,200);
 assert.equal((await request('/talk/choice/email/contact','POST')).status,400);
});
test('keep topics while upgrading ordinary page visits and keep retired pages gone',async()=>{
 const path='/contact?topic=ai&source=software%20guide';
 assert.equal((await request(path)).headers.get('Location'),site.url+path);
 for(const url of retired)assert.equal((await request(url)).status,410,url);
 assert.equal((await request('/api/contact')).status,410);
});
