import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {columns,materialExamples,emptyMaterial,quantity,reviewMaterials,materialNote} from '../src/lib/materials.ts';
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
  assert.equal(r.differences.length,left.filter((v,j)=>v!==right[j]).length);
  assert.equal(r.clear,left.every((v,j)=>v===right[j]));
 }
 assert.equal(pairs.length**2,3136);
});

test('one quantity or direction conflict is distinguished and has a signed effect',()=>{
 const a=good({...same(testList()),erp:testList('A,01,A1,kg,IN,20')});
 assert.equal(a.differences[0].reason,'Different quantity');assert.equal(a.gap,15000);
 const b=good({...same(testList(),'20','25'),erp:testList('A,01,A1,kg,OUT,5')});
 assert.equal(b.differences[0].reason,'Opposite direction');assert.equal(b.gap,-10000);
});

test('the visible example, local-only data handling and a plain contact link survive release',()=>{
 const at=path=>readFileSync('dist/'+path+'.html','utf8');
 const html=at('tools/material-stock');
 for(const s of ['I-205','320 kg','355 kg','/talk/whatsapp/materials','id="mat-confirm" hidden','id="mat-save"','/guides/inventory-stock-sync#stock-check'])assert.ok(html.includes(s),s);
 assert.doesNotMatch(html,/<textarea[^>]*maxlength/);
 assert.equal(html.split('data-material=').length,5);
 for(const s of ['tools','services/data-analytics'])assert.ok(at(s).includes('href="/tools/material-stock"'));
 for(const t of ['material stock','Excel and ERP stock','compare raw stock','compare stock in spreadsheet and ERP','compare material receipts','stock ledger','raw material issues','કાચો માલ','कच्चा माल'])assert.equal(searchPages(t)[0][1],'/tools/material-stock',t);
 assert.match(readFileSync('dist/llms.txt','utf8'),/\/tools\/material-stock/);
 for(const name of ['materials','materials-view']){
  const src=readFileSync('src/lib/'+name+'.ts','utf8');
  assert.doesNotMatch(src,/innerHTML|XMLHttpRequest|fetch\(|clipboard|\.location|sessionStorage|localStorage|console\.|sendBeacon|WebSocket|indexedDB|postMessage/);
 }
});
