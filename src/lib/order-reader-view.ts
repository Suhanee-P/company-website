import {download} from './files';
import {examples,exampleAt,exampleUrl,quantityWords,type OrderCase,compareDocs,issues,responseText,reviewRecord,type Comparison,type Row,type Field,type Side} from './order-reader';
import {intentLabels} from './order-intent';
import {checkPdfName,readPdf} from './order-pdf';
import pdfPath from 'pdfjs-dist/legacy/build/pdf.min.mjs?url';
import workerPath from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

type Scenario=OrderCase|'mine';
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById('ord-'+id) as T;
const input=(name:string)=>get<HTMLTextAreaElement>(name);
const btn=(name:string)=>get<HTMLButtonElement>(name);
const checked=(tag:HTMLElement,on:boolean)=>tag.setAttribute('aria-pressed',String(on));
const set=(name:string,text:string)=>{get(name).textContent=text};
const sides=['order','email'] as const;

function decision(c:Comparison,r:Row):[string,string]{
 if(!c.linked&&r.key!=='order')return ['Check the reference first','Only the order is shown for this field. Confirm that the email refers to the same order before comparing the two.'];
 if(!c.linked&&r.status==='different')return ['Different order numbers','These references do not match. Keep the two records separate. Ask for the correct reference before continuing.'];
 const label=r.label.toLowerCase(),title='Check the '+label;
 if(r.status==='many')return [title,'Several possible values appear in one source. Check the original and use one order line per comparison.'];
 if(r.status==='invalid'&&['order','item'].includes(r.key))return [title,'Use a single code of 2 to 32 characters. Check the letters, digits and separators against the source.'];
 if(r.status==='invalid')return [title,'The format needs a closer look. Check the original. Include a full date and year, or an unambiguous whole quantity with a unit.'];
 if(r.status==='missing')return [title,r.key==='order'?'Both records need the same order reference. The other email values will stay separate.':'No clear value was found in the order. Check the label and the original text.'];
 if(r.status==='different'&&r.key==='amount')return [title,'The order lists '+quantityWords(r.order)+'. The email mentions '+quantityWords(r.email)+'. Check the requested change before updating anything.'];
 if(r.status==='different')return [title,'The order says '+r.order+'. The email mentions '+r.email+'. Confirm the change before updating anything.'];
 if(r.status==='single')return ['Only the order shows a value','The reader found '+r.order+' in the order. Check the email for any change that the reader missed.'];
 return ['Same '+label,'Both sources mention '+r.order+'. Read the surrounding words to confirm what the buyer wants.'];
}

function renderDocument(side:Side,c:Comparison){
 const box=get(side+'-ev');
 box.replaceChildren();
 for(const [index,line] of c[side].lines.entries()){
   const row=document.createElement('div');
   row.className='ord-evidence';
   const num=document.createElement('span'),copy=document.createElement('span');
   num.setAttribute('aria-hidden','true');num.textContent=String(index+1);
   copy.textContent=line||' ';row.append(num,copy);box.append(row);
 }
}
function select(c:Comparison,key:Field){
 const r=c.rows.find(v=>v.key===key)!;
 const [title,reason]=decision(c,r);
 set('question',title);set('reason',reason);
 get('result').dataset.focus=key;
 const flag=get('question').previousElementSibling!;
 flag.textContent=['same','single'].includes(r.status)&&c.linked?'i':'!';
 get('question').parentElement!.parentElement!.dataset.check=String(flag.textContent==='!');
 for(const button of get('result').querySelectorAll<HTMLButtonElement>('button[data-key]'))checked(button,button.dataset.key===key);
 for(const side of sides){
   const show=side==='order'||c.linked||key==='order';
   const hits=[...new Set(show?c[side].hits[key].map(h=>h.line):[])];
   set('match-'+side,!show?'Separate order':!hits.length?'No value found':hits.length===1?'Line '+(hits[0]+1):hits.length+' lines');
   const box=get(side+'-ev');
   const nodes=Array.from(box.children) as HTMLElement[];
   for(const [index,node] of nodes.entries())node.dataset.hit=String(hits.includes(index));
   const target=nodes[hits[0]];
   const offset=target?target.offsetTop-box.clientHeight/2+target.offsetHeight/2:0;
   box.scrollTop=Math.max(0,offset);
 }
}

export function startReader(){
 if(!get('app'))return;
 const entries=get('entry'),result=get('result'),picker=get('picker');
 const doc=input('input'),email=input('email'),file=get<HTMLInputElement>('file');
 const reply=input('reply'),ack=get<HTMLInputElement>('approve');
 let mode:Scenario='date',comparison:Comparison|null=null;
 let selected:OrderCase='date',generation=0;
 const pdf=get<HTMLAnchorElement>('pdf'),share=btn('share');
 function selectSample(){
   generation++;
   if(mode!=='mine')selected=mode;
   const sample=examples[selected];
   pdf.href='/data/'+sample.pdf;pdf.download=sample.pdf;
   set('ref',sample.ref);set('share-note','');
   share.hidden=mode==='mine';
   for(const side of sides){
     const box=get(side+'-ev');
     if(mode==='mine')box.removeAttribute('lang');else box.lang=sample.language;
   }
 }
 share.addEventListener('click',async()=>{
   const link=exampleUrl(mode),version=generation;
   if(!link)return;
   try{
     await navigator.clipboard.writeText(link);
     if(generation===version)set('share-note','Link copied for '+examples[selected].ref+'.');
   }catch{
     if(generation===version)set('share-note',link);
   }
 });
 let loader:AbortController|null=null;
 let busy=false;
 function abort(){
   const prior=loader;loader=null;prior?.abort();busy=false;
   doc.readOnly=false;btn('compare').disabled=false;file.disabled=false;
 }
 function revoke(){
   ack.checked=false;
   btn('copy').disabled=btn('save').disabled=true;
   set('feedback','');
 }
 function discard(){
   revoke();comparison=null;
   get('letter').hidden=true;
   btn('draft').setAttribute('aria-expanded','false');
   btn('draft').textContent='Prepare a reply';
   reply.value='';result.hidden=true;
   for(const side of sides)get(side+'-ev').replaceChildren();
   for(const el of result.querySelectorAll('[data-value]'))el.textContent='';
   set('reason','');set('question','');set('state','');set('intent','');
 }
 function show(c:Comparison){
   discard();comparison=c;
   const count=c.risks.length;
   result.hidden=false;
   set('state',!c.linked?'Check reference':count?count+' field'+(count===1?'':'s')+' to check':'Verify both sources');
   set('origin',mode==='mine'?'Your inputs':'Fictional example');
   set('intent',c.linked?intentLabels[c.intent]:'Check reference');
   get('state').dataset.ok=String(!count);
   set('review-note',c.linked?'Keep the original order unchanged.':'Keep these records separate.');
   for(const r of c.rows){
    const row=result.querySelector<HTMLButtonElement>('button[data-key="'+r.key+'"]')!;
    const separate=r.key!=='order'&&!c.linked;
    row.dataset.status=separate?'single':r.status;
    row.querySelector('small')!.textContent=separate?'Separate':issues[r.status];
    row.querySelector('[data-value="order"]')!.textContent=r.order||'—';
    row.querySelector('[data-value="email"]')!.textContent=separate?'—':r.email||'—';
   }
   for(const side of sides)renderDocument(side,c);
   select(c,c.focus);
 }
 const buttons=picker.querySelectorAll<HTMLButtonElement>('button[data-case]');
 function syncFragment(){
   const fragment=mode==='mine'?'':examples[mode].fragment;
   if(location.hash===fragment)return;
   // A manual address-bar copy should agree with the sample. Only the
   // published page and a fixed, local fragment belong in this URL.
   try{history.replaceState(history.state,'','/tools/order-reader'+fragment)}catch{
     // Reading and copying the dedicated link still work in restricted frames.
   }
 }
 function scenario(next:Scenario){
   if(next===mode){syncFragment();return}
   abort();discard();mode=next;set('hint','');file.value='';
   for(const b of buttons)checked(b,b.dataset.case===mode);
   entries.hidden=mode!=='mine';selectSample();syncFragment();
   if(mode!=='mine')show(compareDocs(examples[mode]));
   else resetTemplate();
 }
 function resetTemplate(){
   btn('fill').disabled=Boolean(doc.value||email.value||busy);
   btn('clear').disabled=!doc.value&&!email.value&&!busy;
 }
 for(const b of buttons)b.addEventListener('click',()=>scenario(b.dataset.case as Scenario));
 for(const el of result.querySelectorAll<HTMLButtonElement>('button[data-key]')){
   el.addEventListener('click',()=>{if(comparison)select(comparison,el.dataset.key as Field)});
 }
 for(const node of [doc,email])node.addEventListener('input',()=>{
   if(node===doc)file.value='';
   if(!busy)set('hint','');
   if(comparison)discard();
   resetTemplate();
 });
 btn('clear').addEventListener('click',()=>{
   abort();doc.value=email.value=file.value='';discard();resetTemplate();doc.focus();
   set('hint','Inputs and review cleared.');
 });
 btn('fill').addEventListener('click',()=>{
   if(doc.value||email.value||busy)return;
   doc.value=examples[selected].order;email.value=examples[selected].email;resetTemplate();discard();
   set('hint','Edit the fictional records, then compare the sources.');
 });
 file.addEventListener('change',async()=>{
   const f=file.files?.[0];
   if(!f)return;
   abort();discard();
   const controller=new AbortController();
   loader=controller;
   const current=()=>loader===controller;
   const limit=window.setTimeout(()=>controller.abort(),20000);
   const previous=doc.value;doc.value='';
   try{
    busy=true;doc.readOnly=true;file.disabled=true;btn('compare').disabled=true;resetTemplate();
    checkPdfName(f.name,f.size);
    set('hint','Reading selectable text on this device…');
    const lib=await import(/* @vite-ignore */pdfPath) as typeof import('pdfjs-dist');
    if(!current())return;
    lib.GlobalWorkerOptions.workerSrc=workerPath;
    const text=await readPdf(new Uint8Array(await f.arrayBuffer()),lib,controller.signal);
    if(!current())return;
    if(controller.signal.aborted)throw Error('Reading stopped.');
    doc.value=text;set('hint','Text extracted on this device. Check the lines against the PDF before comparing.');
   }catch(error){
    if(!current())return;
    doc.value=previous;
    const message=error instanceof Error&&/^(Choose |This PDF |Use |A page |Reading stopped)/.test(error.message)?error.message:'The reader could not open this file. Paste the order text instead.';
    set('hint',message+(previous?' Previous text restored.':''));
   }finally{
    window.clearTimeout(limit);
    if(current()){
      file.value='';loader=null;busy=false;doc.readOnly=false;
      file.disabled=false;btn('compare').disabled=false;resetTemplate();
    }
   }
 });
 btn('compare').addEventListener('click',()=>{
   if(mode!=='mine'||busy)return;
   discard();
   try{
    show(compareDocs({order:doc.value,email:email.value}));
    set('hint','Comparison ready. Check the original documents before using it.');
    result.focus({preventScroll:true});result.scrollIntoView({block:'start'});
   }catch(e){set('hint',e instanceof Error?e.message:'Check both inputs.')}
 });
 btn('draft').addEventListener('click',()=>{
   if(!comparison)return;
   const letter=get('letter');
   if(letter.hidden){
     if(!reply.value)reply.value=responseText(comparison);
     letter.hidden=false;btn('draft').setAttribute('aria-expanded','true');
     btn('draft').textContent='Hide reply';reply.focus();
   }else{
     letter.hidden=true;btn('draft').textContent='Review reply';btn('draft').setAttribute('aria-expanded','false');
   }
 });
 ack.addEventListener('change',()=>{
   btn('copy').disabled=btn('save').disabled=!ack.checked||!reply.value.trim();
   set('feedback',ack.checked&&!reply.value.trim()?'Enter a reply and review it.':'');
 });
 reply.addEventListener('input',revoke);
 btn('copy').addEventListener('click',async()=>{
   if(!ack.checked||!comparison||!reply.value.trim())return;
   const current=comparison;
   try{
    await navigator.clipboard.writeText(reply.value);
    if(current===comparison&&ack.checked)set('feedback','Draft copied. No message sent.');
   }catch{
    if(current!==comparison)return;
    reply.select();set('feedback','Select Copy from your browser to copy the draft.');
   }
 });
 btn('save').addEventListener('click',()=>{
   if(!ack.checked||!comparison||!reply.value.trim())return;
   const name='aresyn-order-'+(mode==='mine'?'review':'sample')+'.json';
   download(name,reviewRecord(comparison,ack.checked),'application/json');
   set('feedback','Download requested. Check your downloads for '+name+'.');
 });
 function initialize(){
   mode=exampleAt(location.hash)??'date';entries.hidden=true;set('hint','');selectSample();
   for(const b of buttons)checked(b,b.dataset.case===mode);
   doc.value=email.value=file.value='';
   picker.hidden=false;get('review').hidden=false;show(compareDocs(examples[mode]));
 }
 // Switching via a second link must not discard work in the editor.
 window.addEventListener('hashchange',()=>{
   const id=exampleAt(location.hash);
   if(!id)return;
   if(mode==='mine'||!get('letter').hidden)syncFragment();
   else scenario(id);
 });
 // Clear on exit, including pages restored from back/forward cache.
 window.addEventListener('pagehide',()=>{
    abort();doc.value=email.value=file.value='';discard();
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)initialize()});
 initialize();
}
