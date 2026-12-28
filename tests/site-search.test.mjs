import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {directory,searchPages} from '../src/lib/siteSearch.ts';
import {names,searchLink} from '../src/data/searchLanguages.ts';
import {revisions} from '../src/data/revisions.ts';
const page=path=>readFileSync('dist'+(path==='/'?'/index':path)+'.html','utf8');
test('every public page is reachable by its search title, with a valid fragment where useful',()=>{
 const pages=Object.keys(revisions).sort();
 assert.deepEqual(directory.map(([,dest])=>dest.split('#')[0]).sort(),pages);
 for(const [title,href]of directory){
   const [path,id]=href.split('#'),html=page(path);
   assert.equal(searchPages(title)[0]?.[1],href,title);
   if(id)assert.ok(html.includes('id="'+id+'"'),href);
   assert.equal(html.split('id="directory"').length,2,path);
   assert.equal(html.split('id="site-query"').length,2,path);
   assert.ok(html.includes('autocomplete="off"'));
   assert.match(html,/<button[^>]*class="find-page"[^>]*hidden/);
 }
});
test('business language leads to an exact example or service',()=>{
 for(const [q,p]of [
  ['compare online shop warehouse stock to stop overselling inventory','/guides/inventory-stock-sync#stock-check'],['stock doesn’t match','/guides/inventory-stock-sync#stock-check'],['shop limit','/guides/inventory-stock-sync#stock-check'],['marketplace allocation','/guides/inventory-stock-sync#stock-check'],['shop stock mismatch','/guides/inventory-stock-sync#stock-check'],
  ['proof of delivery','/tools/match-records'],['consignment POD','/tools/match-records'],['ડિલિવરીનો પુરાવો','/tools/match-records'],['डिलीवरी रसीद','/tools/match-records'],
  ['CRM lost leads','/guides/website-enquiries-to-crm#route-test'],['PDF orders','/tools/order-reader'],
  ['part time','/freelance'],['hire a developer','/freelance'],['freelancer','/freelance'],
  ['Tally ERP','/services/erp-api-integration#replay'],['waste paper rolls','/tools/trim-planner'],
  ['restore a backup','/guides/test-a-backup-restore'],['write a project brief','/tools/software-brief'],
  ['build a website','/services/custom-web-applications'],['website','/services/custom-web-applications'],
  ['software','/services'],['it','/services'],['my IT support','/services/cloud-it-support'],
  ['email','/contact'],['request a quote','/contact'],['get in touch','/contact'],['call Hardik','/contact'],
  ['संपर्क','/contact'],['हिन्दी','/hi'],['स्टॉक','/guides/inventory-stock-sync#stock-check'],
  ['મોબાઇલ ઍપ','/services/mobile-app-development'],['સંપર્ક','/contact'],['ગુજરાતી','/gu'],['ફ્રીલાન્સ','/freelance'],
  ['ऑर्डर','/tools/order-reader'],['ઓર્ડર','/tools/order-reader']
 ])assert.equal(searchPages(q)[0]?.[1],p,q);
});
test('each supported language finds all pages with its own names and verified destinations',()=>{
 assert.deepEqual(Object.keys(names).sort(),Object.keys(revisions).sort());
 for(const lang of ['hi','gu']){
  const current=page('/'+lang);
  assert.match(current,new RegExp('id="search-links" lang="'+lang+'"'));
  assert.doesNotMatch(current,/स्क्रीन|સ્ક્રીન/);
  assert.ok(current.includes(lang==='hi'?'उदाहरण और विवरण देखें':'ઉદાહરણ અને વિગતો જુઓ'));
  const labels=new Set();
  let sections=0;
  for(const [title,url] of directory){
   const native=searchLink(title,url,lang);
   const expected=lang==='hi'?/[\u0900-\u097F]/u:/[\u0a80-\u0aff]/u;
   assert.match(native.name,expected);
   assert.match(native.type,expected);
   assert.equal(searchPages(native.name)[0]?.[1],url,native.name);
   labels.add(native.name);
   if(native.href.startsWith('#')){
    sections++;
    assert.equal(native.hreflang,lang);
    assert.ok(current.includes('id="'+native.href.slice(1)+'"'),native.href);
   }else{
    assert.equal(native.href,url);
    assert.equal(native.hreflang,url==='/hi'?'hi':url==='/gu'?'gu':'en');
   }
   const english=searchLink(title,url,'en');
   assert.deepEqual([english.name,english.href],[title,url]);
  }
  assert.equal(labels.size,directory.length);
  assert.equal(sections,9);
 }
});
test('local developer, software and contact questions lead to relevant examples',()=>{
 for(const [q,expected]of [
   ['माल का हिसाब','/tools/material-stock'],['માલનો હિસાબ','/tools/material-stock'],
   ['गत्ते की कटाई','/tools/trim-planner'],['કાર્ટન દીઠ નંગ','/tools/case-packs'],
   ['फ़ोन नंबर','/contact'],['ઈમેઇલ','/contact'],['ईमेल','/contact'],['जुड़ें','/contact'],
   ['લીડ','/guides/website-enquiries-to-crm#route-test'],['जर्मन','/tools/field-notes'],
   ['वेबसाइट बनवानी है','/services/custom-web-applications'],['મારે વેબસાઇટ બનાવવી છે','/services/custom-web-applications'],
   ['सॉफ़्टवेयर','/services'],['સૉફ્ટવેર','/services'],['પાર્ટ ટાઇમ','/freelance'],
   ['app development company near Anand Gujarat','/services/mobile-app-development'],
   ['What does it cost?','/contact'],['How much do you charge?','/contact'],
   ['Who is an ERP implementation partner?','/services/erp-api-integration#replay'],
   ['contact form','/contact'],['ask a question','/contact'],['online form','/contact'],['send a question','/contact'],
   ['સંપર્ક ફોર્મ','/contact'],['सवाल पूछें','/contact'],
   ['Zoho Forms','/contact'],['ask without an app','/contact'],['website forms CRM','/guides/website-enquiries-to-crm#route-test'],
   ['sample work','/resources'],['freelance developer','/freelance'],['work samples','/resources'],
   ['website fix','/services/cloud-it-support']
 ])assert.equal(searchPages(q)[0]?.[1],expected,q);
});
test('unknown terms, long strings and punctuation cannot turn into links or transmitted text',()=>{
 assert.equal(searchPages('    ').length,6);
 assert.deepEqual(searchPages('zzzxy987'),[]);
 assert.deepEqual(searchPages('!@#$%'),[]);
 for(const q of ['https://example.invalid/send?name=private','</script><script>stock</script>', 'stock '.repeat(400),'એ'.repeat(800),'\ud845','%3E...']){
   const hits=searchPages(q);
   assert.ok(hits.length<=6&&hits.every(e=>directory.includes(e)));
 }
 const js=readFileSync('src/lib/search-view.ts','utf8');
 assert.doesNotMatch(js,/\.innerHTML|fetch\(|\.location|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|WebSocket|indexedDB|console\./);
 assert.match(js,/\.showModal\(\)/);
 assert.match(js,/addEventListener\('close'/);
 assert.match(page('/privacy'),/search text/);
});
