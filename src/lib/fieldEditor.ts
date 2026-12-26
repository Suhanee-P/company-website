import {words,type Word} from '../data/fieldWords';
import {TranscriptError,clean,labels,exact,readTime,roles,scenario,validate,readNotes,currentCue,exportRows,matches,maxima,type Locale,type RecordRow,type Category} from './fieldNotes';
import {download} from './files';

type Session={rows:RecordRow[];focus:number;modified:boolean};
const demo=(lang:Locale):Session=>({rows:scenario(lang),focus:0,modified:false});
const fresh=():Session=>({rows:[],focus:-1,modified:false});

export function startFieldNotes(){
 const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById('fn-'+id) as T;
 const input=(id:string)=>el<HTMLInputElement>(id);
 const btn=(id:string)=>el<HTMLButtonElement>(id);
 const choose=(id:string)=>el<HTMLSelectElement>(id);
 const root=document.getElementById('field-notes')!;
 const list=el('list'),search=input('filter'),scope=choose('scope'),consent=input('consent');
 const player=el<HTMLVideoElement>('media'),source=el<HTMLTextAreaElement>('source');
 const edit=el<HTMLDialogElement>('dialog'),ownFile=input('caption-file'),clip=input('clip');
 const examples={de:demo('de'),en:demo('en')};
 const note=(tag:string,c:string,text?:string)=>{
  const n=document.createElement(tag);n.className=c;if(text!==undefined)n.textContent=text;return n;
 };
 let lang:Locale=new URLSearchParams(location.search).get('lang')==='de'?'de':'en';
 let sample=true,own=fresh(),pending=false,editing=-1;
 let objectUrl='',clipLimit:number|undefined,clipState:Word|null=null,fileTicket=0;
 const w=(key:Word)=>words[key][lang==='de'?1:0];
 const state=()=>sample?examples[lang]:own;
 const changed=()=>!sample&&pending;
 const clipWaiting=()=>!sample&&!!objectUrl&&clipLimit===undefined;
 const explain=(err:unknown)=>w(err instanceof TranscriptError?err.code:'format');
 const count=()=>state().rows.filter(row=>row.included);
 const dirty=()=>{consent.checked=false;el('feedback').textContent=''};
 const setStatus=(id:string,key?:Word)=>el(id).textContent=key?w(key):'';
 const setClip=(key?:Word)=>{clipState=key??null;setStatus('clip-status',key)};
 const updateTrack=()=>{
   const row=state().rows[state().focus];
   const visible=list.querySelector('li[data-index="'+state().focus+'"]');
   el('selected-cue').hidden=!row||!visible||changed();
   el('time').textContent=exact(row?.start??null);
   el('quote').textContent=row?.body??'';
   for(const item of list.querySelectorAll<HTMLLIElement>('li')){
    item.classList.toggle('is-active',Number(item.dataset.index)===state().focus);
    const link=item.querySelector('button')!;
    if(Number(item.dataset.index)===state().focus)link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
   }
 };
 function canExport(){
   const selected=count();
   const blocked=!selected.length||changed()||clipWaiting();
   consent.disabled=blocked;
   const untimed=selected.some(row=>row.start===null||row.end===null);
   btn('json').disabled=btn('text').disabled=!consent.checked||blocked;
   btn('vtt').disabled=btn('text').disabled||untimed;
   el('vtt-info').hidden=!untimed||blocked;
 }
 function review(){
   const picked=el('picked');
   picked.replaceChildren();
   const rows=changed()?[]:count();
   el('count').textContent=rows.length+' '+w('chosen');
   el('total').textContent=rows.length+' / '+(changed()?0:state().rows.length)+' '+w('chosen');
   setStatus('summary',changed()&&own.rows.length?'dirty':rows.length?'approvedExport':'noExport');
   for(const row of rows){
    const item=note('li','');
    item.append(note('strong','',[[exact(row.start),exact(row.end)].filter(Boolean).join(' – '),labels[lang][row.kind]].filter(Boolean).join(' · ')),note('p','',row.body));
    picked.append(item);
   }
   el('attest').textContent=w(sample?'fictional':'permission');
   canExport();
 }
 function drawList(){
   list.replaceChildren();
   const rows=state().rows;
   if(!changed())rows.forEach((row,i)=>{
     if(!matches(row,search.value)||scope.value==='included'&&!row.included)return;
     const li=note('li','fn-row');
     li.dataset.index=String(i);
     const seek=document.createElement('button');
     seek.type='button';seek.className='fn-timestamp';
     seek.textContent=row.start===null?'#'+(i+1):exact(row.start);
     const playable=!sample&&clipLimit!==undefined&&row.start!==null;
     seek.setAttribute('aria-label',w(playable?'seek':'open')+' '+seek.textContent);
     seek.addEventListener('click',()=>{
      state().focus=i;
      if(playable&&row.start!==null){
       player.pause();
       player.currentTime=row.start;
      }
      updateTrack();
      if(window.matchMedia('(max-width: 850px)').matches){
       (playable?player:el('selected-cue')).scrollIntoView({block:'center'});
      }
     });
     const text=note('div','fn-entry');
     const tag=note('span','fn-kind',labels[lang][row.kind]);tag.dataset.kind=row.kind;
     const pencil=document.createElement('button');pencil.type='button';pencil.className='fn-edit';
     pencil.textContent=w('editing');pencil.setAttribute('aria-label',w('editing')+' '+(i+1));
     pencil.addEventListener('click',()=>openEdit(i));
     const ctl=note('label','fn-mark');
     const box=document.createElement('input');box.type='checkbox';box.autocomplete='off';
     box.checked=row.included;box.setAttribute('aria-label',w('include')+' '+(i+1));
     ctl.append(box,note('span','',w('include')));
     box.addEventListener('change',()=>{
      row.included=box.checked;state().modified=true;
      li.classList.toggle('picked',box.checked);dirty();review();
      if(scope.value==='included'&&!row.included){drawList();scope.focus()}
     });
     const actions=note('div','fn-choices');
     actions.append(ctl,pencil);
     text.append(tag,note('p','fn-line',row.body),actions);
     li.classList.toggle('picked',row.included);
     li.append(seek,text);list.append(li);
   });
   el('empty').hidden=!!list.childElementCount;
   if(!changed()&&list.childElementCount&&(sample||clipLimit===undefined)&&!list.querySelector('li[data-index="'+state().focus+'"]')){
    state().focus=Number((list.firstElementChild as HTMLElement).dataset.index);
   }
   setStatus('empty',changed()&&own.rows.length?'dirty':rows.length&&!changed()?'empty':'blank');
   updateTrack();
 }
 const update=()=>{drawList();review()};
 function resetFilters(){
   scope.value='all';search.value='';
 }
 function translate(){
  root.lang=lang;
  root.querySelectorAll<HTMLElement>('[data-word]').forEach(n=>n.textContent=w(n.dataset.word as Word));
  root.querySelectorAll<HTMLElement>('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.lang===lang)));
  root.querySelectorAll<HTMLElement>('[data-mode]').forEach(n=>n.setAttribute('aria-pressed',String((n.dataset.mode==='demo')===sample)));
  root.querySelector<HTMLElement>('.fn-langs')!.setAttribute('aria-label',w('lang'));
  el('mode').setAttribute('aria-label',w('modes'));
  search.placeholder=w('placeholder');search.setAttribute('aria-label',w('find'));scope.setAttribute('aria-label',w('selection'));
  player.setAttribute('aria-label',w('playback'));source.placeholder=w('hint');
  el<HTMLImageElement>('photo').alt=w('examplePhoto');
  for(const o of choose('category').options)o.textContent=labels[lang][o.value as Category];
  el('own').hidden=sample;el('example').hidden=!sample;
  setStatus('clip-status',clipState??undefined);
  setStatus('source-status',pending&&own.rows.length?'dirty':own.modified&&!pending?'reviewed':undefined);
  resetFilters();dirty();update();
 }
 function openEdit(i:number){
  const row=state().rows[i];
  editing=i;
  el<HTMLTextAreaElement>('body').value=row.body;
  input('from').value=exact(row.start);input('to').value=exact(row.end);
  choose('category').value=row.kind;
  setStatus('edit-error');player.pause();edit.showModal();edit.scrollTop=0;
 }
 function saveEdit(){
  const session=state();
  const from=input('from').value.trim(),to=input('to').value.trim();
  const start=from?readTime(from):null,end=to?readTime(to):null;
  const body=clean(el<HTMLTextAreaElement>('body').value);
  const kind=choose('category').value as Category;
  if((from&&start===null)||(to&&end===null)||!roles.includes(kind))return setStatus('edit-error','invalidTime');
  if(editing<0||!session.rows[editing])return;
  const next=session.rows.slice();
  next[editing]={...next[editing],start,end,body,kind};
  try{validate(next,sample?undefined:clipLimit)}catch(e){el('edit-error').textContent=explain(e);return}
  session.rows=next;session.focus=editing;session.modified=true;
  edit.close();dirty();resetFilters();update();
  setStatus('feedback','edited');
  if(!sample)setStatus('source-status','reviewed');
  list.querySelectorAll<HTMLButtonElement>('.fn-edit')[editing]?.focus({preventScroll:true});
 }
 function sourceEdit(){
  pending=true;dirty();
  setStatus('source-status',own.rows.length?'dirty':undefined);
  update();
 }
 function parse(){
  try{
   const rows=readNotes(source.value,clipLimit);
   if(own.modified&&!window.confirm(w('replacement')))return;
   own={rows,focus:0,modified:false};pending=false;
   resetFilters();dirty();setStatus('source-status');update();
   el('review').scrollIntoView({block:'start'});
   search.focus({preventScroll:true});
  }catch(err){el('source-status').textContent=explain(err)}
 }
 async function loadText(){
  const file=ownFile.files?.[0];if(!file)return;
  ownFile.value='';
  const ticket=++fileTicket;
  if(file.size>maxima.file||!/\.(srt|vtt|txt)$/i.test(file.name))return setStatus('source-status','readFail');
  try{
   const result=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
   if(ticket!==fileTicket||sample)return;
   if(result.includes('\u0000'))return setStatus('source-status','readFail');
   if(result.length>maxima.chars)return setStatus('source-status','size');
   if(source.value&&result!==source.value&&!window.confirm(w('replaceSource')))return;
   source.value=result;sourceEdit();
  }catch{setStatus('source-status','readFail')}
 }
 function removeClip(){
  player.pause();
  player.removeAttribute('src');player.load();
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  clipLimit=undefined;objectUrl='';clip.value='';
  input('enable').checked=false;el('hotkeys').hidden=true;
  player.hidden=btn('now').hidden=btn('remove').hidden=true;
  player.classList.remove('is-audio');
  setClip();dirty();update();
 }
 function loadClip(){
  const file=clip.files?.[0];if(!file)return;
  removeClip();
  if(file.size>maxima.media)return setClip('maxClip');
  if(!file.size||!(/^(audio|video)\//.test(file.type)||/\.(mp4|webm|mov|wav|ogg|m4a|mp3)$/i.test(file.name)))return setClip('minClip');
  objectUrl=URL.createObjectURL(file);
  player.src=objectUrl;btn('remove').hidden=false;setClip('processing');
  canExport();
 }
 function readyClip(){
  if(!objectUrl||player.currentSrc!==objectUrl)return;
  const seconds=player.duration;
  if(!Number.isFinite(seconds)||seconds<=0||seconds>maxima.seconds){
   removeClip();return setClip('maxClip');
  }
  if(own.rows.length&&!pending){
   try{validate(own.rows,seconds)}catch(e){
    removeClip();el('clip-status').textContent=explain(e);return;
   }
  }
  clipLimit=seconds;
  player.classList.toggle('is-audio',player.videoWidth===0);
  player.hidden=btn('now').hidden=el('hotkeys').hidden=false;setClip('ready');update();
 }
 function save(kind:'text'|'json'|'vtt'){
  if(changed()||clipWaiting())return;
  const packet=exportRows(state().rows,consent.checked,lang,sample);
  if(!packet||!packet[kind])return;
  const ext=kind==='text'?'txt':kind;
  download('aresyn-notes-'+lang+(sample?'-example':'')+'.'+ext,packet[kind],{text:'text/plain',json:'application/json',vtt:'text/vtt'}[kind]);
  setStatus('feedback','done');
 }
 for(const button of root.querySelectorAll<HTMLButtonElement>('[data-mode]'))button.addEventListener('click',()=>{
  if((button.dataset.mode==='demo')===sample)return;
  player.pause();fileTicket++;sample=!sample;translate();
 });
 for(const button of root.querySelectorAll<HTMLButtonElement>('[data-lang]'))button.addEventListener('click',()=>{
  if(button.dataset.lang===lang)return;
  lang=button.dataset.lang==='de'?'de':'en';player.pause();translate();
  if(root.hasAttribute('data-offline'))return;
  const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
 });
 btn('try').addEventListener('click',()=>{
   resetFilters();search.value=w('term');drawList();
   el('review').scrollIntoView({block:'start'});search.focus({preventScroll:true});
 });
 btn('reset').addEventListener('click',()=>{
   if(examples[lang].modified&&!window.confirm(w('replacement')))return;
   examples[lang]=demo(lang);translate();
 });
 btn('wipe').addEventListener('click',()=>{
   if((source.value||own.rows.length||objectUrl)&&!window.confirm(w('wipe')))return;
   fileTicket++;own=fresh();pending=false;source.value='';ownFile.value='';
   el<HTMLTextAreaElement>('body').value='';input('from').value=input('to').value='';
   removeClip();translate();source.focus();
 });
 edit.addEventListener('input',()=>{setStatus('edit-error')});
 btn('cancel').addEventListener('click',()=>edit.close());
 btn('save').addEventListener('click',saveEdit);
 search.addEventListener('input',drawList);
 scope.addEventListener('change',drawList);
 consent.addEventListener('change',()=>{canExport();setStatus('feedback')});
 for(const kind of ['text','json','vtt'] as const)btn(kind).addEventListener('click',()=>save(kind));
 source.addEventListener('input',()=>{fileTicket++;sourceEdit()});
 ownFile.addEventListener('change',loadText);
 btn('create').addEventListener('click',parse);
 btn('now').addEventListener('click',()=>{
   if(clipLimit===undefined)return;
   const current=Math.min(Math.floor(player.currentTime*1000),Math.ceil(clipLimit*1000)-1)/1000;
   const start=source.selectionStart;
   const marker=(start&&source.value[start-1]!=='\n'?'\n':'')+exact(current)+' ';
   fileTicket++;source.setRangeText(marker,start,start,'end');sourceEdit();source.focus();
 });
 clip.addEventListener('change',loadClip);btn('remove').addEventListener('click',removeClip);
 player.addEventListener('loadedmetadata',readyClip);
 player.addEventListener('error',()=>{if(objectUrl&&player.currentSrc===objectUrl){removeClip();setClip('minClip')}});
 player.addEventListener('timeupdate',()=>{
  if(sample||changed()||clipLimit===undefined)return;
  const i=currentCue(own.rows,player.currentTime);
  if(i!==own.focus){own.focus=i;updateTrack()}
 });
 // Optional keyboard review only. Never start playback on file selection or while typing.
 window.addEventListener('keydown',event=>{
   if(sample||clipLimit===undefined||!input('enable').checked||edit.open||document.querySelector('dialog[open]')||
      event.repeat||event.defaultPrevented||event.isComposing||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||
      (event.target instanceof Element&&event.target.closest('input:not([type="checkbox"]),textarea,select,[contenteditable],video')))return;
   const key=event.key.toLowerCase();
   if(!['j','k','l'].includes(key))return;
   event.preventDefault();
   if(key==='k'){
    if(player.paused){
      const current=objectUrl;
      void player.play().catch(()=>{if(current&&objectUrl===current)setClip('playIssue')});
    }else player.pause();
   }else player.currentTime=Math.max(0,Math.min(clipLimit,player.currentTime+(key==='j'?-5:5)));
 });
 window.addEventListener('pagehide',e=>{player.pause();if(!e.persisted&&objectUrl)URL.revokeObjectURL(objectUrl)});
 translate();root.querySelector<HTMLElement>('.fn-app')!.hidden=false;root.querySelector<HTMLElement>('.fn-langs')!.hidden=false;
}
