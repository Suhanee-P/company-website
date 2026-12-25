/** Equal-unit comparisons only. A pallet is a declared count, never a load plan. */
export const printCount=(n:bigint)=>n.toLocaleString('en-GB');
export const units={pieces:'piece',sheets:'sheet',pairs:'pair',bottles:'bottle'};
export type Unit=keyof typeof units;
export const counted=(n:bigint,u:Unit)=>printCount(n)+' '+(n===1n?units[u]:u);
export const cases=(n:bigint)=>printCount(n)+(n===1n?' carton':' cartons');
export const properties=['inside','packs','perPallet'] as const;
export type Field='target'|'unit'|`${'a'|'b'}-${typeof properties[number]}`;
export type Inputs=Record<Field,string>;
export const examples:Record<'parts'|'paper',Inputs>={
  parts:{unit:'pieces',target:'1000','a-inside':'20','a-packs':'5','a-perPallet':'10','b-inside':'24','b-packs':'4','b-perPallet':'12'},
  paper:{unit:'sheets',target:'30000','a-inside':'160','a-packs':'25','a-perPallet':'','b-inside':'200','b-packs':'20','b-perPallet':''}
};
export const blank:Inputs={unit:'pieces',target:'','a-inside':'','a-packs':'','a-perPallet':'','b-inside':'','b-packs':'','b-perPallet':''};
// Reject decimal, scientific or ambiguous group separators before coercion.
const parse=(s:string,digits:number)=>{
 const clean=typeof s==='string'?s.trim():'';
 if(clean.length>digits||!(/^[1-9][0-9]*$/).test(clean))return null;
 return BigInt(clean);
};
function calculate(total:bigint,inside:bigint,packs:bigint,perPallet:bigint|null){
 const factor=inside*packs;
 const full=total/factor,loose=total%factor,cartons=full+(loose?1n:0n);
 const qty=cartons*factor,over=qty-total;
 const pallet=perPallet?{capacity:factor*perPallet,complete:cartons/perPallet,loose:cartons%perPallet}:null;
 return {inside,packs,perPallet,factor,cartons,qty,over,full,loose,pallet};
}
type Pack=ReturnType<typeof calculate>;
export function comparePack(input:Inputs){
 const errors:Field[]=[];
 const unit=input.unit as Unit;
 if(!Object.hasOwn(units,unit))errors.push('unit');
 const read=(id:Field,optional=false)=>{
  const raw=input[id];
  if(optional&&typeof raw==='string'&&!raw.trim())return null;
  const n=parse(raw,id==='target'?9:6);
  if(n===null)errors.push(id);
  return n;
 };
 const target=read('target');
 const group=(s:'a'|'b')=>{
  const inside=read(`${s}-inside`),packs=read(`${s}-packs`),perPallet=read(`${s}-perPallet`,true);
  return inside&&packs&&target?calculate(target,inside,packs,perPallet):null;
 };
 const a=group('a'),b=group('b');
 if(errors.length||!a||!b||!target)return {ok:false,errors} as const;
 const sameCount=b.factor*a.cartons;
 return {ok:true,a,b,target,unit,sameCount,gap:sameCount-target} as const;
}
export type Compared=Extract<ReturnType<typeof comparePack>,{ok:true}>;
export function palletText(p:Pack){
 if(!p.pallet)return 'Pallet count unknown';
 const {complete,loose}=p.pallet;
 const base=printCount(complete)+(complete===1n?' full pallet':' full pallets');
 return base+(loose?' + '+cases(loose):'');
}
export function impact(r:Compared){
 const start='Keeping '+cases(r.a.cartons)+' with B ';
 return start+(r.gap<0n?'leaves you '+counted(-r.gap,r.unit)+' short.':r.gap>0n?
  'gives you '+counted(r.gap,r.unit)+' above target.':'meets the target exactly.');
}
export function packNote(r:Compared,context:string){
 const {a,b,target,unit}=r;
 const describe=(name:string,p:Pack)=>[
  name+' · '+counted(p.inside,unit)+' per pack × '+printCount(p.packs)+' packs per carton = '+counted(p.factor,unit)+' per carton.',
  'Whole cartons to cover the target · '+cases(p.cartons)+' = '+counted(p.qty,unit)+' ('+(p.over?counted(p.over,unit)+' extra':'exact')+').',
  ...(p.loose?['One fewer carton would leave a shortage of '+counted(p.loose,unit)+'.']:[]),
  p.pallet&&p.perPallet?cases(p.perPallet)+' per full pallet · '+counted(p.pallet.capacity,unit)+' per pallet · '+palletText(p)+'.':'Pallet count unknown.'
 ].join('\n');
 return ['Aresyn · Case pack comparison',context,'Target · '+counted(target,unit),describe('A',a),describe('B',b),
  impact(r)+' The same carton count gives '+counted(r.sameCount,unit)+' in B.',
  'Check the product revision, base unit, permitted quantity and confirmed pallet pattern. Can we split a carton or agree a different quantity?',
  'For review only. This comparison does not confirm product fit, loading, or acceptance of extra units.',
  'https://aresyntechnologies.com/tools/case-packs'].join('\n\n');
}
