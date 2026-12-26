import {splitRecord} from './order.ts';

export const columns='ref,item,store,unit,move,qty';
export const materialsLimit=24000;
const lineLimit=250;
type Unit='kg'|'m'|'pcs';
export type MaterialInput={opening:string;count:string;sheet:string;erp:string};
export type MaterialKey=keyof MaterialInput;
type Movement={ref:string;item:string;store:string;unit:Unit;delta:number;line:number};
type List={rows:Map<string,Movement>;received:number;issued:number;closing:number};
type Difference={ref:string;sheet?:Movement;erp?:Movement;reason:string;delta:number};
export type MaterialReview={
 ok:true;item:string;store:string;unit:Unit;opening:number;count:number;sheet:List;erp:List;
 differences:Difference[];matched:number;gap:number;title:string;next:string;clear:boolean;
};
type Issue={ok:false;key:MaterialKey;error:string};
class Problem extends Error {
  field:MaterialKey;
  constructor(key:MaterialKey,message:string){super(message);this.field=key}
}

const rows=[columns,'R-101,CR-008,BAY-2,kg,IN,120','I-204,CR-008,BAY-2,kg,OUT,165','I-205,CR-008,BAY-2,kg,OUT,35'];
export const materialExamples={
 missing:{opening:'400',count:'320',sheet:rows.join('\n'),erp:rows.slice(0,-1).join('\n')},
 offset:{opening:'400',count:'320',sheet:[...rows,'R-102,CR-008,BAY-2,kg,IN,15','I-206,CR-008,BAY-2,kg,OUT,15'].join('\n'),erp:rows.join('\n')},
 counted:{opening:'400',count:'312.5',sheet:rows.join('\n'),erp:rows.join('\n')}
} satisfies Record<string,MaterialInput>;
export const emptyMaterial=():MaterialInput=>({opening:'',count:'',sheet:'',erp:''});

// Use thousandths for every calculation, including differences and totals.
// The row and digit limits keep all intermediate integers below 2^53.
const formatter=new Intl.NumberFormat('en-GB',{maximumFractionDigits:3});
export const quantity=(n:number,u:Unit)=>formatter.format(n/1000)+' '+u;
const sign=(n:number,u:Unit)=>(n>0?'+':'')+quantity(n,u);
const safe=/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,31}$/;
function amount(raw:string,unit:Unit,key:MaterialKey,where:string,allowZero=false){
 const text=raw.trim();
 const pattern=unit==='pcs'?/^[0-9]{1,9}$/:/^[0-9]{1,9}(?:\.[0-9]{1,3})?$/;
 if(!pattern.test(text))throw new Problem(key,where+' needs up to nine digits'+(unit==='pcs'?' in whole pieces.':' and up to three decimal places.')+' Omit signs and thousands separators.');
 const [whole,fraction='']=text.split('.');
 const value=Number(whole)*1000+Number(fraction.padEnd(3,'0'));
 if(value===0&&!allowZero)throw new Problem(key,where+' must be positive. Use IN or OUT to show the direction.');
 return value;
}
function parse(raw:string,key:'sheet'|'erp',base?:Movement){
 const name=key==='sheet'?'Sheet':'ERP';
 if(raw.length>materialsLimit)throw new Problem(key,name+' is too long. Use up to 24,000 characters per list.');
 const lines=raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
 const h=lines.findIndex(l=>l.trim().length>0);
 const sep=h!==-1&&lines[h].includes('\t')?'\t':',';
 const cells=(i:number)=>{
   try{return splitRecord(lines[i],sep,name+' line '+(i+1))}
   catch{throw new Problem(key,name+' line '+(i+1)+' has invalid quotes. Keep each record on one line.')}
 };
 const header=h===-1?[]:cells(h);
 if(header.length!==6||header.some((cell,i)=>cell!==columns.split(',')[i]))
   throw new Problem(key,name+' needs the header '+columns+' in that order. Use commas or tabs.');
 const entries=new Map<string,Movement>();
 let received=0,issued=0;
 for(let i=h+1;i<lines.length;i++){
   if(!lines[i].trim())continue;
   const where=name+' line '+(i+1);
   if(entries.size>=lineLimit)throw new Problem(key,'Use up to 250 movements per list.');
   const fields=cells(i);
   if(fields.length!==6)throw new Problem(key,where+' needs six columns. Use a decimal point for fractional quantities.');
   const [ref,item,store,unit,move,qty]=fields;
   if(![ref,item,store].every(s=>safe.test(s)))throw new Problem(key,where+' needs a reference, item and store code. Use 1–32 characters starting with a letter or digit, with no spaces.');
   const prior=entries.get(ref);
   if(prior)throw new Problem(key,where+' repeats the reference on line '+prior.line+'. Check the source and use one unique line reference per movement.');
   if(unit!=='pcs'&&unit!=='kg'&&unit!=='m')throw new Problem(key,where+' needs kg, m or pcs as the unit.');
   if(base&&(base.unit!==unit||base.item!==item||base.store!==store))throw new Problem(key,where+' differs in item, store or unit. Compare one item in one store and unit.');
   if(move!=='IN'&&move!=='OUT')throw new Problem(key,where+' needs IN for a receipt or OUT for an issue.');
   const value=amount(qty,unit,key,where);
   const row:Movement={ref,item,store,unit,line:i+1,delta:move==='IN'?value:-value};
   if(!base)base=row;
   entries.set(ref,row);
   if(move==='IN')received+=value;
   else issued+=value;
 }
 return {base,rows:entries,received,issued,closing:0};
}

export function reviewMaterials(input:MaterialInput):MaterialReview|Issue {
 try{
  const sheet=parse(input.sheet,'sheet'),erp=parse(input.erp,'erp',sheet.base);
  const first=sheet.base??erp.base;
  if(!first)throw new Problem('sheet','Add a movement to at least one list. A header alone means zero movements.');
  const {item,store,unit}=first;
  const opening=amount(input.opening,unit,'opening','Opening balance',true);
  const count=amount(input.count,unit,'count','Physical count',true);
  for(const key of ['sheet','erp'] as const){
   const list=key==='sheet'?sheet:erp;
   list.closing=opening+list.received-list.issued;
   if(list.closing<0)throw new Problem(key,(key==='erp'?'ERP':'Sheet')+' would close below zero. Check the opening balance, missing receipts and issue quantities.');
  }
  const differences:Difference[]=[];
  let matched=0;
  for(const ref of new Set([...sheet.rows.keys(),...erp.rows.keys()])){
   const s=sheet.rows.get(ref),e=erp.rows.get(ref);
   if(s&&e&&s.delta===e.delta){matched++;continue}
   const reason=!s?'Only in ERP':!e?'Only in sheet':Math.sign(s.delta)!==Math.sign(e.delta)?'Opposite direction':'Different quantity';
   differences.push({ref,sheet:s,erp:e,reason,delta:(e?.delta??0)-(s?.delta??0)});
  }
  const gap=erp.closing-sheet.closing;
  const clear=!differences.length&&sheet.closing===count;
  const title=gap?'The ERP shows '+quantity(Math.abs(gap),unit)+(gap>0?' more':' less')+' than the sheet.':
    differences.length?'Same total, different movements.':
    clear?'Both lists agree with the count.':'The lists agree. The physical count differs.';
  let next=clear?'Keep a record of the count time and the two source files. An omitted entry in both lists can still escape this check.':
   differences.length?'Check the original receipt or issue for '+differences[0].ref+' and when it was posted. A missing reference alone cannot tell you which list is correct.':
   'Repeat the count and check the opening balance and the last movements before the cut-off.';
  if(differences.length&&sheet.closing!==count&&erp.closing!==count)next+=' Neither closing balance matches the physical count. Recount before any correction.';
  return {ok:true,item,store,unit,opening,count,sheet,erp,differences,matched,gap,title,next,clear};
 }catch(e){
  if(e instanceof Problem)return {ok:false,key:e.field,error:e.message};
  throw e;
 }
}
export function movementText(m:Movement|undefined){
 return m?(m.delta>0?'IN ':'OUT ')+quantity(Math.abs(m.delta),m.unit)+' · line '+m.line:'Absent';
}
export function materialNote(r:MaterialReview,example:boolean){
 const q=(n:number)=>quantity(n,r.unit);
 const balance=(l:List)=>q(r.opening)+' + '+q(l.received)+' − '+q(l.issued)+' = '+q(l.closing);
 return [
  'Aresyn Technologies · Raw material stock check',
  example?'Fictional example':'Entered figures for review',
  r.item+' · '+r.store+' · '+r.unit,
  r.title,'Sheet · '+balance(r.sheet),'ERP · '+balance(r.erp),'Physical count · '+q(r.count),
  'ERP less sheet · '+sign(r.gap,r.unit),'ERP less count · '+sign(r.erp.closing-r.count,r.unit),
  'Sheet less count · '+sign(r.sheet.closing-r.count,r.unit),
  'Matched movements · '+r.matched+'   References to check · '+r.differences.length,
  ...r.differences.map(d=>[d.ref,d.reason,'Sheet '+movementText(d.sheet),'ERP '+movementText(d.erp),'ERP less sheet '+sign(d.delta,r.unit)].join(' | ')),
  r.next,'Assumes one opening balance, period, item, store and unit. Confirm these against the original records.',
  'Quantity comparison only. No stock adjustment or order was made.',
  'https://aresyntechnologies.com/tools/material-stock'
 ].join('\n');
}
