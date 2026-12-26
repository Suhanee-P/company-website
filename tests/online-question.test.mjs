import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {copyPreview} from '../src/lib/draftLinks.ts';
import {site} from '../src/data/site.ts';
import {revisions} from '../src/data/revisions.ts';
import {contactAction,topics} from '../src/lib/contactActions.ts';

const read=path=>readFileSync('dist'+(path==='/'?'/index':path)+'.html','utf8');
const copy=new Map([['/contact','Send a question online'],['/hi','ऑनलाइन सवाल पूछें'],['/gu','ઑનલાઇન પ્રશ્ન પૂછો']]);

test('external form is a fixed, unfilled respondent link on the three contact surfaces',()=>{
 const target=new URL(site.questionForm);
 assert.equal(target.origin,'https://forms.zohopublic.in');
 assert.match(target.pathname,/^\/[a-z0-9]+\/form\/AskAresynTechnologies\/formperma\/[A-Za-z0-9_-]+$/);
 assert.equal(target.href,target.origin+target.pathname);
 for(const path of Object.keys(revisions)){
  const html=read(path);
  const tags=[...html.matchAll(/<a\b[^>]+data-contact-action="online_form"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(tags.length,copy.has(path)?1:0,path);
  assert.equal(html.split(site.questionForm).length,copy.has(path)?2:1,path);
  assert.doesNotMatch(html,/<(?:script|link|iframe|form)[^>]*(?:src|href|action)="https:\/\/forms\.zoho/i);
  assert.doesNotMatch(html,/forms\.zoho\.in\/|AskAresynTechnologies_Report|notifications@zohoforms|Internal Aresyn enquiry test/i);
  if(!tags.length)continue;
  const link=tags[0][0];
  assert.ok(link.includes('href="'+site.questionForm+'"'),path);
  for(const str of ['target="_blank"','rel="noopener noreferrer nofollow"','referrerpolicy="no-referrer"','id="online-question"',copy.get(path),'Zoho Forms'])assert.ok(link.includes(str),path+' '+str);
 }
});
test('unavailable online form surfaces are never logged and the form receives no draft parameters',()=>{
 for(const topic of topics){
  const result=contactAction('online_form',topic);
  assert.deepEqual(result,['contact','gu','hi'].includes(topic)?{step:'online_form',topic}:null,topic);
 }
 const src=readFileSync('src/pages/contact.astro','utf8');
 assert.doesNotMatch(src,/questionForm|fetch\(|\.submit\(|\.sendBeacon\(|localStorage|sessionStorage/);
 assert.match(src,/preview\.textContent\.length>1500/);
 assert.ok(read('/contact').indexOf('id="online-question"')<read('/contact').indexOf('id="composer"'));
 assert.match(read('/contact'),/id="draft-help" hidden/);
 assert.match(read('/privacy'),/form opens blank/);
 assert.match(read('/privacy'),/Zoho receives and stores/);
 assert.match(read('/contact'),/<pre id="draft" tabindex="-1"/);
});

test('copying a draft preserves all scripts and handles disabled or denied clipboard access locally',async()=>{
 const body='Warehouse stock · સ્ટોક · स्टॉक · 🚚';
 const preview={textContent:body},state={textContent:''};
 let selections=0,written;
 const denied=()=>{selections++};
 await copyPreview(preview,state,'Done',denied,async t=>{written=t});
 assert.equal(written,body);
 assert.equal(state.textContent,'Done');
 state.textContent='';
 for(const write of [()=>{throw new Error('No clipboard')},async()=>{throw new Error('Blocked')}]){
  await copyPreview(preview,state,'Done',denied,write);
 }
 assert.equal(state.textContent,'');
 assert.equal(selections,2);
 for(const fail of [true,false]){
  preview.textContent=body;
  await copyPreview(preview,state,'Done',denied,async()=>{
   preview.textContent='edited';
   if(fail)throw new Error('permission denied');
  });
 }
 assert.equal(state.textContent,'');
 assert.equal(selections,2);
});
