import {asCsv,download} from './files';
import {materialExamples,emptyMaterial,reviewMaterials,quantity,movementText,balanceMath,materialNote,type MaterialInput,type MaterialKey,type MaterialReview} from './materials';

type Mode=keyof typeof materialExamples|'own';
const explain:Record<Mode,string>={
 missing:'Fictional · One issue is absent from the ERP. Find the reference before correcting the balance.',
 offset:'Fictional · Two missing movements cancel each other out. Compare the references below.',
 counted:'Fictional · The same entries appear in both lists. The physical count is lower.',
 ledger:'Fictional · Both lists and the shelf show 320 kg. Which ledger entries fail to add up?',
 own:'Use two anonymised lists. Your entries and the examples stay separate in this tab.'
};
export function startMaterials(){
 const node=<T extends HTMLElement=HTMLElement>(key:string)=>document.getElementById('mat-'+key) as T;
 const fields=(key:MaterialKey)=>node<HTMLInputElement|HTMLTextAreaElement>(key);
 const keys:MaterialKey[]=['opening','count','sheet','erp'];
 const buttons=[...document.querySelectorAll<HTMLButtonElement>('[data-material]')];
 const start=(mode:Mode)=>mode==='own'?emptyMaterial():{...materialExamples[mode]};
 const drafts:Record<Mode,MaterialInput>={missing:start('missing'),offset:start('offset'),counted:start('counted'),ledger:start('ledger'),own:start('own')};
 const edit=node<HTMLDetailsElement>('edit'),status=node('status'),result=node('output'),save=node<HTMLButtonElement>('save');
 let mode:Mode='missing';
 let current:MaterialReview|null=null;
 const fill=(k:string,text:string)=>{node(k).textContent=text};
 const refresh=()=>{
   for(const key of keys){
     fields(key).removeAttribute('aria-invalid');
     fill(key+'-error','');
   }
   current=null;result.hidden=true;save.disabled=true;status.textContent='';
   node('confirm').hidden=true;
 };
 const draw=(r:MaterialReview)=>{
   const q=(n:number)=>quantity(n,r.unit);
   fill('tag',(mode==='own'?'Your lists':'Fictional')+' · '+r.item+' · '+r.store);
   fill('title',r.title);fill('next',r.next);
   result.classList.toggle('mat-clear',r.clear);
   const scale=Math.max(r.sheet.closing,r.erp.closing,r.count,1);
   for(const key of ['sheet','erp','count'] as const){
     const v=key==='count'?r.count:r[key].closing;
     fill(key+'-value',q(v));
     node(key+'-bar').style.width=(v*100/scale)+'%';
     if(key==='count'){
       const gap=r.erp.closing-r.count;
       fill('count-math',gap?'ERP movements give '+q(Math.abs(gap))+(gap>0?' more.':' less.'):'Agrees with the ERP movements.');
     }else{
       const l=r[key];
       fill(key+'-math',q(r.opening)+' + '+q(l.received)+' in − '+q(l.issued)+' out');
     }
   }
   const last=r.ledger.at(-1);
   const steps=node('transitions');
   steps.replaceChildren();
   node('ledger').hidden=!last;
   if(last){
     const errors=r.ledger.filter(s=>s.expected!==s.reported);
     fill('ledger-title',errors.length===0?'The running balance adds up':errors.length===1?'One balance to check':errors.length+' balances to check');
     fill('ledger-detail',r.ledger.length+(r.ledger.length===1?' ledger row':' ledger rows')+' checked in order. Last reported balance '+q(last.reported)+'. Each step uses the previous reported balance or the opening figure.');
     for(const step of errors){
       const item=document.createElement('li');
       const issue=document.createElement('strong'),math=document.createElement('span'),reported=document.createElement('b');
       const delta=step.reported-step.expected;
       issue.textContent=step.ref+' · line '+step.line;
       math.textContent=balanceMath(step,r.unit);
       reported.textContent='Reported '+q(step.reported)+' ('+(delta>0?'+':'')+q(delta)+')';
       item.append(issue,math,reported);
       steps.append(item);
     }
   }
   const n=r.differences.length;
   fill('issues',n===0?'All movement references agree':n===1?'One reference to check':n+' references to check');
   fill('compared',r.matched+' matched · '+r.sheet.rows.size+(r.sheet.rows.size===1?' movement':' movements')+' in the sheet · '+r.erp.rows.size+' in the ERP. Line numbers include the header.');
   const list=node('list');list.replaceChildren();
   for(const d of r.differences){
     const item=document.createElement('li');
     const diff=(d.delta>0?'+':'')+q(d.delta);
     for(const [label,value] of [[d.reason,d.ref],['Sheet',movementText(d.sheet)],['ERP',movementText(d.erp)],['ERP less sheet',diff]]){
       const pair=document.createElement('div');
       const k=document.createElement('span'),v=document.createElement('strong');
       k.textContent=label;v.textContent=value;pair.append(k,v);item.append(pair);
     }
     list.append(item);
   }
   result.hidden=false;save.disabled=false;
 };
 const compare=(jump:boolean)=>{
  refresh();
  const r=reviewMaterials(drafts[mode]);
  if(!r.ok){
    edit.open=true;
    fill(r.key+'-error',r.error);
    fields(r.key).setAttribute('aria-invalid','true');
    if(jump){
      fields(r.key).focus({preventScroll:true});
      fields(r.key).scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }else{
      status.classList.add('mat-hidden-label');
      fill('status',r.error);
    }
    return;
  }
  current=r;draw(r);
  if(jump)node('title').focus();
  else fill('status',r.title);
  if(!jump)status.classList.add('mat-hidden-label');
 };
 const switchTo=(next:Mode,reset=false)=>{
  mode=next;refresh();status.classList.remove('mat-hidden-label');
  const selected=drafts[mode],original=start(mode);
  for(const key of keys)fields(key).value=selected[key];
  for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn.dataset.material===mode));
  fill('summary',mode==='own'?'Enter your two lists':'View or edit the two lists');
  fill('reset',mode==='own'?'Clear my lists':'Reset example');
  fill('story',keys.some(k=>original[k]!==selected[k])&&mode!=='own'?'Fictional example · You changed the figures. Reset this example to restore its starting values.':explain[mode]);
  edit.open=mode==='own'||reset;
  if(mode!=='own'||keys.some(k=>selected[k].trim().length>0))compare(false);
 };
 buttons.forEach(b=>b.addEventListener('click',()=>{if(mode!==b.dataset.material)switchTo(b.dataset.material as Mode)}));
 for(const key of keys)fields(key).addEventListener('input',()=>{
    drafts[mode][key]=fields(key).value;
    status.classList.remove('mat-hidden-label');
    refresh();fill('status','Choose Compare movements to check these entries.');
    if(mode!=='own')fill('story','Fictional example · You are editing a separate copy. Reset this example to restore the original.');
 });
 node('run').addEventListener('click',()=>{status.classList.remove('mat-hidden-label');compare(true)});
 node('template').addEventListener('click',()=>download('aresyn-example-movements.csv',asCsv(materialExamples.missing.sheet.split('\n').map(row=>row.split(','))),'text/csv'));
 node('ledger-template').addEventListener('click',()=>{
   // Only the fixed example supplies numeric cells. No entered data goes to CSV.
   const rows=materialExamples.ledger.erp.split('\n').map((row,i)=>row.split(',').map((v,j)=>i&&j>=2&&j<=4?Number(v):v));
   download('aresyn-example-ledger.csv',asCsv(rows),'text/csv');
 });
 node('reset').addEventListener('click',()=>{
   fill('warning',mode==='own'?'Discard your entries in this tab?':'Discard changes to this example?');
   node('confirm').hidden=false;
   node('keep').focus();
 });
 node('keep').addEventListener('click',()=>{node('confirm').hidden=true;node('reset').focus()});
 node('discard').addEventListener('click',()=>{drafts[mode]=start(mode);switchTo(mode,true);fields('opening').focus()});
 save.addEventListener('click',()=>{
   if(current)download('aresyn-material-review-'+(mode==='own'?'entered':'example')+'.txt',materialNote(current,mode!=='own'));
 });
 switchTo(mode);
 node('work').hidden=false;
}
