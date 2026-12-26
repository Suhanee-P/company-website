export const stockFields=[
 ['hand','On hand','Count every piece here, including holds.'],
 ['reserved','Committed','Set aside for orders.'],
 ['held','Unavailable','Other holds, such as damaged stock.'],
 ['incoming','On the way','Still in transit.'],
 ['shop','Available in shop','What the store says it can sell.']
] as const;
export type StockKey=typeof stockFields[number][0];
export type Stock=Record<StockKey,number>;
export const sampleStock:Stock={hand:120,reserved:24,held:6,incoming:36,shop:96};
export const stockLimit=999_999_999;
const number=new Intl.NumberFormat('en-GB');
export const showStock=(n:number)=>number.format(n);
export const pieces=(n:number)=>showStock(n)+(n===1?' piece':' pieces');
export const readStock=(raw:string)=>{
 const s=raw.trim();
 return /^\d{1,9}$/.test(s)?Number(s):NaN;
};
export function reconcile(input:Stock){
 const bad=stockFields.filter(([key])=>!Number.isSafeInteger(input[key])||input[key]<0||input[key]>stockLimit);
 if(bad.length)return {ok:false,fields:bad.map(([key])=>key),message:bad.map(([,label])=>label).join(', ')+' — enter up to nine digits. Use 0 for none.'} as const;
 const {hand,reserved,held,incoming,shop}=input;
 const available=hand-reserved-held;
 if(available<0)return {ok:false,fields:['hand','reserved','held'],message:'Committed and unavailable together exceed on-hand stock by '+pieces(-available)+'. Check the count and separate overlapping holds.'} as const;
 const gap=shop-available;
 const label=gap>0?'The shop shows '+pieces(gap)+' too many.':gap<0?'The shop shows '+pieces(-gap)+' too few.':'The two available counts agree.';
 const clues:string[]=[];
 if(gap>0&&gap===held)clues.push('The gap equals the unavailable stock. Check whether the store missed a hold.');
 if(gap>0&&gap===reserved)clues.push('The gap matches the committed stock. Check which orders have reached the store.');
 if(gap>0&&gap===incoming)clues.push('The gap matches the delivery in transit. Check whether someone included it before receipt.');
 if(gap<0&&-gap===reserved)clues.push('The difference matches the committed quantity. Check for a reservation counted twice.');
 if(gap<0&&-gap===held)clues.push('The difference matches the unavailable quantity. Check for a hold deducted twice.');
 if(!clues.length)clues.push(gap?'Compare the product, location, time and last stock change in both systems.':'Try a reservation or a return next. Matching totals can still hide two errors.');
 const formula=showStock(hand)+' − '+showStock(reserved)+' − '+showStock(held)+' = '+showStock(available);
 return {ok:true,available,gap,label,clues,formula,canReceive:incoming>0&&hand+incoming<=stockLimit} as const;
}
export function receive(input:Stock){
 const r=reconcile(input);
 if(!r.ok||!r.canReceive)return null;
 return {...input,hand:input.hand+input.incoming,incoming:0};
}
export function stockNote(input:Stock){
 const r=reconcile(input);
 if(!r.ok)throw new Error(r.message);
 return [
  'Aresyn Technologies · Stock comparison',
  'One product, one location and one time. All quantities in pieces.',
  ...stockFields.map(([key,label])=>label+' · '+showStock(input[key])),
  'Expected available · '+r.formula,r.label,...r.clues,
  'Delivery in transit is excluded. Holds must not overlap.',
  'This arithmetic check cannot establish the cause or change a live system.',
  'https://aresyntechnologies.com/guides/inventory-stock-sync'
 ].join('\n');
}
