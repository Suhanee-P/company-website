import {test} from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {classifyRequest} from '../src/lib/order-intent.ts';
import {examples,exampleAt,exampleUrl,quantityWords,compareDocs,reviewRecord,responseText,maxReader} from '../src/lib/order-reader.ts';
import {pageLines,checkPdfName,readPdf} from '../src/lib/order-pdf.ts';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const pair=(email,order=examples.date.order)=>compareDocs({order,email});
const lines=(s,k)=>s.hits[k].map(h=>h.line+1);
const sample=()=>Uint8Array.from(readFileSync('public/data/Order-0738.pdf'));
const aKey=(key,email)=>pair('PO-0738, '+email).rows.find(r=>r.key===key);
const qty=msg=>aKey('amount',msg);
const date=msg=>aKey('delivery',msg);

test('date example traces the four order fields and two email fields to the displayed lines',()=>{
 const c=compareDocs(examples.date);
 assert.deepEqual(c.rows.map(r=>[r.order,r.email,r.status]),[
  ['PO-0738','PO-0738','same'],['TW-70','','single'],['112 pcs','','single'],['6 March 2027','4 March 2027','different']
 ]);
 assert.deepEqual(c.rows.map(r=>lines(c.order,r.key)),[[2],[7],[7],[4]]);
 assert.deepEqual(c.rows.map(r=>lines(c.email,r.key)),[[1],[],[],[4]]);
 assert.equal(c.linked,true);
 assert.deepEqual([c.intent,c.focus,c.risks.length],['dates','delivery',1]);
 assert.match(responseText(c),/6 March 2027.*4 March 2027.*\?/);
});

test('German labels, abbreviations, split headings and accented dates keep the numbers as written',()=>{
 const c=compareDocs(examples.quantity);
 assert.deepEqual(c.rows.map(r=>r.order),['DE-0199','KL-14','10 ctn','12 March 2027']);
 assert.deepEqual([c.intent,c.focus,c.risks.length,c.rows[2].email],['units','amount',1,'12 ctn']);
 const d=pair('Bestell-Nr.: de-0199, Artikel-Nr. Kl-14, 10 ctn am 12. Maerz 2027.',
  'Auftragsnummer\nDE-0199\nArtikelnummer\nKL-14\nMenge\n10 Kartons\nLieferung\n12. März 2027'.normalize('NFD'));
 assert.ok(d.rows.every(r=>r.status==='same'));
 assert.deepEqual(d.rows.map(r=>lines(d.order,r.key)),[[2],[4],[6],[8]]);
});

test('draft questions spell out quantities and keep order units separate',()=>{
 const de=compareDocs(examples.quantity);
 assert.match(responseText(de),/10 cartons\. Your email mentions 12 cartons\..*confirm the quantity and unit\?/);
 assert.doesNotMatch(responseText(de),/ctn|pcs/);
 assert.match(reviewRecord(de,true),/10 ctn/);
 assert.match(responseText(pair('PO-0738, 1 box')),/112 pieces.*1 box\./);
 assert.match(responseText(pair('PO-0738, 2 boxes')),/112 pieces.*2 boxes\./);
 assert.match(responseText(pair('PO-0738, item code AT-30.')),/TW-70.*AT-30.*item code\?/);
 assert.equal(quantityWords('1 pcs'),'1 piece');
 assert.equal(quantityWords('1 ctn'),'1 carton');
 assert.equal(quantityWords('Check quantity'),'Check quantity');
 assert.equal(quantityWords('2 values'),'2 values');
});

test('unknown, repeated, ambiguous and unequal references cannot cross-link two orders',()=>{
 const identifier=pair('PO-0738.\nOrder number PO-0738');
 assert.equal(identifier.linked,true);
 assert.deepEqual(lines(identifier.email,'order'),[1,2]);
 for(const email of ['No reference here','PO-0380, SKU XX-127, 998 pieces for dispatch on 12 March 2028',
    'PO-0738 and PO-0099','PO-0738 or PO-0738--01','PO-0738/', 'PO-0738+1', 'PO-0738'+'0'.repeat(50)]){
  const c=pair(email);
  assert.equal(c.linked,false,email);
  assert.equal(c.focus,'order');
  assert.doesNotMatch(responseText(c),/PO-|XX-127|998|2028/);
  const result=reviewRecord(c,true);
  assert.doesNotMatch(result,/PO-0380|XX-127|998|2028/);
  const list=JSON.parse(result).fields;
  assert.ok(list.every(r=>r.email===null&&!r.emailLines.length));
  assert.ok(list.slice(1).every(r=>r.check==='Separate order'));
 }
 assert.equal(pair('PO-0738 and PO-0099').rows[0].status,'many');
 assert.equal(pair('PO-0738'+'0'.repeat(50)).rows[0].status,'invalid');
 assert.equal(pair('PO/2026/037','Order number: PO/2026/037').linked,true);
 assert.equal(pair('PO#: 0054','P.O. no. 0054').linked,true);
 assert.equal(pair('PO#: 54','P.O. no. 0054').linked,false);
 assert.equal(pair('orderly0738').linked,false);
});

test('whole units, boxes and cartons stay separate and multiple values are held',()=>{
 for(const word of ['pcs','pieces','EA','units','pc.','Stk.','Stück'])assert.equal(qty('112 '+word).status,'same',word);
 for(const word of ['ctn','cartons','Karton'])assert.equal(qty('112 '+word).email,'112 ctn');
 assert.equal(qty('112 boxes').status,'different');
 assert.equal(qty('112 cartons or 112 pieces').status,'many');
 assert.equal(qty('112 units and 112 pcs').status,'same');
 assert.equal(pair('PO-0738','Order PO-0738').rows[2].status,'missing');
 for(const v of ['+12','−5','0','1 000','1,000','1.000','3.5','-2','12/20','12 / 20','10-15','3x12','1234567890','1\u00a0020','add 6','extra 3']){
  assert.equal(qty(v+' pcs').status,'invalid',v);
 }
 for(const v of ['2 pieces more','Quantity 13 dozen','Menge auf 9 Pakete'])assert.equal(qty(v).status,'invalid',v);
 const c=pair('PO-0738',examples.date.order+'\nTW-80     Pillow     20     pcs');
 assert.deepEqual(c.risks.map(r=>r.status),['many','many']);
 assert.doesNotMatch(responseText(c),/2 values/);
});

test('calendar checks require a full year, reject ambiguous dates and ignore order headers',()=>{
 for(const v of ['2027-03-06','6 March 2027','6. März 2027','06.03.2027','March 6, 2027','06 Mar 2027']){
  assert.equal(date(v).status,'same',v);
 }
 for(const v of ['2027-02-29','29.02.2100','31 November 2027','2027-13-03','0 April 2027','6/3/2027','2027/03/06','6 March','06.03.27','3/4','2–6 March 2027','3 to 6 March 2027']){
  assert.equal(date(v).status,'invalid',v);
 }
 assert.equal(date('29 February 2028').email,'29 February 2028');
 assert.equal(date('29 February 2000').email,'29 February 2000');
 assert.equal(date('6 March 2027 or 7 March 2027').status,'many');
 assert.equal(date('2027-03-06 or 6 March 2027').status,'same');
 const c=pair('Sent: 25 December 2026\nPO-0738','Order date: 21 December 2026\n'+examples.date.order);
 assert.equal(c.rows[3].status,'single');
 assert.equal(c.rows[3].order,'6 March 2027');
});

test('empty, hidden, overlong or overlarge text fails without partial results',()=>{
 assert.throws(()=>pair('  '),/email text/);
 assert.throws(()=>pair('PO-0738',''),/order text/);
 for(const msg of ['\x01','\u202e','\u2066'])assert.throws(()=>pair('PO-0738'+msg),/hidden/);
 assert.throws(()=>pair('x'.repeat(maxReader.email+1)),/3,500/);
 assert.throws(()=>pair('PO-0738','x'.repeat(maxReader.order+1)),/16,000/);
 assert.throws(()=>pair('x'.repeat(maxReader.line+1)),/short/);
 assert.throws(()=>pair('line\n'.repeat(maxReader.lines+1)),/short/);
});

test('routing hints handle requests and abstain on ambiguous language without changing the comparison',()=>{
 const groups={
  dates:['Can we move the delivery to Monday?'],
  units:['Please increase the quantity to 12 cartons.'],
  cancel:['Please cancel the shipment.','Bitte die Bestellung stornieren','Do not dispatch the items'],
  status:['Please check the tracking number.'],receipt:['Order received in full.'],
  other:['Please do not cancel PO-0738','We have not received the order','Stornieren Sie nicht die Bestellung',
    'Bitte nicht stornieren.','What is your favourite colour?','PO-0738','Please check the colour of the packaging.',
    'Where can we get a copy of the invoice?', 'Der Wareneingang wurde bestätigt.',
    'Können Sie die korrekte Adresse bestätigen?','Please confirm the order details.']
 };
 for(const [kind,texts] of Object.entries(groups))for(const s of texts)assert.equal(classifyRequest(s),kind,s);
 const a=pair('Please cancel PO-0738.'),b=pair('Thank you for PO-0738.');
 assert.deepEqual(a.rows,b.rows);
 assert.equal(responseText(a),responseText(b));
 assert.doesNotMatch(responseText(a),/cancelled|canceled|dispatched|changed|sent/i);
});

test('review records require confirmation and omit raw documents, message bodies and file labels',()=>{
 const c=pair('PO-0738\nPlease move delivery to 4 March 2027.\nInternal sentence only.\nA@example.org');
 assert.throws(()=>reviewRecord(c,false),/Review/);
 const raw=reviewRecord(c,true);
 assert.doesNotMatch(raw,/Internal sentence|example.org|Please move|towel|PURCHASE ORDER|Rotterdam|Thank you/);
 assert.deepEqual(JSON.parse(raw).fields[3],{
  name:'delivery',order:'6 March 2027',email:'4 March 2027',check:'Different',orderLines:[4],emailLines:[2]});
});

test('public example links select exactly one fixed pair and never carry custom data',()=>{
 const cases={
  date:['#earlier-delivery','PO-0738','Order-0738.pdf'],
  quantity:['#more-cartons','DE-0199','Order-DE-0199.pdf'],
  mismatch:['#wrong-reference','PO-0308','Order-PO-0308.pdf']
 };
 assert.deepEqual(Object.keys(examples),Object.keys(cases));
 for(const [key,[fragment,ref,pdf]] of Object.entries(cases)){
  assert.equal(exampleAt(fragment),key);
  assert.equal(exampleUrl(key),'https://aresyntechnologies.com/tools/order-reader'+fragment);
  assert.deepEqual([examples[key].ref,examples[key].pdf],[ref,pdf]);
 }
 for(const bad of ['mine','toString','constructor','__proto__','QUANTITY','#more-cartons?message=test','#more-cartons/','quantity#mine','#mine','','#','%23more-cartons']){
  assert.equal(exampleAt(bad),undefined);
  assert.equal(exampleUrl(bad),null);
 }
 const code=readFileSync('src/lib/order-reader-view.ts','utf8');
 assert.match(code,/share\.hidden=mode==='mine'/);
 assert.doesNotMatch(code,/location\.(?:search|href)|URLSearchParams/);
 assert.ok(code.includes("history.replaceState(history.state,'','/tools/order-reader'+fragment)"));
 assert.ok(code.includes("if(mode==='mine'||!get('letter').hidden)syncFragment()"));
});

test('each selectable PDF matches all fields, decisions, and the email from the same case',async()=>{
 const html=readFileSync('dist/tools/order-reader.html','utf8');
 const headers=readFileSync('dist/_headers','utf8');
 for(const [name,scenario] of Object.entries(examples)){
  const source='data/'+scenario.pdf;
  assert.ok(html.includes('href="/'+source+'" download="'+scenario.pdf+'"'),name);
  for(const expected of ['Content-Type: application/pdf','Content-Disposition: attachment; filename="'+scenario.pdf+'"','X-Robots-Tag: noindex']){
    assert.ok(headers.split('/'+source+'\n')[1]?.split('\n/')[0]?.includes(expected),scenario.pdf+' '+expected);
  }
  const content=readFileSync('dist/'+source);
  assert.deepEqual(content,readFileSync('public/'+source));
  assert.ok(content.length<maxReader.pdf);
  const text=await readPdf(Uint8Array.from(content),pdfjs);
  const expected=compareDocs(scenario),actual=pair(scenario.email,text);
  assert.equal(expected.rows[0].order,scenario.ref);
  assert.deepEqual(actual.rows,expected.rows,name);
  assert.equal(actual.linked,expected.linked);
  assert.equal(actual.focus,expected.focus);
  assert.match(text,/F I (?:C T I O N A L|K T I V E S)/);
  if(name!=='date')assert.ok(text.includes(exampleUrl(name).slice(8)));
 }
});

test('the actual PDF reconstructs one labelled row in visual order and matches the text sample',async()=>{
 const text=await readPdf(sample(),pdfjs);
 const c=pair(examples.date.email,text);
 assert.deepEqual(c.rows,compareDocs(examples.date).rows);
 assert.deepEqual(c.rows.map(r=>lines(c.order,r.key)),[[5],[10],[10],[5]]);
 const part=(x,y,str)=>({str,width:10,transform:[9,0,0,9,x,y]});
 assert.equal(pageLines([part(40,11,'pcs'),part(1,12,'20'),part(1,20,'Quantity')]),'Quantity\n20    pcs');
 assert.throws(()=>pageLines([part(1,22,' ')]),/no selectable text/);
 assert.throws(()=>pageLines([{str:'test',width:120,transform:[0,9,9,0,1,4]}]),/simple horizontal/);
});

test('wrong, empty, rotated, aborted and oversized PDFs reject any partial output',async()=>{
 for(const x of [['x.html',10],['x.pdf',0],['x.PDF',maxReader.pdf+1]])assert.throws(()=>checkPdfName(...x),/Choose/);
 checkPdfName('x.PDF',maxReader.pdf);
 await assert.rejects(readPdf(new Uint8Array([4,9]),pdfjs),/valid PDF/);
 await assert.rejects(readPdf(new TextEncoder().encode('%PDF-broken'),pdfjs),/could not be read/);
 await assert.rejects(readPdf(sample(),pdfjs,AbortSignal.abort()),/stopped/);
 for(const [numPages,rotate,error] of [[4,0,/three pages/],[1,90,/upright/]]){
  let closed=false;
  const lib={getDocument:()=>({promise:Promise.resolve({numPages,getPage:()=>({rotate})}),async destroy(){closed=true}})};
  await assert.rejects(readPdf(sample(),lib),error);
  assert.equal(closed,true);
 }
});

test('the built page has static evidence and disabled exports, and loads PDF.js only when needed',()=>{
 const text=readFileSync('dist/tools/order-reader.html','utf8');
 assert.equal((text.match(/data-case=/g)||[]).length,4);
 assert.equal((text.match(/data-key=/g)||[]).length,4);
 for(const field of ['ord-save','ord-copy'])assert.ok(text.includes('id="'+field+'" disabled'));
 for(const s of ['Example PDF','/data/Order-0738.pdf','6 March 2027','4 March 2027','PO-0738','/privacy','/data/pdfjs-license.txt','WebApplication','/guides/test-ai-document-extraction'])assert.ok(text.includes(s),s);
 assert.doesNotMatch(text,/pdf\.(?:worker\.)?min\.|<form\b/);
 const code=readFileSync('src/lib/order-reader-view.ts','utf8');
 assert.doesNotMatch(code,/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|indexedDB)\b|innerHTML/);
 assert.ok(code.indexOf('import(/* @vite-ignore */pdfPath)')>code.indexOf("file.addEventListener('change'"));
 const assets=readdirSync('dist/_astro');
 for(const stem of ['pdf.min','pdf.worker.min']){
  const selected=assets.filter(n=>n.startsWith(stem+'.')&&n.endsWith('.mjs'));
  assert.equal(selected.length,1);
  assert.ok(readFileSync('dist/_astro/'+selected[0]).equals(readFileSync('node_modules/pdfjs-dist/legacy/build/'+stem+'.mjs')));
 }
 assert.ok(readFileSync('public/data/pdfjs-license.txt').equals(readFileSync('node_modules/pdfjs-dist/LICENSE')));
 for(const src of ['dist/tools.html','dist/services/ai-solutions.html','dist/guides/test-ai-document-extraction.html'])assert.match(readFileSync(src,'utf8'),/href="\/tools\/order-reader"/);
});
