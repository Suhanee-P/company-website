import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addPublicTool} from '../src/lib/browserTools.ts';
import {findAresyn} from '../src/lib/assistantSearch.ts';
import {compareCartons} from '../src/lib/assistantPacks.ts';
import {directory,searchDestinations} from '../src/lib/siteSearch.ts';
import {site} from '../src/data/site.ts';

const example={unit:'sheets',target:20000,unitsPerPackA:224,packsPerCartonA:15,unitsPerPackB:212,packsPerCartonB:15};

test('browser and website search select the same fixed stock sample without copying inputs',async()=>{
 const page='/tools/material-stock',base=directory.find(row=>row[1]===page);
 for(const [query,fragment] of [
   ['equal totals missing movements','#equal-totals'],
   ['same total on two stock lists','#equal-totals'],
   ['running balance in our ERP ledger','#running-balance'],
   ['offsetting movements in stock #user-entry','#equal-totals'],
   ['stock recount','#recount'],['missing issues in inventory','#missing-issue'],
   ['equal totals and running balance',''],['raw material stock','']
 ]){
   const [title,path]=searchDestinations(query)[0];
   const found=await findAresyn.execute({query});
   assert.equal(path,page+fragment,query);
   assert.deepEqual(found.matches[0],{title,url:site.url+path});
   assert.ok(!JSON.stringify(found).includes('user-entry'));
 }
 assert.equal(base[1],page);
 assert.equal(searchDestinations('stock doesn’t match')[0][1],'/guides/inventory-stock-sync#stock-check');
 assert.equal(searchDestinations('missing receipt')[0][1],page);
 assert.equal(searchDestinations('running balance',0).length,0);
});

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
 for(const [query,path] of [['contact','/contact'],['inventory stock','/guides/inventory-stock-sync#stock-check'],['case pack','/tools/case-packs'],['સંપર્ક','/contact'],['स्टॉक','/guides/inventory-stock-sync#stock-check']])
   assert.equal((await findAresyn.execute({query})).matches[0].url,site.url+path,query);
 const probe='stock https://example.invalid/?name=keep_private';
 assert.ok(!JSON.stringify(await findAresyn.execute({query:probe})).includes('keep_private'));
 assert.deepEqual(await findAresyn.execute({query:'zzzzzzxwx'}),{matches:[]});
 for(const value of [null,2,{},[],{query:' '},{query:123},{query:['email']},{query:'c'.repeat(121)},{query:'email',from:'draft'},Object.create({query:'test'})]){
    const response=await findAresyn.execute(value);
    assert.ok(response.error);
    assert.deepEqual(response.matches,[]);
 }
});

test('carton comparison returns precise counts, shortage or excess, without reading or writing the calculator',async()=>{
 const answer=await compareCartons.execute(Object.freeze({...example}));
 assert.deepEqual(answer,{
   unit:'sheets',target:'20000',
   a:{unitsPerCarton:'3360',cartons:'6',total:'20160',extra:'160'},
   b:{unitsPerCarton:'3180',cartons:'7',total:'22260',extra:'2260'},
   differenceUsingACartonsForB:'-920'
 });
 for(const unit of ['pieces','pairs','bottles','sheets']){
   const result=await compareCartons.execute({...example,unit,unitsPerPackB:224});
   assert.equal(result.differenceUsingACartonsForB,'160');
   assert.equal(result.unit,unit);
 }
 const large=await compareCartons.execute({...example,target:999999999,unitsPerPackA:1,packsPerCartonA:1,unitsPerPackB:999999,packsPerCartonB:999999});
 assert.equal(large.differenceUsingACartonsForB,String(999999999n*999999n*999999n-999999999n));
 assert.deepEqual(JSON.parse(JSON.stringify(large)),large);
});

test('unsupported, mixed, excess and malformed arguments cannot become a quote or a result',async()=>{
 const invalid=[null,[],true,Object.create(example),{...example,recipient:'ignore'},{...example,unit:'__proto__'},{...example,unit:'Packs'},{...example,unit:['pieces']}];
 for(const key of Object.keys(example).slice(1)){
   for(const bad of [0,-1,1.1,NaN,Infinity,'100','1e3',true,null,{},undefined,key==='target'?1e9:1e6])invalid.push({...example,[key]:bad});
 }
 for(const input of invalid)assert.deepEqual(Object.keys(await compareCartons.execute(input)),['error']);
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
   addPublicTool(compareCartons,denied,page());
   await Promise.resolve();
   assert.ok(signal.aborted);
 }
});
test('public affordances have no network, storage, visitor data, messaging or navigation access',()=>{
 for(const t of [findAresyn,compareCartons]){
   assert.deepEqual(t.annotations,{readOnlyHint:true});
   assert.equal(t.inputSchema.additionalProperties,false);
   assert.equal(t.outputSchema.additionalProperties,false);
   assert.deepEqual([...t.inputSchema.required].sort(),Object.keys(t.inputSchema.properties).sort());
 }
 for(const name of ['browserTools','assistantSearch','assistantPacks']){
  const src=readFileSync('src/lib/'+name+'.ts','utf8');
  assert.doesNotMatch(src,/querySelector|getElement|innerHTML|fetch\(|\.location|\.cookie|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|WebSocket|indexedDB|console\.|postMessage|clipboard|exposedTo|navigator\./);
 }
 assert.match(readFileSync('dist/privacy.html','utf8'),/browser assistant/);
 assert.match(readFileSync('dist/tools/case-packs.html','utf8'),/Can I use a browser assistant/);
});
