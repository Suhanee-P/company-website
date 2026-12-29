import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {site} from '../src/data/site.ts';
import {technology} from '../src/data/technology.ts';
import {guides} from '../src/data/guides.ts';
import {guideQuestions} from '../src/data/guideQuestions.ts';
import {surfaces} from '../src/lib/contactSurfaces.ts';
import {artKeys} from '../src/lib/serviceArt.ts';
import {firstContact,whatsappRoute} from '../src/lib/firstContact.ts';
import worker from '../worker/index.js';

const root=site.url;
const read=path=>readFileSync('dist/'+path+'.html','utf8');
const nav={'Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document','Sec-Fetch-User':'?1'};
const go=(url,headers={},method='GET',status=200)=>worker.fetch(new Request(root+url,{headers,method}),{ASSETS:{fetch:async()=>new Response(null,{status})}});
test('quick contact links address only approved channels and pass fixed introductions',async()=>{
 for(const key of [...artKeys,'home','software','freelance',...guideQuestions.map(q=>q.key),'other']){
  const contact=firstContact(key);
  assert.ok(contact);
  assert.ok(contact.mail.startsWith('mailto:'+site.email+'?'));
  assert.ok(contact.chat.startsWith(site.whatsapp+'?'));
  assert.equal(new URL(contact.mail).searchParams.get('body').trim(),contact.message);
  assert.equal(whatsappRoute(contact.route),key);
  const res=await go(contact.route+'?message=private&topic=ignored');
  assert.equal(res.status,302);
  assert.equal(res.headers.get('location'),contact.chat);
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert.equal(res.headers.get('referrer-policy'),'no-referrer');
  assert.equal(res.headers.get('set-cookie'),null);
  assert.match(res.headers.get('x-robots-tag'),/noindex/);
 }
 assert.match(firstContact('freelance').message,/part-time/);
 assert.equal(firstContact('nonexistent'),null);
 assert.equal((await go('/talk/whatsapp/unknown')).status,404);
 assert.equal((await go('/talk/whatsapp/data',{},'POST')).status,405);
 assert.equal((await go('/api/contact')).status,410);
});
test('every guide previews one editable question before the article, with the same text in each channel',async()=>{
 assert.deepEqual(guideQuestions.map(g=>g.slug).sort(),guides.map(g=>g.slug).sort());
 assert.equal(new Set(guideQuestions.map(q=>q.key)).size,guideQuestions.length);
 assert.equal(new Set(guideQuestions.map(q=>q.question)).size,guideQuestions.length);
 for(const g of guides){
  const {key,question,label}=guideQuestions.find(q=>q.slug===g.slug);
  const page='guides/'+g.slug;
  const html=read(page);
  const intro=html.split('<article class="prose"')[0];
  const preview=intro.match(/<details [^>]*data-guide-question[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(preview,page);
  assert.match(preview,/<summary/);
  assert.ok(preview.includes(label)&&preview.includes(question),page);
  assert.ok(preview.includes('href="/talk/whatsapp/'+key+'"'));
  assert.equal(html.split('id="copy-email"').length,2);
  assert.equal(surfaces.get('/'+page),key);
  const example=firstContact(key);
  assert.equal(example.message,'Hello Hardik,\n\n'+question);
  const destination=(await go(example.route+'?q=ignore')).headers.get('location');
  assert.equal(new URL(destination).searchParams.get('text'),example.message);
  assert.equal(new URL(example.mail).searchParams.get('body').trim(),example.message);
 }
});
test('header sends only the relevant service to the optional contact editor',()=>{
 for(const {path,topic} of [
    ...technology.map(s=>({path:'services/'+s.slug,topic:s.topic})),
    ...guides.map(g=>({path:'guides/'+g.slug,topic:g.topic})),
    {path:'freelance',topic:'freelance'}
 ]){
   const header=read(path).split('</header>')[0];
   assert.ok(header.includes('href="/contact?topic='+topic+'"'),path);
   assert.ok(read('contact').includes('value="'+topic+'"'),topic);
 }
});
test('counts use only fixed labels and distinguish page opens from WhatsApp handoffs',async t=>{
 const records=[];t.mock.method(console,'log',message=>records.push(message));
 const headers={...nav,referer:root+'/contact?name=person','user-agent':'Ordinary Browser'};
 await go('/contact?topic=freelance&question=example',headers);
 await go('/talk/whatsapp/freelance?text=example',headers);
 await go('/services/erp-api-integration',headers);
 await go('/guides/hybrid-search-precision?hand=123',headers);
 await go('/talk/whatsapp/ranking?incoming=9',headers);
 for(const silent of [{},{...nav,'Sec-Fetch-User':'?0'},{...nav,'Sec-Fetch-Dest':'image'},
   {...nav,'sec-purpose':'prefetch'},{...nav,'user-agent':'ExampleBot'}])await go('/talk/whatsapp/freelance',silent);
 await go('/services',headers,'HEAD');await go('/freelance',headers,'GET',404);
 await go('/other',headers);
 assert.deepEqual(records,[
  {event:'aresyn_navigation',step:'page',topic:'contact'},
  {event:'aresyn_navigation',step:'open_whatsapp',topic:'freelance'},
  {event:'aresyn_navigation',step:'page',topic:'integrations'},
  {event:'aresyn_navigation',step:'page',topic:'ranking'},
  {event:'aresyn_navigation',step:'open_whatsapp',topic:'ranking'}
 ]);
});
test('automated navigations keep full search and contact access without adding enquiry signals',async t=>{
 const records=[];t.mock.method(console,'log',message=>records.push(message));
 for(const metadata of [
  {'user-agent':'Cloudflare-AI-Search'},{'user-agent':'CloudflareBrowserRenderingCrawler/1.0 (owned-zone)'},
  {'user-agent':'ChatGPT-User/1.0'},{'user-agent':'Claude-User'},{'user-agent':'Epochal-Search'},
  {'cf-brapi-request-id':'test'},{'cf-brapi-devtools':'test'},{'cf-biso-devtools':'1'},{'signature-agent':'test'}
 ]){
   const h={...nav,'user-agent':'Ordinary Browser',...metadata};
   assert.equal((await go('/contact',h)).status,200);
   assert.equal((await go('/talk/whatsapp/ranking',h)).headers.get('location'),firstContact('ranking').chat);
 }
 assert.deepEqual(records,[]);
 await go('/contact',nav);
 assert.deepEqual(records,[{event:'aresyn_navigation',step:'page',topic:'contact'}]);
});
test('one selectable email address and copy option appear in the page content before the footer',()=>{
 for(const path of ['index','contact','services','freelance','guides/hybrid-search-precision','guides/financial-document-corpus','guides/website-enquiries-to-crm',...technology.map(s=>'services/'+s.slug)]){
  const page=read(path).split('<footer')[0];
  for(const id of ['address','copy-email','email-result']){
   assert.equal(page.split('id="'+id+'"').length,2,path+' · '+id);
  }
  const start=page.indexOf('data-quick');
  const address=page.indexOf('id="address"');
  assert.ok(start>0&&address>start,path);
  assert.equal(page.slice(address).split('>')[1].split('<')[0],site.email,path);
  assert.match(page,/<button[^>]*id="copy-email"[^>]*aria-label="Copy email address"[^>]*hidden/,path);
  assert.match(page,/role="status" id="email-result"/,path);
  if(path==='contact')assert.ok(page.indexOf('id="copy-email"')<page.indexOf('id="composer"'));
 }
});
test('contact choices precede an optional draft and work on home, services, freelance and contact',()=>{
 for(const [name,topic] of [['index','home'],['services','software'],['freelance','freelance'],['contact','other']]){
  const html=read(name);
  assert.ok(html.includes('href="/talk/whatsapp/'+topic+'"'),name);
  assert.ok(html.includes('href="mailto:'+site.email+'?subject='),name);
  assert.ok(html.includes('WhatsApp Hardik')&&html.includes('Email Hardik'));
 }
 const contact=read('contact');
 assert.ok(contact.indexOf('data-quick')<contact.indexOf('id="composer"'));
 assert.ok(contact.includes('id="copy-email"'));
 assert.ok(read('services/ai-solutions').includes('href="/contact?topic=ai#call-options"'));
 assert.match(read('privacy'),/count some page opens/);
 assert.match(readFileSync('wrangler.jsonc','utf8'),/"invocation_logs": false/);
});
