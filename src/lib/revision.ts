import { reviewOrder, type Review } from './order.ts';

export const updatedSample=[
 'line,sku,quantity,unit,required_by',
 '02,BATH-NV,14,CTN,2027-03-01',
 '01,FLAT-WH,24,PCS,2027-03-03',
 '04,FLAT-WH,18,PCS,2027-04-03',
 '05,PILLOW-XL,2,CTN,2027-04-03'
].join('\n');
export type Difference = {
  line:string, kind:'Added'|'Missing'|'Edited'|'Same', prior?:Review, update?:Review,
  changes:string[], holds:string[], question:string
};

function index(text:string,products:string,which:string) {
  let rows:Review[];
  try{rows=reviewOrder(text,products)}
  catch(e){throw Error(which+' — '+(e as Error).message)}
  const result=new Map<string,Review>();
  for(const r of rows){
    if(r.issue.includes('Check line ID'))throw Error(which+' has a missing or invalid line ID. Use an exact identifier for each line.');
    if(result.has(r.line))throw Error(which+' repeats line '+r.line+'. Resolve the duplicate before comparing versions.');
    result.set(r.line,r);
  }
  return result;
}

export function compareVersions(first:string,next:string,products:string):Difference[]{
  const prior=index(first,products,'Earlier copy');
  const update=index(next,products,'New copy');
  const keys=new Set([...prior.keys(),...update.keys()]);
  if(![...prior.keys()].some(id=>update.has(id))){
    throw Error('No line ID appears in both copies. Confirm the order reference and original IDs, including any leading zeroes, before comparing.');
  }
  return Array.from(keys,line=>{
    const a=prior.get(line), b=update.get(line);
    const changes:string[]=[], holds:string[]=[];
    if(a?.issue)holds.push('Earlier copy — '+a.issue);
    if(b?.issue)holds.push('New copy — '+b.issue);
    if(a&&b){
      if(a.sku!==b.sku)changes.push('Item code');
      if(a.quantity!==b.quantity)changes.push('Quantity');
      if(a.unit!==b.unit)changes.push('Unit');
      if(a.date!==b.date)changes.push('Due date');
    }
    const kind=!a?'Added':!b?'Missing':changes.length?'Edited':'Same';
    let question='';
    if(!a&&b)question='Should we add '+summaryOf(b)+' as a new line, or does it replace another line?';
    else if(a&&!b)question='The new copy omits '+summaryOf(a)+'. Does the earlier instruction still stand?';
    else if(a&&b&&changes.length){
      if(a.sku===b.sku&&a.pieces!==null&&a.pieces===b.pieces&&a.unit!==b.unit)
        question='Both versions give '+a.pieces+' pieces using our pack list. Which packing instruction applies?'+(a.date!==b.date?' Please also confirm the new due date.':'');
      else question='Should '+summaryOf(b)+' replace '+summaryOf(a)+'?';
    }
    if(holds.length)question=(question?question+' ':'')+'Please clarify the flagged fields before we proceed.';
    return {line,kind,prior:a,update:b,changes,holds,question};
  });
}

export function displayDate(row:Review){
  if(row.issue.includes('YYYY-MM-DD'))return row.date||'date missing';
  const [year,month,day]=row.date.split('-');
  const name='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(month)-1];
  return Number(day)+' '+name+' '+year;
}
export function summaryOf(row:Review){
  const unit=/^(ctn|cartons?)$/i.test(row.unit)?'carton':/^(pc|pcs|piece|pieces|ea|each)$/i.test(row.unit)?'piece':'';
  const what=unit?unit+(row.quantity==='1'?'':'s'):row.unit||'[unit missing]';
  return (row.quantity||'[quantity missing]')+' '+what+' of '+(row.sku||'[item missing]')+' due '+displayDate(row);
}
export const needsReview=(r:Difference)=>r.kind!=='Same'||!!r.holds.length;
export function questions(rows:Difference[]){
 const asks=rows.filter(needsReview).map(r=>'Line '+r.line+' — '+r.question+(r.holds.length?' ('+r.holds.join(' / ')+')':''));
 if(!asks.length)return '';
 return ['Could you confirm whether the new copy replaces the full order or changes selected lines?',...asks,'We will check what is still possible before confirming any change.'].join('\n\n');
}
export function changesLog(rows:Difference[]){
 const snapshot=(r?:Review)=>r?[r.sku,r.quantity,r.unit,r.date,r.pack??'',r.pieces??'']:['','','','','',''];
 const head=['sku','quantity','unit','required_by','carton_size','pieces'];
 return [
   ['line','comparison','fields_changed',...head.map(s=>'earlier_'+s),...head.map(s=>'new_'+s),'input_checks','question_for_review'],
   ...rows.map(r=>[r.line,r.kind,r.changes.join(' / '),...snapshot(r.prior),...snapshot(r.update),r.holds.join(' / '),r.question])
 ];
}
