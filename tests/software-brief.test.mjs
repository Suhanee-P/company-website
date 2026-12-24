import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {technology} from '../src/data/technology.ts';
import {site,emailLink,chatLink} from '../src/data/site.ts';
import {parts,scenarios,sanitise,readTopic,makeBrief,fitsLink} from '../src/lib/softwareBrief.ts';

const page=path=>readFileSync('dist/'+path+'.html','utf8');
test('service-specific entries lead to six separate software examples and the site offers a blank draft',()=>{
 const html=page('tools/software-brief');
 assert.ok(html.includes('id="brief"')&&html.includes('id="share" hidden'));
 assert.ok(html.includes('WebApplication')&&html.includes('Software project brief'));
 assert.equal(Object.keys(scenarios).length,6);
 for(const service of technology){
  const {topic,short,slug}=service;
  assert.equal(readTopic(topic),topic);
  assert.ok(html.includes('data-page="/services/'+slug+'"'));
  assert.ok(page('services/'+slug).includes('href="/tools/software-brief?topic='+topic+'"'));
  const data=scenarios[topic];
  const sample=makeBrief(short,data,true);
  assert.equal(sample.ready,false);
  assert.equal(sample.count,5);
  assert.deepEqual(sample.missing,[]);
  assert.ok(sample.body.startsWith('Illustrative example'));
  for(const [id,,length] of parts)assert.ok(data[id].length<=length&&sample.body.includes(data[id]));
 }
 for(const slug of ['index','tools','contact'])assert.ok(page(slug).includes('href="/tools/software-brief"'));
 for(const key of ['unknown','__proto__','constructor','',null,undefined])assert.equal(readTopic(key),'ai');
});
test('only the three essential answers are required and incomplete drafts can be saved',()=>{
 const blank=makeBrief('Web apps',{task:'  ',exception:'If offline, keep the last value.'});
 assert.deepEqual(blank.missing,['task','systems','result']);
 assert.equal(blank.ready,false);
 assert.equal(blank.count,1);
 assert.match(blank.body,/Still to decide\nTask, Current setup, Success test/);
 assert.ok(!blank.body.includes('undefined'));
 const own={task:'  Check\tthis  ',systems:'ERP   +\nwarehouse',result:'Replaying 2 events must create 1 issue.'};
 const complete=makeBrief('ERP and API integration',own);
 assert.equal(complete.ready,true);
 assert.equal(complete.count,3);
 assert.match(complete.message,/Check this/);
 assert.ok(!complete.message.includes('Exception'));
 assert.ok(complete.body.includes('ERP + warehouse'));
 for(const link of [emailLink(complete.subject,complete.message),chatLink(complete.message)]){
  const url=new URL(link);
  assert.ok(fitsLink(link));
  assert.equal(url.searchParams.get(link.startsWith('mailto:')?'body':'text'),complete.message);
  if(link.startsWith('mailto:'))assert.equal(url.pathname,site.email);else assert.equal(url.origin+url.pathname,site.whatsapp);
 }
});
test('Unicode long messages retain the full draft, with prefilled sharing disabled',()=>{
 const answer='તપાસ માટે નમૂનો મોકલીએ અને સ્થિતિ જાણીએ. '.repeat(8);
 const input=Object.fromEntries(parts.map(([id])=>[id,answer]));
 const draft=makeBrief('AI automation',input);
 assert.ok(draft.ready);
 assert.ok(draft.message.includes('તપાસ'));
 assert.ok(!fitsLink(chatLink(draft.message)));
 assert.ok(!fitsLink(emailLink(draft.subject,draft.message)));
 assert.equal(sanitise('abc\u202E\t42',12),'abc 42');
 assert.equal(sanitise('पहले दिन\n  3件 🧵',50),'पहले दिन 3件 🧵');
 assert.doesNotThrow(()=>encodeURIComponent(sanitise('A🧵',2)));
 assert.equal(fitsLink('x'.repeat(1780)),true);
 assert.equal(fitsLink('x'.repeat(1781)),false);
});
