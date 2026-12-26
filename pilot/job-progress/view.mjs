import {planHeader,movementHeader,readDay,viewDay,queues,operations,clock,minutes,show,elapsed,cleanMove,movementFile,handover} from './model.mjs';
import {demoPlan,demoRows} from './sample.mjs';

const $=id=>document.getElementById(id);
const write=(id,value)=>{$(id).textContent=value};
function node(tag,txt,cls){
 const el=document.createElement(tag);
 if(txt!==undefined)el.textContent=txt;
 if(cls)el.className=cls;
 return el;
}
const listen=(id,fn,evt='click')=>$(id).addEventListener(evt,fn);
function note(msg='',bad=false){
 write('notice',msg);
 $('notice').classList.toggle('bad',bad);
}
function error(id,message){
 write(id,message);
 if(message)$(id).focus();
}
function create(plan,postings,at=840){
 const day=readDay(plan,postings);
 return {plan,postings,at,day,selected:day.orders[0].job,added:[]};
}
let sample=create(demoPlan,demoRows),local=null,active=sample,report,current;
const fictional=()=>active===sample;
const count=(n,one,many=one+'s')=>show(n)+' '+(n===1?one:many);
const times=[...$('times').querySelectorAll('button')];
function segment(n,total,key){
 const part=node('i',undefined,key);
 part.style.width=(100*n/total)+'%';
 return part;
}
function progress(n,total){
 const div=node('span',undefined,'progress');
 div.setAttribute('aria-hidden','true');
 div.append(segment(n,total));
 return div;
}
function orderButton(j){
 const btn=node('button');
 btn.setAttribute('aria-pressed',String(j.job===current.job));
 const line=node('span',undefined,'bar');
 line.append(node('span',j.status,j.missed||j.queue.held?'due':''),node('small',show(j.queue.packed)+' / '+show(j.qty)+' packed'));
 btn.append(node('strong',j.job),line,progress(j.queue.packed,j.qty));
 btn.addEventListener('click',()=>{
  active.selected=j.job;
  render();
  $('job').focus({preventScroll:true});
  $('detail').scrollIntoView({block:'nearest'});
 });
 return btn;
}
function finding(j){
 const {waiting,review,held,ready}=j.queue;
 if(!j.pending)return count(j.qty,'piece')+' packed. Confirm dispatch separately with the shipping team.';
 const messages=[];
 if(ready)messages.push(show(ready)+' '+(ready===1?'piece is':'pieces are')+' clear to pack.');
 if(held)messages.push(show(held)+' '+(held===1?'is':'are')+' on hold. Ask the quality team before recording a release.');
 if(review)messages.push(count(review,'piece')+' still '+(review===1?'needs':'need')+' inspection.');
 if(waiting)messages.push(show(waiting)+' still to make.');
 return messages.join(' ');
}
function checkpoint(step,total){
 const {by,reached,short,due,late}=step;
 const row=node('div',undefined,'checkpoint'+(due||late?' warn':''));
 const name=node('div'),qty=node('div',show(step.actual)+' / '+show(total));
 name.append(node('strong',step.name),node('small','Target '+clock(by)));
 qty.append(progress(step.actual,total));
 let timing;
 if(reached!==null)timing='Done '+clock(reached)+' · '+(late?elapsed(reached-by)+' late':'On time');
 else if(due)timing=show(short)+' short · '+(by===report.at?'Due now':elapsed(report.at-by)+' late');
 else timing=show(short)+' left · '+elapsed(by-report.at)+' to target';
 row.append(name,qty,node('span',timing));
 return row;
}
function render(){
 report=viewDay(active.day,active.at);
 current=report.jobs.find(j=>j.job===active.selected);
 const j=current;
 closeRecord();
 note();
 write('recordNote','');
 showClear(false);
 draftNote();
 write('origin',fictional()?(active.added.length?'Edited fictional shift':'Fictional shift'):'Your local lists');
 $('switch').hidden=fictional();
 $('forget').hidden=!local&&!dirty();
 $('cutoff').value=clock(report.at);
 for(const b of times)b.setAttribute('aria-pressed',String(b.dataset.time===clock(report.at)));
 for(const [key,value] of Object.entries({planned:report.planned,packed:report.sum.packed,holds:report.sum.held,late:report.late})){
  write(key,show(value));
  $(key).classList.toggle('long',show(value).length>=8);
  $(key).classList.toggle('attention',['holds','late'].includes(key)&&!!value);
 }
 write('counter',report.completed+' of '+report.jobs.length+' packed');
 $('orders').replaceChildren(...report.jobs.map(orderButton));
 const chosen=$('orders').querySelector('[aria-pressed="true"]');
 if(chosen.offsetLeft<$('orders').scrollLeft||chosen.offsetLeft+chosen.offsetWidth>$('orders').scrollLeft+$('orders').clientWidth){
  $('orders').scrollLeft=chosen.offsetLeft-6;
 }
 if(chosen.offsetTop<$('orders').scrollTop||chosen.offsetTop+chosen.offsetHeight>$('orders').scrollTop+$('orders').clientHeight){
  $('orders').scrollTop=chosen.offsetTop-6;
 }
 write('cut-note',report.later?count(report.later,'later movement')+' excluded at '+clock(report.at)+'.':'All recorded movements included at '+clock(report.at)+'.');
 $('duplicates').hidden=!report.repeats.length;
 write('dup-count',count(report.repeats.length,'repeat')+' ignored');
 $('dup-list').replaceChildren(...report.repeats.map(e=>node('li',e.job+' / '+e.ref+' · Line '+e.line+' repeats line '+e.first)));
 write('job',j.job);
 write('detailLabel','Selected order · '+clock(report.at));
 write('finding',finding(j));
 write('pieces',count(j.qty,'piece'));
 write('legend-note','Each piece appears once. Only cleared pieces can move into packing.');
 $('spectrum').replaceChildren();
 $('legend').replaceChildren();
 for(const [key,name] of Object.entries(queues)){
  const n=j.queue[key],pair=node('div'),label=node('dt');
  label.append(node('i',undefined,key),name);
  pair.append(label,node('dd',show(n)));
  $('legend').append(pair);
  if(n)$('spectrum').append(segment(n,j.qty,key));
 }
 write('goal','Full order · '+count(j.qty,'piece'));
 $('checkpoints').replaceChildren(...j.steps.map(s=>checkpoint(s,j.qty)));
 $('openRecord').hidden=!j.pending;
 $('undo').hidden=!active.added.length;
 const last=active.added.at(-1);
 if(last)write('undo','Undo '+last.job+' / '+last.ref);
 $('reset').hidden=!fictional()||(!active.added.length&&report.at===840&&j.job==='WO-204');
 $('shortcut').hidden=!(fictional()&&j.job==='WO-204'&&!active.added.length&&report.at===840);
 write('shortcut','Try packing the remaining 30 →');
 write('history-title','Movement history · '+j.history.length);
 $('history').replaceChildren(...j.history.map(e=>{
  const row=node('li'),details=node('div',operations[e.step].what);
  details.append(node('b',e.ref));
  row.append(node('time',clock(e.time)),details,node('strong',show(e.qty)));
  return row;
 }));
 if(!j.history.length)$('history').append(node('li','No movements by '+clock(report.at)+'.','empty'));
}
function changeAt(value){
 try{
  active.at=minutes(value);
  render();
  if(!$('editor').hidden)draftNote();
 }catch(e){
  $('cutoff').value=clock(active.at);
  note(e.message+' Review still shows '+clock(active.at)+'.',true);
 }
}
for(const b of times)b.addEventListener('click',()=>changeAt(b.dataset.time));
listen('cutoff',()=>changeAt($('cutoff').value),'change');

for(const [code,op] of Object.entries(operations)){
 const option=node('option',op.name);
 option.value=code;
 $('action').append(option);
}
function resetApproval(){
 $('approved').checked=false;
 write('moveError','');
}
for(const field of ['quantity','reference'])listen(field,resetApproval,'input');
function available(){
 const code=$('action').value,op=operations[code];
 const n=current.queue[op.from];
 write('available',queues[op.from]+' · '+count(n,'piece')+' available at '+clock(active.at)+'.');
 $('agree').hidden=code!=='RELEASE';
 resetApproval();
 write('releaseNote',fictional()?'Assume the quality team approved these pieces in the fictional example.':'I have checked an authorised release for these pieces against the original record.');
 $('fill').hidden=!n;
 write('fill','Use '+show(n)+' available');
}
function closeRecord(){
 $('record').hidden=true;
 $('openRecord').setAttribute('aria-expanded','false');
 $('approved').checked=false;
 $('reference').value=$('quantity').value='';
 write('moveError','');
}
function record(shortcut){
 write('recordNote','');
 if(!fictional()&&dirty()){
  write('recordNote','You have unapplied edits. Review your lists or revert the editor before recording a movement.');
  return;
 }
 const later=active.day.entries.filter(e=>e.job===current.job&&e.time>active.at);
 if(later.length){
  write('recordNote','This order has later records. Set the review to '+clock(later.at(-1).time)+' or later to add a movement.');
  return;
 }
 setEditor(false);
 $('record').hidden=false;
 $('openRecord').setAttribute('aria-expanded','true');
 write('recordTitle','Record for '+current.job+' at '+clock(active.at));
 write('recordInfo',fictional()?'Try a change to this example. Undo it or reset the shift at any time.':'Use a unique reference from your anonymised list. This only changes your local copy.');
 $('action').value=['PACK','PASS','MAKE','RELEASE'].find(k=>current.queue[operations[k].from]>0);
 $('quantity').value=shortcut?'30':'';
 $('reference').value='';
 if(fictional()){
  let i=1,ref;
  do{ref='TRY-'+String(i++).padStart(2,'0')}while(current.history.some(e=>e.ref===ref));
  $('reference').value=ref;
 }
 available();
 $('record').scrollIntoView({block:'nearest'});
 $(shortcut?'add':'action').focus({preventScroll:true});
}
listen('openRecord',()=>record(false));
listen('shortcut',()=>record(true));
listen('cancel',()=>{closeRecord();$('openRecord').focus()});
listen('action',available,'change');
listen('fill',()=>{
 $('quantity').value=String(current.queue[operations[$('action').value].from]);
 resetApproval();
 $('quantity').focus();
});
function linesWithEntries(state,extra){
 const rows=state.added.map(x=>x.row);
 if(extra)rows.push(extra);
 if(!rows.length)return state.postings;
 const sep=state.postings.split(/\r?\n/).find(s=>s.trim()).includes('\t')?'\t':',';
 return state.postings.trimEnd()+'\n'+rows.map(r=>r.replaceAll(',',sep)).join('\n');
}
listen('add',()=>{
 try{
  const step=$('action').value;
  if(step==='RELEASE'&&!$('approved').checked)throw Error('Check the quality approval before clearing a hold.');
  const row=cleanMove({job:current.job,time:clock(active.at),step,ref:$('reference').value,pieces:$('quantity').value});
  const [,job,ref,,qty]=row.split(',');
  const op=operations[step],n=current.queue[op.from];
  if(!current.history.some(e=>e.ref===ref)&&Number(qty)>n){
   const why=step==='PACK'&&current.queue.held?' Held pieces need a separate release.':' Check earlier steps and times.';
   throw Error('You entered '+show(Number(qty))+'. '+queues[op.from]+' has '+show(n)+' available.'+why);
  }
  const day=readDay(active.plan,linesWithEntries(active,row));
  if(day.repeats.length>active.day.repeats.length)throw Error('This reference and movement are already included. Nothing was added.');
  active.added.push({job,ref,row});
  active.day=day;
  if(!fictional())revert();
  render();
  write('recordNote',operations[step].what+' · '+count(Number(qty),'piece')+' recorded here under '+ref+'.');
  $('job').focus();
 }catch(e){error('moveError',e.message)}
});
listen('undo',()=>{
 if(!fictional()&&dirty()){
  write('recordNote','Review your edits or revert the editor before undoing an entry.');
  return;
 }
 const last=active.added.pop();
 active.day=readDay(active.plan,linesWithEntries(active));
 active.selected=last.job;
 if(!fictional())revert();
 render();
 write('recordNote','Removed '+last.job+' / '+last.ref+'.');
 $('job').focus();
});
listen('reset',()=>{
 sample=create(demoPlan,demoRows);
 active=sample;
 render();
 write('recordNote','Returned to the fictional shift at 14:00.');
 $('job').focus();
});

let originalPlan='',originalRows='';
const dirty=()=>$('plan').value!==originalPlan||$('postings').value!==originalRows;
function revert(){
 originalPlan=$('plan').value=local?.plan??planHeader+'\n';
 originalRows=$('postings').value=local?linesWithEntries(local):movementHeader+'\n';
 write('editError','');
 $('forget').hidden=!local;
}
function draftNote(){
 write('edit',dirty()?'Resume edits':!local?'Use my lists':fictional()?'Review my lists':'Edit my lists');
 $('forget').hidden=!local&&!dirty();
 note(dirty()?'Draft changes are waiting. The numbers and exports still use the last review.':'',dirty());
}
function setEditor(open){
 $('editor').hidden=!open;
 $('edit').setAttribute('aria-expanded',String(open));
 if(open){closeRecord();$('editTitle').focus()}
 draftNote();
}
listen('edit',()=>{
 if(fictional()&&local&&!dirty()){
  active=local;
  setEditor(false);
  render();
  note('Returned to your local review at '+clock(active.at)+'.');
 }else setEditor(true);
});
listen('hide-editor',()=>{setEditor(false);$('edit').focus()});
for(const id of ['plan','postings'])listen(id,()=>{write('editError','');draftNote()},'input');
listen('reset-editor',()=>{revert();draftNote();$('plan').focus()});
listen('apply',()=>{
 try{
  if(!dirty()&&local){
   active=local;
   setEditor(false);
   render();
   note('Returned to the existing review at '+clock(active.at)+'.');
   $('notice').focus();
   return;
  }
  const next=create($('plan').value,$('postings').value,active.at);
  local=active=next;
  revert();
  setEditor(false);
  render();
  note('Reviewed '+count(local.day.orders.length,'job')+' at '+clock(local.at)+'. Check later records by changing the review time.');
  $('notice').focus();
 }catch(e){error('editError',e.message+' The previous review is unchanged.')}
});
listen('switch',()=>{
 active=sample;
 setEditor(false);
 render();
 draftNote();
 $('edit').focus();
});
function showClear(open){
 $('confirmClear').hidden=$('keep').hidden=!open;
 if(open)$('keep').focus();
}
listen('forget',()=>showClear(true));
listen('keep',()=>{showClear(false);$('forget').focus()});
listen('confirmClear',()=>{
 local=null;
 active=sample;
 revert();
 setEditor(false);
 render();
 note('Local lists and drafts cleared. Any files you saved remain on this device.');
 $('notice').focus();
});

function save(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
 const link=node('a');
 link.href=url;
 link.download=name;
 document.body.append(link);
 link.click();
 link.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),30000);
}
const prefix=()=>fictional()?'example-':'local-';
listen('save-plan',()=>save('example-plan.csv',demoPlan.replaceAll('\n','\r\n')+'\r\n','text/csv'));
listen('save-sample',()=>save('example-movements.csv',demoRows.replaceAll('\n','\r\n')+'\r\n','text/csv'));
listen('download',()=>save(prefix()+'handover-'+clock(report.at).replace(':','')+'.txt',handover(report,fictional())+'\n','text/plain'));
listen('export',()=>save(prefix()+'movements.csv',movementFile(active.day),'text/csv'));
listen('print',()=>window.print());
revert();
render();
