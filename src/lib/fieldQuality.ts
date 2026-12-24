export type FieldResults={correct:number;extra:number;missed:number};
export function fieldScores({correct,extra,missed}:FieldResults){
 if(![correct,extra,missed].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999))return null;
 const score=(total:number)=>total===0?null:Math.round(correct/total*1000)/10;
 return {predicted:correct+extra,expected:correct+missed,precision:score(correct+extra),recall:score(correct+missed)};
}
export const fieldExample={correct:18,extra:1,missed:2};
