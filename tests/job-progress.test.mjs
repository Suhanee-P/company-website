import test from 'node:test';
import assert from 'node:assert/strict';
import {planHeader,movementHeader,readDay,viewDay,cleanMove,clock,minutes,elapsed,handover,movementFile} from '../pilot/job-progress/model.mjs';
import {demoPlan,demoRows} from '../pilot/job-progress/sample.mjs';
import {renderApp} from '../pilot/job-progress/build.mjs';
const plan=planHeader+'\nA,10,10:00,11:00,12:00';
const movements=(...rows)=>[movementHeader,...rows].join('\n');
const make='09:10,A,M-01,MAKE,10',pass='09:20,A,M-02,PASS,10',pack='09:30,A,M-03,PACK,10';
const day=readDay(demoPlan,demoRows);
const extended=(...rows)=>readDay(demoPlan,[demoRows,...rows].join('\n'));

test('work orders separate held and ready pieces across the whole shift',()=>{
 const r=viewDay(day,840);
 assert.equal(r.planned,308);
 assert.deepEqual(r.sum,{waiting:0,review:55,held:12,ready:58,packed:183});
 assert.equal(r.late,1);
 assert.equal(r.completed,1);
 assert.equal(r.later,0);
 const j=r.jobs[0];
 assert.equal(j.job,'WO-204');
 assert.deepEqual(j.queue,{waiting:0,review:0,held:12,ready:18,packed:90});
 assert.deepEqual(j.steps.map(x=>x.actual),[120,108,90]);
 assert.equal(j.missed.name,'Passed inspection');
 assert.equal(j.steps[0].reached,645);
 assert.equal(j.missed.by,780);
 assert.equal(j.pending,30);
 assert.equal(r.jobs[2].pending,0);
 assert.equal(viewDay(day,960).late,3);
});
test('review clocks include the selected minute and keep the rest out of the handover',()=>{
 const r=viewDay(day,600);
 assert.deepEqual(r.sum,{waiting:190,review:118,held:0,ready:0,packed:0});
 assert.equal(r.later,15);
 assert.equal(r.late,0);
 const before=viewDay(day,579);
 assert.equal(before.sum.review,48);
 assert.equal(viewDay(day,580).sum.review,118);
 assert.equal(viewDay(day,780).jobs[0].status,'Due now');
 assert.equal(viewDay(day,781).jobs[0].status,'Past target');
 const out=handover(r,true);
 assert.match(out,/Fictional shift/);
 assert.match(out,/Later movements outside this view 15/);
 assert.doesNotMatch(out,/A02|A07|D01/);
 assert.doesNotMatch(handover(viewDay(day,1439),false),/Fictional/);
});
test('held pieces require release and a late stage stays late after the rest is packed',()=>{
 assert.throws(()=>extended('14:00,WO-204,P1,PACK,30'),/To pack has 18/);
 const patched=extended('14:00,WO-204,P1,PACK,18','14:15,WO-204,R1,RELEASE,12','15:00,WO-204,P2,PACK,12');
 const waiting=viewDay(patched,840).jobs[0];
 assert.equal(waiting.pending,12);
 assert.equal(waiting.queue.held,12);
 const done=viewDay(patched,900).jobs[0];
 assert.equal(done.status,'Packed');
 assert.equal(done.missed,undefined);
 assert.deepEqual(done.previousLate.map(x=>x.name),['Passed inspection']);
 assert.deepEqual(done.done,[645,855,900]);
 assert.equal(done.steps[2].late,false);
 assert.match(handover(viewDay(patched,900),true),/completed 14:15 after target/);
});
test('no negative stock across any transition including overproduction and future lines',()=>{
 for(const row of ['09:00,A,X,MAKE,11','09:00,A,X,HOLD,1','23:59,A,X,PACK,1','09:00,A,X,RELEASE,1','09:00,A,X,PASS,1']){
  assert.throws(()=>readDay(plan,movements(row)),/line 2 .* has /);
 }
 assert.throws(()=>readDay(plan,movements(make,'09:15,A,H,HOLD,1',pass)),/To inspect has 9/);
 assert.throws(()=>readDay(plan,movements(make,'09:15,A,H,HOLD,1','09:16,A,R,RELEASE,2')),/Quality hold has 1/);
 assert.throws(()=>readDay(plan,movements(make,pass,pack,'23:59,A,T,PACK,1')),/23:59/);
});
test('time sorting is stable, ties use source order, duplicate detection is per job',()=>{
 const shuffled=readDay(plan,movements(pack,pass,make,'9:10,A,M-01,make,010'));
 assert.equal(shuffled.entries.length,3);
 assert.equal(shuffled.repeats.length,1);
 assert.equal(viewDay(shuffled,549).repeats.length,0);
 assert.equal(viewDay(shuffled,550).repeats.length,1);
 assert.equal(viewDay(shuffled,570).sum.packed,10);
 const tied=pass.replace('09:20','09:10');
 assert.throws(()=>readDay(plan,movements(tied,make)),/line 2/);
 assert.equal(viewDay(readDay(plan,movements(make,tied)),550).sum.ready,10);
 const two=readDay(plan+'\nB,10,11:00,12:00,13:00',movements(make,make.replace(',A,',',B,')));
 assert.equal(two.entries.length,2);
 for(const changed of ['09:11,A,M-01,MAKE,10','09:10,A,M-01,MAKE,1','09:10,A,M-01,HOLD,10']){
  assert.throws(()=>readDay(plan,movements(make,changed)),/line 3 conflicts with line 2/);
 }
});
test('simple table input and canonical CSV output preserve codes and source order',()=>{
 const tabs=movements(pack,pass,'',make,make).replaceAll(',','\t').replaceAll('\n','\r\n');
 const a=readDay('\uFEFF\n'+plan,tabs),out=movementFile(a);
 assert.equal(out,[movementHeader,pack,pass,make,make,''].join('\r\n'));
 const b=readDay(plan,out);
 assert.deepEqual(viewDay(a,600).sum,viewDay(b,600).sum);
 assert.equal(b.repeats.length,1);
 const move={time:' 8:16 ',job:'00',ref:'01-p_0.2',step:'maKe',pieces:' 03 '};
 assert.equal(cleanMove(move),'08:16,00,01-p_0.2,MAKE,3');
 for(const [field,value] of [['step','SPLIT'],['ref','@cmd'],['ref','-1'],['job','+123'],['ref','\nTOKEN'],['job','=1'],['step','PASS\t2'],['step','MAKE,3'],['pieces','1e5'],['time','24:00']]){
  assert.throws(()=>cleanMove({...move,[field]:value}));
 }
 assert.throws(()=>cleanMove(null));
});
test('bad headers, unsupported fields and ambiguous quantities fail explicitly',()=>{
 for(const p of [planHeader,plan+'\nA,5,12:00,12:00,12:00',plan.replace('10:00','13:00'),plan.replace('12:00','00:01'),plan.replace('job,pieces','pieces,job'),plan.replace('\nA,','\nA\t'),plan.replace('A,','<svg>,')]){
  assert.throws(()=>readDay(p,movements()));
 }
 for(const rows of ['',movementHeader.replace('job,ref','ref,job'),movements('9:10,A,abc,constructor,1'),movements(make.replace(',A,',',B,')),movements(make.replaceAll(',','\t')),movements(make.replace('A','"A"')),movements(make.replace('M-01','a'.repeat(25))),movements(make.replace('MAKE',''))]){
  assert.throws(()=>readDay(plan,rows));
 }
 for(const n of ['','-4','0','0.4','1,000','1e2','+3','1000001','NaN','०']){
  assert.throws(()=>readDay(plan,movements('11:20,A,X,MAKE,'+n)));
 }
 assert.throws(()=>readDay(plan,'\n'.repeat(65001)),/65,000/);
 assert.throws(()=>readDay(plan,movements(...Array(501).fill(make))),/500/);
 const many=[planHeader,...Array.from({length:31},(_,i)=>i+',1,10:00,11:00,12:00')].join('\n');
 assert.throws(()=>readDay(many,movements()),/30 rows/);
});
test('same-day minute boundaries including midnight and exact targets',()=>{
 assert.equal(elapsed(60),'1h');
 assert.equal(elapsed(0),'0m');
 assert.equal(elapsed(73),'1h 13m');
 for(const bad of ['23:60','24:00','09:6','9:05 am','3','25:00',0,null])assert.throws(()=>minutes(bad));
 for(const n of [0,1,60,112,599,600,1439])assert.equal(minutes(clock(n)),n);
 for(const n of [1440,-1,1.45,'9'])assert.throws(()=>viewDay(day,n));
 const all=readDay(plan.replace(/\d\d:00/g,'00:00'),movements(make,pass,pack).replace(/09:\d\d/g,'00:00'));
 const r=viewDay(all,0);
 assert.equal(r.completed,1);
 assert.deepEqual(r.jobs[0].done,[0,0,0]);
 assert.match(handover(r,true),/completed 00:00 on time/);
});
test('individual piece histories balance for every review minute, including repeated scans',()=>{
 // Each piece follows its own predefined path. Derive the expected state by
 // checking that piece's times directly, independently of aggregate queues.
 const pieces=Array.from({length:80},(_,i)=>{
  const makeAt=170+(i*73)%471,checkAt=makeAt+5+(i*7)%50,held=i%4===0;
  const readyAt=held?checkAt+60+(i*57)%172:checkAt;
  return {makeAt,checkAt,held,readyAt,packAt:readyAt+25+(i*47)%73};
 });
 const raw=[];
 for(const [i,p] of pieces.entries()){
  const row=(t,step)=>clock(t)+',G,'+step+'-'+i+','+step+',1';
  raw.push(row(p.makeAt,'MAKE'),row(p.checkAt,p.held?'HOLD':'PASS'));
  if(p.held)raw.push(row(p.readyAt,'RELEASE'));
  if(i%7===0)raw.push(row(p.makeAt,'MAKE'));
  raw.push(row(p.packAt,'PACK'));
 }
 const batch=readDay(planHeader+'\nG,80,12:00,15:00,16:00',movements(...raw.reverse()));
 for(let t=0;t<1440;t++){
  const expected={waiting:0,review:0,held:0,ready:0,packed:0};
  for(const p of pieces)expected[t<p.makeAt?'waiting':t<p.checkAt?'review':t<p.readyAt?'held':t<p.packAt?'ready':'packed']++;
  const r=viewDay(batch,t);
  assert.deepEqual(r.sum,expected);
  assert.equal(Object.values(r.sum).reduce((s,n)=>s+n,0),80);
  assert.deepEqual(r.jobs[0].steps.map(s=>s.actual),[80-expected.waiting,expected.packed+expected.ready,expected.packed]);
 }
});
test('built file has no remote resources, submission endpoints or device storage',async()=>{
 const html=await renderApp();
 assert.match(html,/default-src 'none'/);
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/form-action 'none'/);
 assert.doesNotMatch(html,/APP_JS|APP_STYLES|<script[^>]+src|<form\b|\b(?:localStorage|sessionStorage|fetch|XMLHttpRequest|WebSocket|indexedDB|innerHTML)\b|https?:\/\//);
 assert.equal(html.match(/<script>/g).length,1);
 assert.equal(html.match(/<\/script>/g).length,1);
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.match(html,/WO-204/);
 assert.ok(Buffer.byteLength(html)<50000);
});
