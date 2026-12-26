import {evaluate,receive,replaceBlurredCopy,reviewCopy,undoReview,handoff,items} from './model.mjs';
import {example,firstKey,blurredKey,clearerCopy,changedReading} from './synthetic.mjs';

const el=id=>document.getElementById(id);
const put=(id,s)=>{el(id).textContent=s};
const make=(name,text='',cls='')=>{
 const e=document.createElement(name);
 if(text)e.textContent=text;
 if(cls)e.className=cls;
 return e;
};
const pair=(left,right)=>{const div=make('div');div.append(make('span',left),make('span',right));return div};
const names={ready:'Ready',review:'Check',outside:'Outside'};
const day=s=>Number(s.day.slice(-2))+' May';
const name=s=>'#'+s.ticket+' · Till '+s.till;
let state=example(),active=firstKey,displayed='',nextKey='';
function queue(rows,stats){
 put('purchase-total',String(stats.purchases));
 put('record-count',String(stats.ready));
 put('batch-total',stats.messages+' messages · '+stats.retries+(stats.retries===1?' retry':' retries'));
 const choices=el('choices'),compact=el('compact-list');
 choices.replaceChildren();
 compact.replaceChildren();
 for(const r of rows){
  const option=make('option',name(r.source)+' · '+day(r.source)+' · '+names[r.status]);
  option.value=r.key;option.selected=r.key===active;compact.append(option);
  const btn=make('button');
  btn.type='button';
  btn.setAttribute('aria-pressed',String(r.key===active));
  btn.setAttribute('aria-label',name(r.source)+' · '+day(r.source)+' · '+names[r.status]+' · '+r.label);
  btn.setAttribute('aria-controls','workspace');
  btn.append(make('i','',r.status),make('strong',name(r.source)),make('small',day(r.source)),make('span',r.label,'choice-label'));
  btn.addEventListener('click',()=>select(r.key));
  choices.append(btn);
 }
 const totals=el('totals');
 totals.replaceChildren();
 for(const key of ['ready','review','outside']){
  const v=make('span');
  v.append(make('b',String(stats[key])),names[key]);
  totals.append(v);
 }
}
function slip(row){
 const s=row.source;
 put('ticket-title','Receipt '+name(s));
 put('meta','Store '+s.shop+' · '+day(s)+' 2026 · '+s.time);
 el('state').className='pill '+row.status;
 put('state',row.status==='review'?'Needs review':row.status==='ready'?'Ready for preview':'Outside offer');
 el('printed-meta').replaceChildren(pair('Store '+s.shop,'Till '+s.till),pair(day(s)+' 2026',s.time));
 const lines=el('paper-lines');lines.replaceChildren();
 for(const [i,line] of s.lines.entries()){
   const tr=make('div','','paper-row');
   if(row.status==='review'&&row.events.some(e=>e.lines[i]?.code!==line.code))tr.classList.add('mark');
   const item=make('div');
   item.append(make('b',line.code),make('span',items[line.code]||'Print unclear'));
   tr.append(item,make('span','× '+line.units));lines.append(tr);
 }
 put('units',s.lines.reduce((n,l)=>n+l.units,0));
 put('copy-id','TICKET '+s.ticket);
}
function readings(row,rows){
 put('rule',row.label);put('reason',row.detail);
 const target=el('readings');target.replaceChildren();
 for(const e of row.events){
  const tr=make('div','','reading');
  const label=make('span',e.channel==='web'?'Web':'Chat');
  label.append(make('small',e.event));
  const codes=make('div','','codes');
  for(const l of e.lines){
    const matches=row.source.lines.some(item=>item.code===l.code&&l.units===item.units);
    codes.append(make('code',l.code+(l.units===1?'':' ×'+l.units),matches?'':'alert'));
  }
  tr.append(label,codes);
  target.append(tr);
 }
 if(row.replays)target.append(make('p',row.replays+(row.replays===1?' repeated update ignored.':' repeated updates ignored.'),'retried'));
 el('confirm').hidden=!row.usable;
 el('undo').hidden=!row.checked;
 el('clear-copy').hidden=active!==blurredKey||row.legible;
 nextKey=rows.find(r=>r.key!==active&&r.status==='review')?.key??'';
 el('next').hidden=!nextKey;
 const canConflict=active===firstKey&&!state.events.some(e=>e.event===changedReading.event);
 el('different').hidden=!canConflict;
 put('extra',canConflict?'Replay the same update or add a different reading from chat.':'Replay the last update. It should keep one purchase in the list.');
}
function show(message=''){
 const {rows,stats}=evaluate(state);
 const current=rows.find(r=>r.key===active);
 displayed=current.stamp;
 queue(rows,stats);
 slip(current);
 readings(current,rows);
 put('notice',message);
 el('board').hidden=false;
}
el('compact-list').addEventListener('change',event=>select(event.target.value));
el('back').onclick=()=>{
 const compact=el('compact-list');
 const current=window.matchMedia('(max-width:700px)').matches?compact:el('choices').querySelector('button[aria-pressed=true]');
 current.focus({preventScroll:true});
 el('queue-title').scrollIntoView({block:'center'});
};
function select(key){
 active=key;show();
 el('ticket-title').focus({preventScroll:true});
 if(window.matchMedia('(max-width:900px)').matches)el('workspace').scrollIntoView({block:'start'});
}
function mutate(update,message,focus=''){
 try{
   state=update();
   show(message);
   if(focus&&!el(focus).hidden)el(focus).focus({preventScroll:true});
   const note=el('notice').getBoundingClientRect();
   if(note.y<0||note.bottom>window.innerHeight)el('notice').scrollIntoView({block:'center'});
 }catch(error){put('notice',error.message)}
}
el('confirm').onclick=()=>mutate(()=>reviewCopy(state,active,displayed),'The printed codes were used. One record is ready for this purchase.','undo');
el('undo').onclick=()=>mutate(()=>undoReview(state,active),'Review reopened. This purchase is out of the preview.','confirm');
el('next').onclick=()=>select(nextKey);
el('clear-copy').onclick=()=>mutate(()=>replaceBlurredCopy(state,clearerCopy),'A clearer store copy is available. Check both codes before deciding.','confirm');
el('retry').onclick=()=>{
 const row=evaluate(state).rows.find(r=>r.key===active);
 mutate(()=>receive(state,row.events.at(-1)),'Repeated update ignored. No record was added.');
};
el('different').onclick=()=>{
 if(active!==firstKey||state.events.some(e=>e.event===changedReading.event))return;
 mutate(()=>receive(state,changedReading),'New reading from chat. This purchase needs review before it can appear in the preview.','confirm');
};
el('see').onclick=el('open-preview').onclick=()=>{
 const report=handoff(state);
 const {ready,purchases}=report.stats;
 put('preview-count',ready+' of '+purchases+' purchases are ready. Nothing has been sent.');
 const list=el('records');list.replaceChildren();
 for(const r of evaluate(state).rows.filter(r=>r.status==='ready')){
  const div=make('div','','record-row');
  div.append(make('strong',name(r.source)+' · '+day(r.source)),make('span',r.checked?'Checked against paper':'Matching items'));
  list.append(div);
 }
 put('json',JSON.stringify(report,null,2));
 el('preview').showModal();
};
el('close-dialog').onclick=()=>el('preview').close();
el('download').onclick=()=>{
 const report=JSON.stringify(handoff(state),null,2)+'\n';
 const url=URL.createObjectURL(new Blob([report],{type:'application/json'}));
 const link=make('a');link.download='aresyn-receipt-review-example.json';link.href=url;
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
};
el('start-over').onclick=()=>el('reset-dialog').showModal();
el('cancel-reset').onclick=()=>el('reset-dialog').close();
el('reset').onclick=()=>{
 el('reset-dialog').close();
 state=example();active=firstKey;
 el('preview').querySelector('details').open=false;
 put('json','');el('records').replaceChildren();
 show('Original example restored.');
};
show();
