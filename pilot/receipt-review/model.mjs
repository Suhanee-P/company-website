// A small local review model. Input is read from synthetic.mjs, never from a live service.
// A reference identifies a till transaction within one campaign. An event identifies
// a delivery, possibly via a second channel. These are different identities.
export const campaign=Object.freeze({id:'DESK-26',start:'2026-05-14',end:'2026-05-20',requires:['NB-A5','PN-07']});
export const items=Object.freeze({'NB-A5':'A5 grid notebook','PN-07':'Blue gel pen','PN-01':'Black ballpoint','FL-12':'Paper folder'});
const known=code=>Object.hasOwn(items,code);
const fail=msg=>{throw new Error(msg)};
export function transaction({shop,till,day,ticket}){
 if(!/^S-[0-9]{2}$/.test(shop)||!/^[0-9]{2}$/.test(till)||!/^[0-9]{4}$/.test(ticket)||
    [shop,till,ticket,day].some(s=>typeof s!=='string')||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(day))
   fail('Keep the complete store, register, local date and ticket number.');
 const parsed=new Date(day+'T00:00:00Z');
 if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==day)fail('Invalid store date.');
 return [campaign.id,shop,till,day,ticket].join('/');
}
function reading(lines){
 if(!Array.isArray(lines)||!lines.length||lines.length>12)fail('Check the item lines.');
 for(const line of lines){
  if(!line||typeof line.code!=='string'||!(/^[A-Z0-9?-]{2,10}$/.test(line.code))||
     !Number.isInteger(line.units)||line.units<1||line.units>99)fail('Check the product code and units.');
 }
 // A change of display order does not change the meaning of a reading.
 return lines.map(x=>x.code+'*'+x.units).sort().join(',');
}
function sourceFor(e){
 if(e.channel!=='web'&&e.channel!=='chat')fail('Unknown source.');
 if(typeof e.event!=='string'||!/^E-[0-9]{3}$/.test(e.event))fail('A submission needs an event number.');
 return [transaction(e),e.channel,reading(e.lines)].join('|');
}
export function groupEvents(events){
 const tickets=new Map(),seen=new Map();
 for(const e of events){
  const key=transaction(e),signature=sourceFor(e);
  if(!tickets.has(key))tickets.set(key,{key,events:[],replays:0});
  const purchase=tickets.get(key);
  if(seen.has(e.event)){
    if(seen.get(e.event)!==signature)fail('An event number was reused with different details. Pause the batch.');
    purchase.replays++;
  }else{
    seen.set(e.event,signature);
    purchase.events.push(e);
  }
 }
 return [...tickets.values()];
}
const stampOf=(batch,source)=>JSON.stringify([batch.events.map(e=>[e.event,sourceFor(e)]).sort(),reading(source.lines)]);
function match(group,source,review){
 const first=group.events[0];
 const stamp=stampOf(group,source);
 const observed=new Set(group.events.map(e=>reading(e.lines)));
 const unclear=group.events.some(e=>e.lines.some(v=>!known(v.code)));
 const conflict=observed.size>1;
 const legible=source.lines.every(v=>known(v.code));
 const differs=!observed.has(reading(source.lines));
 const checked=review?.stamp===stamp;
 const inPeriod=first.day>=campaign.start&&first.day<=campaign.end;
 const usable=legible&&!checked&&inPeriod&&(unclear||conflict||differs);
 const common={...group,source,stamp,checked,inPeriod,legible,usable,conflict,unclear};
 function decision(status,label,detail){
   return {...common,status,label,detail};
 }
 if(!inPeriod)return decision('outside','Outside the dates','The store date is outside 14–20 May. Check the date policy before relying on this result.');
 if(!checked){
   if(!legible)return decision('review','Need a clearer copy','The second product code is unreadable. The two submissions disagree. Keep the case open until the store copy is clear.');
   if(conflict)return decision('review','Two readings disagree','The web and chat readings differ. Compare the original item lines before using either reading.');
   if(unclear||differs)return decision('review','Check the item code','The second line needs a check. Compare it with the paper copy and use the printed codes if you agree.');
 }
 const bundle=campaign.requires.every(code=>source.lines.some(line=>line.code===code));
 if(!bundle)return decision('outside','Incomplete pair','The offer needs one A5 notebook and one blue gel pen on the same receipt. A second notebook cannot replace the pen.');
 if(checked)return decision('ready','Checked against paper','Your review applies to the readings shown here. A different submission will require another check.');
 if(group.events.length>1)return decision('ready','Same purchase twice','Web and chat agree on the same purchase. The preview contains one record, even after a retry.');
 return decision('ready','Both items found','The store date is in range and both items match. A different till or store date makes a separate purchase.');
}
export function evaluate(state){
 const groups=groupEvents(state.events);
 const sources=new Map();
 for(const s of state.sources){
  const key=transaction(s);
  if(sources.has(key))fail('Two store copies found. Pause the batch.');
  sources.set(key,s);
 }
 const rows=groups.map(g=>{
  const s=sources.get(g.key);
  if(!s)fail('Missing store copy. Pause the batch.');
  return match(g,s,state.reviews.get(g.key));
 });
 const ready=rows.filter(r=>r.status==='ready');
 const records=ready.map(r=>({
    purchase:r.key,
    method:r.checked?'checked_against_copy':'matching_reading',
    events:r.events.map(e=>e.event).sort(),
    products:r.source.lines.map(({code,units})=>({code,units}))
 }));
 return {rows,records,stats:{
  messages:state.events.length,retries:rows.reduce((n,r)=>n+r.replays,0),purchases:rows.length,
  ready:records.length,review:rows.filter(r=>r.status==='review').length,outside:rows.filter(r=>r.status==='outside').length
 }};
}
function selected(state,key){
 const row=evaluate(state).rows.find(r=>r.key===key);
 if(!row)fail('Choose a purchase first.');
 return row;
}
function record(state,action,key){
 return {...state,log:[...state.log,{step:state.log.length+1,action,purchase:key}]};
}
export function reviewCopy(state,key,displayedStamp){
 const row=selected(state,key);
 if(row.stamp!==displayedStamp)fail('The readings changed. Check the latest copy.');
 if(!row.usable)fail('The printed lines are unavailable or do not need a decision.');
 const reviews=new Map(state.reviews);
 reviews.set(key,{stamp:row.stamp});
 return record({...state,reviews},'checked_copy',key);
}
export function undoReview(state,key){
 if(!selected(state,key).checked)fail('No review to undo.');
 const reviews=new Map(state.reviews);
 reviews.delete(key);
 return record({...state,reviews},'reopened',key);
}
export function receive(state,event){
 const key=transaction(event);
 const next={...state,events:[...state.events,event]};
 const row=selected(next,key);
 const replay=state.events.some(e=>e.event===event.event);
 if(!row.checked&&state.reviews.has(key)){
   next.reviews=new Map(state.reviews);
   next.reviews.delete(key);
 }
 return record(next,replay?'retry_ignored':'new_reading',key);
}
export function replaceBlurredCopy(state,source){
 const key=transaction(source),row=selected(state,key);
 if(row.legible||source.lines.some(l=>!known(l.code)))fail('A clearer copy is required for an unreadable slip.');
 const next={...state,sources:state.sources.map(s=>transaction(s)===key?source:s)};
 evaluate(next); // malformed evidence cannot partially replace the previous copy
 return record(next,'clear_copy_received',key);
}
export function handoff(state){
 const {rows,records,stats}=evaluate(state);
 return {
   example:'Fictional records only. Nothing sent or issued.',campaign,stats,records,
   withheld:rows.filter(r=>r.status!=='ready').map(({key,status,label})=>({purchase:key,status,reason:label})),
   actions:state.log
 };
}
