import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {firstContact} from '../src/lib/firstContact.ts';
import {surfaces} from '../src/lib/contactSurfaces.ts';
import {topics} from '../src/lib/contactActions.ts';
import {directory} from '../src/lib/siteSearch.ts';
import {revisions} from '../src/data/revisions.ts';
import {callZones,proposeTime} from '../src/lib/call.ts';
import worker,{retired} from '../worker/index.js';

const read=path=>readFileSync('dist/'+path,'utf8');
const root='https://aresyntechnologies.com';
test('retired destinations cannot be reached through contact, search, profiles or discovery documents',()=>{
 assert.equal(retired.size,35);
 for(const p of retired){
  assert.ok(!existsSync('dist'+p+'.html'));
  assert.ok(!Object.hasOwn(revisions,p));
  assert.ok(!surfaces.has(p));
  assert.ok(!directory.some(item=>item[1].split('#')[0]===p));
 }
 for(const k of ['trade','buyers','suppliers','orders','documents','stock','count']){
  assert.equal(firstContact(k),null);
  assert.ok(!topics.includes(k));
 }
 const banned=/(?<!server)\/(?:tools|resources)\b|Aresyn Trade|India\s*(?:and the |–|-|\/)\s*(?:EU|European Union)|trade services|trade research|buyer research|supplier research|european buyers|India sourcing|cotton-(?:lot|bedding)|[\/"]trade(?:\b|_)|\/research\b|વેપાર સેવાઓ|व्यापार सेवाएँ/i;
 for(const file of readdirSync('dist',{recursive:true})){
  if(/\.(?:txt|vcf|js|html|xml|svg)$/.test(file)&&!file.includes('license'))assert.doesNotMatch(read(file),banned,file);
  assert.doesNotMatch(file,/^(?:trade|cotton-|sample-box|linen-samples|data\/india-import-shares)/);
 }
});
test('retired bookmarks and queries show a navigable 410, never a redirect to the sales form',async()=>{
 const env={ASSETS:{fetch:async req=>{
  assert.equal(req.url,root+'/404');
  return new Response(read('404.html'),{headers:{'Content-Type':'text/html'}});
 }}};
 for(const path of retired)for(const [suffix,method] of [['','GET'],['/?utm_source=test','GET'],['.html','HEAD']]){
  const response=await worker.fetch(new Request(root+path+suffix,{method}),env);
  assert.equal(response.status,410);
  assert.equal(response.headers.get('x-robots-tag'),'noindex');
  assert.equal(response.headers.get('location'),null);
  if(method==='HEAD')assert.equal(response.body,null);
  else assert.match(await response.text(),/href="\/services"/);
 }
});
test('hiring page has business details, structured data, direct enquiry and clear examples',()=>{
 const html=read('freelance.html');
 for(const phrase of ['Our engineers in India','Acceptance test','Handover','fictional examples','/talk/whatsapp/freelance','/contact?topic=freelance#call-options','"@type":"Service"'])assert.ok(html.includes(phrase),phrase);
 for(const entry of ['index.html','about.html','services.html','gu.html','hi.html','llms.txt','llms-full.txt','sitemap-0.xml'])assert.ok(read(entry).includes('/freelance'),entry);
 assert.ok(read('contact.html').includes('option value="freelance"'));
 for(const name of ['index.html','about.html','freelance.html','hi.html','gu.html','llms.txt','llms-full.txt'])assert.doesNotMatch(read(name),/JobPosting|four years|résumé|curriculum vitae|"@type":"Person"|LinkedIn|github\.com\/|employment history|चार साल|ચાર વર્ષ/i,name);
});
test('call proposals work across continents, including midnight in India and a date change in Auckland',()=>{
 const now=Date.parse('2026-12-25T00:00Z');
 for(const [zone,utc] of [['America/New_York','2027-01-05T15:00Z'],['Australia/Sydney','2027-01-04T23:00Z'],['Pacific/Auckland','2027-01-04T21:00Z'],['Africa/Nairobi','2027-01-05T07:00Z'],['Asia/Tokyo','2027-01-05T01:00Z'],['America/Sao_Paulo','2027-01-05T13:00Z']]){
  assert.ok(callZones.some(([key])=>key===zone),zone);
  assert.equal(proposeTime('2027-01-05','10:00',zone,now).at,Date.parse(utc),zone);
 }
 assert.match(proposeTime('2027-01-05','13:30','America/New_York',now).inIndia,/6 Jan.*00:00/);
 assert.equal(proposeTime('2027-03-14','02:30','America/New_York',now).ok,false);
 assert.equal(proposeTime('2027-11-07','01:30','America/New_York',now).ok,false);
});
