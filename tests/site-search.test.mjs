import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {directory,searchPages} from '../src/lib/siteSearch.ts';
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
  ['stock doesn’t match','/guides/inventory-stock-sync#stock-check'],['shop stock mismatch','/guides/inventory-stock-sync#stock-check'],
  ['CRM lost leads','/guides/website-enquiries-to-crm#route-test'],['PDF orders','/tools/order-reader'],
  ['find a supplier','/services/india-sourcing'],['EU buyers','/services/eu-buyer-research'],
  ['Tally ERP','/services/erp-api-integration#replay'],['waste paper rolls','/tools/trim-planner'],
  ['restore a backup','/guides/test-a-backup-restore'],['write a project brief','/tools/software-brief'],
  ['build a website','/services/custom-web-applications'],['website','/services/custom-web-applications'],
  ['software','/services'],['it','/services'],['my IT support','/services/cloud-it-support'],
  ['email','/contact'],['request a quote','/contact'],['get in touch','/contact'],['call Hardik','/contact'],
  ['संपर्क','/contact'],['हिन्दी','/hi'],['स्टॉक','/guides/inventory-stock-sync#stock-check'],
  ['મોબાઇલ ઍપ','/services/mobile-app-development'],['સંપર્ક','/contact'],['ગુજરાતી','/gu'],['કાપડ','/research'],
  ['ऑर्डर','/tools/order-reader'],['ઓર્ડર','/tools/order-reader']
 ])assert.equal(searchPages(q)[0]?.[1],p,q);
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
