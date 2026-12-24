// A compact, supervised text classifier. The only training data are these invented
// requests. A prediction changes a routing hint, never a field, decision or draft.
const training={
 dates:[
  'Please move delivery to an earlier date','We need the shipment a week later',
  'Can we receive the order on Friday instead','Bring forward the requested arrival date',
  'Please push back the delivery by a day','Our revised delivery deadline is next week',
  'Bitte den Liefertermin vorziehen','Die Anlieferung muss später erfolgen',
  'Können wir die Ware einen Tag früher bekommen','Lieferdatum auf Montag verschieben',
  'Das neue Lieferdatum steht noch nicht fest','Die Lieferung kommt zwei Tage später'
 ],
 units:[
  'Please change the quantity to more cartons','Adjust the number of units to ship',
  'Increase the order to twice as many pieces','Can you reduce our quantity',
  'Add two more boxes to the order','We need fewer pieces than planned',
  'Bitte die Menge auf acht Kartons ändern','Stückzahl vom Auftrag erhöhen',
  'Können Sie die Bestellmenge reduzieren','Wir benötigen zusätzliche Stück',
  'Bitte zwei Kartons mehr liefern','Wir möchten die Menge verringern'
 ],
 cancel:[
  'Please cancel this order','Stop the shipment and do not deliver','Hold the entire order',
  'We are cancelling the delivery','Do not dispatch the items','Withdraw the purchase order',
  'Bitte stornieren Sie die Bestellung','Die Bestellung stoppen','Lieferung nicht versenden',
  'Den Auftrag bitte zurückziehen','Der Auftrag wird storniert','Stornierung der Lieferung'
 ],
 status:[
  'When will it arrive','Please confirm the tracking number','Where is the shipment',
  'Can you check the status of this order','Has the order shipped','Is the parcel on the way',
  'Ist die Ware schon unterwegs','Wie ist der Lieferstatus','Wo ist unsere Sendung',
  'Wann kommt die Lieferung an','Wie lautet die Sendungsnummer','Wurde die Bestellung verschickt'
 ],
 receipt:[
  'Thanks we received the order','Everything arrived as requested','The details are correct',
  'We confirm all details','Received in full thank you','We accept the order as written',
  'Wir bestätigen den Eingang','Die Ware ist angekommen','Alle Angaben stimmen',
  'Wir haben die Lieferung erhalten','Vielen Dank für die Bestätigung','Alles ist richtig'
 ]
};

export const intentLabels={dates:'Delivery change',units:'Quantity change',cancel:'Possible stop request',status:'Status question',receipt:'Acknowledgement',other:'Needs a person'};
export type Intent=keyof typeof intentLabels;

const skip=new Set('bestellnummer artikelnummer auftragsnummer bestellung bestell auftrag guten hallo good regards hello kind the we you a of in for to on i is as by our this it are an could can order orders please po and wir der ein auf die bitte den am sie ist des eine zu von für im an das vom dem haben wie mit sich'.split(' '));
function tokens(text:string){
 const words=(text.toLowerCase().normalize('NFC').match(/\p{L}{2,}/gu)||[]).filter(w=>!skip.has(w));
 const features=new Set<string>();
 for(const w of words){
   features.add(w);
   if(w.length>=5)for(let i=0;i<w.length-3;i++)features.add('#'+w.slice(i,i+4));
 }
 return features;
}
const rows=Object.entries(training).flatMap(([label,examples])=>examples.map(e=>({label:label as Intent,words:tokens(e)})));
const weights=new Map<string,number>();
for(const r of rows)for(const w of r.words)weights.set(w,1+(weights.get(w)??0));
for(const [w,n] of weights)weights.set(w,(1+Math.log((rows.length+1)/(n+1)))*(w.startsWith('#') ? 0.32 : 1));
type Vector={v:Map<string,number>; norm:number};
function vector(words:Set<string>):Vector{
 const v=new Map<string,number>();let sum=0;
 for(const w of words){const f=weights.get(w);if(f){v.set(w,f);sum+=f*f}}
 return {v,norm:Math.sqrt(sum)};
}
const model=rows.map(r=>({label:r.label,...vector(r.words)}));
export function classifyRequest(message:string):Intent{
 const raw=message.slice(0,3500).replace(/\bguten tag\b|\b(?:dear|hallo|liebes) team\b/giu,' ').replace(/^(from|subject|sent|date|von|am|betreff|datum):/gim,' ');
 if(/\b(?:don['’]t|do not|not|never|no longer)\s+(?:cancel|stop|hold)|nicht (?:mehr )?stornieren|kein(?:e|en)? Storno/i.test(raw))return 'other';
 if(/(?:\bstorn\w*|\bstopp\w*|\bzurückziehen)\b[^\n.,!?]{0,35}\bnicht\b|(?:\bkein\w*|\bnicht)\b[^\n.,!?]{0,35}\b(?:storn\w*|stopp\w*|zurückziehen|erhalten|angekommen|richtig|bestätig\w*)\b/iu.test(raw))return 'other';
 if(/\b(?:not|no|never|haven['’]t|didn['’]t|hasn['’]t|won['’]t|don['’]t)\b[^\n.,!?]{0,35}\b(?:cancel\w*|stop\w*|hold|received?|arrived?|confirm\w*|accept\w*|correct)\b/iu.test(raw))return 'other';
 const input=vector(tokens(raw));
 if(!input.norm)return 'other';
 const score=new Map<Intent,number>();
 for(const r of model){
  let dot=0;
  for(const [term,w] of r.v)dot+=w*(input.v.get(term)??0);
  const cosine=dot/(input.norm*r.norm);
  score.set(r.label,Math.max(cosine,score.get(r.label)??0));
 }
 const [a,b]=[...score].sort((x,y)=>y[1]-x[1]);
 // A tag such as "stop" needs explicit support. A shared noun like
 // "delivery" alone must never suggest that someone wants to stop an order.
 if(a[0]==='cancel'&&!/\b(?:cancel\w*|stop\w*|hold|withdraw|storn\w*|zurückziehen)\b|do not (?:deliver|dispatch|ship)|nicht versenden/iu.test(raw))return 'other';
 // Generic question words such as "where" and "check" are weak evidence
 // on their own. A shipping question needs a concrete delivery or status cue.
 if(a[0]==='status'&&!/\b(?:status|tracking|parcel|shipment|shipped|dispatch\w*|arriv\w*|delivery|deliveries|on the way|eta|sendung\w*|lieferstatus|lieferung|liefertermin|unterwegs|verschickt|versandt|versand\w*|paket\w*|ankom\w*|verfolgen)\b/iu.test(raw))return 'other';
 // A question or request for confirmation is not an acknowledgement.
 if(a[0]==='receipt'&&/\?|\b(?:(?:can|could|will|would) you|please confirm|bitte bestätigen|(?:könn\w*|würden) sie)\b/iu.test(raw))return 'other';
 if(a[0]==='receipt'&&!/\b(?:thanks|received|accept|correct|confirm|full|arrived|bestätig\w*|angekommen|erhalten|dank|richtig|stimmen)\b/iu.test(raw))return 'other';
 if(a[0]==='dates'&&!/\b(?:date\w*|deadline|earl\w*|lateness|sooner|later|deliver\w*|receiv\w*|shipment|postpone\w*|reschedul\w*|arrival|anliefer\w*|liefer\w*|termin\w*|vorziehen|verschieb\w*|verschoben|später|früher)\b/iu.test(raw))return 'other';
 if(a[0]==='units'&&!/\b(?:quantit\w*|pcs|pieces?|units?|box(?:es)?|cartons?|ctns?|\w*menge\w*|anzahl|stück\w*|kartons?|stueck\w*)\b/iu.test(raw))return 'other';
 return a[1]>=.4&&a[1]-b[1]>=.09?a[0]:'other';
}
