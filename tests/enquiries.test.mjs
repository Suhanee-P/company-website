import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arrivals,evaluateEnquiries,summaryLine,decisionNote} from '../src/lib/enquiries.ts';

const enabled={byReference:true,fallback:true};
test('a new question from an existing contact and a missing owner have separate remedies',()=>{
 for (const byReference of [false,true]) for (const fallback of [false,true]){
   const report=evaluateEnquiries({byReference,fallback});
   const assigned=1+Number(byReference)+Number(fallback);
   assert.deepEqual(report.results.map(r=>r.status),['assigned','repeat',byReference?'assigned':'lost','test',fallback?'assigned':'pending']);
   assert.equal(report.people,2);
   assert.equal(report.requests,3);
   assert.equal(report.repeats,1);
   assert.equal(report.tests,1);
   assert.equal(report.conflicts,0);
   assert.equal(report.assigned,assigned);
   assert.equal(report.assigned+report.missing+report.waiting,report.requests);
   assert.equal(summaryLine(report),assigned+' of 3 enquiries assigned');
 }
});
test('stable reference checks work even if an old delivery arrives last',()=>{
 const [first,repeat,next,test,other]=arrivals;
 for(const batch of [[first,next,other,test,repeat],arrivals.toReversed(),[test,other,next,first,repeat]]){
  const report=evaluateEnquiries(enabled,batch);
  assert.equal(report.assigned,3);
  assert.equal(report.repeats,1);
  assert.deepEqual(report.results.filter(r=>r.status==='assigned').map(r=>r.label).sort(),['Intake team','Integration team','Web team']);
 }
 assert.equal(evaluateEnquiries(enabled,[{...first,test:true},first]).assigned,1);
 assert.equal(evaluateEnquiries(enabled,[first,{...first,source:'Another website'}]).requests,2);
});
test('missing or conflicting references are held for review and do not overwrite the first task',()=>{
 const first=arrivals[0];
 for(const changed of [{person:'Other'},{owner:'Sales'},{request:'Different'}, {source:' '},{reference:''},{person:''},{request:' '}]){
  const report=evaluateEnquiries(enabled,[first,{...first,...changed},first]);
  assert.deepEqual(report.results.map(r=>r.status),['assigned','conflict','repeat']);
  assert.equal(report.conflicts,1);
  assert.equal(report.requests,1);
  assert.equal(report.assigned,1);
 }
 assert.equal(evaluateEnquiries(enabled,[]).requests,0);
});
test('saved test includes both rule choices and the matching five outcomes',()=>{
 const initial=decisionNote({byReference:false,fallback:false});
 const complete=decisionNote(enabled);
 assert.match(initial,/Risky rule/);assert.match(initial,/New request missed/);assert.match(initial,/No owner yet/);
 assert.match(complete,/3 of 3 enquiries assigned/);
 assert.match(complete,/F-32 .* Integration team/);
 assert.match(complete,/F-33 .* Intake team/);
 assert.doesNotMatch(complete,/New request missed|No owner yet|Risky rule/);
 for(const note of [initial,complete]){
   assert.equal(note.split('\n').filter(l=>l.startsWith('Store ·')).length,5);
   assert.match(note,/Fictional example/);assert.match(note,/https:\/\/aresyntechnologies.com\/guides\/website-enquiries-to-crm/);
 }
});
test('CRM guide has a readable starting state, local controls, source links and a relevant next step',()=>{
 const slug='/guides/website-enquiries-to-crm';
 const read=p=>readFileSync('dist'+p+'.html','utf8');
 const guide=read(slug);
 for(const id of ['route-test','route-summary','route-reason','route-ref','route-owner','route-reset','route-save']){
  assert.equal(guide.split('id="'+id+'"').length,2);
 }
 assert.equal(guide.split('data-result=').length,6);
 assert.match(guide,/1 of 3 enquiries assigned/);assert.match(guide,/With both rules on/);
 assert.ok(guide.includes('href="/tools/software-brief?topic=integrations"'));
 assert.ok(guide.includes('href="/contact?topic=integrations"'));
 for(const url of ['developers.google.com/google-ads/webhook/docs/implementation','help.zoho.com/portal/en/kb/crm/troubleshooting/articles/troubleshooting-webforms','knowledge.hubspot.com/forms/set-up-your-form-submission-notifications']){
   assert.ok(guide.includes('href="https://'+url+'"'));
 }
 for(const path of ['/guides','/services/erp-api-integration','/services/custom-web-applications']){
   assert.ok(read(path).includes('href="'+slug+'"'));
 }
 for(const path of ['llms.txt','llms-full.txt','sitemap-0.xml']){
   assert.ok(readFileSync('dist/'+path,'utf8').includes('https://aresyntechnologies.com'+slug));
 }
 const script=readFileSync('src/components/EnquiryCheck.astro','utf8');
 assert.doesNotMatch(script,/fetch\(|localStorage|sessionStorage|sendBeacon/);
});
