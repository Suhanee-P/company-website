import {download,asCsv} from './files';
import {
 combine,currentRows,examples,fields,filterRows,limit,localDay,maxBytes,pack,phaseOf,
 statusOf,storageKey,unpack,type Entry
} from './tracker';

export function startBoard(){
 const el=(id:string)=>document.getElementById(id)!;
 const btn=(id:string)=>el(id) as HTMLButtonElement;
 const field=(id:string)=>el(id) as HTMLInputElement;
 const text=(id:string,s:string)=>el(id).textContent=s;
 const form=el('entry') as HTMLFormElement;
 const make=(tag:string,label:string,cls='')=>{const n=document.createElement(tag);n.textContent=label;n.className=cls;return n};
 const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-phase]'));
 const sample=examples();
 let records:Entry[]=[],editing='',writable=true,stale=false,snapshot:string|null=null,preview=false,maximum=24;
 let pending:Entry[]=[];
 const warning=(s:string)=>{el('warning').hidden=!s;text('warning',s)};
 const changed='A different tab changed this log. Save a backup of this view if needed, then reload to get the latest entries.';
 const volatile='Changes stay in this tab only. Save a backup before leaving.';
 try{
  snapshot=localStorage.getItem(storageKey);
  records=currentRows(JSON.parse(snapshot??'[]'));
 }catch{
  writable=false;
  warning('The stored log could not be read. No local data will be overwritten. '+volatile);
 }
 function checkLatest(){
  if(stale)return false;
  if(writable){
   try{if(localStorage.getItem(storageKey)!==snapshot){stale=true;warning(changed);return false}}
   catch{writable=false;warning(volatile)}
  }
  return true;
 }
 function save(next:Entry[]){
  if(!checkLatest())return false;
  if(writable){
   try{
    const data=JSON.stringify(next);
    localStorage.setItem(storageKey,data);
    snapshot=data;
   }catch{writable=false;warning(volatile)}
  }
  records=next;
  text('feedback',writable?'Changes saved in this browser.':volatile);
  return true;
 }
 window.addEventListener('storage',e=>{if((e.key===storageKey||e.key===null)&&!checkLatest())render()});
 function clearPending(){
  pending=[];el('import-preview').hidden=true;text('import-msg','');text('conflicts','');
 }
 function resetView(){
  field('filter').value='all';field('search').value='';maximum=24;
 }
 function finish(){
  editing='';form.reset();form.hidden=true;text('form-note','');
 }
 function top(){
  el('log-heading').scrollIntoView({block:'start'});
 }
 function changeMode(){
  if(!form.hidden)return;
  clearPending();preview=!preview;resetView();text('feedback','');render();
  btn('demo').focus({preventScroll:true});top();
 }
 function edit(entry?:Entry){
  if(stale||!form.hidden)return;
  if(!entry&&records.length>=limit){text('feedback','This log has reached '+limit+' enquiries. Save a backup first.');return}
  preview=false;clearPending();text('feedback','');form.hidden=false;
  editing=entry?.id||'';
  fields.forEach(k=>field(k).value=entry?entry[k]:k==='stage'?'Enquiry':k==='due'?localDay():'');
  text('form-title',entry?'Edit enquiry':'Add an enquiry');text('save',entry?'Save changes':'Save enquiry');
  render();field('account').focus({preventScroll:true});form.scrollIntoView({block:'start'});
 }
 function remove(entry:Entry){
  if(stale||preview||!form.hidden||!confirm('Remove the entry for '+entry.account+' from this browser?'))return;
  if(save(records.filter(r=>r.id!==entry.id))){clearPending();render()}
 }
 function showCard(entry:Entry,now:string){
  const card=make('article','','panel'),state=statusOf(entry,now);
  card.append(
   make('div',state+' · '+entry.due,'tag'+(['Overdue','Due today'].includes(state)?' urgent':'')),
   make('h3',entry.account),make('p',entry.item+' · '+entry.stage,'description'),
   make('p',entry.action,'task'),make('p','Owner · '+entry.owner,'small owner')
  );
  if(!preview){
   const controls=make('div','','actions no-print');
   for(const [label,callback] of [['Edit',edit],['Remove',remove]] as const){
    const b=make('button',label,'link') as HTMLButtonElement;
    b.setAttribute('aria-label',label+' '+entry.account+' '+entry.item);
    b.disabled=stale||!form.hidden;
    b.addEventListener('click',()=>callback(entry));controls.append(b);
   }
   card.append(controls);
  }
  return card;
 }
 function render(){
  const now=localDay(),active=preview?sample:records;
  const key=field('filter').value,query=field('search').value;
  const open=filterRows(active,'open','',now),due=filterRows(active,'due','',now);
  text('log-heading',preview?'Example sample log':'Your sample log');
  text('mode',preview?'Five fictional enquiries. These examples are read-only and never saved.':writable?'Stored in this browser on this device. Back up before clearing browser data.':volatile);
  text('demo',preview?'Open my log':'View example');
  btn('new').disabled=stale||!form.hidden;btn('demo').disabled=!form.hidden;
  text('counts',open.length+' open · '+due.length+' due or overdue · '+(active.length-open.length)+' closed');
  text('show-due',key==='due'?'All stages':'Show due only');
  for(const b of buttons){
   const phase=b.dataset.phase!;
   const count=active.filter(r=>phaseOf(r.stage)===phase).length;
   text('count-'+phase,String(count));
   b.setAttribute('aria-pressed',String(key===phase));
   b.querySelector<HTMLElement>('i')!.style.width=(active.length?count*100/active.length:0)+'%';
  }
  const list=el('entries'),rows=filterRows(active,key,query,now);
  list.replaceChildren();
  const display=rows.length===1?'Showing 1':('Showing '+Math.min(maximum,rows.length)+' of '+rows.length);
  text('shown',!active.length?'No enquiries yet. Add your first entry or open a backup below.':!rows.length?'No entries match this view.':display+(preview?' fictional':'')+(rows.length===1?' entry.':' entries.'));
  rows.slice(0,maximum).forEach(r=>list.append(showCard(r,now)));
  btn('more').hidden=rows.length<=maximum;
  el('copy-log').hidden=preview;el('try-real').hidden=!preview;
  btn('csv').disabled=btn('backup').disabled=preview||!records.length;
  btn('restore').disabled=btn('merge').disabled=stale||!form.hidden;
 }
 function filter(key:string){
  field('filter').value=key;maximum=24;render();
 }
 buttons.forEach(b=>b.addEventListener('click',()=>filter(field('filter').value===b.dataset.phase?'all':b.dataset.phase!)));
 btn('show-due').addEventListener('click',()=>filter(field('filter').value==='due'?'all':'due'));
 el('filter').addEventListener('change',()=>filter(field('filter').value));
 el('search').addEventListener('input',()=>{maximum=24;render()});
 btn('more').addEventListener('click',()=>{maximum+=24;render()});
 btn('new').addEventListener('click',()=>edit());
 for(const id of ['demo','leave'])btn(id).addEventListener('click',changeMode);
 btn('cancel').addEventListener('click',()=>{finish();render();btn('new').focus()});
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(preview||form.hidden)return;
  const data=Object.fromEntries(fields.map(k=>[k,field(k).value.trim()]));
  let entry:Entry;
  try{entry=currentRows([{...data,id:editing||crypto.randomUUID()}])[0]}
  catch{text('form-note','Complete all fields and use a valid follow-up date.');return}
  const next=editing?records.map(r=>r.id===editing?entry:r):[...records,entry];
  if(!save(next)){text('form-note',changed);return}
  finish();resetView();render();btn('new').focus({preventScroll:true});top();
 });
 btn('csv').addEventListener('click',()=>{
  if(!preview&&records.length)download('sample-tracker-'+localDay()+'.csv',asCsv([
   ['Account','Product','Stage','Next action','Owner','Follow-up date'],...records.map(r=>fields.map(k=>r[k]))
  ]),'text/csv');
 });
 btn('backup').addEventListener('click',()=>{
  if(!preview&&records.length)download('sample-backup-'+localDay()+'.json',pack(records),'application/json');
 });
 btn('restore').addEventListener('click',()=>{clearPending();field('file').click()});
 field('file').addEventListener('change',async()=>{
  const file=field('file').files?.[0];field('file').value='';
  if(!file||preview||!form.hidden)return;
  clearPending();
  try{
   if(file.size>maxBytes)throw Error('Choose a backup up to 3 MB.');
   const incoming=unpack(await file.text());
   if(preview||!form.hidden)return;
   const {additions,duplicates,conflicts}=combine(records,incoming);
   pending=additions;
   const summary=additions.length+' new · '+duplicates+(duplicates===1?' duplicate':' duplicates')+' · '+conflicts.length+(conflicts.length===1?' conflicting version.':' conflicting versions.');
   text('import-msg',summary+(pending.length?' Only new entries will be added.':' No changes made.'));
   if(conflicts.length)text('conflicts','Keeping your version of '+conflicts.slice(0,4).map(r=>r.account+' / '+r.item).join(', ')+(conflicts.length>4?' and '+(conflicts.length-4)+' more.':'.'));
   el('import-preview').hidden=!pending.length&&!conflicts.length;btn('merge').hidden=!pending.length;
   text('cancel-import',pending.length?'Cancel import':'Close');
  }catch(error){text('import-msg',error instanceof Error?error.message:'The backup could not be read.')}
 });
 btn('cancel-import').addEventListener('click',clearPending);
 btn('merge').addEventListener('click',()=>{
  if(!pending.length||preview||!form.hidden)return;
  const n=pending.length;
  if(save([...records,...pending])){
   clearPending();resetView();render();
   text('import-msg','Added '+n+(n===1?' new entry.':' new entries.')+(writable?'':' '+volatile));
  }else text('import-msg',changed);
 });
 preview=!records.length&&writable;
 el('board').hidden=false;
 resetView();render();
}
