// A linear, single-lot register. Never infer lineage from similar item codes.
export const units = ['kg','m','pcs','sets','ctn'] as const;
const keys=['process','site','input','inQty','inUnit','output','outQty','outUnit','record','date','owner'] as const;
export type Step=Record<typeof keys[number],string>;
export type Trail={version:1,item:string,dispatch:string,steps:Step[]};
export const maxSteps=18;
export function emptyStep(previous?:Step):Step {
  return {process:'',site:'',input:previous?.output||'',inQty:previous?.outQty||'',inUnit:previous?.outUnit||'',
    output:'',outQty:'',outUnit:'',record:'',date:'',owner:''};
}
export function blankTrail():Trail {
  return {version:1,item:'',dispatch:'',steps:[emptyStep()]};
}
export function cottonTrail():Trail {
  return {version:1,item:'FS-01',dispatch:'D-26',steps:[
    {process:'Weaving',site:'Mill A',input:'Y-12',inQty:'280',inUnit:'kg',output:'W-24',outQty:'1020',outUnit:'m',
      record:'LL-18',date:'2026-12-01',owner:'Weaving lead'},
    {process:'Finishing',site:'Partner B',input:'W-24',inQty:'1020',inUnit:'m',output:'F-10',outQty:'990',outUnit:'m',
      record:'',date:'',owner:'Finishing partner'},
    {process:'Cut and stitch',site:'Mill A',input:'F-10',inQty:'990',inUnit:'m',output:'S-07',outQty:'360',outUnit:'pcs',
      record:'CS-08',date:'2026-12-07',owner:'Production lead'},
    {process:'Packing',site:'Mill A',input:'S-07',inQty:'360',inUnit:'pcs',output:'P-03',outQty:'30',outUnit:'ctn',
      record:'PL-04',date:'2026-12-08',owner:'Packing lead'},
    {process:'Dispatch',site:'Warehouse C',input:'P-03',inQty:'30',inUnit:'ctn',output:'D-26',outQty:'30',outUnit:'ctn',
      record:'DN-26',date:'2026-12-09',owner:'Export desk'}
  ]};
}
const calendarDate=(s:string)=>/^\d{4}-\d\d-\d\d$/.test(s)&&!s.startsWith('0000')&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const validDate=(s:string)=>/^(19|20)/.test(s)&&calendarDate(s);
const validUnit=(s:string)=>units.some(unit=>s===unit);
const validAmount=(s:string,unit:string)=>/^\d{1,9}(\.\d{1,3})?$/.test(s)&&Number(s)>0&&
  (unit==='kg'||unit==='m'||Number.isInteger(Number(s)));
const same=(s:string,t:string)=>s.trim()!==''&&s.trim()===t.trim();
export function audit(t:Trail){
  if(!t.steps.length||t.steps.length>maxSteps)throw Error('Use 1 to '+maxSteps+' stages.');
  const general:string[]=[];
  if(!t.item.trim())general.push('Add the product reference.');
  if(!t.dispatch.trim())general.push('Add the final dispatch reference.');
  const outputs=t.steps.map(s=>s.output.trim());
  const steps=t.steps.map((s,i)=>{
    const prev=t.steps[i-1];
    const issues:string[]=[];
    if(!s.process.trim())issues.push('Name the process.');
    if(!s.site.trim())issues.push('Identify the facility.');
    if(!s.input.trim()||!s.output.trim())issues.push('Add both lot references.');
    if(s.output.trim()&&outputs.filter(x=>same(x,s.output)).length>1)issues.push('Output reference repeats. Check the lot path.');
    if(same(s.output,t.steps[0].input))issues.push('Output returns to the initial input. Confirm a separate output ID.');
    if(i!==t.steps.length-1&&same(s.output,t.dispatch))issues.push('Dispatch appears before the final stage.');
    if(!validUnit(s.inUnit)||!validUnit(s.outUnit))issues.push('Choose both units.');
    if(!validAmount(s.inQty,s.inUnit)||!validAmount(s.outQty,s.outUnit))issues.push('Check both positive quantities. Only kg and m allow decimals.');
    if(!s.record.trim())issues.push('Find the supporting record.');
    if(!validDate(s.date))issues.push('Add a record date between 1900 and 2099.');
    if(!s.owner.trim())issues.push('Assign a record holder.');
    if(prev){
      if(!same(s.input,prev.output))issues.push('Input lot differs from the previous output.');
      if(s.inUnit&&prev.outUnit&&s.inUnit!==prev.outUnit)issues.push('Units change between records. Check the handover.');
      else if(validAmount(s.inQty,s.inUnit)&&validAmount(prev.outQty,prev.outUnit)&&Number(s.inQty)!==Number(prev.outQty))
        issues.push('Quantity differs from the previous output. Check for a split or loss.');
      if(validDate(s.date)&&t.steps.slice(0,i).some(q=>validDate(q.date)&&q.date>s.date))issues.push('Date precedes an earlier record. Check the sequence.');
    }
    if(i===t.steps.length-1&&t.dispatch.trim()&&!same(s.output,t.dispatch))issues.push('Final output differs from the dispatch reference.');
    return issues;
  });
  return {general,steps,held:steps.filter(row=>row.length>0).length};
}
export function trailExport(t:Trail) {
  const a=audit(t);
  return [
    ['product','dispatch','stage','process','facility','input_lot','input_qty','input_unit','output_lot','output_qty','output_unit','record','record_date','owner','open_points','scope'],
    ...t.steps.map((s,i)=>[t.item,t.dispatch,i+1,s.process,s.site,s.input,s.inQty,s.inUnit,s.output,s.outQty,s.outUnit,s.record,s.date,s.owner,
      [...a.general,...a.steps[i]].join(' ')||'Review original documents','Index only. No origin or duty decision.'])
  ];
}
export function readTrail(text:string):Trail {
  if(text.length>48000)throw Error('Choose a smaller lot register.');
  const invalid=()=>{throw Error('Choose a valid Aresyn lot register saved as JSON.');};
  const field=(s:unknown,max=70)=>{
    if(typeof s!=='string'||s.length>max||/[\u0000-\u001f\u007f]/.test(s))return invalid();
    return s;
  };
  let obj;
  try{obj=JSON.parse(text)}catch{return invalid()}
  if(obj?.version!==1||!Array.isArray(obj.steps)||!obj.steps.length||obj.steps.length>maxSteps)return invalid();
  const steps=obj.steps.map((step:Step)=>{
    if(!step||typeof step!=='object')return invalid();
    const clean=emptyStep();
    for(const k of keys)clean[k]=field(step[k],k==='inQty'||k==='outQty'?13:70);
    // Preserve a real date outside the supported review range as an open issue.
    if([clean.inUnit,clean.outUnit].some(s=>s&&!validUnit(s))||(clean.date&&!calendarDate(clean.date)))return invalid();
    return clean;
  });
  return {version:1,item:field(obj.item),dispatch:field(obj.dispatch),steps};
}
