import {area, emptyTrim, exampleTrim, number, patternName, share, solveTrim, trimText} from './trim';
import type {TrimFields, TrimResult} from './trim';
import {download} from './files';

const find=(id:string)=>document.getElementById(id)!;
function el(tag:string,cls:string,text=''){
  const e=document.createElement(tag);
  e.className=cls;
  e.textContent=text;
  return e;
}
function set(id:string,text:string){find(id).textContent=text}
function pair(a:string,b:string,second:boolean){
  find(a).setAttribute('aria-pressed',String(!second));
  find(b).setAttribute('aria-pressed',String(second));
}
function summary(r:TrimResult){
  const old=r.separate,fit=r.together;
  const changes=fit.patterns.length-old.patterns.length;
  set('headline',r.difference?area(r.difference)+' less board':'Same board area');
  const tradeoff=!changes?'Both use the same number of layouts.':
    'Best fit uses '+Math.abs(changes)+(changes>0?' more':' fewer')+(Math.abs(changes)===1?' layout.':' layouts.');
  set('message',r.difference?number(old.repeats-fit.repeats)+' fewer '+(old.repeats-fit.repeats===1?'repeat':'repeats')+' for the same order. '+tradeoff:
   r.specs.mix===1||r.specs.lanes===1?'Your limits allow only one job at a time.':'Combining these orders cannot reduce the area under these limits.');
  const t=document.createElement('table');
  t.setAttribute('aria-label','Board use by plan');
  const head=t.createTHead().insertRow();
  for(const label of ['Measure','Separate','Best fit']){
    const th=document.createElement('th');
    th.scope='col';th.textContent=label;head.append(th);
  }
  const body=t.createTBody();
  for(const [label,left,right] of [
    ['Repeats',number(old.repeats),number(fit.repeats)],['Layouts',String(old.patterns.length),String(fit.patterns.length)],
    ['Gross area',area(old.gross),area(fit.gross)],['Unused',area(old.trim),area(fit.trim)],['Unused %',share(old),share(fit)]
  ]){
    const tr=body.insertRow(),th=document.createElement('th');
    th.textContent=label;th.scope='row';tr.append(th);
    tr.insertCell().textContent=left;tr.insertCell().textContent=right;
  }
  find('ledger').replaceChildren(t);
}
function layouts(r:TrimResult,solo:boolean){
  const plan=solo?r.separate:r.together;
  const s=r.specs,view=find('patterns');
  pair('combined','separate',solo);
  view.replaceChildren();
  const totals=s.jobs.map(()=>0);
  for(const p of plan.patterns){
    const off=s.reel-p.used;
    const header=el('div','row-title');
    header.append(el('strong','',number(p.repeats)+(p.repeats===1?' repeat':' repeats')),el('span','',off+' mm unused'));
    const strip=el('div','strip');
    strip.setAttribute('aria-hidden','true');
    function lane(value:string,style:string,width:number){
      if(!width)return;
      const item=el('span',style,width/s.reel>=.1?value:'');
      item.style.flex=width+' 0 0px';
      strip.append(item);
    }
    lane('','offcut',Math.floor(off/2));
    p.counts.forEach((count,i)=>{
      const job=s.jobs[i];
      for(let n=0;n<count;n++)lane(job.name,'lane-'+job.name,job.width);
      totals[i]+=count*p.repeats;
    });
    lane('','offcut',Math.ceil(off/2));
    const row=el('div','one-layout');
    row.append(header,strip,el('p','small',patternName(p,s)));
    view.append(row);
  }
  set('totals','Blanks in '+(solo?'separate jobs':'best fit')+' · '+totals.map((n,i)=>s.jobs[i].name+' '+number(n)).join(' · ')+'. Required area '+area(r.net)+'.');
}
export function initTrim(){
  const keys=Object.keys(exampleTrim) as (keyof TrimFields)[];
  const input=(id:keyof TrimFields)=>find(id) as HTMLInputElement|HTMLSelectElement;
  let own=false, result:TrimResult|null=null;
  const examples={...exampleTrim},draft={...emptyTrim};
  const current=()=>own?draft:examples;
  const source=()=>own?'My figures':keys.every(k=>examples[k]===exampleTrim[k])?'Fictional example':'Edited example';
  function invalidate(){
    if(result){
      find('ledger').replaceChildren();
      find('patterns').replaceChildren();
      set('totals','');
    }
    result=null;
    find('comparison').hidden=true;
    find('problem').hidden=true;
    set('problem','');
    for(const k of keys){
      input(k).removeAttribute('aria-invalid');
      input(k).removeAttribute('aria-errormessage');
    }
    set('state',source());
    set('headline','Ready to compare');
    set('message','Enter your figures and choose Compare layouts. Results stay on this device.');
  }
  function calculate(move:boolean,data=solveTrim(current())){
    invalidate();
    if('error' in data){
      const field=input(data.field);
      const label=field.closest('label');
      const after=label ? label : data.field.startsWith('width') ? field.nextElementSibling! : field;
      const rowEnd=label && ['reel','cutoff','lanes'].includes(data.field)?label.nextElementSibling!:after;
      rowEnd.after(find('problem'));
      set('problem',data.error);
      find('problem').hidden=false;
      field.setAttribute('aria-invalid','true');
      field.setAttribute('aria-errormessage','problem');
      set('headline','Check the highlighted value');
      set('message','');
      if(move)field.focus();
      return;
    }
    result=data;
    summary(data);layouts(data,false);
    find('comparison').hidden=false;
    if(move)find('outcome').focus();
  }
  function load(){
    pair('example','own',own);
    set('source',own?'Your entries stay in this tab. Clear figures to remove them.':'Edit a fictional order. Your own figures stay separate in this tab.');
    set('reset',own?'Clear figures':'Reset example');
    for(const k of keys)input(k).value=current()[k];
    const data=solveTrim(current());
    if('error' in data)invalidate();
    else calculate(false,data);
  }
  function read(){
    for(const k of keys)current()[k]=input(k).value;
    invalidate();
  }
  for(const k of keys){
    input(k).addEventListener('input',read);
    input(k).addEventListener('change',()=>{if(input(k).value!==current()[k])read()});
    if(input(k).tagName==='INPUT')input(k).addEventListener('keydown',e=>{
      if((e as KeyboardEvent).key==='Enter'){e.preventDefault();read();calculate(true)}
    });
  }
  find('example').onclick=()=>{own=false;load()};
  find('own').onclick=()=>{own=true;load()};
  find('reset').onclick=()=>{Object.assign(current(),own?emptyTrim:exampleTrim);load()};
  find('compare').onclick=()=>{read();calculate(true)};
  find('combined').onclick=()=>{if(result)layouts(result,false)};
  find('separate').onclick=()=>{if(result)layouts(result,true)};
  find('save').onclick=()=>{
    if(!result)return;
    if(keys.some(k=>current()[k]!==input(k).value)){read();return}
    download('aresyn-trim-comparison.txt',trimText(result,source()));
  };
  find('planner').hidden=false;
  load();
}
