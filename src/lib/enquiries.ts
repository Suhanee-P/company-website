// Synthetic form events for the website-to-CRM test. This has no live connector.
export type Arrival={
 source:string; reference:string; person:string; request:string; owner:string; test?:boolean;
};
export const arrivals:Arrival[]=[
 {source:'Store',reference:'F-31',person:'A',request:'Portal demo',owner:'Web team'},
 {source:'Store',reference:'F-31',person:'A',request:'Portal demo',owner:'Web team'},
 {source:'Store',reference:'F-32',person:'A',request:'ERP integration',owner:'Integration team'},
 {source:'Store',reference:'T-09',person:'Test',request:'Test form',owner:'Web team',test:true},
 {source:'Store',reference:'F-33',person:'B',request:'General question',owner:''}
];
export type Settings={byReference:boolean;fallback:boolean};
export type Route='repeat'|'test'|'conflict'|'lost'|'pending'|'assigned';
type Outcome={status:Route;label:string};
export const choices:Record<Route,string>={
 repeat:'Repeat ignored',test:'Test set aside',conflict:'Review the reference',lost:'New request missed',
 pending:'No owner yet',assigned:'Assigned'
};
export function evaluateEnquiries(settings:Settings,entries=arrivals){
 const seen=new Map<string,Arrival>();
 const contacts=new Set<string>();
 const row=(status:Route,label=choices[status]):Outcome=>({status,label});
 const results=entries.map(entry=>{
  if(entry.test)return row('test');
  if(!entry.reference.trim()||!entry.source.trim()||!entry.person.trim()||!entry.request.trim())return row('conflict');
  const id=JSON.stringify([entry.source,entry.reference]);
  const previous=seen.get(id);
  if(previous){
   if(entry.person!==previous.person||entry.request!==previous.request||entry.owner!==previous.owner)return row('conflict');
   return row('repeat');
  }
  seen.set(id,entry);
  const known=contacts.has(entry.person);
  contacts.add(entry.person);
  if(known&&!settings.byReference)return row('lost');
  if(entry.owner.trim())return row('assigned',entry.owner);
  return settings.fallback?row('assigned','Intake team'):row('pending');
 });
 const total=(status:Route)=>results.filter(o=>o.status===status).length;
 const assigned=total('assigned'),requests=seen.size,missing=total('lost'),waiting=total('pending'),conflicts=total('conflict');
 return {results,assigned,requests,missing,waiting,conflicts,people:contacts.size,repeats:total('repeat'),tests:total('test')};
}
export function summaryLine(result:ReturnType<typeof evaluateEnquiries>){
 return result.assigned+' of '+result.requests+' enquiries assigned';
}
export function decisionNote(settings:Settings){
 const r=evaluateEnquiries(settings);
 return [
  'Aresyn Technologies · Website enquiry check','Fictional example. No form was submitted and no message was sent.',
  settings.byReference?'Match submissions by source and reference.':'Risky rule · Drop another submission from an existing contact.',
  settings.fallback?'Assign unknown topics to the intake team.':'Leave unknown topics unassigned.',
  summaryLine(r)+'.',
  ...arrivals.map((e,i)=>[e.source,e.reference,'Contact '+e.person,e.request,r.results[i].label].join(' · ')),
  'Before launch, check separate request history, repeats, test traffic, missing owners and who verifies the first reply.',
  'https://aresyntechnologies.com/guides/website-enquiries-to-crm'
 ].join('\n');
}
