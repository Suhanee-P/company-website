/** A proposal belongs in the visitor's draft. There is no calendar or availability API. */
export const india = 'Asia/Kolkata';

export const callZones = [
  [india,'India'], ['Europe/Amsterdam','Amsterdam'], ['Europe/London','London'],
  ['Europe/Berlin','Berlin'], ['Europe/Copenhagen','Copenhagen'], ['Europe/Brussels','Brussels'],
  ['Europe/Helsinki','Helsinki'], ['Europe/Stockholm','Stockholm'], ['Europe/Paris','Paris'],
  ['Europe/Dublin','Dublin'], ['Europe/Rome','Rome'], ['Europe/Madrid','Madrid'],
  ['Europe/Lisbon','Lisbon'], ['Europe/Zurich','Zurich'], ['Europe/Warsaw','Warsaw'],
  ['Europe/Vienna','Vienna'], ['Europe/Athens','Athens'], ['Europe/Bucharest','Bucharest'],
  ['Europe/Istanbul','Istanbul'], ['Asia/Dubai','Dubai'], ['Asia/Singapore','Singapore'],
  ['Asia/Tokyo','Tokyo'], ['Asia/Hong_Kong','Hong Kong'], ['Asia/Bangkok','Bangkok'],
  ['Asia/Manila','Manila'], ['Asia/Riyadh','Riyadh'], ['Asia/Seoul','Seoul'],
  ['Australia/Sydney','Sydney'], ['Australia/Perth','Perth'], ['Pacific/Auckland','Auckland'],
  ['America/New_York','New York'], ['America/Toronto','Toronto'], ['America/Chicago','Chicago'],
  ['America/Denver','Denver'], ['America/Los_Angeles','Los Angeles'], ['America/Vancouver','Vancouver'],
  ['America/Mexico_City','Mexico City'], ['America/Sao_Paulo','São Paulo'], ['America/Buenos_Aires','Buenos Aires'],
  ['Africa/Nairobi','Nairobi'], ['Africa/Lagos','Lagos'], ['Africa/Cairo','Cairo'], ['Africa/Johannesburg','Johannesburg'],
  ['America/New_York','New York'], ['America/Los_Angeles','Los Angeles'], ['UTC','UTC']
] as const;

const formatters = new Map<string, Intl.DateTimeFormat>();
function localClock(at: number, zone: string) {
  let format = formatters.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, year: 'numeric', month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',hourCycle:'h23',calendar:'iso8601'
    });
    formatters.set(zone, format);
  }
  const parts = Object.fromEntries(format.formatToParts(at).map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute;
}

export const dateInZone = (at: number, zone: string) => localClock(at, zone).slice(0,10);
function label(at:number,zone:string){
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).format(at);
  const city=callZones.find(([id])=>id===zone)?.[1] || zone.split('/').pop()!.replaceAll('_',' ');
  const diff=(Date.parse(localClock(at,zone)+'Z')-at)/60_000;
  const h=Math.floor(Math.abs(diff)/60);
  const m=String(Math.abs(diff)%60).padStart(2,'0');
  const offset=diff===0?'UTC':'UTC'+(diff<0?'-':'+')+h+':'+m;
  return formatted+' '+(city==='UTC'?offset:city+' ('+offset+')');
}

export type Proposal = {ok:true, at:number, local:string, inIndia:string, message:string} | {ok:false, reason:string};
export function timeChoice(t:Proposal,saved:ReadonlyMap<number,string>){
  const included=t.ok&&saved.has(t.at);
  const full=saved.size>=2;
  return {
    canAdd:t.ok&&!included&&!full,
    label:included?'Time included':full?'Two options included':'Add time to message',
    note:!t.ok||included?'':full?
      'Remove one of the two times below to add '+t.local+'.':t.local+' isn’t in your message yet.'
  };
}
export function proposeTime(date:string, time:string, zone:string, now=Date.now()):Proposal {
  const value=date+'T'+time;
  if (!/^20\d\d-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(value))
    return {ok:false,reason:'Choose a date and time.'};
  const wanted=Date.parse(value+'Z');
  if(!Number.isFinite(wanted)||new Date(wanted).toISOString().slice(0,16)!==value)
    return {ok:false,reason:'Choose a valid date.'};
  // Sample both sides of a possible clock change. Round-trip each candidate
  // instead of silently moving a skipped hour or guessing a repeated one.
  try{
    if(!zone) return {ok:false,reason:'Choose a time zone.'};
    const offsets = new Set([-1,0,1].map(day=>{
      const test=wanted+day*86400000;
      return Date.parse(localClock(test,zone)+'Z')-test;
    }));
    const all=[...offsets].map(offset=>wanted-offset).filter(at=>localClock(at,zone)===value);
    if(!all.length) return {ok:false,reason:'Clocks skip that time. Please pick another hour.'};
    if(all.length!==1) return {ok:false,reason:'Clocks repeat that time. Please pick another hour.'};
    const at=all[0];
    if(at<=now) return {ok:false,reason:'Please choose a time in the future.'};
    const local=label(at,zone);
    const inIndia=label(at,india);
    return {ok:true,at,local,inIndia,message:local===inIndia?local:local+' / '+inIndia};
  } catch {
    return {ok:false,reason:'Choose a supported time zone or type your preference in the message.'};
  }
}
