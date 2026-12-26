import type {ExamplePath} from '../data/exampleLinks';

// All dimensions and examples here are for the static, 1200 x 630 share artwork.
// Labels are curated constants. The diagrams stay readable without the colours.
const dark='#122f2b', cream='#fff9e9', marine='#132a48';
const text=(x:number,y:number,s:string,size:number,c:string,weight=700,anchor='start',tracking=-.025*size)=>
 '<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" letter-spacing="'+tracking+'" text-anchor="'+anchor+'" fill="'+c+'">'+s+'</text>';
const label=(x:number,y:number,s:string,c:string,anchor='start')=>text(x,y,s,21,c,700,anchor,2.2);
const center=(x:number,y:number,s:string,size:number,c:string)=>text(x,y,s,size,c,700,'middle');
const box=(x:number,y:number,w:number,h:number,c:string,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const draw=(d:string,c:string,w=4)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const many=(n:number,make:(i:number)=>string)=>Array.from({length:n},(_,i)=>make(i)).join('');
const circle=(x:number,y:number,r:number,c:string)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function sheet(paper:string,ink:string,category:string,art:string){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Arial, Helvetica, sans-serif">'+
  box(0,0,1200,630,paper)+
  text(54,70,'ARESYN.',35,ink,700,'start',-1.65)+label(1146,66,category,ink,'end')+
  draw('M56 99H1144',ink,1.4)+art+
  text(56,591,'aresyntechnologies.com',24,ink,500)+text(1144,591,'Fictional example',23,ink,500,'end')+'</svg>';
}

function inventory(){
 const mint='#97ecc7', orange='#ffb58b';
 // Ten rows of twelve items. Six on hold carry a cross, 24 committed have a ring.
 const pieces=many(120,i=>{
  const x=651+i%12*41,y=162+Math.floor(i/12)*37;
  if(i<90)return box(x,y,32,28,mint,5);
  if(i<114)return box(x,y,32,28,'#e1e4db',5)+circle(x+16,y+14,7,dark);
  return box(x,y,32,28,orange,5)+draw('M'+(x+10)+' '+(y+8)+'l12 12m0-12l-12 12',dark,3);
 });
 return sheet(dark,cream,'SHOP AND WAREHOUSE',text(52,228,'96 listed.',92,cream)+text(52,329,'90 can ship.',90,mint)+
  text(56,418,'120 on the shelf',40,cream,500)+text(56,473,'24 committed. 6 on hold.',40,cream,500)+pieces);
}

function timing(){
 const ink='#2e283d',plum='#623d7e',peach='#ffcc99',paper='#fff5e8';
 const stop=(y:number,time:string,event:string,accent:boolean)=>{
  const c=accent?plum:ink;
  return circle(766,y,15,c)+circle(766,y,7,accent?peach:paper)+
   text(718,y+10,time,37,c,700,'end')+text(818,y+10,event,36,c,accent?700:500);
 };
 return sheet(paper,ink,'PHYSICAL STOCK COUNT',
  text(54,223,'ERP 120',86,ink)+text(54,323,'Shelf 108',86,plum)+
  text(56,422,'Did the dispatch',39,ink,500)+text(56,472,'explain the gap?',39,ink,500)+
  box(584,283,564,101,peach,23)+draw('M766 198v274',ink,4)+
  stop(198,'09:06','12 dispatched',false)+stop(333,'09:10','Shelf count',true)+stop(472,'09:18','ERP updated',false));
}

function dispatch(){
 const paper='#112f45',yellow='#ffce77',mint='#b2ebdb';
 const docket=(y:number,ref:string)=>box(922,y,208,98,cream,14)+
   draw('M941 '+(y+22)+'h36m12 0h12',paper,4)+text(940,y+75,ref,45,paper);
 return sheet(paper,cream,'CSV RECORD MATCHING',
  text(52,219,'Two proofs.',79,cream)+text(52,314,'One stop.',79,yellow)+
  text(56,408,'Hold both records',39,cream,500)+text(56,457,'for review.',39,cream,500)+
  draw('M737 338H805Q831 338 831 311V232Q831 204 857 204H918M805 338Q831 338 831 364V440Q831 467 857 467H918',mint,6)+
  box(557,279,202,119,mint,18)+center(658,354,'D-704',49,paper)+
  docket(155,'P-907')+docket(418,'P-909')+circle(831,338,31,yellow)+
  draw('M823 326v24m16-24v24',paper,9));
}

function enquiries(){
 const blue='#164b9b', muted='#656467', red='#ab3b21', white='#ffffff';
 const arrival=(x:number,y:number,ref:string,paper:string,ink:string)=>
  box(x,y,186,95,paper,21)+'<path fill="'+paper+'" d="M'+(x+29)+' '+(y+94)+'v19l23-20Z"/>'+center(x+93,y+64,ref,46,ink);
 return sheet('#f0f4fe',marine,'WEBSITE TO CRM',
  text(53,218,'One person.',77,marine)+text(53,306,'Two enquiries.',74,blue)+
  text(56,403,'Which form submission',37,marine,500)+text(56,452,'is a repeat?',37,marine,500)+
  arrival(646,130,'F-31',marine,white)+arrival(646,267,'F-31','#f1d8d0',red)+arrival(646,404,'F-32',blue,white)+
  draw('M850 178h76l-14-14m14 14-14 14',marine,5)+draw('M850 452h76l-14-14m14 14-14 14',blue,5)+
  draw('M850 315h38',muted,5)+circle(908,315,20,red)+draw('M898 315h20',white,4)+
  text(951,189,'Portal',36,marine)+text(951,326,'Repeat',36,red)+text(951,463,'ERP',36,blue));
}

function cartons(){
 const caramel='#d79650', kraft='#f2c888', edge='#674128', warm='#fff4db', red='#a23920';
 const carton=(x:number,y:number)=>'<g transform="translate('+x+' '+y+')" stroke="'+edge+'" stroke-width="3.2" stroke-linejoin="round">'+
  '<path d="M0 20 40 1l44 19-40 21Z" fill="#ffe2af"/><path d="M0 20v47l44 21V41Z" fill="'+kraft+'"/><path d="M44 41v47l40-21V20Z" fill="'+caramel+'"/>'+
  '<path fill="'+edge+'" stroke="none" d="m17 12 10-5 43 20v18l-10 5V32Z"/><path d="m9 57 18 9m-18-1 12 6"/></g>';
 return sheet(warm,'#3e2a1b','CARTON COMPARISON',
   text(52,218,'10 cartons.',83,'#3e2a1b')+text(52,308,'40 short.',89,red)+
   text(56,403,'An order for 1,000 pieces.',38,'#3e2a1b',500)+text(56,458,'96 per carton instead of 100.',36,'#3e2a1b',500)+
   many(10,i=>carton(629+i%5*103,154+Math.floor(i/5)*103))+
   box(628,416,490,42,'#ebc4a5',6)+box(628,416,470.4,42,dark,6)+
   draw('M1108 408v-22h-20',red,4)+text(1075,393,'40',26,red,700,'end')+
   text(628,506,'960 packed',36,dark)+text(1120,506,'1,000',33,red,700,'end'));
}

function trim(){
 const paper='#f3ecd9', amber='#e28c32', ink='#283626', green='#275942', red='#903812';
 // 1 SVG unit = 5/3 mm. Keep both 25 mm edges visible, even at small sizes.
 const lanes=box(60,258,15,167,amber)+box(75,258,444,167,green)+box(519,258,303,167,'#bcd8c9')+box(822,258,303,167,'#bcd8c9')+box(1125,258,15,167,amber);
 return sheet(paper,ink,'CORRUGATED BOARD',
  text(54,202,'How much trim is left?',70,ink)+text(1140,201,'50 mm',65,red,700,'end')+
  lanes+draw('M75 258v167m444 0V258m303 0v167m303 0V258',ink,3)+
  draw('M60 258h1080v167H60Z',ink,4)+center(297,367,'740',69,cream)+center(670,367,'505',69,ink)+center(973,367,'505',69,ink)+
  draw('M60 454v42m0-21h369m711-21v42m0-21H771',ink,3)+
  draw('M76 468l-16 7 16 7m1048-14 16 7-16 7',ink,3)+center(600,489,'1,800 mm reel',42,ink));
}

function rawStock(){
 const ink='#30251f', accent='#a13d16', oak='#edceb5', green='#175646';
 // The orange part of the ERP column is the missing issue. Heights share a zero.
 const columns=['Sheet','ERP','Count'].map((s,i)=>{
   const x=610+i*182;
   return box(x,214,152,272,green,2)+center(x+76,293,i===1?'355':'320',55,cream)+center(x+76,539,s,33,ink);
 }).join('');
 return sheet('#faf2e7',ink,'RAW MATERIALS',
  text(52,227,'Where did',81,ink)+text(52,317,'35 kg go?',87,accent)+
  text(55,409,'One issue is missing',40,ink,500)+text(55,463,'from the ERP.',40,ink,500)+
  columns+box(792,184.25,152,29.75,accent,1)+
  draw('M598 486h542',ink,3)+draw('M954 200h22l28-31h23',accent,3)+text(1038,176,'+35',35,accent)+
  '<path fill="none" stroke="'+oak+'" stroke-width="3" stroke-dasharray="7 6" d="M610 214H1126"/>');
}

function shift(){
 const paper='#203859', blue='#165bce', sky='#a3d6ff';
 const card=(x:number,y:number,deg:number,color:string,dot:boolean)=>
  '<g transform="translate('+x+' '+y+') rotate('+deg+' 123 137)">'+box(0,0,246,274,color,14)+
  circle(30,31,10,paper)+draw('M25 225H218m-193 21H137','#90896e',5)+
  (dot?circle(124,115,48,blue):'')+'</g>';
 return sheet(paper,cream,'SHIFT HANDOVER',
   text(53,206,'Which card',78,cream)+text(53,294,'is new?',78,cream)+
   text(56,375,'The blue dot on the back',38,sky,500)+text(56,423,'identifies the sample.',38,sky,500)+
   card(638,165,-10,'#e3c891',false)+card(835,151,9,'#fff6df',true)+
   draw('M58 503H1142','#6988a9',4)+many(41,i=>draw('M'+(58+i*27.1)+' 503v'+(i%5===0?23:12),sky,2))+
   draw('M58 503H410',cream,5)+circle(410,503,12,cream)+box(431,473,132,60,sky,12)+center(497,514,'00:13',33,paper));
}

function dates(){
 const burgundy='#5b263a', rose='#932c2a', paper='#f6e8e5', blue='#214b63';
 const date=(x:number,day:string,source:string,c:string)=>box(x,198,228,260,'#e2ccc5',18)+box(x,189,228,259,cream,16)+
  box(x,189,228,77,c,14)+box(x,245,228,21,c)+draw('M'+(x+39)+' 171v33m150-33v33',burgundy,13)+
  center(x+114,241,'MAR 2027',32,cream)+center(x+114,405,day,146,c)+center(x+114,515,source,35,c);
 return sheet(paper,burgundy,'PURCHASE ORDERS',
   text(52,223,'Which date',78,burgundy)+text(52,311,'is correct?',79,burgundy)+
   text(55,409,'Compare the PDF with',38,burgundy,500)+text(55,458,'the buyer’s email.',38,burgundy,500)+
   date(596,'6','Order',blue)+date(910,'4','Email',rose)+
   draw('M844 312h44m-14-14 14 14-14 14m14 32h-44l14 14m-14-14 14-14',burgundy,5));
}
const graphics:Record<ExamplePath,()=>string>={
 '/guides/inventory-stock-sync':inventory,
 '/guides/physical-stock-count':timing,
 '/tools/match-records':dispatch,
 '/guides/website-enquiries-to-crm':enquiries,
 '/tools/case-packs':cartons,
 '/tools/trim-planner':trim,
 '/tools/material-stock':rawStock,
 '/tools/field-notes':shift,
 '/tools/order-reader':dates
};
export const diagramFor=(path:ExamplePath)=>graphics[path]();
