import {white,rect,circ,path,rule,text as t,icon,at,avatar,photo} from './common';

const ink='#192c4d',blue='#0955c4',muted='#50617a',stone='#f1f2f4',edge='#d3d7df';
const dots=(x:number,y:number,c=ink)=>[0,6,12].map(d=>circ(x+d,y,1.85,c)).join('');
const person=(x:number,y:number,who:string)=>avatar(x,y,who,who==='AK'?'#ffcc74':'#c7b0ff',ink,14);
const bubble=(x:number,y:number,n:number)=>at(x,y,path('M1 0H16V12H8l-5 4v-4H1Z',muted,1.5)+t(24,12,n,14,500,muted));
function sample(x:number,y:number,ref:string,title:string,tone:string,due:string,owner:string,count:number,pic=''){
 const dy=pic?112:0;
 return at(x,y,rect(0,2,239,121+dy,'#c9cdd1',9)+rect(0,0,239,121+dy,white,9,'#e3e5e9')+
   (pic?photo('cover'+ref,pic,0,0,239,112,9)+rect(0,104,239,8,white):'')+
   rect(13,13+dy,52,8,tone,4)+t(13,45+dy,ref,14,600,muted)+t(13,70+dy,title,16.5,600,ink)+
   (owner?person(211,97+dy,owner):'')+icon('time',13,88+dy,muted,17)+t(37,102+dy,due,14,500,muted)+
   (count?bubble(108,90+dy,count):''));
}
export function orders(detail:boolean,box:string,linen:string,factory:string){
 const board=photo('loom',factory,0,0,840,600,0)+rect(0,0,840,600,'#05494693')+
  rect(0,0,840,49,'#073234f2')+icon('grid',17,14,white,21)+t(52,31,'Workspaces',15,600,white)+icon('down',142,18,white,15)+
  t(186,31,'Recent',15,600,white)+icon('down',241,18,white,15)+rect(291,8,91,33,'#ffffff29',4)+t(336,30,'Create',15,600,white,'middle')+
  rect(543,8,218,32,'#ffffff1d',4,'#8caeab')+icon('magnify',554,15,white,19)+t(582,30,'Search',14,500,white)+person(801,24,'AK')+
  rect(0,49,840,60,'#07323482')+t(18,87,'Export samples',23,700,white)+
  rect(215,61,112,36,white,4)+icon('grid',226,70,ink,18)+t(253,85,'Board',15,600,ink)+icon('down',301,73,ink,13)+
  icon('list',515,70,white,19)+t(542,85,'Filter',15,500,white)+person(626,79,'AK')+person(652,79,'RP')+
  rect(692,61,92,36,white,4)+icon('people',701,70,ink,18)+t(729,85,'Share',15,600,ink)+dots(807,79,white)+
  ['Ready to send','In transit','Awaiting approval'].map((s,i)=>{
    const h=[327,327,350][i];
    return at(17+i*273,126,rect(0,0,260,h,stone,13)+t(16,31,s,16.5,700,ink)+dots(225,24)+t(18,h-18,'+',21,400,muted)+t(45,h-20,'Add a card',15,500,muted));
  }).join('')+
  sample(27,173,'S-029','Twill colour samples','#a785f3','12 Mar','',1,linen)+
  sample(300,173,'S-028','Percale bedding set','#198d76','10 Mar','AK',2,box)+
  sample(573,173,'S-027','Hotel towel · revision 2','#df7916','9 Mar','RP',4)+
  sample(573,305,'S-026','Fitted sheet · king','#3284e8','11 Mar','AK',0)+
  rect(309,544,224,39,'#17363bd9',22,'#ffffff30')+icon('grid',328,555,white,18)+t(355,569,'Board',15,600,white)+
  path('M415 554v20','#ffffff60',1)+icon('list',434,555,white,18)+t(460,569,'Table',15,500,white);
 if(!detail)return board;
 const modal=rect(0,0,840,600,'#06162f82')+rect(100,41,640,518,stone,14)+icon('box',125,68,ink,23)+
 t(161,86,'S-027   Hotel towel · revision 2',22,700,ink)+path('M699 67l14 14m-14 0 14-14',muted,2)+
 t(162,113,'in list',15,400,muted)+t(206,113,'Awaiting approval',15,600,blue)+
 t(161,152,'Reviewer',13,600,muted)+person(175,180,'RP')+t(199,186,'R. Patel',15,500,ink)+
 t(331,152,'Due date',13,600,muted)+rect(331,165,113,31,'#e0e3e8',5)+icon('time',340,171,ink,18)+t(369,186,'9 Mar',15,600,ink)+
 t(493,152,'Label',13,600,muted)+rect(493,165,131,31,'#fdddaf',5)+t(558,186,'Wash test',15,600,'#784100','middle')+
 icon('check',124,226,ink,23)+t(161,244,'Approval checklist',18,700,ink)+t(687,244,'2 / 3',15,500,muted,'end')+
 rect(161,258,526,7,'#d9dde2',4)+rect(161,258,351,7,'#338c72',4)+
 ['Attach the wash report for revision 2','Check shrinkage against the agreed limit','Get written approval for this revision'].map((s,i)=>at(161,284+i*36,rect(0,0,18,18,i<2?blue:white,3,i<2?blue:'#7d8795',1.6)+(i<2?icon('check',1,1,white,16):'')+t(31,15,s,16,500,i<2?muted:ink))).join('')+
 rule(129,396,578,edge)+icon('list',124,412,ink,23)+t(161,430,'Activity',18,700,ink)+person(138,466,'RP')+
 t(161,465,'R. Patel',15,600,ink)+t(233,465,'7 Mar at 14:30',14,400,muted)+rect(161,477,529,60,white,8,edge)+
 t(176,501,'Shrinkage 2.1% after five washes. Limit 3%.',15,400,ink)+t(176,522,'Waiting for the buyer to confirm the revised towel.',15,400,ink);
 return board+modal;
}
