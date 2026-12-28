import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addPublicTool} from '../src/lib/browserTools.ts';
import {findAresyn} from '../src/lib/assistantSearch.ts';
import {directory} from '../src/lib/siteSearch.ts';
import {site} from '../src/data/site.ts';

test('browser assistant search is limited to the same curated links as site search',async()=>{
 for(const [title,path] of directory){
   const {matches}=await findAresyn.execute({query:title});
   assert.deepEqual(matches[0],{title,url:site.url+path});
   assert.ok(matches.length<=5);
   for(const hit of matches){
     assert.ok(directory.some(([name,dest])=>hit.title===name&&hit.url===site.url+dest));
     assert.ok(!/[?]/.test(hit.url));
   }
 }
 for(const [query,path] of [['contact','/contact'],['corpus','/guides/financial-document-corpus'],['સંપર્ક','/contact'],['सटीकता','/guides/hybrid-search-precision']])
   assert.equal((await findAresyn.execute({query})).matches[0].url,site.url+path,query);
 const probe='corpus https://example.invalid/?name=keep_private';
 assert.ok(!JSON.stringify(await findAresyn.execute({query:probe})).includes('keep_private'));
 assert.deepEqual(await findAresyn.execute({query:'zzzzzzxwx'}),{matches:[]});
 for(const value of [null,2,{},[],{query:' '},{query:123},{query:['email']},{query:'c'.repeat(121)},{query:'email',from:'draft'},Object.create({query:'test'})]){
    const response=await findAresyn.execute(value);
    assert.ok(response.error);
    assert.deepEqual(response.matches,[]);
 }
});

const page=()=>{
 const win=Object.assign(new EventTarget(),{isSecureContext:true});
 win.top=win;
 return win;
};
test('optional web tools only run in top-level secure contexts and stop on pagehide',async()=>{
 const saved=[];
 const doc={modelContext:{registerTool:(tool,opts)=>saved.push({tool,opts})}};
 const win=page();
 addPublicTool(findAresyn,doc,Object.assign(page(),{top:{}}));
 addPublicTool(findAresyn,doc,Object.assign(page(),{isSecureContext:false}));
 addPublicTool(findAresyn,{},win);
 addPublicTool(findAresyn,{get modelContext(){throw Error('unavailable')}},win);
 assert.equal(saved.length,0);
 addPublicTool(findAresyn,doc,win);
 assert.equal(saved.length,1);
 assert.equal(saved[0].opts.signal.aborted,false);
 assert.deepEqual(Object.keys(saved[0].opts),['signal']);
 win.dispatchEvent(new Event('pageshow'));
 assert.equal(saved.length,1);
 win.dispatchEvent(new Event('pagehide'));
 assert.ok(saved[0].opts.signal.aborted);
 const restored=()=>win.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
 restored();restored();
 assert.equal(saved.length,2);
 assert.equal(saved[1].opts.signal.aborted,false);
 for(const failure of [()=>{throw Error('disabled')},()=>Promise.reject(Error('denied'))]){
   let signal;
   const denied={modelContext:{registerTool:(_,opts)=>{signal=opts.signal;return failure()}}};
   addPublicTool(findAresyn,denied,page());
   await Promise.resolve();
   assert.ok(signal.aborted);
 }
});
test('public affordances have no network, storage, visitor data, messaging or navigation access',()=>{
 for(const t of [findAresyn]){
   assert.deepEqual(t.annotations,{readOnlyHint:true});
   assert.equal(t.inputSchema.additionalProperties,false);
   assert.equal(t.outputSchema.additionalProperties,false);
   assert.deepEqual([...t.inputSchema.required].sort(),Object.keys(t.inputSchema.properties).sort());
 }
 for(const name of ['browserTools','assistantSearch']){
  const src=readFileSync('src/lib/'+name+'.ts','utf8');
  assert.doesNotMatch(src,/querySelector|getElement|innerHTML|fetch\(|\.location|\.cookie|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|WebSocket|indexedDB|console\.|postMessage|clipboard|exposedTo|navigator\./);
 }
 assert.match(readFileSync('dist/privacy.html','utf8'),/browser assistant/);
});
