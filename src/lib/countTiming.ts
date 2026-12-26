import {pieces,showStock,stockLimit} from './stock.ts';

export const countFields=[
 ['book','ERP at count time'],
 ['shelf','Counted on shelf'],
 ['sent','One dispatch']
] as const;
export const timings=['before','after','unsure'] as const;
type Moment=typeof timings[number];
type Field=typeof countFields[number][0];
export type CountInput=Record<Field,number>&{movement:Moment;posting:Moment};
export const shelfExample:CountInput={book:120,shelf:108,sent:12,movement:'before',posting:'after'};
export const countClocks=[
 ['movement','When did the goods leave this shelf?'],
 ['posting','When did this dispatch reduce the ERP balance?']
] as const;
export const timingNames={before:'Before the count',after:'After the count',unsure:'Unknown'};
type Result={
 status:'explained'|'review'|'unknown'|'conflict';
 fields:Field[];
 label:string;
 detail:string;
 next:string;
 expected:number|null;
 difference:number|null;
 equation:string;
};
type Invalid={status:'invalid';fields:Field[];message:string};

// Compare the stock physically present with the balance effective at the
// same cut-off. A departure already included on both sides cancels out.
// Do not infer a timestamp from equal quantities or a matching difference.
export function checkCount(d:CountInput):Result|Invalid{
 const fields=countFields.filter(([key])=>!Number.isSafeInteger(d[key])||d[key]<(key==='sent'?1:0)||d[key]>stockLimit);
 if(fields.length)return {status:'invalid',fields:fields.map(([k])=>k),message:fields.map(([,label])=>label).join(', ')+' — use one to nine digits. The dispatch must be at least one piece.'};
 const {book,shelf,sent,movement,posting}=d;
 if(!timings.includes(movement)||!timings.includes(posting))return {status:'invalid',fields:[],message:'Select the timing for both events.'};
 const unresolved={fields:[],expected:null,difference:null,equation:''};
 if(movement==='unsure'||posting==='unsure')return {
  ...unresolved,status:'unknown',label:'Check the timing first',
  detail:'The quantities alone cannot tell you whether this dispatch explains the difference.',
  next:'Compare the pick record and the stock ledger at the same cut-off. Leave the count open if either time is unclear.'
 };
 const departed=movement==='before',recorded=posting==='before';
 const adjustment=departed===recorded?0:departed?-sent:sent;
 const expected=book+adjustment;
 if(expected<0)return {
  ...unresolved,status:'conflict',label:'The dispatch exceeds the ERP balance',
  detail:'One unposted dispatch would leave a negative quantity in this example.',
  next:'Check the bin, unit, snapshot and other movements before using a one-dispatch comparison.'
 };
 const difference=shelf-expected;
 const equation=adjustment===0?showStock(book)+' (no timing change)':showStock(book)+(adjustment<0?' − ':' + ')+showStock(sent)+' = '+showStock(expected);
 const detail=departed===recorded
   ?departed?'Both records include this dispatch. Subtracting it again would count it twice.':'Neither record includes this dispatch yet. It cannot explain an earlier difference.'
   :departed?'The pieces had left the shelf. The ERP still included them at count time.':'The ERP had deducted these pieces while they were still on the shelf.';
 const label=difference===0
   ?adjustment===0?'The counts agree':'The timing fits the gap'
   :pieces(Math.abs(difference))+(difference<0?' short':' over')+' after the timing check';
 const next=difference!==0
   ?'Recount this bin and check other movements, item codes and units with the stock owner.'
   :adjustment===0?'Check the dispatch reference on both records. Other missing entries can still cancel out.'
   :'Confirm that the same dispatch appears once in each record. A matching quantity is only a clue.';
 return {status:difference===0?'explained':'review',fields:[],expected,difference,label,detail,next,equation};
}

export function countNote(d:CountInput){
 const r=checkCount(d);
 if(r.status==='invalid')return '';
 const lines=[
  'Aresyn Technologies · Physical stock count',
  'One item, one bin, one dispatch. All quantities are whole pieces.',
  'Illustrative timing check only. No stock has been changed. Confirm the actual records.',
  '',
  ...countFields.map(([key,label])=>label+' · '+showStock(d[key])),
  ...countClocks.map(([key,label])=>label+' '+timingNames[d[key]]),
  '',
  r.label,
  ...(r.expected===null?[]:['Expected on shelf · '+r.equation,'Counted less expected · '+showStock(r.difference!)]),
  r.detail,r.next,'',
  'Check the item, bin, unit, cut-off, dispatch reference and reviewer.',
  'https://aresyntechnologies.com/guides/physical-stock-count'
 ];
 return lines.join('\n');
}
