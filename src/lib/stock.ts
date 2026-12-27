export const stockFields=[
 ['hand','On hand','Count every piece here, including holds.'],
 ['reserved','Committed','Set aside for orders.'],
 ['held','Unavailable','Other holds, such as damaged stock.'],
 ['incoming','On the way','Still in transit.'],
 ['shop','Available in shop','What the store says it can sell.']
] as const;
export type StockKey=typeof stockFields[number][0];
// The limit is the remaining allowance for this shop, not a warehouse hold.
export type Stock=Record<StockKey,number>&{limit?:number};
export const sampleStock:Stock={hand:120,reserved:24,held:6,incoming:36,shop:96};
export const stockLimit=999_999_999;
const number=new Intl.NumberFormat('en-GB');
export const showStock=(n:number)=>number.format(n);
export const pieces=(n:number)=>showStock(n)+(n===1?' piece':' pieces');
export const readStock=(raw:string)=>{
 const s=raw.trim();
 return /^\d{1,9}$/.test(s)?Number(s):NaN;
};
export const readShopLimit=(raw:string)=>raw.trim()===''?undefined:readStock(raw);
const valid=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=stockLimit;
export function reconcile(input:Stock){
 const bad:[StockKey|'limit',string][]=[];
 for(const [key,label] of stockFields)if(!valid(input[key]))bad.push([key,label]);
 const {hand,reserved,held,incoming,shop,limit}=input;
 if(limit!==undefined&&!valid(limit))bad.push(['limit','Shop limit']);
 if(bad.length)return {ok:false,fields:bad.map(([key])=>key),message:bad.map(([,label])=>label).join(', ')+' — enter 0 to 999,999,999 whole pieces. Leave the shop limit blank for no limit.'} as const;
 const available=hand-reserved-held;
 if(available<0)return {ok:false,fields:['hand','reserved','held'],message:'Committed and unavailable together exceed on-hand stock by '+pieces(-available)+'. Check the count and separate overlapping holds.'} as const;
 const target=limit===undefined?available:Math.min(limit,available);
 const outside=available-target;
 const gap=shop-target;
 const label=outside>0
  ?gap===0?'The shop matches its limit.':'The shop shows '+pieces(Math.abs(gap))+(gap>0?' above':' below')+' its limit.'
  :gap>0?'The shop shows '+pieces(gap)+' too many.':gap<0?'The shop shows '+pieces(-gap)+' too few.':'The two available counts agree.';
 const clues:string[]=[];
 if(outside>0){
  clues.push('The limit leaves '+pieces(outside)+' out of this listing. Warehouse stock stays the same.');
  if(shop>available)clues.push('The listing also exceeds available stock by '+pieces(shop-available)+'.');
  if(gap)clues.push('Check the remaining allocation and when it expires.');
 }else{
  if(gap>0&&gap===held)clues.push('The gap equals the unavailable stock. Check whether the store missed a hold.');
  if(gap>0&&gap===reserved)clues.push('The gap matches the committed stock. Check which orders have reached the store.');
  if(gap>0&&gap===incoming)clues.push('The gap matches the delivery in transit. Check whether someone included it before receipt.');
  if(gap<0&&-gap===reserved)clues.push('The difference matches the committed quantity. Check for a reservation counted twice.');
  if(gap<0&&-gap===held)clues.push('The difference matches the unavailable quantity. Check for a hold deducted twice.');
  if(!clues.length)clues.push(gap?'Compare the product, location, time and last stock change in both systems.':'Try a reservation or a return next. Matching totals can still hide two errors.');
  if(limit!==undefined&&limit>available)clues.unshift('The warehouse can supply only '+pieces(available)+' of the '+pieces(limit)+' allowed.');
 }
 const formula=showStock(hand)+' − '+showStock(reserved)+' − '+showStock(held)+' = '+showStock(available);
 return {ok:true,available,target,outside,gap,label,clues,formula,canReceive:incoming>0&&hand+incoming<=stockLimit} as const;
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
  'Warehouse available · '+r.formula,
  'Shop limit · '+(input.limit===undefined?'None':pieces(input.limit)),
  'Shop target · '+pieces(r.target),r.label,...r.clues,
  'Delivery in transit is excluded. Holds must not overlap.',
  'This arithmetic check cannot establish the cause or change a live system.',
  'https://aresyntechnologies.com/guides/inventory-stock-sync'
 ].join('\n');
}
