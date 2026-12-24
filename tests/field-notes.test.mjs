import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  currentCue,exact,exportRows,labels,matches,maxima,readNotes,readTime,
  scenario,suggest,timecode,TranscriptError,validate
} from '../src/lib/fieldNotes.ts';
import {words} from '../src/data/fieldWords.ts';

const read=f=>readFileSync(f,'utf8');
const fail=(fn,code)=>assert.throws(fn,e=>e instanceof TranscriptError&&e.code===code);
const expected=['context','observation','identifier','question','action'];
test('the two fictional examples are separate, unselected and searchable by line or heading',()=>{
 for(const [lang,term] of [['de','blauen'],['en','blue']]){
  const rows=scenario(lang);
  assert.deepEqual(rows.map(r=>r.kind),expected);
  assert.deepEqual(rows.filter(r=>matches(r,term)).map(r=>r.start),[13]);
  assert.equal(rows.filter(r=>matches(r,labels[lang].question)).length,1);
  assert.ok(rows.every(r=>!r.included));
  rows[0].included=true;assert.equal(scenario(lang)[0].included,false);
 }
 assert.equal(suggest('VR-83 ZXQ'), 'note');
 assert.equal(matches({body:'Straße Größe',kind:'note'},'strasse grosse'),true);
 for(const pair of Object.values(words))assert.ok(pair.length===2&&pair.every(word=>word.trim().length>0));
});
test('the approval gate protects every export and excludes the other three notes and original media',()=>{
 const rows=scenario('de');
 assert.equal(exportRows(rows,true,'de',true),null);
 rows[2].included=rows[4].included=true;
 assert.equal(exportRows(rows,false,'de',true),null);
 const packet=exportRows(rows,true,'de',true);
 for(const out of Object.values(packet)){
  for(const row of rows)assert.equal(out.includes(row.body),row.included);
  assert.doesNotMatch(out,/blob:|filename|\.mp4|\.webm/);
 }
 assert.match(packet.text,/Fiktives Beispiel/);
 assert.match(packet.vtt,/^WEBVTT\n\nNOTE Fiktives Beispiel/);
 const data=JSON.parse(packet.json);
 assert.deepEqual(data.notes.map(x=>x.start),[13,23]);assert.equal(data.example,true);
 assert.deepEqual(readNotes(packet.vtt).map(r=>r.body),[rows[2].body,rows[4].body]);
 assert.doesNotMatch(exportRows(rows,true,'en',false).text,/Fictional example/);
});
test('plain text accepts optional timestamps and never invents a missing end time',()=>{
 const rows=readNotes('\uFEFF[00:05] first\r\nno time\r\n00:07.050 last');
 assert.deepEqual(rows.map(r=>r.start),[5,null,7.05]);
 assert.deepEqual([0,5.1,7.049,7.05,22].map(t=>currentCue(rows,t)),[-1,0,0,2,2]);
 for(const r of rows)r.included=true;
 const out=exportRows(rows,true,'en',false);
 assert.equal(out.vtt,null);assert.match(out.text,/\[00:07.050\]/);
 assert.equal(JSON.parse(out.json).notes[1].start,null);
});
test('SRT and VTT handle decimal commas, millisecond boundaries, gaps, multiline text and cue IDs',()=>{
 const rows=readNotes('1\r\n00:00:01,500 --> 00:00:04,100\r\n<i>Two</i>\r\nlines\r\n\r\n2\r\n00:00:13,200 --> 00:00:17,400\r\nDie Rückseite');
 assert.deepEqual(rows.map(({body,start,end})=>[body,start,end]),[['Two lines',1.5,4.1],['Die Rückseite',13.2,17.4]]);
 assert.deepEqual([1.49,1.5,4.1,13.2,17.4].map(n=>currentCue(rows,n)),[-1,0,-1,1,-1]);
 const vtt=readNotes('WEBVTT\n\nNOTE Private metadata\n\nref\n00:03.500 --> 00:06.000 align:start\n<v Alex>Grün &amp; weiß</v>\n\n00:07.010 --> 00:08.080\n<c.caption>Small</c> &lt; tag');
 assert.deepEqual(vtt.map(r=>r.body),['Grün & weiß','Small < tag']);
 assert.equal(exact(13.2),'00:13.200');assert.equal(exact(null),'');
 assert.equal(timecode(59.9997),'00:01:00.000');
 for(const number of [0,.005,13.2,59.999,60,913.003,1800])assert.equal(readTime(timecode(number)),number);
});
test('caption exports preserve user text without interpreting it as markup or structure',()=>{
 const rows=readNotes('00:01 Test');const r=rows[0];r.end=1.75;r.included=true;
 r.body='Label <b> & "brackets" --> <test>\n\nNOTE hidden';
 const output=exportRows(rows,true,'de',false);
 assert.doesNotMatch(output.vtt,/<b>|<test>|\n\nNOTE hidden/);
 assert.equal((output.vtt.match(/ --> /g)||[]).length,1);
 assert.equal(readNotes(output.vtt)[0].body,'Label <b> & "brackets" --> <test> NOTE hidden');
 assert.equal(JSON.parse(output.json).notes[0].text,readNotes(output.vtt)[0].body);
});
test('bad or incomplete input cannot be silently published as a partial transcript',()=>{
 for(const val of ['00:60','31:00','60:00','1:00:00','-01:00','00:01.0000'])assert.equal(readTime(val),null);
 for(const [text,code] of [
  ['\n\t','missing'],['WEBVTT\n\nNOTE nothing','missing'],['[00:01 Missing bracket','invalidTime'],
  ['01:80 Bad','invalidTime'],['00:03 A\n00:03 B','overlap'],['00:03 A\n00:01 B','overlap'],
  ['30:00 Too late','invalidTime'],['00:10 --> 00:09\nBackwards','invalidTime'],
  ['00:10 --> 00:11\n<i></i>','emptyCue'],['00:03 --> 00:09\nA\n\n00:08 --> 00:11\nB','overlap'],
  ['00:03 --> 00:09\nA\n00:10 --> 00:11\nB','format'],['x'.repeat(maxima.row+1),'tooLong'],
  ['a\n'.repeat(maxima.rows+1),'tooMany'],['x'.repeat(maxima.chars+1),'size']
 ])fail(()=>readNotes(text),code);
 fail(()=>readNotes('00:04 Too late',4),'duration');
 fail(()=>readNotes('00:01 --> 00:02.001\nBad',2),'duration');
 fail(()=>validate([{start:null,end:5,body:'No start'}]),'invalidTime');
 fail(()=>validate([{start:NaN,end:5,body:'Not a number'}]),'invalidTime');
 fail(()=>validate([{start:2,end:2,body:'Zero'}]),'invalidTime');
 assert.equal(readNotes('00:01 --> 00:02.000\nOK',2).length,1);
});
test('the field tool is discoverable and uses local media with no capture or third-party storage',()=>{
 const route='/tools/field-notes';
 for(const file of ['tools.html','privacy.html','llms.txt','llms-full.txt','sitemap-0.xml','services/ai-solutions.html','services/mobile-app-development.html']){
  assert.ok(read('dist/'+file).includes(route),file);
 }
 const html=read('dist/tools/field-notes.html');
 assert.match(html,/WebApplication/);assert.match(html,/field-note\.webp/);
 assert.doesNotMatch(html,/<iframe|autoplay|<audio |<video[^>]+src=|\bcapture=/);
 const headers=read('dist/_headers');
 assert.match(headers,/media-src 'self' blob:/);
 assert.match(headers,/camera=\(\), microphone=\(\)/);
 for(const file of ['fieldEditor.ts','fieldNotes.ts','files.ts']){
  const source=read('src/lib/'+file);
  assert.doesNotMatch(source,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML|getUserMedia|speechSynthesis|SpeechRecognition|MediaRecorder/);
 }
});
