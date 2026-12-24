import {correctedSample,masterSample, type Review} from './order';
import {compareVersions,updatedSample,changesLog,needsReview,questions,displayDate,type Difference} from './revision';
import {asCsv,download} from './files';

export function setupChanges(){
 const el=(id:string)=>document.getElementById(id)!;
 const btn=(id:string)=>el(id) as HTMLButtonElement;
 const make=(tag:string,text:string,css='')=>{
   const node=document.createElement(tag);node.textContent=text;
   if(css)node.className=css;
   return node;
 };
 const inputs=['before','after','products'].map(id=>el(id) as HTMLTextAreaElement);
 const original=[correctedSample,updatedSample,masterSample];
 const example=()=>inputs.every((e,i)=>e.value===original[i]);
 const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scope]'));
 const pane=el('input-area') as HTMLDetailsElement;
 const results=el('result'), target=el('diffs'),draft=el('questions'),feedback=el('copy-status');
 const heading=el('comparison-heading');
 let diffs:Difference[]=[],last:string[]=[],scope='review';
 const current=()=>!results.hidden&&last.length===3&&inputs.every((e,i)=>e.value===last[i]);
 const choose=(kind:string)=>diffs.filter(d=>kind==='all'||(kind==='review'?needsReview(d):d.kind===kind));
 function snapshot(r:Review|undefined,name:string){
   const frame=make('div','');
   frame.append(make('small',name));
   if(!r){frame.append(make('strong','Line absent'));return frame}
   frame.append(make('strong',r.sku+' · '+r.quantity+' '+r.unit));
   const pieces=r.pieces===null?'Check input':r.pieces.toLocaleString('en-GB')+(r.pieces===1?' piece':' pieces');
   const detail=make('p',pieces+' · ');
   detail.append(make('span','Due '+displayDate(r),'deadline'));
   frame.append(detail);
   return frame;
 }
 const labels=new Map(buttons.map(b=>[b,b.textContent]));
 function paint(){
   for(const b of buttons){
     const value=b.dataset.scope!;
     b.setAttribute('aria-pressed',String(scope===value));
     b.textContent=labels.get(b)+' ('+choose(value).length+')';
   }
   target.replaceChildren();
   const visible=choose(scope);
   if(!visible.length)target.append(make('p',scope==='review'?'No changes or input flags in the compared fields. Check the rest of the order separately.':'No lines in this group.'));
   for(const r of visible){
     const item=make('article','');
     const ident=make('div','','identity');
     ident.append(make('h3','Line '+r.line),make('span',r.kind+(r.changes.length?' · '+r.changes.join(', '):''),needsReview(r)?'flag':''));
     const comparison=make('div','','change');
     const arrow=make('b','→');arrow.setAttribute('aria-hidden','true');
     comparison.append(snapshot(r.prior,'Earlier copy'),arrow,snapshot(r.update,'New copy'));
     item.append(ident,comparison);
     for(const error of r.holds)item.append(make('p',error,'flag'));
     if(r.question)item.append(make('p',r.question));
     target.append(item);
   }
 }
 function clearResults(){
   diffs=[];last=[];scope='review';
   results.hidden=true;el('error').textContent='';target.replaceChildren();
   el('counts').textContent='';feedback.textContent='';draft.textContent='';
   el('edited').hidden=false;
 }
 function run(move=true){
   clearResults();el('edited').hidden=true;
   try{
     const values=inputs.map(e=>e.value);
     diffs=compareVersions(values[0],values[1],values[2]);last=values;
   }catch(e){
     const err=el('error');err.textContent=(e as Error).message;pane.open=true;if(move)err.focus();return;
   }
   const needs=choose('review').length;
   heading.textContent=example()?'Example review':'Line review';
   el('counts').textContent='Lines to check across both copies — '+needs+' of '+diffs.length+'. The CSV includes every line.';
   draft.textContent=questions(diffs);
   draft.parentElement!.hidden=!needs;
   results.hidden=false;paint();
   if(move)heading.focus();
 }
 inputs.forEach(f=>f.addEventListener('input',clearResults));
 buttons.forEach(b=>b.addEventListener('click',()=>{if(current()){scope=b.dataset.scope!;paint()}}));
 function replace(useExample:boolean){
   if(!example()&&inputs.some(e=>e.value)&&!window.confirm('Replace both copies and the product list? The current rows will be lost.'))return;
   inputs.forEach((f,i)=>{f.value=useExample?original[i]:''});
   clearResults();el('edited').hidden=true;
   if(useExample)run();
   else{pane.open=true;inputs[0].focus()}
 }
 btn('compare').onclick=()=>run();
 btn('blank').onclick=()=>replace(false);
 btn('sample').onclick=()=>replace(true);
 btn('log').onclick=()=>{if(current())download('aresyn-order-changes.csv',asCsv(changesLog(diffs)),'text/csv')};
 ['earlier-csv','new-csv','list-csv'].forEach((id,i)=>{
   btn(id).onclick=()=>download(['earlier-order','revised-order','product-list'][i]+'.csv',original[i].replaceAll('\n','\r\n')+'\r\n','text/csv');
 });
 btn('copy').onclick=async()=>{
   if(!current())return;
   const msg=draft.textContent;
   if(!msg)return;
   try{await navigator.clipboard.writeText(msg);if(current())feedback.textContent='Questions copied. Review before sharing.'}
   catch{if(current())feedback.textContent='Select and copy the text above manually.'}
 };
 window.addEventListener('pageshow',()=>{if(!current()&&!results.hidden)clearResults()});
 if(example())run(false);else{clearResults();pane.open=true}
}
