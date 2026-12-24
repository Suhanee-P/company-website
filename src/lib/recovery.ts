export type Drill={allowedPause:number;allowedGap:number;pause:number;gap:number};
export const drill:Drill={allowedPause:60,allowedGap:15,pause:52,gap:20};

function outcome(limit:number,actual:number){
 const difference=actual-limit;
 return {limit,actual,met:difference<=0,message:difference===0?'Exactly at target':
  Math.abs(difference)+' min '+(difference>0?'over target':'inside target')};
}
export function checkDrill(row:Drill){
 const {allowedPause,allowedGap,pause,gap}=row;
 if(![allowedPause,allowedGap,pause,gap].every(v=>Number.isInteger(v)&&v>=0&&v<=10080))return null;
 const time=outcome(allowedPause,pause),data=outcome(allowedGap,gap);
 const takeaway=time.met&&data.met?'Both time limits are met. Confirm that the records and business workflow are correct.':
 !time.met&&!data.met?'Both limits were exceeded. Check when the copy was made and which recovery step took longest.':
 time.met?'Work resumed in time. Check whether a more recent copy or a replay of missing entries can close the data gap.':
 'The recovered data is recent enough. Time each recovery step to find the delay.';
 return {time,data,takeaway};
}
