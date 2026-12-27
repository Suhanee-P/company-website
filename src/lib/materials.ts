import {splitRecord} from './order.ts';

export const columns='ref,item,store,unit,move,qty';
// Copy only the stock columns from one redacted ledger, in posting order.
// Keep the negative sign of a stock issue. Do not infer a sign from its size.
export const ledgerColumns='Item,Stock UOM,In Qty,Out Qty,Balance Qty,Warehouse,Voucher #';
export const materialsLimit=24000;
const lineLimit=250;
type Unit='kg'|'m'|'pcs';
export type MaterialInput={opening:string;count:string;sheet:string;erp:string};
export type MaterialKey=keyof MaterialInput;
type Movement={ref:string;item:string;store:string;unit:Unit;delta:number;line:number;balance?:number};
export type BalanceStep={line:number;ref:string;before:number;change:number;expected:number;reported:number};
type List={rows:Map<string,Movement>;received:number;issued:number;closing:number};
type Difference={ref:string;sheet?:Movement;erp?:Movement;reason:string;delta:number};
export type MaterialReview={
 ok:true;item:string;store:string;unit:Unit;opening:number;count:number;sheet:List;erp:List;
 differences:Difference[];ledger:BalanceStep[];matched:number;gap:number;title:string;next:string;clear:boolean;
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
 counted:{opening:'400',count:'312.5',sheet:rows.join('\n'),erp:rows.join('\n')},
 ledger:{opening:'400',count:'320',sheet:rows.join('\n'),erp:[ledgerColumns,
   'CR-008,kg,120,0,520,BAY-2,R-101',
   'CR-008,kg,0,-165,370,BAY-2,I-204',
   'CR-008,kg,0,-35,320,BAY-2,I-205'
 ].join('\n')}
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
function ledgerChange(input:string,output:string,unit:Unit,where:string){
 if(output&&!output.startsWith('-')&&!/^0+(?:\.0+)?$/.test(output))
   throw new Problem('erp',where+' needs a negative Out Qty for an issue. Check the signs in the report.');
 const negative=output.startsWith('-');
 if(negative&&!/^-[0-9]/.test(output))
   throw new Problem('erp',where+' needs a number directly after the minus sign in Out Qty.');
 const incoming=input?amount(input,unit,'erp',where+' In Qty',true):0;
 const outgoing=output?amount(negative?output.slice(1):output,unit,'erp',where+' Out Qty',true):0;
 if((incoming>0)===(outgoing>0))
   throw new Problem('erp',where+' needs one receipt or one issue. Check opening rows, totals and adjustments separately.');
 return incoming-outgoing;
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
 const layout=ledgerColumns.split(',').map(label=>header.indexOf(label));
 const ledger=key==='erp'&&header.length===layout.length&&layout.every(i=>i!==-1);
 if(!ledger&&(header.length!==6||header.some((cell,i)=>cell!==columns.split(',')[i])))
   throw new Problem(key,name+' needs the header '+columns+' in that order.'+(key==='erp'?' You can also use the seven ledger columns below.':'')+' Use commas or tabs.');
 const [itemAt,unitAt,inAt,outAt,balanceAt,storeAt,refAt]=layout;
 const entries=new Map<string,Movement>();
 let received=0,issued=0;
 for(let i=h+1;i<lines.length;i++){
   if(!lines[i].trim())continue;
   const where=name+' line '+(i+1);
   if(entries.size>=lineLimit)throw new Problem(key,'Use up to 250 movements per list.');
   const fields=cells(i);
   if(fields.length!==header.length)throw new Problem(key,where+' needs '+(ledger?'seven':'six')+' columns. Use a decimal point for fractional quantities.');
   const [ref,item,store,unit]=ledger?[fields[refAt],fields[itemAt],fields[storeAt],fields[unitAt]]:fields;
   if(![ref,item,store].every(s=>safe.test(s)))throw new Problem(key,where+' needs a reference, item and store code. Use 1–32 characters starting with a letter or digit, with no spaces.');
   const prior=entries.get(ref);
   if(prior)throw new Problem(key,where+' repeats the reference on line '+prior.line+'. Check the source and use one unique line reference per movement.');
   if(unit!=='pcs'&&unit!=='kg'&&unit!=='m')throw new Problem(key,where+' needs kg, m or pcs as the unit.');
   if(base&&(base.unit!==unit||base.item!==item||base.store!==store))throw new Problem(key,where+' differs in item, store or unit. Compare one item in one store and unit.');
   let delta:number,balance:number|undefined;
   if(ledger){
     delta=ledgerChange(fields[inAt],fields[outAt],unit,where);
     balance=amount(fields[balanceAt],unit,key,where+' Balance Qty',true);
   }else{
     const [move,qty]=fields.slice(4);
     if(move!=='IN'&&move!=='OUT')throw new Problem(key,where+' needs IN for a receipt or OUT for an issue.');
     const value=amount(qty,unit,key,where);
     delta=move==='IN'?value:-value;
   }
   const row:Movement={ref,item,store,unit,line:i+1,delta,balance};
   if(!base)base=row;
   entries.set(ref,row);
   if(delta>0)received+=delta;
   else issued-=delta;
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
  // Each transition starts with the previous *reported* balance. A single
  // unexplained jump must not make every subsequent, consistent row fail.
  const ledger:BalanceStep[]=[];
  let before=opening;
  for(const row of erp.rows.values()){
   if(row.balance===undefined)continue;
   ledger.push({line:row.line,ref:row.ref,before,change:row.delta,expected:before+row.delta,reported:row.balance});
   before=row.balance;
  }
  const firstBreak=ledger.find(s=>s.reported!==s.expected);
  const gap=erp.closing-sheet.closing;
  const clear=!firstBreak&&!differences.length&&sheet.closing===count;
  const title=firstBreak?'Check the balance at '+firstBreak.ref+'.':
    gap?'The ERP shows '+quantity(Math.abs(gap),unit)+(gap>0?' more':' less')+' than the sheet.':
    differences.length?'Same total, different movements.':
    clear?'Both lists agree with the count.':'The lists agree. The physical count differs.';
  let next=firstBreak?'Line '+firstBreak.line+' starts with '+quantity(firstBreak.before,unit)+'. '+
     (firstBreak.change>0?'Receiving ':'Issuing ')+quantity(Math.abs(firstBreak.change),unit)+' leaves '+quantity(firstBreak.expected,unit)+
     '. The report shows '+quantity(firstBreak.reported,unit)+'. Check the opening figure, row order and any missing entries.':
   clear?'Keep a record of the count time and the two source files. An omitted entry in both lists can still escape this check.':
   differences.length?'Check the original receipt or issue for '+differences[0].ref+' and when it was posted. A missing reference alone cannot tell you which list is correct.':
   'Repeat the count and check the opening balance and the last movements before the cut-off.';
  if(firstBreak&&differences.length)next+=' Check the movement references below as well.';
  if(firstBreak&&(sheet.closing!==count||erp.closing!==count))next+=' The count also differs from the movements. Recount before any correction.';
  if(!firstBreak&&differences.length&&sheet.closing!==count&&erp.closing!==count)next+=' Neither closing balance matches the physical count. Recount before any correction.';
  return {ok:true,item,store,unit,opening,count,sheet,erp,differences,ledger,matched,gap,title,next,clear};
 }catch(e){
  if(e instanceof Problem)return {ok:false,key:e.field,error:e.message};
  throw e;
 }
}
export function movementText(m:Movement|undefined){
 return m?(m.delta>0?'IN ':'OUT ')+quantity(Math.abs(m.delta),m.unit)+' · line '+m.line:'Absent';
}
export function balanceMath(s:BalanceStep,u:Unit){
 return quantity(s.before,u)+(s.change<0?' − ':' + ')+quantity(Math.abs(s.change),u)+' = '+quantity(s.expected,u);
}
// Compare the effect on closing stock. A missing issue makes the ERP higher,
// even though the movement on the store sheet has a negative sign.
export function offsettingMovements(r:MaterialReview){
 const lower=r.differences.filter(d=>d.delta<0);
 const higher=r.differences.filter(d=>d.delta>0);
 if(!lower.length||!higher.length)return null;
 const group=(list:Difference[])=>{
    const delta=list.reduce((total,d)=>total+d.delta,0);
    return {delta,amount:sign(delta,r.unit),label:list.length===1?list[0].ref:list.length+' references'};
 };
 return {lower:group(lower),higher:group(higher),net:sign(r.gap,r.unit)};
}
export function materialNote(r:MaterialReview,example:boolean){
 const q=(n:number)=>quantity(n,r.unit);
 const offsets=offsettingMovements(r);
 const balance=(l:List)=>q(r.opening)+' + '+q(l.received)+' − '+q(l.issued)+' = '+q(l.closing);
 return [
  'Aresyn Technologies · Raw material stock check',
  example?'Fictional example':'Entered figures for review',
  r.item+' · '+r.store+' · '+r.unit,
  r.title,'Sheet · '+balance(r.sheet),'ERP movements · '+balance(r.erp),'Physical count · '+q(r.count),
  'ERP movements less sheet · '+sign(r.gap,r.unit),'ERP movements less count · '+sign(r.erp.closing-r.count,r.unit),
  'Sheet less count · '+sign(r.sheet.closing-r.count,r.unit),
  ...(r.ledger.length?[
    'Ledger rows checked · '+r.ledger.length+'   Last balance reported · '+q(r.ledger.at(-1)!.reported),
    'Each step uses the previous reported balance, starting with the opening figure.',
    ...r.ledger.filter(s=>s.expected!==s.reported).map(s=>'Check line '+s.line+' · '+s.ref+' | '+balanceMath(s,r.unit)+' | Reported '+q(s.reported)+' | Difference '+sign(s.reported-s.expected,r.unit))
  ]:[]),
  'Matched movements · '+r.matched+'   References to check · '+r.differences.length,
  ...(offsets?['ERP lower · '+offsets.lower.label+' · '+offsets.lower.amount,
    'ERP higher · '+offsets.higher.label+' · '+offsets.higher.amount,
    'Net difference · '+offsets.net]:[]),
  ...r.differences.map(d=>[d.ref,d.reason,'Sheet '+movementText(d.sheet),'ERP '+movementText(d.erp),'ERP less sheet '+sign(d.delta,r.unit)].join(' | ')),
  r.next,'Assumes one opening balance, period, item, store and unit. Confirm these against the original records.',
  'Quantity comparison only. No stock adjustment or order was made.',
  'https://aresyntechnologies.com/tools/material-stock'
 ].join('\n');
}
