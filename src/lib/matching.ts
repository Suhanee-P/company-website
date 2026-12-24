import {splitRecord} from './order.ts';

export type Mode='stock'|'cues';
type CellRow=Record<string,string>;
export const matchConfig={
 stock:{
  incoming:['receipt_line','supplier','sku','warehouse','pieces','item_code'],
  reference:['ref_id','supplier','sku','warehouse','item_code','description'],
  key:['supplier','sku','warehouse'],id:'receipt_line',target:'item_code',label:'description',
  names:['Receipts','Item list'],result:'Item code',caption:'Match the supplier, SKU and warehouse. Keep the exact spelling and leading zeros.'
 },
 cues:{
  incoming:['cue_id','isrc','territory','start_ms','duration_ms','iswc'],
  reference:['ref_id','isrc','territory','iswc','work_label','publisher','ipi_name','declared_share_pct'],
  key:['isrc','territory'],id:'cue_id',target:'iswc',label:'work_label',
  names:['Cue sheet','Recording links'],result:'Work code',caption:'Match recording code and territory. Check work and publisher details separately. Codes are checked for format only. No rights or ownership checks.'
 }
};
export const examples:Record<Mode,[string,string]>={
 stock:[
  ['receipt_line,supplier,sku,warehouse,pieces,item_code',
   'GR-214.1,FL-01,0041,AMD,24,CT-041',
   'GR-214.2,FL-01,0042,AMD,16,CT-024',
   'GR-215.1,FL-02,0041,RTM,12,',
   'GR-215.2,FL-01,0044,RTM,32,',
   'GR-216.1,FL-01,0041,RTM,20,'].join('\n'),
  ['ref_id,supplier,sku,warehouse,item_code,description',
   'M-81,FL-01,0041,AMD,CT-041,"Twill, natural"',
   'M-82,FL-01,0042,AMD,CT-042,Twill indigo',
   'M-83,FL-02,0041,RTM,LT-400,Linen sand',
   'M-84,FL-01,0044,RTM,CT-044,Cotton blue',
   'M-85,FL-01,0044,RTM,CT-404,Cotton sky'].join('\n')
 ],
 cues:[
  ['cue_id,isrc,territory,start_ms,duration_ms,iswc',
   'C-01,ZZTST2600101,GR,0,9000,T9999900011',
   'C-02,ZZ-TST-26-00102,GR,17000,4500,T9999900033',
   'C-03,ZZTST2600103,IT,31500,12000,',
   'C-04,ZZTST2600104,GR,53000,6100,',
   'C-05,ZZTST2600101,DE,65000,7400,'].join('\n'),
  ['ref_id,isrc,territory,iswc,work_label,publisher,ipi_name,declared_share_pct',
   'R-11,ZZ-TST-26-00101,GR,T-999.990.001-1,Example work A,Demo publisher one,00000000101,100',
   'R-12,ZZTST2600102,GR,T9999900022,Example work B,Demo publisher two,00000000102,65',
   'R-13,ZZTST2600103,IT,T9999900033,Example work C,Demo publisher three,00000000103,100',
   'R-14,ZZTST2600104,GR,T9999900044,Example work D,Demo publisher one,00000000101,50',
   'R-15,ZZTST2600104,GR,T9999900055,Example work E,Demo publisher two,00000000102,50'].join('\n')
 ]
};
export const maxBytes=256000;
const code=(value:string)=>/^[A-Za-z0-9][A-Za-z0-9_.\/-]{0,63}$/.test(value);
const isrc=(s:string)=>/^(?:ISRC )?(?:[A-Z]{2}[A-Z0-9]{3}\d{7}|[A-Z]{2}-[A-Z0-9]{3}-\d{2}-\d{5})$/i.test(s)
 ?s.toUpperCase().replace(/^ISRC /,'').replaceAll('-',''):'';
const iswc=(s:string)=>/^(?:ISWC )?T(?:\d{10}|-\d{3}\.\d{3}\.\d{3}-\d)$/i.test(s)
 ?s.toUpperCase().replace(/^ISWC /,'').replace(/[-.]/g,''):'';
const territory=(s:string)=>/^[a-z]{2}$/i.test(s)?s.toUpperCase():'';
function rows(text:string,columns:string[],name:string){
 if(text.length>maxBytes||new TextEncoder().encode(text).length>maxBytes)throw Error(name+' exceeds 256 kB. Use a smaller selection.');
 const lines=text.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
 const first=lines.findIndex(s=>s.trim());
 if(first<0)throw Error('Add the '+name.toLowerCase()+' including column names.');
 const delimiter=lines[first].includes('\t')?'\t':',';
 const header=splitRecord(lines[first],delimiter,name+' header').map(k=>k.toLowerCase());
 if(header.length!==columns.length||!columns.every(k=>header.includes(k)))throw Error(name+' needs each template heading once. Remove any other columns.');
 const data:{line:number;row:CellRow}[]=[];
 for(let i=first+1;i<lines.length;i++){
   if(!lines[i].trim())continue;
   const location=name+' line '+(i+1);
   if(data.length>=1000)throw Error(name+' has more than 1,000 data rows.');
   const fields=splitRecord(lines[i],delimiter,location);
   if(fields.length!==columns.length)throw Error(location+' needs '+columns.length+' cells. Keep a final separator if the last value is blank.');
   if(fields.some(v=>v.length>180||/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/.test(v)))throw Error(location+' contains a long cell or a hidden control character. Use up to 180 visible characters per cell.');
   data.push({line:i+1,row:Object.fromEntries(header.map((k,i)=>[k,fields[i]]))});
 }
 if(!data.length)throw Error(name+' needs at least one data row.');
 return data;
}
function keys(mode:Mode,row:CellRow){
 if(mode==='stock')return [row.supplier,row.sku,row.warehouse].map(s=>code(s)?s:'');
 return [isrc(row.isrc),territory(row.territory)];
}
function target(mode:Mode,value:string){return mode==='stock'?(code(value)?value:''):iswc(value)}
function referenceError(mode:Mode,r:CellRow){
 if(!code(r.ref_id))return 'Check the reference ID.';
 if(!keys(mode,r).every(Boolean))return mode==='stock'?'Check the supplier, SKU and warehouse.':'Check the recording code and two-letter territory.';
 if(!target(mode,r[matchConfig[mode].target]))return 'Check the '+matchConfig[mode].result.toLowerCase()+'.';
 if(mode==='stock')return !r.description?'Add an item description.':'';
 if(!r.work_label||!r.publisher)return 'Include the work label and reporting publisher.';
 if(!/^\d{11}$/.test(r.ipi_name))return 'Use eleven digits for the IPI name number. Keep leading zeros.';
 if(!/^\d{1,3}(\.\d{1,4})?$/.test(r.declared_share_pct)||Number(r.declared_share_pct)>100||Number(r.declared_share_pct)<=0)return 'The reported share must be greater than zero and at most 100, with up to four decimals.';
 return '';
}
function entryError(mode:Mode,row:CellRow){
 if(!code(row[matchConfig[mode].id]))return 'Check the incoming row ID.';
 if(!keys(mode,row).every(Boolean))return mode==='stock'?'Check supplier, SKU and warehouse.':'Check ISRC format and the two-letter territory.';
 if(mode==='stock'){
  if(!/^\d{1,9}$/.test(row.pieces)||!Number(row.pieces))return 'Use a positive whole number of pieces, up to nine digits.';
 }else if(!/^\d{1,10}$/.test(row.start_ms)||!/^\d{1,10}$/.test(row.duration_ms)||!Number(row.duration_ms))return 'Use whole milliseconds. Start can be zero. Duration must be positive. Both allow ten digits.';
 const given=row[matchConfig[mode].target];
 if(given&&!target(mode,given))return 'The incoming '+matchConfig[mode].result.toLowerCase()+' has an invalid format. Verify it at the source.';
 return '';
}
export type Decision='confirm'|'fill'|'correct'|'hold';
export type Match={
 line:number;row:CellRow;id:string;key:string[];before:string;proposed:string;
 matches:CellRow[];action:Decision;reason:string;
};
export function reconcile(mode:Mode,source:string,reference:string):Match[]{
 const cfg=matchConfig[mode];
 const incoming=rows(source,cfg.incoming,cfg.names[0]);
 const refs=rows(reference,cfg.reference,cfg.names[1]);
 const index=new Map<string,CellRow[]>(),seen=new Set<string>(),ids=new Map<string,number>();
 for(const {line,row} of refs){
  const error=referenceError(mode,row);
  if(error||seen.has(row.ref_id))throw Error(cfg.names[1]+' line '+line+'. '+(error||'Duplicate reference ID. Keep the original evidence and check which IDs belong to each row.'));
  seen.add(row.ref_id);
  const k=JSON.stringify(keys(mode,row));
  const list=index.get(k)||[];list.push(row);index.set(k,list);
 }
 for(const {row} of incoming){const id=row[cfg.id];ids.set(id,(ids.get(id)||0)+1)}
 return incoming.map(({line,row})=>{
  const id=row[cfg.id],key=keys(mode,row),before=row[cfg.target];
  const matches=index.get(JSON.stringify(key))||[];
  const held=(reason:string):Match=>({line,row,id,key,before,proposed:'',matches,action:'hold',reason});
  const error=entryError(mode,row);
  if(error)return held(error);
  if(ids.get(id)!==1)return held('This row ID occurs more than once. Check all copies before rerunning.');
  if(matches.length===0)return held('No reference row has all the same keys. Confirm the codes and source coverage.');
  if(matches.length>1)return held(mode==='stock'?'Several reference rows share this key. Check the supplier and warehouse records.':'Several claims share this key. They can refer to multiple works or parties. Keep all claims for specialist review.');
  const proposed=target(mode,matches[0][cfg.target]);
  const action:Decision=!before?'fill':target(mode,before)===proposed?'confirm':'correct';
  const reason={fill:'Check the proposed value before filling the blank.',confirm:'One reference fits. Check its details before approving.',correct:'Check the original record before accepting a correction.'}[action];
  return {line,row,id,key,before,proposed,matches,action,reason};
 });
}
export function canApprove(r:Match,confirmation=''){
 return r.action!=='hold'&&r.matches.length===1&&!!r.proposed&&(r.action!=='correct'||confirmation.trim()===r.proposed);
}
export function approvedRows(mode:Mode,records:Match[],approved:Map<Match,string>,demo:boolean){
 const c=matchConfig[mode];
 const details=c.reference.filter(key=>!c.key.includes(key)&&key!==c.target);
 const list=records.filter(r=>approved.has(r));
 if(!list.length||list.length!==approved.size||list.some(r=>!canApprove(r,approved.get(r))))
   throw Error('Review and approve at least one eligible row before exporting.');
 return [
   ['dataset',...c.incoming,'original_'+c.target,...details,'decision','input_line'],
   ...list.map(r=>[demo?'fictional':'user',...c.incoming.map(k=>k===c.target?r.proposed:r.row[k]),r.before,...details.map(k=>r.matches[0][k]),r.action,r.line])
 ];
}
export function reviewLog(mode:Mode,records:Match[],approved:Map<Match,string>,demo:boolean){
 // The shared reference dictionary keeps a repeated ambiguous key from
 // multiplying a large catalogue once per incoming row.
 const used=new Map<string,CellRow>();
 const groups=new Map<CellRow[],number>(),links:string[][]=[];
 const items=records.map(r=>{
   if(r.matches.length&&!groups.has(r.matches)){
    for(const m of r.matches)used.set(m.ref_id,m);
    groups.set(r.matches,links.length);
    links.push(r.matches.map(m=>m.ref_id));
   }
   return {line:r.line,input:r.row,group:groups.get(r.matches)??null,proposed:r.proposed||null,action:r.action,reason:r.reason,approved:approved.has(r)&&canApprove(r,approved.get(r))};
 });
 return {format:'aresyn-review-1',mode,dataset:demo?'fictional':'user',items,groups:links,references:[...used.values()]};
}
