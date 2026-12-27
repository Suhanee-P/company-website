import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {proposeTime,india,callZones,dateInZone,timeChoice} from '../src/lib/call.ts';
const now=Date.parse('2026-12-24T07:00Z');
function call(d,t,z){return proposeTime(d,t,z,now)}
test('a proposal shows both places with the offset on the chosen date',()=>{
 const winter=call('2027-01-11','10:30','Europe/Amsterdam');
 const summer=call('2027-06-14','10:30','Europe/Copenhagen');
 assert.match(winter.message,/10:30 Amsterdam \(UTC\+1:00\).*15:00 India/);
 assert.match(summer.message,/10:30 Copenhagen \(UTC\+2:00\).*14:00 India/);
 assert.equal(winter.at,Date.parse('2027-01-11T09:30Z'));
 assert.equal(call('2027-01-11','10:30',india).message.split('India').length,2);
 assert.equal(call('2027-01-11','10:30','Asia/Calcutta').at,call('2027-01-11','10:30',india).at);
});
test('the Indian day may change across midnight and New Year',()=>{
 const t=call('2026-12-31','20:00','Europe/London');
 assert.match(t.inIndia,/1 Jan 2027.*01:30/);
 assert.equal(dateInZone(t.at,india),'2027-01-01');
 assert.equal(dateInZone(t.at,'Europe/London'),'2026-12-31');
 const au=call('2027-01-01','00:10','Australia/Eucla');
 assert.match(au.inIndia,/31 Dec 2026.*20:55/);
});
test('no guess for either daylight-saving transition',()=>{
 for(const zone of ['Europe/Berlin','Europe/Amsterdam','Europe/Copenhagen']){
   assert.match(call('2027-03-28','02:30',zone).reason,/skip/);
   assert.match(call('2027-10-31','02:30',zone).reason,/repeat/);
   assert.equal(call('2027-03-28','03:30',zone).at,Date.parse('2027-03-28T01:30Z'));
 }
 assert.equal(call('2027-03-28','02:30',india).ok,true);
});
test('invalid, incomplete and elapsed proposals stay out of drafts',()=>{
 for(const [date,time,zone] of [['2027-02-29','12:05',india],['','10:00',india],['2026-12-24','12:30',india],['2026-12-24','10:00',india],['2027-05-01','25:00',india],['2027-05-01','11:00','bad/zone']]){
   assert.equal(call(date,time,zone).ok,false);
 }
 for(const [zone] of callZones)assert.ok(call('2027-07-05','11:00',zone).ok,zone);
 assert.equal(call('2028-02-29','12:45','Asia/Kathmandu').at,Date.parse('2028-02-29T07:00Z'));
});
test('contact keeps ordinary Zoho and WhatsApp channels without a booking submission',()=>{
  const html=readFileSync('dist/contact.html','utf8');
  assert.match(html,/id="proposal-date"/);
  assert.match(html,/mailto:hardik@aresyntechnologies.com/);
  assert.match(html,/https:\/\/wa.me\/918160772870/);
  assert.doesNotMatch(html,/<form\b|<iframe\b|<script [^>]*src="https?:/i);
});
test('the call link leads to instructions and working message links even without a script',()=>{
 const html=readFileSync('dist/contact.html','utf8');
 const main=html.split('<main')[1].split('</main>')[0];
 assert.match(main,/<div[^>]+id="call-options" tabindex="-1"[^>]*>\s*<p id="call-manual"[^>]*>[^<]*date, local time and time zone/);
 assert.doesNotMatch(main,/<[^>]*(?:id="call-options"|id="call-manual")[^>]*\bhidden\b/);
 assert.match(main,/id="call-picker" hidden/);
 assert.equal(main.match(/data-draft-only hidden/g)?.length,5);
 const after=main.slice(main.indexOf('id="call-manual"'));
 assert.match(after,/href="mailto:hardik@aresyntechnologies.com\?/);
 assert.match(after,/href="https:\/\/wa.me\/918160772870\?/);
 assert.match(html.split('<footer')[1],/href="#call-options"/);
 assert.match(readFileSync('dist/index.html','utf8').split('<footer')[1],/href="\/contact#call-options"/);
});
test('distinguish a selected time from an included option and keep equivalent instants out',()=>{
 const saved=new Map();
 const first=call('2027-01-11','10:30','Europe/Amsterdam');
 const equivalent=call('2027-01-11','15:00',india);
 const second=call('2027-01-11','14:30','Europe/Amsterdam');
 const third=call('2027-01-12','10:30','Europe/Amsterdam');
 assert.ok(first.ok&&second.ok&&third.ok&&equivalent.ok);
 const invalid=timeChoice(call('2027-03-28','02:30','Europe/Berlin'),saved);
 assert.equal(invalid.canAdd,false);
 assert.equal(invalid.note,'');
 assert.ok(timeChoice(first,saved).canAdd);
 assert.match(timeChoice(first,saved).note,/isn’t in your message/);
 assert.ok(timeChoice(first,saved).note.includes(first.local));
 assert.equal(saved.size,0);
 saved.set(first.at,first.message);
 assert.deepEqual(timeChoice(equivalent,saved),{canAdd:false,label:'Time included',note:''});
 assert.equal(timeChoice(second,saved).canAdd,true);
 saved.set(second.at,second.message);
 assert.equal(timeChoice(third,saved).canAdd,false);
 assert.match(timeChoice(third,saved).note,/Remove one/);
 assert.ok(timeChoice(third,saved).note.includes(third.local));
 assert.equal(timeChoice(first,saved).note,'');
 saved.delete(first.at);
 assert.ok(timeChoice(third,saved).canAdd);
});
