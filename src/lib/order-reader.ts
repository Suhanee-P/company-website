// A deliberately narrow reader for one purchase order line. Pattern matching
// finds candidates and preserves line references. It cannot commit an order.
import {site} from '../data/site.ts';
import {classifyRequest} from './order-intent.ts';

export const maxReader={order:16000,email:3500,lines:220,line:700,pdf:2*1024*1024,pages:3};
export const examples={
 date:{
  label:'Earlier delivery',ref:'PO-0738',pdf:'Order-0738.pdf',fragment:'#earlier-delivery',language:'en',
  order:['PURCHASE ORDER','Order number     PO-0738','Receiving office     Rotterdam, Netherlands','Deliver by     6 March 2027','','Item code     Description     Qty     Unit','TW-70     Terry towel     112     pcs','','Check proposed changes with the receiving office.'].join('\n'),
  email:['Revised delivery for PO-0738','','Hello,','Could we receive the towels on 4 March 2027 instead?','Please let us know if that is possible.'].join('\n')
 },
 quantity:{
  label:'More cartons · DE',ref:'DE-0199',pdf:'Order-DE-0199.pdf',fragment:'#more-cartons',language:'de',
  order:['BESTELLUNG','Bestellnummer     DE-0199','Artikelnummer     KL-14','Menge     10 Kartons','Liefertermin     12. März 2027'].join('\n'),
  email:['Bestellnummer DE-0199','','Guten Tag,','können Sie die Menge auf 12 Kartons erhöhen?','Der Termin passt weiterhin.'].join('\n')
 },
 mismatch:{
  label:'Wrong reference',ref:'PO-0308',pdf:'Order-PO-0308.pdf',fragment:'#wrong-reference',language:'en',
  order:['PURCHASE ORDER','Order number     PO-0308','Item code     LN-04','Quantity     34 pcs','Deliver by     2027-04-02'].join('\n'),
  email:['Status of PO-0380','','Has the order shipped? Please confirm the tracking number.'].join('\n')
 }
};
export type OrderCase=keyof typeof examples;
const cases=Object.keys(examples) as OrderCase[];
export const exampleAt=(hash:string)=>cases.find(id=>examples[id].fragment===hash);
// Share only an authored pair. No document, link parameters or selections
// from a personal comparison can be incorporated into the destination.
export function exampleUrl(id:string){
 const key=cases.find(k=>k===id);
 return key?site.url+'/tools/order-reader'+examples[key].fragment:null;
}
export const fields=['order','item','amount','delivery'] as const;
export type Field=typeof fields[number];
export type Side='order'|'email';
export type Inputs=Record<Side,string>;
export const labels:Record<Field,string>={order:'Order number',item:'Item code',amount:'Quantity',delivery:'Delivery date'};
export type Hit={value:string;line:number;valid:boolean};
type Source={lines:string[];hits:Record<Field,Hit[]>};
type Diff='same'|'single'|'different'|'many'|'missing'|'invalid';
export type Row={key:Field;label:string;order:string;email:string;status:Diff};
export const issues:Record<Diff,string>={same:'Same value',single:'Order only',different:'Different',many:'Multiple values',missing:'Check source',invalid:'Check format'};
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const months=['january jan januar','february feb februar','march mar märz mär maerz mrz','april apr','may mai','june jun juni','july jul juli','august aug','september sep sept','october oct okt oktober','november nov','december dec dez dezember'];
const dictionary=new Map(months.flatMap((values,i)=>values.split(' ').map(v=>[v,i+1] as const)));
const spellings=[...dictionary.keys()].join('|');
const datePattern=new RegExp('\\b(?:\\d{4}[./-]\\d{1,2}[./-]\\d{1,2}|\\d{1,2}[.\\/-]\\d{1,2}[.\\/-](?:\\d{4}|\\d{2})|(?:\\d{1,2}\\.?[ -]+(?:'+spellings+')\\.?|(?:'+spellings+')\\.?[ -]+\\d{1,2})(?:,?[ -]+\\d{4})?)\\b','giu');
function calendar(text:string):string|null{
 const key=text.toLowerCase().trim();
 const iso=key.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
 const dotted=key.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
 let y=0,m=0,d=0;
 if(iso){y=+iso[1];m=+iso[2];d=+iso[3]}
 else if(dotted){d=+dotted[1];m=+dotted[2];y=+dotted[3]}
 else{
  const parts=key.split(/[ .,-]+/);
  if(parts.length!==3)return null;
  const first=dictionary.has(parts[0]);
  m=dictionary.get(parts[first?0:1])??0;d=Number(parts[first?1:0]);y=Number(parts[2]);
 }
 if(y<1900||y>2200||m<1||m>12||d<1||d>31||new Date(Date.UTC(y,m-1,d)).getUTCDate()!==d)return null;
 return d+' '+monthNames[m-1]+' '+y;
}
const deliveryLabel=/\b(deliver(?:y|ies)?|required by|requested arrival|due date|arriv(?:e|al)|receive|liefertermin|lieferdatum|lieferung|liefern|anlieferung|erhalten|benötigt am)\b/i;
const orderKey=String.raw`(?:purchase order|order|p\.?o\.?|bestell(?:ung|nummer|[- ]?nr\.?)|auftrags(?:nummer|[- ]?nr\.?))(?=$|[\s:#–—])(?:\s+(?:ref(?:erence)?|number|no\.?|id|nr\.?)(?=$|[\s:#–—]))?`;
const itemKey=String.raw`(?:item(?: code| number| no\.?)?|sku|product code|article(?: code| number| no\.?)?|artikel(?:code|nummer|[- ]?nr\.?)?)(?=$|[\s:#–—])`;
const delim=String.raw`\s*(?:#\s*:|:\s*#|[:#–—])?\s*`;
// Take a whole token, then validate it. Never turn a long or broken
// reference into a shorter one that happens to match the other record.
const token=String.raw`([^\s,;:!?()[\]"“”‘’<>]+)`;
const orderLabel=new RegExp('\\b'+orderKey+delim+token,'giu');
const itemLabel=new RegExp('\\b'+itemKey+delim+token,'giu');
const separateLabels={order:new RegExp('^'+orderKey+delim+'$','iu'),item:new RegExp('^'+itemKey+delim+'$','iu')};
const firstToken=new RegExp('^'+token,'u');
const poToken=new RegExp('(?<![\\p{L}\\p{N}./_-])PO[-_/]'+token,'giu');
const units=/([-+−]?\d[\d.,/−+–—-]*)\s*(pcs?|pce|pieces?|units?|ea|cartons?|ctns?|boxes|box|stk|stück(?:e)?|stueck(?:e)?|kartons?)\b/giu;
const qtyLabel=/\b(?:qty|quantity|menge|anzahl|stückzahl)\b\s*[:#]?\s*(?:(?:to|auf|of)\s+)?[-+−]?\d/i;
function readLines(text:string,side:Side):Source{
 const label=side==='order'?'purchase order':'email';
 if(!text.trim())throw Error('Add the '+label+' text.');
 if(text.length>maxReader[side])throw Error('Use a shorter '+label+' (up to '+maxReader[side].toLocaleString('en-GB')+' characters).');
 if(/[\u0000-\u0008\u000b\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(text))
  throw Error('Remove hidden formatting or paste plain text in the '+label+'.');
 const lines=text.normalize('NFC').replace(/\r\n?|\f/g,'\n').replace(/\u00a0/g,' ').replaceAll('\t','    ').trim().split('\n').map(l=>l.trim());
 if(lines.length>maxReader.lines||lines.some(l=>l.length>maxReader.line))throw Error('Use a short '+label+' with separate lines (up to 700 characters per line).');
 const hits:Source['hits']={order:[],item:[],amount:[],delivery:[]};
 let table=false;
 lines.forEach((line,i)=>{
  if(!line)return;
  const put=(key:Field,value:string,valid=true)=>{
    if(!hits[key].some(h=>h.line===i&&h.value===value))hits[key].push({line:i,value,valid});
  };
  const ref=(key:'item'|'order',raw:string)=>{
   const code=raw.replace(/\.$/,'');
   if(!/\d/.test(code)&&!(key==='item'&&/^[A-Za-z]{1,12}[-_][A-Za-z]{1,10}$/.test(code)))return;
   if(/^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/.test(code))return;
   const valid=/^[A-Za-z0-9][A-Za-z0-9_./-]{0,30}[A-Za-z0-9]$/.test(code)&&!/[_.\/-]{2}/.test(code);
   put(key,valid?code.toUpperCase():(key==='order'?'Check reference':'Check code'),valid);
  };
  for(const m of line.matchAll(poToken))ref('order',m[0]);
  for(const m of line.matchAll(orderLabel))ref('order',m[1]);
  for(const m of line.matchAll(itemLabel))ref('item',m[1]);
  if(i>0){
   const first=firstToken.exec(line)?.[1];
   for(const k of ['order','item'] as const)if(first&&separateLabels[k].test(lines[i-1]))ref(k,first);
  }
  if(side==='order'&&/\b(item|sku|article|artikel|artikelnummer)\b/i.test(line)&&/\b(quantity|qty|menge|anzahl)\b/i.test(line)&&!/\d/.test(line))table=true;
  let qtyFound=false;
  for(const m of line.matchAll(units)){
    const before=line.slice(0,m.index);
    if(/[\p{L}\d./_+-]$/u.test(before)&&!/\d\s*[x×]$/iu.test(before))continue;
    const amount=m[1],unit=m[2].toLowerCase();
    const canonical=/^(carton|ctn|karton)/.test(unit)?'ctn':/^box/.test(unit)?'box':'pcs';
    const range=/(?:^|\s)\d+[\s,./+−–—x×-]+$|(?:^|\s)(?:[+−–—-]|extra|add|remove|additional|another|plus|minus|more|less|weitere|zusätzlich|um)\s+$/iu.test(before);
    const relative=/^\s+(?:more|less|fewer|extra|additional|mehr|weniger)\b/iu.test(line.slice(m.index+m[0].length));
    const valid=/^\d{1,9}$/.test(amount)&&Number(amount)>0&&!range&&!relative;
    put('amount',valid?Number(amount)+' '+canonical:'Check quantity',valid);
    qtyFound=true;
  }
  if(!qtyFound&&qtyLabel.test(line))put('amount','Check quantity',false);
  if(table&&qtyFound){
    const first=line.split(/\s+/)[0];
    if(/^([a-z0-9][a-z0-9._/-]*)$/i.test(first)&&!/^(?:qty|total|\d+)$/i.test(first))ref('item',first);
  }
  const header=/^(?:date|date sent|sent|from|invoice date|order date|issue date|dated|datum|erstellt|bestelldatum)\s*[:\s]/i.test(line);
  if((side==='email'&&!header)||deliveryLabel.test(line)||!header&&i>0&&deliveryLabel.test(lines[i-1])&&!/\d/.test(lines[i-1])){
    if(/(?:^|\s)\d{1,2}\/\d{1,2}(?:[?!,.]?(?:\s|$))/.test(line)&&!/\d+\/\d+\s*(?:pcs|ctn|boxes|cartons|units)/i.test(line))put('delivery','Check date',false);
    for(const m of line.matchAll(datePattern)){
      if(/[\p{L}\p{N}][/_-]$/u.test(line.slice(0,m.index))||/^[-/_][\p{L}\p{N}]/u.test(line.slice(m.index+m[0].length)))continue;
      const range=/(?:^|\s)\d{1,2}\.?\s*(?:to|or|bis|oder|–|—|-)\s*$/iu.test(line.slice(0,m.index));
      const valid=range?null:calendar(m[0]);
      put('delivery',valid??'Check date',valid!==null);
    }
  }
 });
 return {lines,hits};
}
const distinct=(hits:Hit[])=>[...new Set(hits.map(h=>h.value))];
export function compareDocs(input:Inputs){
 const order=readLines(input.order,'order'),email=readLines(input.email,'email');
 const rows:Row[]=fields.map(key=>{
  const a=distinct(order.hits[key]),b=distinct(email.hits[key]);
  const invalid=[...order.hits[key],...email.hits[key]].some(v=>!v.valid);
  const status:Diff=invalid?'invalid':a.length>1||b.length>1?'many':
   !a.length||!b.length&&key==='order'?'missing':
   !b.length?'single':a[0]===b[0]?'same':'different';
  const summarize=(v:string[])=>v.length===1?v[0]:v.length>1?v.length+' values':'';
  return {key,label:labels[key],order:summarize(a),email:summarize(b),status};
 });
 const risks=rows.filter(r=>!['same','single'].includes(r.status));
 const linked=rows[0].status==='same';
 const focus=risks[0]?.key??'order';
 return {order,email,rows,risks,linked,focus,intent:classifyRequest(input.email)};
}
export type Comparison=ReturnType<typeof compareDocs>;
// Expand only recognised quantities for human-facing sentences. Keep the
// normalised unit codes in the comparison table and the exported record.
export function quantityWords(value:string){
 const match=/^([1-9]\d*) (ctn|box|pcs)$/.exec(value);
 if(!match)return value;
 const one=match[1]==='1';
 const unit=match[2]==='ctn'?(one?'carton':'cartons'):match[2]==='box'?(one?'box':'boxes'):(one?'piece':'pieces');
 return match[1]+' '+unit;
}
export function responseText(c:Comparison){
 const ref=c.rows[0];
 if(!c.linked)return 'Could you confirm which purchase order your message refers to? We need to match the reference before reviewing a change.';
 const lead='Thank you for your message about '+ref.order+'.';
 const out=c.risks.map(r=>{
   if(r.status!=='different')return 'Could you confirm the '+r.label.toLowerCase()+' on the current order?';
   if(r.key==='amount')return 'The order lists '+quantityWords(r.order)+'. Your email mentions '+quantityWords(r.email)+'. Could you confirm the quantity and unit?';
   if(r.key==='delivery')return 'The delivery date on the order is '+r.order+'. Your email mentions '+r.email+'. Which date should we use?';
   return 'The item code on the order is '+r.order+'. Your email mentions '+r.email+'. Could you confirm the correct item code?';
 });
 if(!out.length)out.push('Could you confirm whether you need a change to the order, or just an update on its status?');
 return [lead,...out].join('\n\n');
}
export function reviewRecord(c:Comparison,reviewed:boolean){
 if(!reviewed)throw Error('Review both sources before saving.');
 // Do not export the input text, filenames or unrelated values from a misdirected email.
 return JSON.stringify({version:1,status:'For human review only',linked:c.linked,
 fields:c.rows.map(r=>({name:r.key,order:r.order||null,email:c.linked?r.email||null:null,check:!c.linked&&r.key!=='order'?'Separate order':issues[r.status],
 orderLines:[...new Set(c.order.hits[r.key].map(h=>h.line+1))],emailLines:c.linked?[...new Set(c.email.hits[r.key].map(h=>h.line+1))]:[]}))
 },null,2)+'\n';
}
