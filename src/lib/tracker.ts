// Dates in this log are the user's local calendar days. There is no server clock or outgoing reminder.
export const phases=[
 {key:'first',name:'Enquiries',icon:'brief',stages:['Enquiry','Specification requested']},
 {key:'sample',name:'Samples',icon:'tracker',stages:['Sample requested','Sample sent']},
 {key:'review',name:'Review',icon:'order-check',stages:['Review pending','Quotation requested']},
 {key:'closed',name:'Closed',icon:'lot-trace',stages:['Closed']}
];
export const stages=phases.flatMap(p=>p.stages);
export const fields=['account','item','stage','action','owner','due'] as const;
export type Entry=Record<typeof fields[number],string>&{id:string};
export const limits={account:70,item:90,stage:35,action:150,owner:50,due:10};
export const storageKey='aresyn-samples-v1', format='aresyn-sample-log-v1', limit=1500;
export const maxBytes=3*1024*1024;
export const phaseOf=(stage:string)=>phases.find(p=>p.stages.includes(stage))!.key;
const dateOK=(v:string)=>/^20\d{2}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function localDay(now=new Date(),offset=0){
 const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,12);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function currentRows(raw:unknown):Entry[]{
 if(!Array.isArray(raw)||raw.length>limit)throw Error('Use a sample tracker backup with up to '+limit+' records.');
 const seen=new Set<string>();
 return raw.map((row,i)=>{
  const at='Check entry '+(i+1)+' in your backup.';
  if(!row||typeof row.id!=='string'||!/^[a-zA-Z0-9-]{1,70}$/.test(row.id)||seen.has(row.id))throw Error(at);
  seen.add(row.id);
  const clean={id:row.id} as Entry;
  for(const key of fields){
   const s=row[key];
   if(typeof s!=='string'||!s.trim()||s.length>limits[key]||/[\u0000-\u001f\u007f]/.test(s))throw Error(at);
   clean[key]=s.trim();
  }
  if(!dateOK(clean.due)||!stages.includes(clean.stage))throw Error(at);
  return clean;
 });
}
export function pack(records:Entry[]){
 return JSON.stringify({format,entries:currentRows(records)});
}
export function unpack(text:string){
 if(new TextEncoder().encode(text).length>maxBytes)throw Error('The file exceeds 3 MB.');
 let data;
 try{data=JSON.parse(text)}catch{throw Error('Select a valid JSON backup from this tracker.')}
 if(!data||data.format!==format)throw Error('Select a JSON backup from this sample tracker.');
 return currentRows(data.entries);
}
// Keep existing entries, including local edits. Ignore identical content copied under a new id.
export function combine(saved:Entry[],incoming:Entry[]){
 const signature=(entry:Entry)=>JSON.stringify(fields.map(key=>entry[key]));
 const keys=new Map(saved.map(r=>[r.id,signature(r)]));
 const matches=new Set(keys.values());
 const additions:Entry[]=[],conflicts:Entry[]=[];
 let duplicates=0;
 for(const r of incoming){
  const text=signature(r);
  if(keys.has(r.id)&&keys.get(r.id)!==text){conflicts.push(r);continue}
  if(matches.has(text)){duplicates++;continue}
  additions.push(r);keys.set(r.id,text);matches.add(text);
 }
 if(saved.length+additions.length>limit)throw Error('This would exceed '+limit+' entries. Keep the backup separate.');
 return {additions,duplicates,conflicts};
}
export function statusOf(r:Entry,day:string){
 return r.stage==='Closed'?'Closed':r.due<day?'Overdue':r.due===day?'Due today':'Upcoming';
}
export function filterRows(rows:Entry[],key:string,query:string,day:string){
 const q=query.toLowerCase().trim();
 return rows.filter(r=>
  (key==='all'||(key==='open'?r.stage!=='Closed':key==='due'?r.stage!=='Closed'&&r.due<=day:phaseOf(r.stage)===key))&&
  [r.item,r.account,r.owner,r.action,r.stage].some(v=>v.toLowerCase().includes(q))
 ).sort((a,b)=>Number(a.stage==='Closed')-Number(b.stage==='Closed')||a.due.localeCompare(b.due)||a.account.localeCompare(b.account));
}
export function examples(now=new Date()):Entry[]{
 const day=(offset:number)=>localDay(now,offset);
 return [
  {id:'demo-1',account:'Hotel linen distributor',item:'Flat sheet FS-01',stage:'Specification requested',action:'Confirm which wash cycle defines the finished size.',owner:'Export desk',due:day(-1)},
  {id:'demo-2',account:'Home textiles agency',item:'Towel TW-04',stage:'Sample requested',action:'Ask who will check the border after the laundry trial.',owner:'Sampling lead',due:day(0)},
  {id:'demo-3',account:'Bed linen wholesaler',item:'Pillowcase PC-08',stage:'Sample sent',action:'Confirm receipt of the envelope flap sample.',owner:'Dispatch desk',due:day(1)},
  {id:'demo-4',account:'Hotel laundry service',item:'Sheet set SS-09',stage:'Review pending',action:'Request the measurements from both wash tests.',owner:'Quality lead',due:day(3)},
  {id:'demo-5',account:'Retail collection',item:'White percale PR-03',stage:'Closed',action:'No sample needed. The buyer requires printed designs.',owner:'Export desk',due:day(-2)}
 ];
}
