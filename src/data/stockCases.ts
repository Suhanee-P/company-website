import type {materialExamples} from '../lib/materials.ts';

export type MaterialSample=keyof typeof materialExamples;
export const stockCases=[
  {id:'missing',label:'Missing issue',fragment:'#missing-issue'},
  {id:'offset',label:'Equal totals',fragment:'#equal-totals'},
  {id:'counted',label:'Recount',fragment:'#recount'},
  {id:'ledger',label:'Running balance',fragment:'#running-balance'}
] as const satisfies ReadonlyArray<{id:MaterialSample;label:string;fragment:string}>;

// This small catalogue also serves site search. No calculator code, drafts,
// query parameters or supplied fragments are needed for a public link.
export const stockCaseAt=(hash:string)=>stockCases.find(c=>c.fragment===hash)?.id;
export const stockCase=(mode:string)=>stockCases.find(c=>c.id===mode);
export function stockCasePath(mode:string){
  const sample=stockCase(mode);
  return sample?'/tools/material-stock'+sample.fragment:null;
}
