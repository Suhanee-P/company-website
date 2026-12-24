import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {examples,reconcile,canApprove,reviewLog,approvedRows} from '../src/lib/matching.ts';
import {asCsv} from '../src/lib/files.ts';

for(const mode of ['stock','cues']){
 const [a,b]=examples[mode];
 test(mode+' sample keeps conflicting, missing, repeated and unique keys separate',()=>{
  const rows=reconcile(mode,a,b);
  assert.deepEqual(rows.map(r=>r.action),['confirm','correct','fill','hold','hold']);
  assert.equal(rows[3].matches.length,2);
  assert.equal(rows[4].matches.length,0);
  assert.ok(canApprove(rows[0]));
  assert.ok(!canApprove(rows[1]));
  assert.ok(!canApprove(rows[1],rows[1].before));
  assert.ok(canApprove(rows[1],rows[1].proposed));
  assert.ok(!canApprove(rows[3],rows[3].matches[0].ref_id));
  assert.equal(rows[2].before,'');
 });
 test(mode+' exports only an explicit current decision and retains prior values',()=>{
  const rows=reconcile(mode,a,b);
  const picks=new Map();
  const save=()=>approvedRows(mode,rows,picks,true);
  assert.throws(save);
  picks.set(rows[1],'');
  assert.throws(save);
  picks.set(rows[1],rows[1].proposed);
  const [head,row,...extra]=save();
  assert.equal(extra.length,0);
  assert.equal(row[0],'fictional');
  assert.ok(row.includes(rows[1].before)&&row.includes(rows[1].proposed));
  assert.equal(row[head.indexOf('ref_id')],rows[1].matches[0].ref_id);
  assert.ok(!row.includes(rows[0].id));
  const log=reviewLog(mode,rows,picks,true);
  assert.equal(log.items.filter(r=>r.approved).length,1);
  assert.equal(log.groups[log.items[3].group].length,2);
  assert.equal(log.items[4].group,null);
  assert.throws(()=>approvedRows(mode,reconcile(mode,a,b),picks,true));
  picks.set(rows[3],'anything');assert.throws(save);
 });
 test(mode+' duplicate identifiers block both copies and malformed imports fail closed',()=>{
  const row=a.split('\n')[1];
  const repeated=reconcile(mode,a+'\n'+row,b);
  assert.equal(repeated[0].action,'hold');assert.equal(repeated.at(-1).action,'hold');
  assert.throws(()=>reconcile(mode,a,b+'\n'+b.split('\n')[1]),/Duplicate reference ID/);
  assert.throws(()=>reconcile(mode,a+',extra',b),/cells/);
  assert.throws(()=>reconcile(mode,a,'\uFEFF'+b.replace('ref_id','reference')), /template/);
  assert.throws(()=>reconcile(mode,a+'\n"oops',b),/quotation/);
  assert.throws(()=>reconcile(mode,a,' '),/Add the/);
  assert.throws(()=>reconcile(mode,a,b+'🙂'.repeat(65000)),/256 kB/);
  assert.throws(()=>reconcile(mode,a+'\n'+Array(1001).fill(row).join('\n'),b),/1,000/);
 });
}
test('stock keys retain leading zeros, account, spelling and site',()=>{
 const [a,b]=examples.stock;
 const list=reconcile('stock',a,b);
 assert.equal(list[0].matches[0].description,'Twill, natural');
 assert.equal(list[0].key[1],'0041');
 assert.equal(list[2].proposed,'LT-400');
 for(const key of ['FL-01,41,AMD','FL-09,0041,AMD','FL-01,0041,amd','FL-01,0041,RTM']){
  assert.equal(reconcile('stock',a.replace('FL-01,0041,AMD',key),b)[0].matches.length,0);
 }
 assert.equal(reconcile('stock',a.replace('24,CT','0,CT'),b)[0].action,'hold');
 assert.equal(reconcile('stock',a.replace('24,CT','1.2,CT'),b)[0].action,'hold');
});
test('tab and CSV input, reordered fields, safe text, Windows line endings and quoted commas',()=>{
 const source='\uFEFFsupplier\tpieces\treceipt_line\titem_code\twarehouse\tsku\r\nFL-01\t12\tID01\t\tAMD\t0041';
 const ref=examples.stock[1].replace('"Twill, natural"','"=TEST(2,3)"');
 const list=reconcile('stock',source,ref);
 assert.equal(list[0].action,'fill');
 assert.equal(list[0].matches[0].description,'=TEST(2,3)');
 const output=asCsv(approvedRows('stock',list,new Map([[list[0],'']]),false));
 assert.ok(output.includes('"user","ID01"'));
 assert.ok(output.includes("\"'=TEST(2,3)\""));
 assert.throws(()=>reconcile('stock',source.replace('0041','00\u200B41'),ref),/hidden control/);
});
test('normalise only known identifier forms, keep territory and cue timings distinct',()=>{
 const [a,b]=examples.cues;
 const r=(s,t=b)=>reconcile('cues',s,t)[0];
 assert.equal(r(a.replace('ZZTST2600101,GR','isrc zz-tst-26-00101,gr')).action,'confirm');
 assert.equal(r(a.replace('T9999900011','ISWC T-999.990.001-1')).action,'confirm');
 for(const value of ['GR,0,0','GR,-1,9000','GR,0,30.0','G,0,9000','DE,0,9000'])assert.equal(r(a.replace('GR,0,9000',value)).action,'hold');
 assert.equal(r(a.replace('ZZTST2600101','ZZT-ST2600101')).action,'hold');
 assert.equal(r(a.replace('T9999900011','T999990001')).action,'hold');
 assert.throws(()=>r(a,b.replace('00000000101','101')),/eleven digits/);
 assert.throws(()=>r(a,b.replace(',100\n',',120\n')),/reported share/);
 assert.equal(r(a).matches[0].ipi_name,'00000000101');
 assert.equal(r(a).row.start_ms,'0');
});
test('the tool, entry points and detailed file format are public without an initial export or upload',()=>{
 const page=file=>readFileSync('dist/'+file,'utf8');
 const tool=page('tools/match-records.html');
 for(const file of ['tools.html','services/data-analytics.html','privacy.html','llms.txt','llms-full.txt'])assert.ok(page(file).includes('/tools/match-records'),file);
 assert.equal((tool.match(/type="file"/g)||[]).length,2);
 assert.match(tool,/<button id="mt-export"[^>]+disabled/);
 assert.ok(tool.includes('mt-explain-cues')&&tool.includes('mt-explain-stock'));
 assert.doesNotMatch(tool,/<form\b|enctype=|<video\b|<audio\b/);
 const format=page('data/record-matcher-v1.txt');
 for(const header of Object.values(examples).flat().map(s=>s.split('\n')[0]))assert.ok(format.includes(header));
 assert.ok(format.includes('aresyn-review-1'));
});
test('a widely repeated key produces a single evidence group and zero releasable rows',()=>{
 const [a,b]=examples.cues.map(t=>t.split('\n'));
 const file=data=>[data[0],...Array.from({length:1000},(_,i)=>i+data[1].slice(data[1].indexOf(',')))].join('\n');
 const rows=reconcile('cues',file(a),file(b));
 assert.equal(rows.filter(r=>r.action==='hold').length,1000);
 const review=reviewLog('cues',rows,new Map(),false);
 assert.equal(review.groups.length,1);
 assert.equal(review.references.length,1000);
 assert.ok(JSON.stringify(review).length<1000000);
});
