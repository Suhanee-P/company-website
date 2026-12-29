import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {choices,topics,contactAction,contactCounter} from '../src/lib/contactActions.ts';
import {surfaces} from '../src/lib/contactSurfaces.ts';
import worker from '../worker/index.js';

const root='https://aresyntechnologies.com';
const browser={'sec-fetch-site':'same-origin','sec-fetch-mode':'same-origin','sec-fetch-dest':'empty','origin':'null'};
const nav={'sec-fetch-user':'?1','sec-fetch-mode':'navigate','sec-fetch-dest':'document'};
const env={ASSETS:{fetch:async()=>new Response(null,{status:200})}};
const url='/talk/choice/email/contact';
const go=(path=url,headers={},method='POST',body)=>worker.fetch(new Request(root+path,{method,headers:{...browser,...headers},body}),env);
const read=p=>readFileSync(p,'utf8');

test('only the fixed controls are counted once per action and the request has no body, identity, query or referrer',async()=>{
 const sent=[];
 const count=contactCounter('contact',async(...args)=>{sent.push(args);return new Response()});
 for(const step of choices){
  count(step,false,true,false);
  count(step,true,false,false);
  count(step,true,true,true);
 }
 assert.equal(sent.length,0);
 for(const step of choices){
  count(step,true,true,false);
  count(step,true,true,false);
 }
 assert.equal(sent.length,5);
 for(const [i,[path,options]] of sent.entries()){
  assert.equal(path,'/talk/choice/'+choices[i]+'/contact');
  assert.deepEqual(options,{method:'POST',mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,cache:'no-store'});
 }
 assert.deepEqual(contactAction('email','integrations'),{step:'email',topic:'integrations'});
 for(const arg of [null,undefined,'Email','__proto__','../contact','?user=private','email#test',{},['email']]){
  assert.equal(contactAction(arg,'contact'),null);
  assert.equal(contactAction('email',arg),null);
 }
});
test('no retries or exceptions for unsupported, blocked or offline measurement',async()=>{
 for(const simulate of [()=>{throw Error('unsupported')},async()=>{throw Error('offline')}]){
  let attempts=0;
  const count=contactCounter('home',()=>{attempts++;return simulate()});
  for(let i=0;i<3;i++)assert.doesNotThrow(()=>count('email',true,true,false));
  assert.equal(attempts,1);
 }
});
test('application records an allowlisted click separately and never redirects or sets cookies',async t=>{
 const logs=[];t.mock.method(console,'log',r=>logs.push(r));
 for(const step of choices){
  const output=await go('/talk/choice/'+step+'/contact',{'content-length':'0'});
  assert.equal(output.status,204);
  assert.equal(output.headers.get('cache-control'),'no-store');
  assert.equal(output.headers.get('location'),null);
  assert.equal(output.headers.get('set-cookie'),null);
  assert.equal(output.headers.get('access-control-allow-origin'),null);
 }
 assert.deepEqual(logs,choices.map(step=>({event:'aresyn_contact',step,topic:'contact'})));
 assert.equal((await go(url,{origin:root})).status,204);
 assert.equal(logs.length,choices.length+1);
});
test('an explicitly empty Worker stream is equivalent to a null body and a misleading empty header is rejected',async t=>{
 const logs=[];t.mock.method(console,'log',r=>logs.push(r));
 const headers={'content-length':'0'};
 await go(url,headers,'POST',new Uint8Array());
 await go(url,headers,'POST',new Uint8Array([1]));
 assert.deepEqual(logs,[{event:'aresyn_contact',step:'email',topic:'contact'}]);
});
test('cross-site, query-bearing, body-bearing, speculative and background requests produce no application event',async t=>{
 const logs=[];t.mock.method(console,'log',r=>logs.push(r));
 for(const bad of [
  {'sec-fetch-site':'cross-site'},{'sec-fetch-site':'same-site'},{'sec-fetch-mode':'no-cors'},
  {'sec-fetch-mode':'navigate'},{'sec-fetch-dest':'image'},{'origin':'https://example.com'},
  {'cookie':'test=dummy'},{'referer':root+'/contact'},{'content-type':'text/plain'},
  {'authorization':'dummy'},{'content-length':'1'},{'cf-brapi-request-id':'test'},
  {'user-agent':'HeadlessChrome'},{'user-agent':'Aresyn release verification/1.0'},{purpose:'prefetch'}
 ])assert.equal((await go(url,bad)).status,204);
 await worker.fetch(new Request(root+url,{method:'POST'}),env);
 await go(url,{},'POST','private');
 await go(url,{},'POST',new Uint8Array([9]));
 for(const bad of [url+'?message=test',url+'/hidden','/talk/choice/open/contact','/talk/choice/email/unknown','/talk/choice/email/CONTACT','/talk/choice/email/__proto__'])assert.equal((await go(bad)).status,404);
 for(const method of ['HEAD','OPTIONS','GET','PUT'])assert.equal((await go(url,{},method)).status,405);
 assert.deepEqual(logs,[]);
});
test('privacy signals suppress both navigation and choices without changing contact links',async t=>{
 const logs=[];t.mock.method(console,'log',r=>logs.push(r));
 for(const optout of [{'sec-gpc':'1'},{dnt:'1'}]){
   assert.equal((await go(url,optout)).status,204);
   assert.equal((await go('/contact',{...nav,...optout},'GET')).status,200);
   assert.equal((await go('/talk/whatsapp/data',{...nav,...optout},'GET')).status,302);
 }
 assert.deepEqual(logs,[]);
});
test('page labels match the worker, unmarked pages stay out and no form fields or URLs are read',()=>{
 const config=read('wrangler.jsonc');
 assert.deepEqual([...surfaces.values()].sort(),[...topics].sort());
 for(const [page,topic]of surfaces){
  const html=read('dist'+(page==='/'?'/index':page)+'.html');
  const directory=page.slice(0,page.lastIndexOf('/')+1);
  assert.ok(config.includes('"'+page+'"')||config.includes('"'+directory+'*"'),page);
  assert.equal(html.split('data-contact-surface="'+topic+'"').length,2,page);
  for(const channel of ['email','whatsapp'])assert.ok(html.includes('data-contact-action="'+channel+'"'),page);
  for(const [tag,step]of html.matchAll(/<[^<>]+data-contact-action="([^"]+)"[^<>]*>/g)){
    assert.ok(choices.includes(step),step);
    assert.match(tag,/^<(?:a|button) /);
  }
 }
 for(const route of ['privacy','about','guides'])assert.ok(!read('dist/'+route+'.html').includes('data-contact-surface='),route);
 const src=read('src/components/ContactActions.astro').split('<script>')[1]+read('src/lib/contactActions.ts');
 assert.doesNotMatch(src,/\.href|\.value|\.location|\.referrer\b|\.cookie|clipboard|localStorage|sessionStorage|FormData|\.preventDefault|\.textContent|\.innerHTML|\.innerText|navigator\.userAgent|sendBeacon|console\./);
 assert.match(src,/isTrusted/);
 assert.match(src,/globalPrivacyControl/);
 assert.match(read('dist/privacy.html'),/Global Privacy Control/);
});
