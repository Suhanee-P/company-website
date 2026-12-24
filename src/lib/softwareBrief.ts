import type {Technology} from '../data/technology';

export const parts=[
  ['task','Who does what today?',210,'Task'],
  ['systems','Which tools or devices are involved?',105,'Current setup'],
  ['result','What would a successful test look like?',225,'Success test'],
  ['exception','What could go wrong?',160,'Exception'],
  ['decision','Who can approve it, and when?',115,'Review']
] as const;
export type BriefKey=typeof parts[number][0];
export type BriefInput=Record<BriefKey,string>;
export type Topic=Technology['topic'];

export const scenarios:Record<Topic, BriefInput>={
 ai:{
   task:'The sales desk retypes order numbers and dates from PDF attachments into a shared sheet.',
   systems:'Email, PDF orders and a spreadsheet.',
   result:'Show each date beside the source text. A reviewer can accept or correct it before export.',
   exception:'If the email and the PDF disagree, hold the date for review and show both values.',
   decision:'The sales lead can test five invented orders next week.'
 },
 integrations:{
   task:'Our order team copies updated quantities from an online shop into the warehouse system.',
   systems:'Web store, ERP and a warehouse import file.',
   result:'Change one order from 96 to 112 pieces. Replaying that change must leave one order for 112.',
   exception:'If the warehouse has already shipped 96, ask a supervisor to decide what to do next.',
   decision:'The warehouse lead can review a test run before the next dispatch cycle.'
 },
 web:{
   task:'A trade customer selects fabric and size by email. Staff retype the request and check sample availability.',
   systems:'Product catalogue, email and a stock register.',
   result:'Request one ivory percale swatch. A staff member sees the same product, size and colour, and can record the next action.',
   exception:'If a combination is unavailable, explain why and let the customer choose another one.',
   decision:'The support lead and one warehouse reviewer can check it next month.'
 },
 data:{
   task:'The operations team spends Monday morning matching weekly dispatch totals to returns.',
   systems:'ERP export, returns log and a spreadsheet.',
   result:'Start with 120 dispatched pieces and 8 accepted returns. Show 112 net and the rows behind it.',
   exception:'Put returns with no matching order in a separate list so they can be checked.',
   decision:'The reporting lead can reconcile one sample week before the next month closes.'
 },
 cloud:{
   task:'Our support team needs to know when the order import stops after a release.',
   systems:'Hosted database, order import worker and shared support inbox.',
   result:'Stop a test import. The assigned operator receives one alert and can replay the missing batch.',
   exception:'If the retry fails, preserve the last successful import and show the operator its time.',
   decision:'An operations lead can review a recovery test in a non-production environment.'
 },
 mobile:{
   task:'Field staff write down barcode numbers when a delivery location has no mobile signal.',
   systems:'Android phones and a stock register.',
   result:'Scan three items offline. Close and reopen the app, reconnect and confirm exactly three entries.',
   exception:'If a device submits the same scan twice, show one entry and let the user check its history.',
   decision:'A field supervisor can test a short route before the next rollout.'
 }
};

export function readTopic(key:string|null|undefined):Topic{
 return key && Object.hasOwn(scenarios,key)?key as Topic:'ai';
}
export function sanitise(value:string,size:number){
 return value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim()
   .slice(0,size).replace(/[\uD800-\uDFFF]/gu,'�');
}
export function makeBrief(title:string,input:Partial<BriefInput>,example=false){
 const values=parts.map(([id,,size,label])=>({id,label,value:sanitise(input[id]??'',size)}));
 const essentials=values.slice(0,3);
 const missing=essentials.filter(v=>!v.value).map(v=>v.id);
 const written=values.filter(v=>v.value);
 const line=(s:string,v:string)=>s+'\n'+v;
 const blocks=written.map(v=>line(v.label,v.value));
 const subject='Software brief — '+title;
 const review=missing.length?missing.map(id=>parts.find(p=>p[0]===id)![3]).join(', '):'';
 const body=[example?'Illustrative example · '+subject:subject,...blocks,...(review?['Still to decide\n'+review]:[])].join('\n\n');
 const message=['Hello Aresyn,','I would like to discuss '+title+'.',...blocks,'What would you test first?'].join('\n\n');
 return {subject,body,message,missing,values,count:written.length,ready:missing.length===0&&!example};
}
// Long drafts can be truncated by some messaging apps. The full text remains available locally.
export const fitsLink=(link:string)=>link.length<=1780;
