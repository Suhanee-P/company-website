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

const graphics:Record<ExamplePath,()=>string>={
 '/guides/inventory-stock-sync':inventory,
 '/guides/physical-stock-count':timing,
 '/guides/website-enquiries-to-crm':enquiries,
};
export const diagramFor=(path:ExamplePath)=>graphics[path]();
