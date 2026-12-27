import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {columns,materialExamples,emptyMaterial,quantity,reviewMaterials,materialNote,offsettingMovements} from '../src/lib/materials.ts';
import {originalStockCase,stockFile} from '../src/lib/material-cases.ts';
import {stockCases,stockCaseAt,stockCasePath} from '../src/data/stockCases.ts';
import {searchPages} from '../src/lib/siteSearch.ts';

const {missing,offset,counted}=materialExamples;
const testList=(line='A,01,A1,kg,IN,5')=>columns+'\n'+line;
const same=(s,opening='0',count='5')=>({sheet:s,erp:s,opening,count});
function good(input){
 const r=reviewMaterials(input);
 assert.equal(r.ok,true,r.error);
 return r;
}
function bad(input,key,matcher){
 const r=reviewMaterials(input);
 assert.equal(r.ok,false);assert.equal(r.key,key);assert.match(r.error,matcher);
 assert.equal('differences' in r,false);
}

test('one issue in a 400 kg store identifies the exact row and the effect on the ERP balance',()=>{
 const r=good(missing);
 assert.deepEqual([r.sheet.closing,r.erp.closing,r.count,r.gap,r.matched,r.clear],[320000,355000,320000,35000,2,false]);
 assert.equal(r.differences[0].ref,'I-205');
 assert.equal(r.differences[0].sheet.line,4);
 const note=materialNote(r,true);
 for(const t of ['Fictional','355 kg','I-205','OUT 35 kg · line 4','+35 kg','ERP Absent','No stock adjustment'])assert.ok(note.includes(t),t);
 assert.equal(materialNote(r,false).includes('Fictional'),false);
});

test('opposing omissions and count differences are visible even when book balances agree',()=>{
 const a=good(offset),b=good(counted);
 assert.deepEqual([a.gap,a.clear,a.matched,a.differences.length],[0,false,3,2]);
 assert.deepEqual(a.differences.map(r=>r.delta),[-15000,15000]);
 assert.deepEqual([b.gap,b.clear,b.matched,b.differences.length,b.count],[0,false,3,0,312500]);
 assert.ok(materialNote(b,true).includes('7.5 kg'));
 const c=good({...counted,count:'320'});
 assert.equal(c.clear,true);
 assert.match(c.title,/agree with the count/);
 const unknown=good({...missing,count:'250'});
 assert.match(unknown.next,/Neither/);
});

test('leading zeros, quoted cells, tabs and thousandth units are exact and ordered independently',()=>{
 const sheet=testList('"002",01,A1,m,IN,0.1\r\n2,01,A1,m,IN,0.200');
 const erp='\uFEFF'+testList('2,01,A1,m,IN,0.2\n\n 002 ,01,A1,m,IN,0.100').replaceAll(',','\t');
 const r=good({sheet,erp,opening:'0.001',count:'0.301'});
 assert.equal(r.matched,2);assert.equal(r.clear,true);
 assert.equal(quantity(r.erp.closing,r.unit),'0.301 m');
 const emptyLeft=good({...same(testList()),sheet:columns});
 assert.equal(emptyLeft.differences[0].reason,'Only in ERP');
 assert.equal(good({...same(testList()),erp:columns}).gap,-5000);
 assert.equal(good(same(testList('a,01,B,pcs,IN,5'))).clear,true);
 assert.equal(good(same(testList('toString,01,B,kg,IN,5'))).clear,true);
});

test('ambiguous movements stop the check instead of returning a partial result',()=>{
 bad(emptyMaterial(),'sheet',/header/);
 bad(same(columns),'sheet',/Add a movement/);
 bad({...missing,erp:missing.erp+'\nI-204,CR-008,BAY-2,kg,OUT,15'},'erp',/line 4 repeats.*line 3/);
 for(const [change,re] of [
   ['A,02,A1,kg,IN,5',/differs/],['A,01,A2,kg,IN,5',/differs/],['A,01,A1,m,IN,5',/differs/],
   ['A,01,A1,kg,RETURN,5',/IN for a receipt or OUT for an issue/],['A,01,A1,l,IN,5',/kg, m or pcs/],
   ['A,01,A1,kg,IN,5,0',/six columns/],['A,01,A1,kg,IN,0',/must be positive/],
   ['"A,01,A1,kg,IN,5',/quotes/],['=x,01,A1,kg,IN,5',/reference/],
   [',01,A1,kg,IN,5',/reference/],['<b>,01,A1,kg,IN,5',/reference/]
 ])bad({...same(testList()),erp:testList(change)},'erp',re);
 for(const val of ['9.1234','1e2','-1','+3','2,1','0x2','9999999999','', 'NaN','  ','.5','2.','Infinity']){
   bad({...missing,opening:val},'opening',/digits/);
   bad({...missing,count:val},'count',/digits/);
 }
 bad(same(testList('A,01,A1,pcs,IN,0.5')),'sheet',/whole/);
 bad(same(testList('A,01,A1,kg,OUT,1')),'sheet',/below zero/);
 bad({...same(testList()),erp:testList('A,01,A1,kg,OUT,1')},'erp',/below zero/);
 bad({...missing,erp:'X'.repeat(24001)},'erp',/too long/);
 const many=Array.from({length:250},(_,i)=>i+',D.A,A:1,kg,IN,999999999.999');
 const full=good(same(testList(many.join('\n')),'999999999.999','0'));
 assert.equal(full.sheet.closing,999999999999*251);
 bad(same(testList([...many,'X,D.A,A:1,kg,IN,1'].join('\n'))),'sheet',/250/);
});

test('3,136 pairs of small independent movement lists conserve the signed balance',()=>{
 // 8 possible values at the first reference, 7 at the second. Zero means absent.
 const pairs=[-3,-2,-1,0,1,2,3,4].flatMap(a=>[-3,-2,-1,0,1,2,3].map(b=>[a,b]));
 function build([a,b]){
  const rows=[a,b,1].map((d,i)=>d?['L'+i,'A','B','pcs',d>0?'IN':'OUT',Math.abs(d)].join(','):'');
  return testList(rows.join('\n'));
 }
 for(const left of pairs)for(const right of pairs){
  const sum=v=>11+v[0]+v[1];
  const r=good({opening:'10',count:String(sum(left)),sheet:build(left),erp:build(right)});
  assert.equal(r.gap,(sum(right)-sum(left))*1000);
  assert.equal(r.gap,r.differences.reduce((acc,d)=>acc+d.delta,0));
  const effect=offsettingMovements(r);
  const deltas=left.map((v,j)=>right[j]-v);
  const up=deltas.reduce((n,d)=>n+Math.max(d,0),0);
  const down=deltas.reduce((n,d)=>n+Math.min(d,0),0);
  if(!up||!down)assert.equal(effect,null);
  else {
   assert.equal(effect.higher.delta,up*1000);
   assert.equal(effect.lower.delta,down*1000);
   assert.equal(effect.lower.delta+effect.higher.delta,r.gap);
  }
  assert.equal(r.differences.length,left.filter((v,j)=>v!==right[j]).length);
  assert.equal(r.clear,left.every((v,j)=>v===right[j]));
 }
 assert.equal(pairs.length**2,3136);
});

test('opposite effects retain references, units and signs even when the total matches',()=>{
 const r=good(offset);
 assert.deepEqual(offsettingMovements(r),{
  lower:{delta:-15000,label:'R-102',amount:'-15 kg'},
  higher:{delta:15000,label:'I-206',amount:'+15 kg'},net:'0 kg'
 });
 const txt=materialNote(r,true);
 for(const label of ['ERP lower · R-102 · -15 kg','ERP higher · I-206 · +15 kg','Net difference · 0 kg'])assert.ok(txt.includes(label));
 assert.equal(offsettingMovements(good(missing)),null);
 assert.equal(offsettingMovements(good(materialExamples.ledger)),null);
 const more=good({...offset,erp:offset.erp+'\nA,CR-008,BAY-2,kg,IN,0.025'});
 assert.deepEqual(offsettingMovements(more).higher,{delta:15025,label:'2 references',amount:'+15.025 kg'});
 assert.equal(offsettingMovements(more).net,'+0.025 kg');
});

test('every downloadable CSV pair restores the exact selected case, including the negative ledger issues',()=>{
 assert.deepEqual(stockCases.map(t=>t.id),Object.keys(materialExamples));
 const filenames=new Set();
 for(const {id,fragment} of stockCases){
   const input={...materialExamples[id]};
   for(const side of ['sheet','erp']){
     const file=stockFile(id,side);
     assert.equal(file.name,'aresyn-'+fragment.slice(1)+'-'+side+'.csv');
     assert.ok(file.content.startsWith('\uFEFF"'));
     assert.equal(filenames.has(file.name),false);
     filenames.add(file.name);
     input[side]=file.content;
   }
   const r=good(input);
   assert.deepEqual(r,good(materialExamples[id]));
   assert.equal(r.sheet.rows.size,id==='offset'?5:3);
   assert.equal(r.erp.rows.size,id==='missing'?2:3);
 }
 assert.equal(stockFile('own','sheet').content,'\uFEFF"ref","item","store","unit","move","qty"');
 assert.equal(stockFile('own','erp'),null);
 assert.equal(stockFile('missing','opening'),null);
});

test('a modified preset is treated as entered data without changing the original files',()=>{
 for(const {id} of stockCases){
   const source=materialExamples[id];
   assert.equal(originalStockCase(id,{...source}),true);
   assert.equal(originalStockCase('own',{...source}),false);
   for(const key of Object.keys(source)){
     const changed={...source,[key]:source[key]+'0'};
     assert.equal(originalStockCase(id,changed),false);
   }
   const edit={...source,count:'325'};
   const report=materialNote(good(edit),originalStockCase(id,edit));
   assert.match(report,/Entered figures for review/);
   assert.doesNotMatch(report,/Fictional example/);
   assert.ok(!stockFile(id,'sheet').content.includes('325'));
 }
});

test('only the exact public stock examples have URLs and download selectors',()=>{
 assert.deepEqual(stockCases.map(t=>t.fragment),['#missing-issue','#equal-totals','#recount','#running-balance']);
 for(const {id,fragment} of stockCases){
   assert.equal(stockCaseAt(fragment),id);
   assert.equal(stockCasePath(id),'/tools/material-stock'+fragment);
 }
 for(const value of ['__proto__','constructor','toString','own','private','offset?sku=A','../offset','',null,undefined]){
   assert.equal(stockCasePath(value),null);
   if(value!=='own')assert.equal(stockFile(value,'sheet'),null);
 }
 for(const f of ['#own','#equal-totals&sku=X','#EQUAL-TOTALS','#material-example','#running-balance?row=1','#',''])assert.equal(stockCaseAt(f),undefined);
});

test('one quantity or direction conflict is distinguished and has a signed effect',()=>{
 const a=good({...same(testList()),erp:testList('A,01,A1,kg,IN,20')});
 assert.equal(a.differences[0].reason,'Different quantity');assert.equal(a.gap,15000);
 const b=good({...same(testList(),'20','25'),erp:testList('A,01,A1,kg,OUT,5')});
 assert.equal(b.differences[0].reason,'Opposite direction');assert.equal(b.gap,-10000);
});


const running=materialExamples.ledger;
const correctLedger=running.erp.replace(',370,',',355,');
const corrected={...running,erp:correctLedger};

test('checks each reported balance even when movements and closing figures agree',()=>{
 const r=good(running);
 assert.equal(r.matched,3);
 assert.equal(r.differences.length,0);
 assert.equal(r.gap,0);
 assert.equal(r.clear,false);
 assert.match(r.title,/I-204/);
 assert.deepEqual(r.ledger.map(({line,before,expected,reported})=>[line,before,expected,reported]),[
   [2,400000,520000,520000],[3,520000,355000,370000],[4,370000,335000,320000]
 ]);
 const saved=materialNote(r,true);
 for(const t of ['Ledger rows checked · 3','Last balance reported · 320 kg','520 kg − 165 kg = 355 kg','Reported 370 kg','Difference +15 kg','Difference -15 kg','line 4 · I-205'])assert.ok(saved.includes(t),t);
 assert.doesNotMatch(saved,/Both lists agree/);
 const fixed=good(corrected);
 assert.equal(fixed.clear,true);
 assert.doesNotMatch(materialNote(fixed,false),/Check line/);
 assert.deepEqual(good(missing).ledger,[]);
});

test('anchors each step to the previous reported quantity and shows simultaneous source issues',()=>{
 const shifted=correctLedger.replace(',520,',',521,').replace(',355,',',356,').replace(',320,',',321,');
 const r=good({...corrected,erp:shifted});
 assert.deepEqual(r.ledger.filter(s=>s.reported!==s.expected).map(s=>s.ref),['R-101']);
 assert.equal(r.clear,false);
 assert.match(materialNote(r,false),/Last balance reported · 321 kg/);
 const mixed=good({...running,sheet:missing.erp,count:'310'});
 assert.match(mixed.next,/references/);
 assert.match(mixed.next,/count also differs/);
 assert.equal(mixed.differences[0].reason,'Only in ERP');
 assert.equal(mixed.gap,-35000);
 const badOpening=good({...corrected,opening:'401'});
 assert.match(badOpening.title,/R-101/);
 assert.equal(badOpening.ledger[0].expected,521000);
});

test('seven redacted ledger columns accept all 5040 permutations and retain the original row order',()=>{
 function* order(list){
  if(!list.length){yield [];return}
  for(const i of list){
   for(const suffix of order(list.filter(v=>v!==i)))yield [i,...suffix];
  }
 }
 const lines=correctLedger.split('\n').map(l=>l.split(','));
 let n=0;
 for(const perm of order([0,1,2,3,4,5,6])){
   const erp=lines.map(row=>perm.map(i=>row[i]).join(n%2===0?'\t':',')).join('\n');
   const r=good({...corrected,erp});
   assert.equal(r.clear,true);
   assert.deepEqual(r.ledger.map(s=>s.ref),['R-101','I-204','I-205']);
   n++;
 }
 assert.equal(n,5040);
 const swapped=[lines[0],lines[2],lines[1],lines[3]].map(x=>x.join(',')).join('\n');
 assert.match(good({...corrected,erp:swapped}).title,/I-204/);
});

test('blank opposite side, thousandths, explicit zero balances, BOM, tabs and leading zeroes remain exact',()=>{
 const sheet=testList('003,01,B,kg,OUT,0.001\n03,01,B,kg,IN,0.001');
 const erp='\uFEFF\r\n"Voucher #",Item,Warehouse,Stock UOM,Balance Qty,Out Qty,In Qty\r\n03,01,B,kg,0.001,,0.001\r\n003,01,B,kg,0,-0.001,';
 const r=good({sheet,erp:erp.replaceAll(',','\t'),opening:'0',count:'0'});
 assert.equal(r.clear,true);
 assert.deepEqual(r.ledger.map(s=>[s.ref,s.change,s.reported,s.line]),[['03',1,1,3],['003',-1,0,4]]);
});

test('rejects ambiguous ledger signs, totals, units, duplicate references, extra data and incomplete columns',()=>{
 for(const [from,to,re] of [
  ['In Qty','Out Qty',/seven ledger/],['Voucher #','Voucher #,Client',/seven ledger/],
  ['120,0,520','120,0,520,X',/seven columns/],['120,0,520','120,0,',/Balance Qty/],
  ['120,0,520','120,-2,520',/one receipt/],['120,0,520','-120,0,520',/In Qty/],
  ['120,0,520',',0,520',/one receipt/],['120,0,520','0,0,0',/one receipt/],
  ['120,0,520','120,0,-2',/Balance Qty/],['120,0,520','120,0,5.1234',/Balance Qty/],
  [',-165,',',165,',/negative Out Qty/],[',-165,',',- 165,',/minus sign/],
  [',-165,',',−165,',/negative Out Qty/],[',-165,',',--165,',/minus sign/],
  [',-165,',',-165e2,',/Out Qty/],['I-204','R-101',/repeats/],['BAY-2','BAY-3',/differs/],
  ['R-101','=1+1',/reference/],['CR-008','AB-9',/differs/],['kg','m',/differs/]
 ])bad({...corrected,erp:correctLedger.replace(from,to)},'erp',re);
 bad({...corrected,sheet:correctLedger},'sheet',/header/);
 bad({...corrected,erp:correctLedger.replaceAll(',kg,',',pcs,').replace('-165','-165.3'),sheet:running.sheet.replaceAll(',kg,',',pcs,')},'erp',/whole/);
});

test('the visible example, local-only data handling and a plain contact link survive release',()=>{
 const at=path=>readFileSync('dist/'+path+'.html','utf8');
 const html=at('tools/material-stock');
 for(const s of ['I-205','320 kg','355 kg','/talk/whatsapp/materials','id="mat-confirm" hidden','id="mat-save"','/guides/inventory-stock-sync#stock-check'])assert.ok(html.includes(s),s);
 assert.doesNotMatch(html,/<textarea[^>]*maxlength/);
 assert.equal(html.split('data-material=').length,6);
 for(const field of ['opening','count','sheet','erp']){
   assert.ok(html.includes('id="mat-'+field+'-error"'));
   assert.ok(html.includes('aria-describedby="mat-'+field+'-error mat-'));
 }
 for(const label of ['Running balance','ERP ledger with running balances','mat-ledger-template','mat-transitions'])assert.ok(html.includes(label),label);
 for(const s of ['tools','services/data-analytics'])assert.ok(at(s).includes('href="/tools/material-stock"'));
 for(const t of ['material stock','Excel and ERP stock','compare raw stock','compare stock in spreadsheet and ERP','compare material receipts','stock ledger','ERPNext balance','running balance','voucher ledger','raw material issues','equal totals','offsetting stock movements','કાચો માલ','कच्चा माल'])assert.equal(searchPages(t)[0][1],'/tools/material-stock',t);
 const full=readFileSync('dist/llms-full.txt','utf8');
 for(const id of ['offset','ledger'])assert.ok(full.includes(stockCasePath(id)));
 assert.ok(!html.includes('show%20different%20closing%20stock'));
 assert.match(readFileSync('dist/llms.txt','utf8'),/\/tools\/material-stock/);
 for(const {fragment} of stockCases)assert.ok(html.includes('id="'+fragment.slice(1)+'"'));
 for(const label of ['mat-original','mat-template','mat-erp-template','mat-offset','mat-net','mat-lower-label','mat-higher-label'])assert.ok(html.includes('id="'+label+'"'));
 for(const name of ['materials','material-cases','materials-view']){
  const src=readFileSync('src/lib/'+name+'.ts','utf8');
  assert.doesNotMatch(src,/innerHTML|XMLHttpRequest|fetch\(|clipboard|\.location|location\.(?!hash\b|protocol\b)|sessionStorage|localStorage|console\.|sendBeacon|WebSocket|indexedDB|postMessage/);
 }
});
