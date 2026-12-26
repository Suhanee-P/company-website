// A single local production day. All counts are pieces. The reference is unique
// inside a job. Identical repeats are ignored and conflicting repeats are errors.
export const planHeader='job,pieces,make_by,check_by,pack_by';
export const movementHeader='time,job,ref,step,pieces';
export const operations={
 MAKE:{name:'Finish making',from:'waiting',to:'review',what:'Ready for inspection'},
 PASS:{name:'Pass inspection',from:'review',to:'ready',what:'Cleared for packing'},
 HOLD:{name:'Put on hold',from:'review',to:'held',what:'Held for quality review'},
 RELEASE:{name:'Clear a hold',from:'held',to:'ready',what:'Hold cleared after approval'},
 PACK:{name:'Finish packing',from:'ready',to:'packed',what:'Packed'}
};
export const queues={waiting:'To make',review:'To inspect',held:'Quality hold',ready:'To pack',packed:'Packed'};
export const stages=['Made','Passed inspection','Packed'];
const limit=1_000_000;
const fail=message=>{throw new Error(message)};
export const show=n=>n.toLocaleString('en-IN');
export function minutes(raw,where='Time'){
 const m=typeof raw==='string'&&/^(\d{1,2}):([0-5]\d)$/.exec(raw.trim());
 if(!m||Number(m[1])>23)fail(where+' needs a time such as 09:15 or 15:00.');
 return Number(m[1])*60+Number(m[2]);
}
export function clock(n){
 if(!Number.isInteger(n)||n<0||n>=1440)fail('Use a minute in the same day.');
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
export function elapsed(n){
 return ((n>=60?Math.floor(n/60)+'h ':'')+(n%60||!n?n%60+'m':'')).trim();
}
function amount(raw,where){
 if(!/^[0-9]{1,7}$/.test(raw)||Number(raw)<1||Number(raw)>limit)fail(where+' needs 1 to 1,000,000 whole pieces without commas.');
 return Number(raw);
}
function code(raw,where){
 if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,23}$/.test(raw))fail(where+' needs a code of 1 to 24 characters. Start with a letter or number. Use letters A to Z, digits, dots, dashes and underscores.');
 return raw;
}
export function cleanMove(m){
 const o={};
 for(const field of ['time','job','ref','step','pieces']){
  if(typeof m?.[field]!=='string'||/[,\r\n\t]/.test(m[field]))fail('Check '+field+'. Use a single value per box.');
  o[field]=m[field].trim();
 }
 if(!Object.hasOwn(operations,o.step.toUpperCase()))fail('Choose MAKE, PASS, HOLD, RELEASE or PACK.');
 return [clock(minutes(o.time)),code(o.job,'Job'),code(o.ref,'Reference'),o.step.toUpperCase(),String(amount(o.pieces,'Quantity'))].join(',');
}

function rows(text,header,label,max){
 if(typeof text!=='string'||text.length>65000)fail(label+' needs no more than 65,000 characters.');
 const data=text.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
 const start=data.findIndex(v=>v.trim().length>0);
 if(start<0)fail('Include the '+label.toLowerCase()+' header even when empty.');
 const sep=data[start].includes('\t')?'\t':',';
 const columns=header.split(',').length;
 const parts=i=>data[i].split(sep).map(c=>c.trim());
 if(parts(start).join(',')!==header||parts(start).length!==columns)fail(label+' needs this header in order. '+header);
 const result=[];
 for(let i=start+1;i<data.length;i++){
  if(!data[i].trim())continue;
  const where=label+' line '+(i+1);
  if(result.length>=max)fail(label+' can have up to '+max+' rows.');
  const cells=parts(i);
  if(cells.length!==columns||cells.some(s=>!s||s.includes('"')))fail(where+' needs '+columns+' values without quotes. Use commas or tabs.');
  result.push({where,cells,line:i+1});
 }
 return result;
}

export function readDay(plan,postings){
 const orders=new Map();
 for(const {cells,where} of rows(plan,planHeader,'Plan',30)){
  const job=code(cells[0],where);
  if(orders.has(job))fail(where+' repeats job '+job+'. Use one row per job.');
  const qty=amount(cells[1],where);
  const by=cells.slice(2).map(t=>minutes(t,where));
  if(by[0]>by[1]||by[1]>by[2])fail(where+' must put making, inspection and packing targets in time order on one day.');
  orders.set(job,{job,qty,by});
 }
 if(!orders.size)fail('Add at least one job to the plan.');
 const entries=[],repeats=[],byJob=new Map();
 for(const {cells,where,line} of rows(postings,movementHeader,'Movements',500)){
  const time=minutes(cells[0],where),job=code(cells[1],where),ref=code(cells[2],where);
  if(!orders.has(job))fail(where+' refers to a job outside this plan. Check '+job+'.');
  const step=cells[3].toUpperCase();
  if(!Object.hasOwn(operations,step))fail(where+' needs MAKE, PASS, HOLD, RELEASE or PACK.');
  const qty=amount(cells[4],where);
  if(!byJob.has(job))byJob.set(job,new Map());
  const refs=byJob.get(job),first=refs.get(ref);
  if(first){
    if(first.time!==time||first.step!==step||first.qty!==qty)fail(where+' conflicts with line '+first.line+' for '+job+' / '+ref+'. Check both copies.');
    repeats.push({time,job,ref,line,first:first.line});
    continue;
  }
  const move={time,job,ref,step,qty,line};
  entries.push(move);refs.set(ref,move);
 }
 entries.sort((a,b)=>a.time-b.time||a.line-b.line);
 const day={orders:[...orders.values()],entries,repeats};
 // Check the whole list even if a historical view will hide later movements.
 viewDay(day,1439);
 return day;
}

function moved(current){
 const q=current.queue;
 return [current.qty-q.waiting,q.ready+q.packed,q.packed];
}

export function viewDay(day,at){
 clock(at);
 const state=new Map(day.orders.map(o=>[o.job,{...o,
  queue:{waiting:o.qty,review:0,held:0,ready:0,packed:0},done:[null,null,null],history:[]}]));
 let later=0;
 for(const move of day.entries){
  if(move.time>at){later++;continue}
  const o=state.get(move.job),q=o.queue;
  const {from,to}=operations[move.step];
  if(q[from]<move.qty)fail('Movements line '+move.line+' at '+clock(move.time)+' tries to move '+show(move.qty)+' for '+move.job+
    '. '+queues[from]+' has '+show(q[from])+'. Check the earlier steps and their times.');
  q[from]-=move.qty;q[to]+=move.qty;
  o.history.push(move);
  moved(o).forEach((n,i)=>{if(n===o.qty&&o.done[i]===null)o.done[i]=move.time});
 }
 const jobs=[...state.values()].map(o=>{
  const quantities=moved(o);
  const steps=o.by.map((by,i)=>{
   const reached=o.done[i],late=reached===null?null:reached>by;
   const short=o.qty-quantities[i];
   return {name:stages[i],by,reached,late,actual:quantities[i],short,due:short>0&&at>=by};
  });
  const missed=steps.find(step=>step.due);
  const next=steps.find(step=>step.short>0);
  const status=!next?'Packed':missed?(at===missed.by?'Due now':'Past target'):o.queue.held?'Hold to check':'Open';
  const previousLate=steps.filter(s=>s.late);
  return {...o,steps,missed,next,status,previousLate,pending:o.qty-o.queue.packed};
 });
 const sum=Object.fromEntries(Object.keys(queues).map(k=>[k,jobs.reduce((s,j)=>s+j.queue[k],0)]));
 return {at,jobs,sum,later,planned:jobs.reduce((s,j)=>s+j.qty,0),late:jobs.filter(j=>j.missed).length,
  completed:jobs.filter(j=>!j.pending).length,repeats:day.repeats.filter(e=>e.time<=at)};
}

// Include repeated entries in the exported source. Preserve the original order
// to resolve ties and keep the first occurrence of each reference unchanged.
export function movementFile(day){
 const lines=new Map(day.entries.map(e=>[e.line,e]));
 for(const repeat of day.repeats)lines.set(repeat.line,lines.get(repeat.first));
 const out=[movementHeader];
 for(const [,e] of [...lines].sort(([a],[b])=>a-b)){
  out.push(cleanMove({time:clock(e.time),job:e.job,ref:e.ref,step:e.step,pieces:String(e.qty)}));
 }
 return out.join('\r\n')+'\r\n';
}
export function handover(report,sample){
 const {at,jobs,sum,later,planned,late,repeats}=report;
 const out=[
  'Aresyn Technologies · Work order handover',
  (sample?'Fictional shift · Sample and edits':'Local review · Check original documents')+' · As of '+clock(at)+' local time',
  'One production day. All counts are pieces. Packing does not confirm dispatch.',
  'Plan '+planned+' | Packed '+sum.packed+' | Outstanding '+(planned-sum.packed)+' | Held '+sum.held,
  'Jobs with outstanding targets due by now '+late,
  'Later movements outside this view '+later+' | Repeated rows ignored '+repeats.length,
  ...repeats.map(r=>'Repeated reference '+r.job+' / '+r.ref+' on line '+r.line+' repeats line '+r.first)
 ];
 for(const j of jobs){
  out.push('',j.job+' · '+j.qty+' planned · '+j.status,
   Object.entries(queues).map(([key,n])=>n+' '+j.queue[key]).join(' | '));
  for(const s of j.steps){
   const timing=s.reached!==null?'completed '+clock(s.reached)+(s.late?' after target':' on time'):s.due?'due now or earlier':'open';
   out.push(s.name+' by '+clock(s.by)+' | '+s.actual+' of '+j.qty+' | '+timing);
  }
  if(j.queue.held)out.push('Quality review required. Check evidence before recording any release.');
  for(const e of j.history)out.push(clock(e.time)+' · '+e.ref+' · '+e.step+' · '+e.qty);
 }
 out.push('','One planned sequence. No live machine, ERP, quality approval, delivery prediction or shipping instruction.');
 return out.join('\n');
}
