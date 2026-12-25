import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {site} from '../src/data/site.ts';
import {artKeys} from '../src/lib/serviceArt.ts';
import {firstContact,whatsappRoute} from '../src/lib/firstContact.ts';
import worker from '../worker/index.js';

const root=site.url;
const read=path=>readFileSync('dist/'+path+'.html','utf8');
const nav={'Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document','Sec-Fetch-User':'?1'};
const go=(url,headers={},method='GET',status=200)=>worker.fetch(new Request(root+url,{headers,method}),{ASSETS:{fetch:async()=>new Response(null,{status})}});
test('quick contact links address only approved channels and pass fixed introductions',async()=>{
 for(const key of [...artKeys,'home','software','trade','packs','other']){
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
 assert.match(firstContact('buyers').message,/EU buyers/);
 assert.match(firstContact('suppliers').message,/suppliers in India/);
 assert.match(firstContact('orders').message,/track enquiries/);
 assert.equal(firstContact('nonexistent'),null);
 assert.equal((await go('/talk/whatsapp/unknown')).status,404);
 assert.equal((await go('/talk/whatsapp/data',{},'POST')).status,405);
 assert.equal((await go('/api/contact')).status,410);
});
test('counts use only fixed labels and distinguish page opens from WhatsApp handoffs',async t=>{
 const records=[];t.mock.method(console,'log',message=>records.push(message));
 const headers={...nav,referer:root+'/contact?name=person','user-agent':'Ordinary Browser'};
 await go('/contact?topic=buyers&question=example',headers);
 await go('/talk/whatsapp/buyers?text=example',headers);
 await go('/services/erp-api-integration',headers);
 for(const silent of [{},{...nav,'Sec-Fetch-User':'?0'},{...nav,'Sec-Fetch-Dest':'image'},
   {...nav,'sec-purpose':'prefetch'},{...nav,'user-agent':'ExampleBot'}])await go('/talk/whatsapp/buyers',silent);
 await go('/services',headers,'HEAD');await go('/trade',headers,'GET',404);
 await go('/other',headers);
 assert.deepEqual(records,[
  {event:'aresyn_navigation',step:'page',topic:'contact'},
  {event:'aresyn_navigation',step:'open_whatsapp',topic:'buyers'},
  {event:'aresyn_navigation',step:'page',topic:'integrations'}
 ]);
});
test('contact choices precede an optional draft and work on home, services, trade and contact',()=>{
 for(const [name,topic] of [['index','home'],['services','software'],['trade','trade'],['contact','other'],['tools/case-packs','packs']]){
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
