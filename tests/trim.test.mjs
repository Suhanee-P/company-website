import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {area, exampleTrim, emptyTrim, solveTrim, trimText, share} from '../src/lib/trim.ts';
const run=(changes={})=>{
 const r=solveTrim({...exampleTrim,...changes});
 assert.equal(r.error,undefined);
 for(const [p,cap] of [[r.separate,1],[r.together,r.specs.mix]]){
  const s=r.specs;
  let units=0,loss=0;
  const total=s.jobs.map(()=>0);
  for(const row of p.patterns){
    assert.equal(row.repeats%s.block,0);
    assert.ok(row.repeats>0&&row.used<=r.usable&&row.used>0);
    const across=row.counts.reduce((n,q)=>n+q,0);
    assert.ok(across>0&&across<=s.lanes);
    assert.ok(row.counts.filter(Boolean).length<=cap);
    assert.equal(row.used,row.counts.reduce((n,q,i)=>n+s.jobs[i].width*q,0));
    row.counts.forEach((n,i)=>{total[i]+=n*row.repeats});
    units+=row.repeats;
    loss+=(s.reel-row.used)*s.cutoff*row.repeats;
  }
  assert.deepEqual(total,s.jobs.map(j=>j.qty));
  assert.equal(p.repeats,units);
  assert.equal(p.trim,loss);
  assert.equal(p.gross,p.trim+r.net);
  assert.ok(Number.isSafeInteger(p.gross));
 }
 assert.ok(r.difference>=0);
 assert.equal(r.difference,r.separate.trim-r.together.trim);
 return r;
};
test('worked example conserves the board and shows the layout trade-off',()=>{
 const r=run();
 assert.equal(r.net,3318000000);
 assert.deepEqual([r.separate.repeats,r.together.repeats,r.separate.patterns.length,r.together.patterns.length],[2200,2000,4,5]);
 assert.equal(area(r.separate.trim),'642 m²');
 assert.equal(area(r.together.trim),'282 m²');
 assert.equal(share(r.together),'7.8%');
 assert.equal(area(r.difference),'360 m²');
 const text=trimText(r,'Fictional example');
 assert.match(text,/Fictional example/);
 assert.match(text,/900 repeats of 1 × A \(740 mm\) \+ 2 × B \(505 mm\) · 50 mm unused/);
 assert.match(text,/2,000 repeats · 3,600 m² gross/);
 assert.match(text,/cannot control a machine/);
});
test('two exact quantities share the reel with the full margins intact',()=>{
 const x={reel:'1700',edge:'10',cutoff:'850',block:'1',widthA:'950',qtyA:'20',widthB:'730',qtyB:'20',widthC:'',qtyC:''};
 const r=run(x);
 assert.deepEqual(r.together.patterns,[{counts:[1,1],used:1680,repeats:20}]);
 assert.equal(area(r.together.trim),'0.34 m²');
 assert.equal(area(r.difference),'14.45 m²');
 assert.equal(run({...x,edge:'11'}).difference,0);
 assert.equal(run({...x,mix:'1'}).difference,0);
 assert.equal(run({...x,lanes:'1'}).difference,0);
 assert.equal(run({...x,reel:'1680',edge:'0'}).together.trim,0);
 assert.equal(run({...x,widthB:'728',qtyB:'19'}).together.repeats,20);
});
test('guards unit limits, impossible fits, partial entries and incomplete repeat blocks',()=>{
 assert.equal(solveTrim(emptyTrim).field,'reel');
 for(const [field,value,expected=field] of [
   ['reel','10001'],['reel','0'],['reel','-2'],['reel','1,800'],['reel','1e3'],['reel','1.2'],
   ['edge','900'],['edge','-1'],['edge',''],['cutoff','0'],['cutoff','10001'],['cutoff','10a'],
   ['block','0'],['block','1001'],['block','23'],['block','10'],['lanes','7'],['mix','0'],['mix','4'],
   ['qtyA','1801','block'],['qtyB','60001'],['qtyA','0'],['widthC',''],['qtyC',''],['widthB','1771'],
   ['widthA','0'],['widthB','+20'],['qtyC','-300']
 ]){
   const r=solveTrim({...exampleTrim,[field]:value});
   assert.equal(r.field,expected,field+' '+value);
   assert.ok(r.error&&!r.together);
 }
});
test('a small partition oracle agrees on block count and mixed-block ties',()=>{
 // Independent exhaustive set partitions of individual lane assignments.
 // No pattern inventory, numeric score encoding or dynamic programming.
 function brute(s){
   const pieces=s.jobs.flatMap(j=>Array(j.qty/s.block).fill(j)),bins=[];
   let best=Infinity,ties=Infinity;
   function place(i){
     if(bins.length>best)return;
     if(i===pieces.length){
       const mixed=bins.filter(b=>new Set(b).size>1).length;
       if(bins.length<best||mixed<ties){best=bins.length;ties=mixed}
       return;
     }
     const here=pieces[i];
     for(const bin of bins){
       if(bin.length===s.lanes||new Set([...bin,here]).size>s.mix)continue;
       if(bin.reduce((w,j)=>w+j.width,here.width)>s.reel-2*s.edge)continue;
       bin.push(here);place(i+1);bin.pop();
     }
     bins.push([here]);place(i+1);bins.pop();
   }
   place(0);return [best,ties];
 }
 let count=0;
 for(const [widthA,widthB,widthC] of [['5','4','1'],['3','3','4'],['6','2','2'],['8','7','6'],['7','5','']]){
  for(const lanes of ['2','3','4'])for(const mix of ['1','2','3']){
   for(const qtyA of ['10','20','30'])for(const qtyB of ['10','20','30']){
    const r=run({reel:'12',edge:'1',block:'10',qtyA,qtyB,qtyC:widthC?'20':'',widthA,widthB,widthC,mix,lanes});
    const p=r.together;
    const shared=p.patterns.filter(x=>x.counts.filter(Boolean).length>1).reduce((n,x)=>n+x.repeats,0);
    assert.deepEqual([p.repeats/10,shared/10],brute(r.specs));
    count++;
   }
  }
 }
 assert.equal(count,405);
});
test('largest state space works and small offcuts remain visible',()=>{
 const max={qtyA:'60000',qtyB:'60000',qtyC:'60000',block:'1000',reel:'10000',cutoff:'10000',mix:'3',lanes:'6'};
 assert.equal(run(max).together.repeats,30000);
 assert.equal(run({...max,widthA:'9900',widthB:'9800',widthC:'9600'}).together.gross,18000000000000);
 assert.equal(area(1),'0.000001 m²');
 assert.equal(share({trim:1,gross:10000}),'<0.1%');
 assert.equal(share({trim:9999,gross:10000}),'>99.9%');
});
test('planner has a readable worked example, local-only fields and a fixed contact path',()=>{
 const html=readFileSync('dist/tools/trim-planner.html','utf8');
 const js=readFileSync('src/lib/trim-view.ts','utf8');
 assert.match(html,/1,750 mm/);
 assert.match(html,/5 m²/);
 assert.match(html,/href="\/talk\/whatsapp\/trim"/);
 assert.doesNotMatch(html,/<form\b/);
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|sendBeacon|location\./);
 assert.match(readFileSync('wrangler.jsonc','utf8'),/\/tools\/trim-planner/);
 assert.match(readFileSync('dist/llms.txt','utf8'),/\/tools\/trim-planner/);
});
