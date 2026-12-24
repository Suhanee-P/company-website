// Local, inspectable matching. The model suggests headings. It never writes or approves a statement.
export const roles=['context','observation','identifier','action','question','note'] as const;
export type Category=typeof roles[number];
export type Locale='en'|'de';
export type Cue={start:number|null;end:number|null;body:string};
export type RecordRow=Cue&{kind:Category;included:boolean};

export const labels:Record<Locale,Record<Category,string>>={
 en:{context:'Context',observation:'Observation',identifier:'Identifier',action:'Next step',question:'Open question',note:'Note'},
 de:{context:'Kontext',observation:'Beobachtung',identifier:'Erkennungsmerkmal',action:'Nächster Schritt',question:'Offene Frage',note:'Notiz'}
};
export const maxima={seconds:1800,chars:48000,row:900,rows:80,file:256000,media:250*1024*1024};
export const sample:Record<Locale,string[]>={
 de:[
  'Wir sind am Packplatz sieben. Hier liegen die beiden Musterkarten für die nächste Schicht.',
  'Mir ist aufgefallen, dass die Nummern auf den Vorderseiten fast gleich sind.',
  'Die neue Karte erkennt man am blauen Punkt auf der Rückseite.',
  'Welches Foto gehört zum aktuellen Auftrag? Das ist noch offen.',
  'Bitte die Kartennummer vor der Übergabe mit dem Auftragsblatt abgleichen.'
 ],
 en:[
  'We are at packing station seven. These two sample cards are for the next shift.',
  'I noticed that the numbers on the front look almost identical.',
  'The blue dot on the back identifies the new card.',
  'Which photo belongs with the current order? That is still open.',
  'Please check the card number against the order sheet before handover.'
 ]
};
export const simpl=(s:string)=>s.toLocaleLowerCase('de').replace(/ß/g,'ss').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const clean=(s:string)=>s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim().replace(/[\uD800-\uDFFF]/gu,'�');
const terms=(s:string)=>simpl(s).split(' ').filter(w=>w.length>2&&!filler.has(w));
const filler=new Set(('and the this were are for with from was they that have one our she her their next you its all will but when like out and can has into then these here der die das sie eine einer einem eines ein zum zur den dem auf als aus und ist uber bei von vor des nur sich fur hat haben sind wir mit man dann ich war diese dieses oder nicht hier wie').split(' '));
// Bilingual nearest-neighbour classifier trained on small, original phrase sets.
// Features combine whole words with partial matches for German compounds and inflections.
const examples:Record<Exclude<Category,'note'>,string[]>={
 context:[
 'Am Arbeitsplatz in der Verpackung stehen die Behälter.','Wir arbeiten am Packplatz für die Frühschicht.','Heute bin ich im Lager am Regal.', 'Die Übergabe betrifft Station drei in Halle eins.','Standort der Kisten im Wareneingang.',
 'We are on the morning shift at the packing station.','The workbench is in the warehouse.','This is the assembly area beside rack three.','Location of parts at the receiving desk.','My station is in the packing hall.'
 ],
 observation:[
 'Mir ist gestern eine Abweichung aufgefallen.','Ich sehe einen Unterschied im Ausdruck.','Die Etiketten sehen fast gleich aus.','Die Nummer stimmt nicht mit dem Eintrag überein.','Ich habe bemerkt, dass etwas fehlt.',
 'I noticed a small mismatch in the list.','I found two numbers that look the same.','The description looks almost identical.','I can see a difference in the label.','I observed a missing line on the form.'
 ],
 identifier:[
 'Ein roter Punkt kennzeichnet das ältere Teil.','Erkennbar am blauen Streifen auf der Rückseite.','Die Variante erkennt man an der Markierung.', 'Das Merkmal ist ein farbiger Aufkleber.','An diesem Symbol lässt sich die Serie erkennen.',
 'Identify the model by its green marking.','A coloured dot identifies the sample.','Look for the label on the back.','The distinguishing feature is a blue sticker.','The stripe marks the newer version.'
 ],
 action:[
 'Bitte die Nummern abgleichen.','Als Nächstes bitte den Auftrag prüfen.','Die Spätschicht soll den Eintrag ergänzen.','Vor der Übergabe den Stand bestätigen.','Danach die Karte ins Fach legen.',
 'Please check the reference against the list.','The next step is to compare the records.','Confirm this before handover.','The afternoon shift should update the log.','Then put the original in the tray.'
 ],
 question:[
 'Welches Bild gehört zum Auftrag?', 'Was ist noch offen?', 'Es ist unklar, wer zuständig ist.','Ist das bereits bestätigt?', 'Die Freigabe steht noch aus.',
 'Which copy belongs to this case?', 'What is still open?', 'Is this confirmed yet?','The remaining question is who owns it.', 'This is unclear and needs an answer.'
 ]
};

type Vec=Map<string,number>;
function features(s:string){
 const v:Vec=new Map();
 for(const word of new Set(terms(s))){
  v.set('#'+word,1);
  if(word.length>=5){
   for(let p=0;p<word.length-2;p++)v.set(word.slice(p,p+3),.26);
  }
 }
 if(s.includes('?'))v.set('?',1.7);
 return v;
}
const corpus=Object.entries(examples).flatMap(([tag,strings])=>strings.map(s=>({tag:tag as Category,v:features(s)})));
const frequency:Vec=new Map();
for(const {v} of corpus)for(const key of v.keys())frequency.set(key,1+(frequency.get(key)??0));
function normalise(v:Vec):Vec{
 let length=0;
 for(const [key,weight] of v){
  const tfidf=weight*(1+Math.log((1+corpus.length)/(1+(frequency.get(key)??0))));
  v.set(key,tfidf);length+=tfidf*tfidf;
 }
 for(const [key,value] of v)v.set(key,value/Math.sqrt(length));
 return v;
}
const neighbours=corpus.map(({tag,v})=>({tag,v:normalise(v)}));
export function suggest(text:string):Category{
 const input=normalise(features(text));
 const ranked=neighbours.map(({tag,v})=>{
   let score=0;for(const [k,x] of v)score+=x*(input.get(k)??0);
   return {tag,score};
 }).sort((a,b)=>b.score-a.score);
 // Abstain if there is no close example, or two different classes are effectively tied.
 const lead=ranked[0],other=ranked.find(x=>x.tag!==lead.tag)!;
 return lead.score<.14||lead.score-other.score<.014?'note':lead.tag;
}
export const prepare=(cue:Cue):RecordRow=>({...cue,kind:suggest(cue.body),included:false});
export function scenario(lang:Locale):RecordRow[]{
 const starts=[0,7,13,18,23,30];
 return sample[lang].map((body,i)=>prepare({start:starts[i],end:starts[i+1],body}));
}

export const duration=(s:number|null)=>{
 if(s===null)return '—';
 const n=Math.floor(s);
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
};
export function readTime(value:string):number|null{
 const r=value.trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):([0-5]\d)(?:[.,](\d{1,3}))?$/);
 if(!r||Number(r[2])>=60)return null;
 const s=Number(r[1]??0)*3600+Number(r[2])*60+Number(r[3])+Number((r[4]??'0').padEnd(3,'0'))/1000;
 return s<=maxima.seconds?s:null;
}
export const timecode=(s:number)=>'00:'+duration(Math.round(s*1000)/1000)+'.'+String(Math.round(s*1000)%1000).padStart(3,'0');
export const exact=(s:number|null)=>s===null?'':timecode(s).slice(3).replace(/\.000$/,'');
type Fault='size'|'missing'|'invalidTime'|'overlap'|'tooMany'|'tooLong'|'emptyCue'|'format'|'duration';
export class TranscriptError extends Error{
 code:Fault;
 constructor(code:Fault){super(code);this.code=code}
}
const invalid=(code:Fault):never=>{throw new TranscriptError(code)};
function captionText(s:string){
 return clean(s.replace(/<\/?(?:c(?:\.[^\s>]+)?|b|i|u|v|ruby|rt|lang|font)(?:\s+[^>]*)?>/gi,'').replace(/<\d{2}:\d{2}:\d{2}[.]\d{3}>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
}
export function validate(cues:Cue[],mediaSeconds?:number){
 if(!cues.length)return invalid('missing');
 if(cues.length>maxima.rows)return invalid('tooMany');
 let last=-1,lastEnd=0,total=0;
 for(const {body,start,end} of cues){
  if(!clean(body))invalid('emptyCue');
  if(body.length>maxima.row)invalid('tooLong');
  total+=body.length;
  if(total>maxima.chars)invalid('size');
  if(start===null){
   if(end!==null)invalid('invalidTime');
   continue;
  }
  if(!Number.isFinite(start)||start<0||start>=maxima.seconds||end!==null&&(!Number.isFinite(end)||end<=start||end>maxima.seconds))invalid('invalidTime');
  if(start<=last||start<lastEnd)invalid('overlap');
  if(mediaSeconds!==undefined&&(start>=mediaSeconds||end!==null&&end>mediaSeconds+.0005))invalid('duration');
  last=start;lastEnd=end??start;
 }
}
export function readNotes(raw:string,mediaSeconds?:number):RecordRow[]{
 if(raw.length>maxima.chars)return invalid('size');
 const text=raw.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').trim();
 if(!text)return invalid('missing');
 const cues:Cue[]=[];
 if(/^WEBVTT(?:\s|$)/.test(text)||text.includes('-->')){
  for(const block of text.split(/\n[ \t]*\n+/)){
   let rows=block.split('\n').map(s=>s.trim()).filter(Boolean);
   if(/^(?:WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(rows[0])){
    if(rows.some(r=>r.includes('-->')))invalid('format');
    continue;
   }
   if(!rows[0].includes('-->')&&rows[1]?.includes('-->'))rows=rows.slice(1);
   const arrow=rows[0].match(/^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/);
   if(!arrow||rows.slice(1).some(r=>r.includes('-->')))return invalid('format');
   const start=readTime(arrow[1]),end=readTime(arrow[2]);
   if(start===null||end===null)invalid('invalidTime');
   cues.push({start,end,body:captionText(rows.slice(1).join(' '))});
  }
 }else{
  for(const raw of text.split('\n')){
   const line=raw.trim();if(!line)continue;
   const prefix=line.match(/^(\[?)(\d{1,2}:(?:\d{1,2}:)?\d{2}(?:[.,]\d{1,3})?)(\]?)\s+(.+)$/);
   if(prefix){
     const start=readTime(prefix[2]);
     if((prefix[1]==='[')!==(prefix[3]===']')||start===null)invalid('invalidTime');
     cues.push({start,end:null,body:clean(prefix[4])});
   }else{
     if(/^\[?\d+:\d/.test(line))invalid('invalidTime');
     cues.push({start:null,end:null,body:clean(line)});
   }
  }
 }
 validate(cues,mediaSeconds);
 return cues.map(prepare);
}

export function matches(row:RecordRow,query:string){
 const text=simpl(row.body+' '+labels.en[row.kind]+' '+labels.de[row.kind]);
 return simpl(query).split(' ').every(term=>text.includes(term));
}
export function currentCue(rows:Cue[],sec:number){
 return rows.findIndex((r,i)=>r.start!==null&&r.start<=sec&&sec<(r.end??rows.slice(i+1).find(c=>c.start!==null)?.start??Infinity));
}

export function exportRows(rows:RecordRow[],approved:boolean,lang:Locale,fictional:boolean){
 const chosen=rows.filter(r=>r.included);
 if(!approved||!chosen.length)return null;
 validate(chosen);
 const prepared=chosen.map(({start,end,kind,body})=>({start,end,category:labels[lang][kind],text:clean(body)}));
 const sampleLabel=lang==='de'?'Fiktives Beispiel':'Fictional example';
 const title=(lang==='de'?'Übergabenotizen':'Handover notes')+(fictional?' · '+sampleLabel:'');
 const lines=prepared.map(r=>[r.start===null?'':'['+exact(r.start)+']',r.category+' —',r.text].filter(Boolean).join(' '));
 const vtt=prepared.every(c=>c.start!==null&&c.end!==null)?'WEBVTT\n\n'+(fictional?'NOTE '+sampleLabel+'\n\n':'')+prepared.map(r=>timecode(r.start!)+' --> '+timecode(r.end!)+'\n'+r.text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('\n\n')+'\n':null;
 return {text:[title,...lines].join('\n\n')+'\n',json:JSON.stringify({schema:'field-notes-1',language:lang,example:fictional,unit:'seconds',notes:prepared},null,2)+'\n',vtt};
}
