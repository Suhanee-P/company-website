import {white,rect,circ,path,rule,text as t,icon,at,avatar} from './common';
const navy='#222942',plum='#5955c9',ink='#252835',soft='#696d80',edge='#dadde5';
function company(country:string,colour:string){
 return rect(0,0,36,36,colour,8)+path('M7 27h22M10 27V11l12-3v19M22 16h5v11M14 14h1m3 0h.5M14 19h1m3 0h.5M15 27v-4h3v4',white,1.55)+
 t(47,23,country,16,700,ink);
}
export function buyers(detail:boolean){
 const shell=rect(0,0,840,600,white)+rect(0,0,840,51,navy)+icon('people',17,14,'#cdc2ff',23)+t(50,32,'Sales',18,700,white)+
  ['Accounts','Activities','Lists','Reports'].map((l,i)=>{
    const x=[126,226,326,390][i];
    return (i===0?rect(x-12,8,89,35,'#424865',6):'')+t(x,31,l,15,i===0?600:500,white);
  }).join('')+
  rect(536,9,213,33,'#363d58',6,'#555c76')+icon('magnify',548,17,'#d1d6e6',17)+t(575,30,'Find an account',14,500,'#d1d6e6')+avatar(804,25,'RP','#cfc1ff','#312166',16)+
  t(21,98,'Accounts',26,700,ink)+rect(154,75,39,29,'#edecfb',7)+t(173,95,3,16,600,plum,'middle')+
  rect(584,70,101,36,white,6,edge)+t(635,93,'Import',15,600,ink,'middle')+
  rect(694,70,126,36,plum,6)+t(757,93,'+ Account',15,600,white,'middle')+
  t(23,146,'EU linen shortlist',16,600,plum)+icon('down',162,133,plum,16)+rect(20,159,162,3,plum)+t(204,146,'All accounts',16,500,soft)+
  t(323,146,'+ View',15,500,soft)+rule(0,162,840,edge)+icon('list',20,182,ink,20)+t(46,197,'Table',14,600,ink)+
  rect(107,176,132,31,'#e9f3ff',5)+path('M118 185h15l-6 7v5l-3 2v-7Z','#2f588a',1.4)+t(143,197,'Filters (2)',14,500,'#254f83')+icon('down',211,185,'#254f83',14)+
  rect(249,176,173,31,'#eeeafd',5)+icon('list',257,183,plum,17)+t(286,197,'Group by market',14,500,'#4932a2')+
  icon('sync',440,182,soft,17)+t(465,197,'Sort',14,500,ink)+icon('grid',684,183,soft,17)+t(709,197,'Columns',14,500,ink)+icon('magnify',800,182,soft,19);
 const cols=[51,195,349,530,671];
 const head=rect(0,219,840,40,'#f6f7fa')+rule(0,219,840,edge)+rect(18,231,15,15,white,3,'#a0a7b6')+
  ['Account','Channel','Range observed','Decision','Next activity'].map((s,i)=>t(cols[i],244,s,14,600,soft)+path(`M${cols[i]-10} 219v40`,edge,1)).join('');
 const group=(y:number,country:string,n:number)=>rect(0,y,840,40,'#eeeff6')+icon('down',13,y+11,ink,16)+t(41,y+26,country,15,600,ink)+t(country==='Denmark'?132:157,y+26,n,14,500,soft)+rule(0,y,840,edge);
 const row=(i:number,y:number,id:string,colour:string,channel:string,range:string,state:string,next:string)=>{
   const tone=['#0f6b4c','#684a2f','#48498c'][i],bg=['#cff4df','#f7e8d7','#e6e6fb'][i];
   return (i===0?rect(0,y,840,65,'#f7f8ff')+rect(0,y,3,65,plum):'')+
    rect(18,y+25,15,15,white,3,'#aaafbc')+at(51,y+14,company(id,colour))+t(195,y+38,channel,15,500,ink)+t(349,y+38,range,15,500,ink)+
    rect(530,y+19,108,27,bg,13)+t(584,y+37,state,14,600,tone,'middle')+
    (i===1?t(674,y+39,next,15,400,soft):icon('time',671,y+24,soft,17)+t(696,y+38,next,14,500,ink))+rule(0,y+65,840,edge);
 };
 const grid=head+group(259,'Netherlands',2)+row(0,299,'NL-04','#7c64c6','Wholesaler','White hotel linen','Shortlist','Wash test')+
   row(1,364,'NL-08','#c77d54','Retail','Printed bedding','Exclude','—')+
   group(429,'Denmark',1)+row(2,469,'DK-03','#27797e','Distributor','Contract linen','Check','Range check')+
   t(20,573,'3 accounts',14,500,soft)+t(424,574,'1 – 3 of 3',14,500,ink,'middle')+t(703,573,'50 per page',14,500,soft)+icon('down',796,561,soft,15);
 if(!detail)return shell+grid;
 const pane=rect(0,51,840,549,'#14193063')+rect(294,51,546,549,white)+icon('left',315,70,soft,18)+t(344,85,'Account details',14,600,soft)+
   path('M797 72l13 13m-13 0 13-13',soft,2)+rule(294,103,546,edge)+at(317,123,company('NL-04','#7c64c6'),1.35)+
   rect(689,130,125,30,'#cff4df',15)+t(749,150,'Shortlist',15,600,'#0f6b4c','middle')+icon('down',787,139,'#0f6b4c',14)+
   t(318,202,'Netherlands    /    Hotel supplies    /    Wholesale',15,500,soft)+
   t(317,250,'Activity',16,600,plum)+t(425,250,'People',16,500,soft)+t(521,250,'Files  (1)',16,500,soft)+rule(294,263,546,edge)+rect(316,261,66,3,plum)+
   path('M338 308V535',edge,2)+
   circ(338,306,18,'#ede9fc')+icon('time',328,296,plum,20)+t(371,304,'Confirm wash requirements',17,600,ink)+t(813,304,'8 Mar',14,500,soft,'end')+
   t(371,334,'Which wash cycle and shrinkage limit should',16,400,ink)+t(371,357,'the hotel sheet sample be tested against?',16,400,ink)+
   circ(338,405,18,'#f2f3f7')+icon('document',328,395,soft,20)+t(371,404,'Range checked',17,600,ink)+t(813,404,'6 Mar',14,500,soft,'end')+
   t(371,434,'White cotton sheets in the hotel range.',16,400,ink)+t(371,457,'Open purchasing need unknown.',16,400,ink)+
   rect(371,473,237,34,white,5,edge)+icon('document',380,481,plum,17)+t(405,495,'Hotel catalogue · p. 14',14,600,plum)+
   avatar(338,549,'RP','#cfc1ff','#312166')+t(371,554,'R. Patel added this account.',15,500,soft)+t(813,554,'5 Mar',14,500,soft,'end');
 return shell+grid+pane;
}
