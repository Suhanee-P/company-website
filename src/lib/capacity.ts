// One stage cannot borrow capacity from another. Each figure must already be
// expressed as finished pieces available for the same item and shipping month.
export const stages=['Machining','Plating','Final inspection'] as const;
export const samplePlan=['10,000,000','12','950,000','800,000','920,000'] as const;
export const units=(n:number)=>n.toLocaleString('en-US');
export function pieceCount(value:string):number|null{
 const raw=value.trim();
 if(!/^(?:[0-9]{1,9}|[1-9][0-9]{0,2}(?:,[0-9]{3}){1,2}|[1-9][0-9]?(?:,[0-9]{2}){1,2},[0-9]{3})$/.test(raw))return null;
 return Number(raw.replaceAll(',',''));
}
export function assessCapacity(values:readonly string[]){
 if(values.length!==2+stages.length)return null;
 const counts=values.map(pieceCount);
 if(counts.some(n=>n===null))return null;
 const [target,months,...capacity]=counts as number[];
 if(target<1||months<1||months>12)return null;
 const limit=Math.min(...capacity);
 const total=limit*months;
 const delta=total-target;
 const limiting=stages.filter((_,i)=>capacity[i]===limit);
 const perMonth=Math.ceil(target/months);
 const max=Math.max(perMonth,...capacity);
 return {
   target, months, limit, total, delta, limiting, perMonth,
   planned:units(perMonth)+' pieces in the busiest month with an even split',
   bars:capacity.map(n=>Number((n/max*100).toFixed(5))),
   marker:Number((perMonth/max*100).toFixed(5)),
   label:delta<0?units(-delta)+' pieces short':delta===0?'Exact fit, no spare capacity':units(delta)+' pieces to spare',
   detail:(limiting.length===1?limiting[0]+' sets the limit':limiting.length===3?'All three stages share the limit':limiting.join(' and ')+' share the limit')+
   ' at '+units(limit)+' pieces per month. Over '+months+(months===1?' month':' months')+' the line can handle '+units(total)+' pieces against a target of '+units(target)+'.'
 };
}
