export const portal='https://een.ec.europa.eu/partnering-opportunities/';
export const ebtc='https://ebtc.eu/ebtc.eu/view-mandatesc3c9?id=8';
export const briefs=[
 {
  id:'finland',code:'BRFI20261125023',region:'Finland',label:'Bed and table linen',image:'sheet-size',
  title:'Can you offer a collection for Finland?',
  decision:'Check the territory first',
  through:'2 December 2027',expires:'2027-12-02',
  url:portal+'finnish-importer-and-distributor-seeks-international-suppliers-indoor-and',
  finding:'The Finnish business describes buying and distributing home collections. It mentions an exclusive arrangement. A mill making goods to another brand’s design should confirm what it can offer in its own right.',
  action:'Choose two repeatable items. Record who owns the designs, the sizes available and when replacement stock can ship. Keep other customers’ designs out of the pack.',
  question:'Would a manufacturer’s own small collection qualify, and does exclusivity apply by product, brand or territory?',
  gate:'We have the right to offer this range in Finland.',
  proof:'We can show two repeatable products and replenishment timing.',
  hold:'Check the design rights and list any existing territorial commitments before discussing a collection.',
  unsure:'Ask the mill to pair each catalogue item with its available sizes and repeat lead time.',
  ready:'Take the range summary to an adviser. Clarify the proposed territory and who would approve the first sample.',
 },
 {
  id:'netherlands',code:'BRNL20261221010',region:'Netherlands · Benelux',label:'Hygiene and paper products',image:'paper',
  title:'Who will own the stock in Amsterdam?',
  decision:'Choose the trading model',
  through:'21 December 2027',expires:'2027-12-21',
  url:portal+'dutch-b2b-distributor-own-sales-team-amsterdam-warehouse-and-175-trade',
  finding:'An Amsterdam business welcomes Indian manufacturers of professional consumables, including hygiene paper. It describes several routes. A distributor may buy your goods, an agent helps you sell, and a fulfilment partner can handle goods you still own.',
  action:'For folded paper towels, record the open and folded dimensions, sheets per pack, packs per carton, pallet size and replenishment time. Check the intended dispenser and any product requirements separately.',
  question:'For a first trial, would you buy a pallet for resale, seek an agency arrangement or handle stock that remains ours?',
  gate:'We manufacture a listed product or manage its exports.',
  proof:'We can document consistent pallet or container supply and product requirements.',
  hold:'Find a named manufacturer and obtain its authority. The request is aimed at producers and their export teams.',
  unsure:'Confirm one stock code, carton dimensions, pallet loading and the evidence needed for the destination.',
  ready:'Ask the adviser which model is under consideration. Confirm who owns stock, handles returns and accepts the trial.',
 },
 {
  id:'bath-linen',code:'BRFR20260724016',region:'Monaco · Production territories',label:'Bathrobes and bath linen',image:'bath',
  title:'A product match can still rule a mill out',
  decision:'Skip this request',
  through:'31 August 2027',expires:'2027-08-31',
  url:portal+'monaco-based-company-looking-bed-linen-manufacturer-able-produce-bathrobes',
  finding:'The request covers bathrobes and other linen for professional use. The specified production locations are Spain, Portugal, Tunisia and Türkiye. India falls outside this list.',
  action:'Keep the sample at the mill. Record the territory constraint and search for a request that includes the actual production location.',
  question:'Has the published manufacturing territory changed to include India?',
  gate:'',proof:'',hold:'',unsure:'',ready:''
 }
];
export type RequestBrief=typeof briefs[number];
export function assess(brief:RequestBrief,day:string,gate:boolean,proof:boolean){
 if(day>brief.expires)return {state:'expired',title:'Check for a replacement request',detail:'The original listing period has ended. Ask the network about a current reference before using this example.'};
 if(!brief.gate)return {state:'hold',title:'Hold the sample',detail:brief.action};
 if(!gate)return {state:'authority',title:'Check your right to offer',detail:brief.hold};
 if(!proof)return {state:'evidence',title:'Prepare the product evidence',detail:brief.unsure};
 return {state:'ask',title:'Ready for an adviser question',detail:brief.ready};
}
export function requestText(brief:RequestBrief,state:string){
 const purpose=state==='hold'||state==='expired'?'Could you help us look for an alternative that includes our production location?':'Could you help us assess product fit and prepare questions for the network adviser?';
 return 'I’ve read the Aresyn review of '+brief.code+' ('+brief.region+'). '+purpose;
}
