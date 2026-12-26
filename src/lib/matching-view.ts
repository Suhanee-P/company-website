import {matchConfig,examples,maxBytes,reconcile,canApprove,approvedRows,reviewLog,type Match,type Mode} from './matching';
import {asCsv,download} from './files';

type Session={
 mode:Mode;demo:boolean;raw:string[];rows:Match[];selected?:Match;
 approved:Map<Match,string>;filter:string;pending:Set<number>;error:string;page:number;
};
const start=(mode:Mode,demo:boolean):Session=>{
 const raw=demo?[...examples[mode]]:['',''];
 const rows=demo?reconcile(mode,raw[0],raw[1]):[];
 return {mode,demo,raw,rows,approved:new Map(),selected:rows[1],filter:'all',pending:new Set(),error:'',page:0};
};
const labels={confirm:'Match',correct:'Conflict',fill:'Missing code',hold:'On hold',approved:'Approved'};
const headers={confirm:'The codes agree',correct:'The codes disagree',fill:'One code is missing',hold:'Check the source',approved:'Approved for export'};
const modes=Object.keys(matchConfig) as Mode[];
const fieldNames:Record<string,string>={
 drop_id:'Dispatch ID',carrier:'Carrier',consignment:'Consignment',stop:'Stop',expected_packs:'Expected packs',
 delivered_packs:'Delivered packs',proof_id:'Proof ID',delivered_on:'Delivered on',
 receipt_line:'Receipt line',supplier:'Supplier',sku:'SKU',warehouse:'Warehouse',pieces:'Pieces',item_code:'Item code',
 ref_id:'Reference ID',description:'Item',cue_id:'Cue',isrc:'ISRC',territory:'Territory',start_ms:'Start (ms)',duration_ms:'Duration (ms)',
 iswc:'ISWC',work_label:'Work label',publisher:'Publisher',ipi_name:'IPI name number',declared_share_pct:'Reported share (%)'
};
const lineCount=10;
export function startMatcher(){
 const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById('mt-'+id) as T;
 const btn=(id:string)=>el<HTMLButtonElement>(id);
 const area=(i:number)=>el<HTMLTextAreaElement>('area-'+i);
 const file=(i:number)=>el<HTMLInputElement>('file-'+i);
 const filter=el<HTMLSelectElement>('filter');
 const inputs=el<HTMLDetailsElement>('inputs');
 const detail=el('detail');
 const feedback=(message='')=>{el('feedback').textContent=message};
 const create=<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,cls?:string)=>{
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
 };
 const sessions=new Map<string,Session>();
 function pick(mode:Mode,demo:boolean){
   const key=mode+(demo?'-demo':'-local');
   if(!sessions.has(key))sessions.set(key,start(mode,demo));
   return sessions.get(key)!;
 }
 const example=new URLSearchParams(location.search).get('example');
 let active=pick(modes.find(m=>m===example)??'stock',true);
 const kind=(r:Match)=>active.approved.has(r)?'approved':r.action;
 const serial=[0,0];
 function warn(message:string){
  active.error=message;
  el('error').hidden=!message;
  el('error').textContent=message;
 }
 function refresh(){
  const {mode,demo,raw}=active,config=matchConfig[mode];
  for(const id of modes){
   btn(id).setAttribute('aria-pressed',String(mode===id));
   el('explain-'+id).hidden=mode!==id;
  }
  el('how').textContent=config.caption;
  el('tag').textContent=demo?'Fictional example':'My lists · Local';
  el('tag').dataset.own=String(!demo);
  btn('switch').textContent=demo?'Use my files':'See example';
  el('input-label').textContent=demo?'View both example lists':'Open files or paste two lists';
  inputs.open=!demo&&!active.rows.length;
  el('privacy').hidden=demo;btn('clear').hidden=demo;btn('compare').hidden=demo;
  for(const i of [0,1]){
   el('name-'+i).textContent=config.names[i];
   const columns=(i===0?config.incoming:config.reference).join(',');
   el('fields-'+i).textContent=columns;
   btn('template-'+i).setAttribute('aria-label','Download '+config.names[i]+' template');
   file(i).hidden=demo;file(i).value='';
   file(i).setAttribute('aria-label','Open '+config.names[i]);
   area(i).placeholder=columns;area(i).readOnly=demo;area(i).value=raw[i];
  }
  filter.value=active.filter;
  warn(active.error);feedback();draw();
 }
 function go(mode:Mode,demo:boolean){
  if(active.mode===mode&&active.demo===demo)return;
  if(active.pending.size)return;
  active=pick(mode,demo);
  refresh();
 }
 function invalidate(i:number){
  const previous=active.rows.length;
  active.raw[i]=area(i).value;
  active.approved.clear();active.rows=[];active.page=0;active.selected=undefined;
  filter.value=active.filter='all';
  warn('');draw();
  if(previous)feedback('The lists changed. Compare them again before reviewing any rows.');
 }
 function controls(){
  const busy=active.pending.size>0;
  for(const b of ['switch',...modes,'compare'])btn(b).disabled=busy;
  btn('export').disabled=busy||!active.approved.size;
  btn('log').disabled=busy||!active.rows.length;
 }
 for(const i of [0,1]){
  area(i).oninput=()=>{
    if(active.demo)return;
    ++serial[i];active.pending.delete(i);file(i).value='';invalidate(i);
  };
  file(i).onchange=async()=>{
   const f=file(i).files?.[0];if(active.demo||!f)return;
   const s=active,token=++serial[i];
   s.pending.add(i);
   area(i).value='';invalidate(i);feedback('Reading the selected file on this device…');
   try{
    if(f.size>maxBytes)throw Error('The file exceeds 256 kB. Choose a smaller selection.');
    if(!/\.(?:csv|txt|tsv)$/i.test(f.name))throw Error('Use a UTF-8 CSV, TSV or text file.');
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
    if(token!==serial[i]||active!==s)return;
    if(!text.trim())throw Error('This file has no data.');
    if(text.includes('\x00'))throw Error('Save the table as UTF-8 text.');
    area(i).value=text;s.raw[i]=text;
    feedback('Loaded '+matchConfig[s.mode].names[i].toLowerCase()+'. Compare the two lists when ready.');
   }catch(e){
    if(token===serial[i]&&active===s){
     warn(e instanceof TypeError?'Save your file as UTF-8 and try again.':(e as Error).message);
     feedback('');file(i).value='';
    }
   }finally{
    if(token===serial[i])s.pending.delete(i);
    controls();
   }
  };
  btn('template-'+i).onclick=()=>{
   const c=matchConfig[active.mode],headers=i===0?c.incoming:c.reference;
   download('aresyn-'+active.mode+(i===0?'-input':'-reference')+'.csv',headers.join(',')+'\r\n','text/csv');
   feedback('Prepared a blank '+c.names[i].toLowerCase()+' template.');
  };
 }
 for(const id of modes)btn(id).onclick=()=>go(id,active.demo);
 btn('switch').onclick=()=>go(active.mode,!active.demo);
 btn('clear').onclick=()=>{
  if(active.demo)return;
  ++serial[0];++serial[1];
  const key=active.mode+'-local';
  sessions.delete(key);active=pick(active.mode,false);refresh();
  feedback('Cleared both lists for this record type. Your original files are unchanged.');
 };
 btn('compare').onclick=()=>{
   if(active.demo||active.pending.size)return;
   try{
    const state=active;
    if(area(0).value!==state.raw[0]||area(1).value!==state.raw[1]||!state.rows.length){
     state.raw=[area(0).value,area(1).value];
     state.rows=[];state.approved.clear();
     state.rows=reconcile(state.mode,state.raw[0],state.raw[1]);
    }
    state.filter=filter.value='all';
    state.selected=state.rows.find(r=>r.action==='correct')||state.rows[0];
    state.page=Math.floor(state.rows.indexOf(state.selected)/lineCount);
    inputs.open=false;warn('');feedback('');draw();
    el('input-label').focus();
   }catch(e){warn((e as Error).message);feedback('');draw()}
 };
 function shown(){
   return active.rows.filter(r=>active.filter==='all'||(active.filter==='pending'?kind(r)!=='approved'&&r.action!=='hold':kind(r)===active.filter));
 }
 function draw(){
  controls();
  const count=active.rows.length,held=active.rows.filter(r=>r.action==='hold').length,ok=active.approved.size;
  el('board').hidden=!count;
  if(!count){detail.replaceChildren();el('list').replaceChildren();return}
  [count,count-held-ok,held,ok].forEach((n,i)=>el('count-'+i).textContent=String(n));
  el('summary').textContent=ok+' of '+count+' rows in the approved CSV';
  const filtered=shown();
  if(active.page*lineCount>=filtered.length)active.page=Math.max(0,Math.ceil(filtered.length/lineCount)-1);
  const offset=active.page*lineCount;
  const slice=filtered.slice(offset,offset+lineCount);
  if(!active.selected||!slice.includes(active.selected))active.selected=slice[0];
  const queue=el('list');
  queue.replaceChildren();
  for(const r of slice){
   const item=create('button');
   item.type='button';item.dataset.kind=kind(r);
   item.setAttribute('aria-pressed',String(active.selected===r));
   item.setAttribute('aria-controls','mt-detail');
   item.append(create('b',r.id||'Line '+r.line),create('small',r.key.map(x=>x||'—').join(' · ')),create('span',labels[kind(r)]));
   item.onclick=()=>{
    active.selected=r;feedback();
    for(const node of queue.querySelectorAll('button'))node.setAttribute('aria-pressed',String(node===item));
    present(r);
    if(window.matchMedia('(max-width:775px)').matches)detail.focus();
   };
   queue.append(item);
  }
  if(!slice.length)queue.append(create('p','No rows in this view.','small'));
  el('pages').hidden=filtered.length<=lineCount;
  btn('back').disabled=active.page===0;btn('more').disabled=offset+lineCount>=filtered.length;
  el('range').textContent=(offset+1)+'–'+(offset+slice.length)+' of '+filtered.length;
  present(active.selected);
 }
 function fields(data:Record<string,string>){
   const list=create('dl',undefined,'mt-fields-list');
   for(const [k,v] of Object.entries(data))list.append(create('dt',fieldNames[k]||k),create('dd',v||'—'));
   return list;
 }
 function present(r?:Match){
   detail.replaceChildren();
   if(!r){detail.append(create('p','Choose a different filter to see more records.'));return}
   const c=matchConfig[active.mode],current=kind(r),approved=current==='approved';
   const name=r.id?' · '+r.id:'';
   detail.append(create('div',c.names[0]+' · Line '+r.line+name,'eyebrow'),create('h3',headers[current]),create('p',approved?'This decision applies to this copy of the two lists.':r.reason));
   if(r.action!=='hold'){
    const flow=create('div',undefined,'mt-flow');
    const block=(a:string,b:string)=>{
     const cell=create('div');cell.append(create('small',a),create('strong',b));return cell;
    };
    flow.append(block('Incoming',r.before||'Blank'),create('span','→'),block(approved?'Approved':'Reference',r.proposed));
    detail.append(flow);
    const ref=r.matches[0];
    const note=active.mode==='proof'?'Stop '+ref.stop+' · '+ref.delivered_packs+' packs · '+ref.delivered_on:
     ref[c.label]+(active.mode==='cues'?' · '+ref.publisher+' · reported '+ref.declared_share_pct+'%':'');
    detail.append(create('p',ref.ref_id+' · '+note,'small'));
   }
   const source=create('details');
   source.append(create('summary','Source rows · '+r.matches.length+' '+(r.matches.length===1?'reference':'references')),create('p',c.names[0]),fields(r.row));
   for(const m of r.matches.slice(0,10)){
    const box=create('div',undefined,'mt-proof');
    const description=active.mode==='proof'?(m.proof_id||'Proof ID missing'):m[c.label];
    box.append(create('strong',m.ref_id+' · '+description),fields(m));
    source.append(box);
   }
   if(r.matches.length>10)source.append(create('p','Showing ten references. Download the review log to see all matching rows.'));
   if((r.action==='hold'&&(r.matches.length>0||active.mode==='proof'))||(!active.demo&&active.mode!=='stock'))source.open=true;
   detail.append(source);
   if(r.action==='hold')return;
   const group=create('div',undefined,'mt-check');
   const code=create('input'),hint=create('small');
   const approve=create('button',approved?'Undo approval':r.action==='correct'?'Approve correction':'Approve match',approved?'link':'btn sm');
   approve.type='button';
   if(!approved&&r.action==='correct'){
     const prompt='Enter the verified '+c.result.toLowerCase();
     const label=create('label',prompt);
     code.type='text';code.maxLength=64;code.autocomplete='off';code.spellcheck=false;code.autocapitalize='off';
     label.append(code);group.append(label);
     approve.disabled=true;
     hint.id='mt-confirm-hint';
     hint.setAttribute('role','status');
     code.setAttribute('aria-label',prompt);
     code.setAttribute('aria-describedby',hint.id);
     code.oninput=()=>{
      approve.disabled=!canApprove(r,code.value);
      const mismatch=!!code.value.trim()&&!r.proposed.startsWith(code.value.trim());
      code.setAttribute('aria-invalid',String(mismatch));
      hint.textContent=mismatch?'The value must match the reference exactly.':'';
     };
   }
   approve.onclick=()=>{
     if(active.selected!==r||!upToDate())return;
     if(approved)active.approved.delete(r);
     else if(canApprove(r,code.value))active.approved.set(r,code.value.trim());
     else return;
     feedback((approved?'Removed approval for ':'Approved ')+r.id+'.');
     draw();detail.focus({preventScroll:true});
   };
   group.append(approve);
   detail.append(group);
   if(hint.id)detail.append(hint);
 }
 function upToDate(){
   if(active.pending.size||!active.rows.length)return false;
   if(active.raw.some((s,i)=>area(i).value!==s)){
    if(active.demo)refresh();
    else{invalidate(0);invalidate(1);inputs.open=true}
    return false;
   }
   return true;
 }
 filter.onchange=()=>{active.filter=filter.value;active.page=0;active.selected=undefined;feedback();draw()};
 for(const [id,delta] of [['more',1],['back',-1]] as const){
   btn(id).onclick=()=>{active.page+=delta;el('list').scrollTop=0;feedback();draw()};
 }
 btn('export').onclick=()=>{
   if(!upToDate())return;
   const {mode,rows,approved,demo}=active;
   const table=approvedRows(mode,rows,approved,demo);
   download('aresyn-'+mode+(demo?'-example':'')+'-approved.csv',asCsv(table),'text/csv');
   feedback('Prepared '+approved.size+' approved '+(approved.size===1?'row':'rows')+'. Import code columns as text.');
 };
 btn('log').onclick=()=>{
   if(!upToDate())return;
   const {mode,rows,approved,demo}=active;
   download('aresyn-'+mode+(demo?'-example':'')+'-review.json',JSON.stringify(reviewLog(mode,rows,approved,demo),null,2),'application/json');
   feedback('Prepared the full review log with all incoming rows, including holds.');
 };
 refresh();
 document.getElementById('matcher')!.hidden=false;
}
