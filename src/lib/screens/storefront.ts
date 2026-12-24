import {white,rect,card,circ,path,rule,text as t,icon,photo} from './common';

export function portal(staff:boolean,bed:string,swatch:string){
  if(staff)return backOffice(bed);
  const brown='#332e25',gray='#726d65',olive='#474935',hair='#d9d4c9';
  const serif=(x:number,y:number,label:string,size:number,anchor='start')=>`<g font-family="Georgia,Times New Roman,serif">${t(x,y,label,size,400,brown,anchor,-.65)}</g>`;
  const nav=rect(0,0,840,600,'#fffefa')+rect(0,0,840,28,olive)+t(420,19,'TRADE COLLECTION     /     MADE TO ORDER',10.5,500,'#fffdf8','middle',1.65)+
  t(22,69,'Bedding',14,500,brown)+icon('down',82,57,brown,13)+t(113,69,'Bath',14,500,brown)+t(167,69,'Our fabrics',14,500,brown)+
  serif(420,72,'The linen edit',31,'middle')+t(625,68,'Trade account',14,500,brown)+icon('magnify',750,52,brown,21)+
  path('M791 57h21l2 17h-25l2-17M797 58v-4a5 5 0 1 1 10 0v4',brown,1.6)+rule(0,95,840,hair);
  const image=photo('bed',bed,18,112,424,468,0)+
  circ(407,546,18,'#ffffffed')+icon('magnify',398,537,brown,18)+
  rect(39,540,99,25,'#ffffffde',2)+t(88,557,'01    /    03',12,500,brown,'middle',1.2);
  const item=t(473,133,'Bedding   /   Flat sheets',13,400,gray)+serif(471,184,'Cotton percale',37)+
   t(473,218,'A smooth, cool weave with a fine piped',16,400,brown)+t(473,241,'edge. Sample the fabric before you order.',16,400,brown)+
   rule(473,266,341,hair)+t(473,293,'Colour',15,600,brown)+t(537,293,'Ivory',15,400,gray)+
   ['#efe8d6','#b9a484','#a9b39a','#7b8991','#96553a'].map((c,i)=>rect(473+52*i,308,43,43,'none',0,i===0?brown:'none',1.25)+
      rect(477+52*i,312,35,35,c,0,'#00000012')+rect(477+52*i,312,35,35,'url(#weave)')).join('')+
   rect(473,370,340,43,'none',0,'#bbb6ac')+t(489,397,'240 × 280 cm',15,500,brown)+icon('down',778,382,brown,18)+
   rect(473,429,340,51,olive)+t(642,460,'REQUEST A SAMPLE',13,600,white,'middle',1.65)+
   photo('fabric',swatch,473,505,79,73,0)+t(567,526,'Inside the sample pack',15,600,brown)+t(567,549,'Fabric swatch, colour reference',14,400,gray)+
   t(567,569,'and care instructions.',14,400,gray);
  return `<defs><pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0v4M0 0h4" stroke="#472e141d" stroke-width="1"/></pattern></defs>`+nav+image+item;
}

function backOffice(bed:string){
 const dark='#252627',gray='#666869',edge='#dadcdd',bg='#f3f3f3';
 const shell=rect(0,0,840,600,bg)+rect(0,0,840,54,'#18191b')+icon('shop',17,14,white,23)+t(48,33,'Linen edit',17,700,white)+
 rect(217,9,392,36,'#333436',8,'#494a4b')+icon('magnify',231,18,'#bec0c3',17)+t(261,32,'Search',14,400,'#c8c8c9')+t(586,32,'Ctrl K',13,500,'#dedee0','end')+
 rect(653,11,32,32,'#aee9c4',8)+t(669,32,'MS',13,700,'#174e37','middle')+t(697,32,'Sample desk',14,600,white)+
 rect(0,54,161,546,'#ebebeb')+['Home','Requests','Products','Customers','Inventory','Content','Reports'].map((s,i)=>{
  const y=91+i*40;return(i===1?rect(8,y-23,145,34,white,8):'')+icon(['grid','inbox','box','people','list','document','charts'][i],19,y-15,gray,18)+t(47,y,s,14,i===1?700:500,dark)
 }).join('');
 const main=icon('left',178,83,dark,20)+t(206,100,'SR-018',23,700,dark)+rect(303,79,100,27,'#ffe79c',6)+t(353,97,'In review',14,600,'#714c0d','middle')+
 t(181,132,'6 March at 09:24   ·   Trade storefront',14,400,gray)+
 card(180,154,428,206,11,white,edge)+t(198,184,'1 sample requested',16,600,dark)+rule(198,200,390,edge)+photo('line',bed,198,215,75,73,7)+
 t(287,239,'Cotton percale',16,600,dark)+t(287,262,'Ivory   /   240 × 280 cm',14,500,gray)+t(287,282,'PER-IVO-240',12,400,gray)+t(578,248,'× 1',15,600,dark,'end')+
 rect(198,307,391,34,'#2c2d2e',7)+t(394,329,'Check availability',14,600,white,'middle')+
 card(623,154,198,206,11,white,edge)+t(640,184,'Assigned to',15,600,dark)+rect(641,202,27,27,'#c8e8ce',6)+t(654,220,'MS',11,600,'#225145','middle')+t(679,222,'M. Shah',15,500,dark)+
 rule(641,248,161,edge)+t(640,277,'Delivery region',15,600,dark)+t(640,307,'Utrecht',14,400,gray)+t(640,330,'Netherlands',14,400,gray);
 const log=t(181,405,'Timeline',18,600,dark)+path('M198 438v120','#c4c5c7',2)+
 [['Check fabric availability','Up next'],['M. Shah took ownership of this request.','09:28'],['Sample requested from the trade storefront.','09:24']].map(([msg,time],i)=>circ(198,449+i*53,6,i===0?'#187956':'#abb0ad')+t(218,454+i*53,msg,15,i===0?600:400,dark)+t(594,454+i*53,time,13,500,gray,'end')).join('')+
 card(623,385,198,158,11,white,edge)+t(640,415,'Notes',15,600,dark)+t(640,446,'Send one swatch',14,400,gray)+t(640,467,'in ivory. Include',14,400,gray)+t(640,488,'care instructions.',14,400,gray);
 return shell+main+log;
}
