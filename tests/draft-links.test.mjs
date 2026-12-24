import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {site,channelDraft,chatLink,emailLink} from '../src/data/site.ts';
import {makeBrief,fields} from '../src/data/brief.ts';
import {mountDraftLinks} from '../src/lib/draftLinks.ts';

test('a short note retains Unicode, line breaks, reserved characters and both business destinations',()=>{
 const body='કૃપા કરીને આ તારીખ તપાસો.  🚚\nधन्यवाद\nPO 709 / 123 & 4 + 5? #6';
 const subject='ERP + web applications';
 const d=channelDraft(subject,body);
 assert.equal(d.message,body);
 const chat=new URL(d.links.chat),mail=new URL(d.links.mail);
 assert.equal(chat.origin+chat.pathname,site.whatsapp);
 assert.equal(mail.pathname,site.email);
 assert.equal(mail.searchParams.get('subject'),subject);
 assert.equal(mail.searchParams.get('body'),body);
 assert.equal(chat.searchParams.get('text'),body);
});
test('long Gujarati and Hindi messages stay complete without a prefilled recipient link',()=>{
 const trade=Object.fromEntries(fields.map(([k])=>[k,k==='spec'?'कपास की चादर का माप जाँचें। '.repeat(7):'']));
 const brief=makeBrief('630231',true,trade);
 for(const note of ['અમારે માલ મોકલતાં પહેલાં જથ્થો અને તારીખ તપાસવી છે. '.repeat(5),brief.text]){
  const {message,links}=channelDraft(brief.title,note);
  assert.equal(message,note);
  assert.equal(links,null);
 }
 const body='a'.repeat(1699),longSubject='S'.repeat(95);
 assert.ok(chatLink(body).length<1780&&emailLink(longSubject,body).length>1780);
 assert.equal(channelDraft(longSubject,body).links,null);
 assert.ok(channelDraft('New','Shortened').links);
});
test('an isolated UTF-16 half does not leave the previous draft in a link',()=>{
 const d=channelDraft('new','Revised 🚚\ud820');
 assert.equal(d.message,'Revised 🚚�');
 assert.equal(new URL(d.links.chat).searchParams.get('text'),d.message);
 assert.equal(new URL(d.links.mail).searchParams.get('body'),d.message);
});
test('both forms offer a full manual fallback with plain recipient links and no form post',()=>{
 for(const file of ['contact','tools/brief']){
  const html=readFileSync('dist/'+file+'.html','utf8');
  for(const id of ['prefill','wa','em','copy-route','copy-full','copy-state','pick-message','copy-source']){
   assert.equal(html.split('id="'+id+'"').length,2,file+' '+id);
  }
  assert.match(html,/id="copy-route" hidden/);
  assert.ok(html.includes('href="'+site.whatsapp+'"'));
  assert.ok(html.includes('href="mailto:'+site.email+'"'));
  assert.doesNotMatch(html,/<form\b|<iframe\b/);
 }
});
function handoff(write){
 const controls={};
 const root={getElementById(id){
  return controls[id]??={
   addEventListener(type,callback){this[type]=callback},
   removeAttribute(name){delete this[name]},
   focus(){this.focused=true},select(){this.selected=true}
  };
 }};
 return {controls,setDraft:mountDraftLinks(root,write)};
}
test('a lost clipboard permission provides the entire selectable message and editing removes it',async()=>{
 const note='નમૂનો '.repeat(50);
 const {controls:c,setDraft}=handoff(async()=>{throw Error('Unavailable')});
 setDraft('Hello','Some text');
 assert.ok(c.em.href&&c.wa.href);
 setDraft('Hello',note);
 assert.ok(!c.em.href&&!c.wa.href&&c.prefill.hidden&&!c['copy-route'].hidden);
 await c['copy-full'].click();
 assert.ok(!c['pick-message'].hidden&&c['copy-source'].selected&&c['copy-source'].focused);
 assert.equal(c['copy-source'].value,note);
 setDraft('Hello','One change');
 assert.ok(c['pick-message'].hidden&&c['copy-route'].hidden&&!c.prefill.hidden);
 assert.equal(c['copy-source'].value,'');
 assert.equal(new URL(c.em.href).searchParams.get('body'),'One change');
});
test('copy is user initiated and a previous failure cannot restore a cleared message',async()=>{
 const log=[];
 let stop;
 const {controls:c,setDraft}=handoff(async text=>{
   log.push(text);
   if(log.length===1)await new Promise((_,reject)=>{stop=reject});
 });
 const a='जाँच '.repeat(60),b='जाँच '.repeat(65);
 setDraft('old',a);
 assert.deepEqual(log,[]);
 const pending=c['copy-full'].click();
 setDraft('new',b);
 stop(new Error('Rejected earlier attempt'));
 await pending;
 assert.equal(c['copy-source'].value,'');
 assert.equal(c['copy-state'].textContent,'');
 await c['copy-full'].click();
 assert.deepEqual(log,[a,b]);
 assert.equal(c['pick-message'].hidden,true);
 assert.match(c['copy-state'].textContent,/copied/);
});
