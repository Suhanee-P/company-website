import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {guides} from '../src/data/guides.ts';
import {searchPages} from '../src/lib/siteSearch.ts';
const read=route=>readFileSync('dist'+route,'utf8');
const all=guides.filter(g=>g.graphic);
const published=['/index.html','/guides.html','/llms.txt','/llms-full.txt','/sitemap-0.xml'];
test('specialist examples are linked to the right service and readable without a script',()=>{
 assert.equal(all.length,3);
 for(const g of all){
   const path='/guides/'+g.slug;
   const service=g.topic==='ai'?'/services/ai-solutions':'/services/data-analytics';
   for(const p of [...published,service+'.html'])assert.ok(read(p).includes(path),p+' misses '+path);
   const html=read(path+'.html');
   assert.equal(read('/guides.html').split('href="'+path+'"').length,2);
   assert.ok(html.includes('href="'+service+'"'));
   assert.ok(html.includes(g.prompt.heading));
   assert.ok(html.includes('href="/contact?topic='+g.topic));
   assert.ok(html.includes('<figcaption'));
   assert.ok(html.includes('prefers-reduced-motion')||html.includes('stylesheet'));
   assert.ok(g.sources.length>=2);
   for(const [,url] of g.sources)assert.ok(url.startsWith('https://')&&html.includes(url));
   assert.ok(g.sections.length>=4);
   for(const [h,...p] of g.sections){
     assert.ok(html.includes('>'+h+'<'));
     assert.ok(read('/llms-full.txt').includes(p[0]));
   }
 }
});
test('narrow troubleshooting questions and broad hiring terms lead to different pages',()=>{
 for(const [query,path] of [
   ['test RAG citations','/guides/test-rag-search'],
   ['point in time filings','/guides/financial-data-pipelines'],
   ['silent SIP call','/guides/livekit-sip-voice-agent'],
   ['voice agent developer','/services/ai-solutions'],
   ['XBRL','/services/data-analytics'],
   ['AWS Lambda upgrade','/services/cloud-it-support'],
   ['TypeScript Lambda','/services/cloud-it-support'],
   ['React Native','/services/mobile-app-development']
 ])assert.equal(searchPages(query)[0]?.[1],path,query);
});
test('site copy omits private application figures and references to removed controls',()=>{
 const pages=[...published,...guides.map(g=>'/guides/'+g.slug+'.html')];
 for(const p of pages)assert.doesNotMatch(read(p),/30\s*TB\+?|38,?000\+ companies|88\.6M|nDCG@10|12M\+ filings|playpower|neuroux|prajapati|try the numbers below|set the example shop|the example above combines|enter zero if the allocation/i,p);
});
