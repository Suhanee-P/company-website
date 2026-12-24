import geography from '../../data/europe.json';
import {ink,white,rect,card,circ,path,rule,text as t,heading,icon,at} from './common';

// A document labelling workstation. Coloured field keys match the bounding boxes on the source.
export function ai(done:boolean){
 const navy='#273850',field='#1567bc',gray='#627080',edge='#d5dce5',orange='#a13e02';
 const take=(x:number,y:number,w:number,s:string,c:string,bg:string)=>rect(x,y-17,w,24,bg,1,c,1.25)+t(x+5,y,s,15,600,c);
 const top=rect(0,0,840,600,'#e3e6ea')+rect(0,0,840,49,navy)+icon('left',13,14,white,20)+
 t(48,30,'Review queue',15,500,'#bbcee4')+t(159,30,'/',15,400,'#abbdd6')+t(178,30,'PO-0738',15,600,white)+
 t(551,30,'‹     12 of 38     ›',14,500,'#d6e3f1')+rect(687,9,137,31,done?'#23714b':'#2679cf',4)+t(755,30,done?'Saved to queue':'Save review',14,600,white,'middle');
 const fields=[['Order number','PO-0738',field],['Article','Terry towel   /   TW-70','#8631bd'],['Quantity','112 pcs','#037c65'],['Delivery date','6 March',done?'#037c65':orange]];
 const left=rect(0,49,306,551,white)+rule(0,96,306,edge)+t(19,79,'Fields',16,700,field)+rect(17,94,50,3,field)+t(90,79,'Source text',15,500,gray)+t(214,79,'History',15,500,gray)+
 fields.map(([name,val,c],i)=>{
   const y=122+77*i;
   return rect(19,y-11,9,9,c,2)+t(36,y,name,14,600,navy)+card(18,y+10,267,38,4,i===3?'#fcf6eb':white,i===3?'#d98f44':edge)+
    t(29,y+35,val,16,500,navy)+(i!==3||done?icon('check',257,y+19,'#288564',17):icon('alert',257,y+19,orange,17));
 }).join('')+rect(18,423,267,103,done?'#e8f5ed':'#fff4dd',5)+
 t(30,449,done?'Date confirmed for review':'Conflicting instruction',15,700,done?'#037c65':orange)+
 t(30,474,done?'6 March remains on the order.':'4 March appears in the email.',14,400,navy)+t(30,497,done?'Reply needs approval.':'6 March appears in the PDF.',14,400,navy)+
 icon('time',18,555,gray,16)+t(44,568,done?'Reviewer saved changes':'One field needs a decision',14,500,gray);
 const toolbar=rect(306,49,534,47,'#f8fafb')+path('M306 49v551',edge,1)+icon(done?'mail':'document',324,63,gray,18)+
 t(351,77,done?'Revised delivery.eml':'Order-0738.pdf',14,600,navy)+icon('down',500,65,gray,16)+t(570,78,'1  /  1',13,400,gray)+t(681,78,'−     95%    +',15,500,navy)+icon('magnify',805,64,gray,17);
 const colors=['#e3f0ff','#f3eaff','#dff7ec','#ffeabc'];
 const sheet=rect(336,120,478,449,'#b4bec8',1)+rect(334,118,478,449,'#fffefc',1)+
 t(362,160,'PURCHASE ORDER',23,700,'#111c25','start',.65)+t(784,158,'PRINT COPY   /   1',11,500,gray,'end',.75)+
 rule(362,178,421,navy)+t(362,206,'Receiving office',13,700,navy)+t(362,226,'Rotterdam, NL',14,400,ink)+
 t(588,207,'PO no.',13,500,gray)+take(675,207,95,'PO-0738',field,colors[0])+t(588,240,'Deliver by',13,500,gray)+take(675,240,95,'6 March',orange,colors[3])+
 rect(361,277,421,33,'#e7eaec')+t(370,298,'Item',13,600)+t(448,298,'Description',13,600)+t(690,298,'Qty',13,600)+t(745,298,'Unit',13,600)+
 t(370,336,'TW-70',14,500)+take(443,336,102,'Terry towel','#8631bd',colors[1])+take(684,336,42,'112','#037c65',colors[2])+t(745,336,'pcs',14,500)+
 rule(362,356,421,edge)+t(370,381,'Colour',13,400,gray)+t(448,381,'Ivory',14)+rule(362,400,421,edge)+t(363,431,'Dispatch instructions',14,700)+
 t(363,455,'Quote the order number on all delivery notes.',14,400,'#45515d')+
 rule(363,507,421,edge)+t(363,529,'Purchasing   /   Rev. 01',12,400,gray)+t(782,529,'Page 1',12,400,gray,'end');
 const email=card(330,119,484,247,2,white,edge)+t(350,155,'Revised delivery for PO-0738',20,600,navy)+
 t(350,189,'Purchasing team',15,600,ink)+t(788,189,'Today, 10:45',13,500,gray,'end')+rule(350,204,440,edge)+
 t(350,238,'Hello,',16,400,ink)+t(350,273,'Could we receive the towels on',16)+take(582,273,78,'4 March',orange,colors[3])+t(665,273,'instead?',16)+t(350,307,'Please let us know if that is possible.',16)+
 rect(350,327,158,25,'#e7edf3',3)+icon('document',358,332,field,14)+t(381,344,'Order-0738.pdf',13,500,field)+
 card(330,385,484,183,3,white,edge)+icon('mail',350,403,gray,19)+t(380,418,'Suggested reply',16,600,navy)+
 t(790,417,'DRAFT',12,700,orange,'end',.9)+rule(350,432,440,edge)+t(350,467,'Our order still shows 6 March. We’ll confirm',16,400,ink)+t(350,492,'whether an earlier delivery is possible.',16,400,ink)+
 t(350,545,'Awaiting the dispatch team’s decision',14,500,gray);
 return top+left+toolbar+(done?email:sheet);
}

// Integration editor with labelled input/output ports, a split branch and a run inspector.
export function integrations(done:boolean){
 const accent='#bf4c3f',green='#148157',gray='#686b74',border='#dfdfe5',off='#f8f8fa';
 const header=rect(0,0,840,600,'#fcfcfd')+rect(0,0,840,52,white)+rule(0,52,840,border)+
 icon('folder',15,18,gray,18)+t(42,33,'Operations',14,500,gray)+t(128,33,'/',15,400,gray)+t(145,33,'Sync order changes',16,600)+
 t(542,32,'Saved',14,400,gray)+rect(614,11,89,30,'#eff8f0',5)+circ(628,26,4,green)+t(640,31,'Active',14,600,green)+
 rect(716,10,108,32,'#2a2931',5)+t(770,31,'Publish',14,600,white,'middle')+
 `<defs><pattern id="grid" width="17" height="17" patternUnits="userSpaceOnUse">${circ(3,3,1,'#dbdbe0')}</pattern></defs>`+rect(0,53,840,340,'url(#grid)')+
 card(298,66,244,34,7,white,border)+rect(done?417:301,69,done?122:115,28,'#eeeeef',5)+t(358,89,'Editor',14,600,ink,'middle')+t(478,89,'Executions',14,600,ink,'middle');
 const mono=(x:number,y:number,label:string,c=ink)=>`<g font-family="Menlo,Consolas,monospace">${t(x,y,label,14,400,c)}</g>`;
 if(done){
  const panel=rect(0,109,840,491,white)+rule(0,109,840,border)+rect(0,110,216,490,off)+path('M216 110v490',border,1)+
   t(18,147,'Run history',18,600,ink)+icon('list',172,131,gray,20)+
   [['#4103','10:24:02','43 ms'],['#4102','10:12:59','3 min 11 s'],['#4101','09:56:10','390 ms'],['#4100','09:45:37','127 ms']].map(([id,time,duration],i)=>at(0,170+i*86,
     (i===0?rect(0,0,215,86,'#e1f1ec')+rect(0,0,4,86,green):'')+rule(0,0,215,border)+circ(23,23,4,green)+
      t(37,28,id,15,600,ink)+t(190,28,duration,14,400,gray,'end')+t(19,57,'6 Mar, '+time,15,400,gray))).join('')+
   t(18,565,'Load older runs',14,600,gray)+t(244,152,'Execution #4103',22,700,ink)+
   rect(679,127,134,33,'#e0f3ea',5)+icon('check',690,134,green,19)+t(716,148,'Succeeded',15,600,green)+
   t(245,187,'6 March at 10:24:02   /   43 ms',15,400,gray)+
   rect(245,210,568,46,'#f0f8f4',5,'#c9e6d5')+icon('check',259,222,green,20)+t(289,239,'Applied once',15,600,green)+t(401,239,'Revision 02 was written by run #4102.',15,500,ink)+
   icon('sync',245,282,'#7459ba',21)+t(276,299,'Keep existing',17,600,ink)+t(812,298,'1 item',14,500,gray,'end')+
   rect(245,319,568,172,'#282834',6)+mono(265,349,'{','#d4deed')+
   ['"order": "SO-1042",','"revision": 2,','"duplicate": true,','"writes": 0'].map((s,i)=>mono(291,375+i*26,s,i<2?'#85cbff':'#a0e4b5')).join('')+mono(265,478,'}','#d4deed')+
   t(245,530,'Skipped',18,600,'#4e3884')+t(245,563,'ERP still holds 112 pieces.',17,500,ink);
  return header+panel;
 }
 const node=(x:number,y:number,sym:string,c:string,label:string,note:string,active:boolean,split=false,entry=false,pending=false)=>{
  const highlight=pending?'#d38a23':active?green:'#adb0bb';
  return rect(x,y+2,70,70,'#20212b10',15)+rect(x,y,70,70,white,entry?28:15,highlight,active?2.3:1.5)+
   (!entry?circ(x,y+35,5,highlight)+circ(x,y+35,3,white):icon('bolt',x-20,y+27,'#e37c42',16))+
   circ(x+70,y+(split?20:35),5,highlight)+(split?circ(x+70,y+50,5,highlight):'')+
   (sym==='if'?path(`M${x+19} ${y+35}h10q7 0 7-8t7-8h8m-7-6 7 6-7 6M${x+29} ${y+35}q7 0 7 8t7 8h8m-7-6 7 6-7 6`,c,3.5):icon(sym,x+18,y+18,c,34))+
   t(x+35,y+93,label,14.5,600,'#22232b','middle')+t(x+35,y+111,note,12.5,400,gray,'middle')+
   (pending?icon('time',x+48,y+48,'#b76811',16):active?icon('check',x+49,y+49,green,15):'');
 };
 const wire=(d:string,active=true)=>path(d,active?green:'#c0c0cc',2);
 const graph=wire('M116 223H218')+wire('M288 223H392')+wire('M462 208C531 208 536 161 603 161',true)+wire('M462 238C529 238 539 313 603 313',false)+
 node(46,188,'shop','#297757','Store event','SO-1042',true,false,true)+node(218,188,'sync','#4261c6','Match order','Revision 02',true)+
 node(392,188,'if','#168b74','Seen before?','Order + revision',true,true)+node(603,126,'server','#db772c','Update ERP','112 pieces',true,false,false,true)+node(603,278,'list','#6753aa','Keep existing','Skip duplicate',false)+
 t(139,211,'1 item',12,500,green)+t(317,211,'1 item',12,500,green)+t(476,188,'No',13,600,gray)+t(477,265,'Yes',13,600,gray)+
 [0,1,2].map((i)=>card(784,105+i*43,35,35,6,white,border)+[t(802,129,'+',21,500,ink,'middle'),icon('magnify',793,157,gray,17),icon('time',793,201,gray,17)][i]).join('')+
 card(16,342,105,34,4,white,border)+t(68,364,'−   90%   +',15,500,gray,'middle');
 const inspect=rect(0,398,840,202,white)+rule(0,398,840,border)+t(20,425,'Execution #4102',16,700)+
 circ(184,420,4,accent)+t(194,425,'Waiting for approval',14,600,accent)+
 t(815,425,'10:12:59',13,400,gray,'end')+rule(0,442,840,border)+rect(0,443,247,157,off)+path('M247 443v157M545 443v157',border,1)+
 ['Store event','Match order','Seen before?','Update ERP'].map((v,i)=>(i===3?rect(6,550,234,34,'#e8e8ed',5):'')+icon(i===3?'time':'check',18,455+35*i,i===3?accent:green,17)+t(46,469+35*i,v,14,500)).join('')+
 t(265,469,'INPUT',12,700,gray,'start',.6)+mono(265,494,'{')+mono(282,516,'"order": "SO-1042",','#1f5b9c')+
 mono(282,538,'"revision": 2,','#1f5b9c')+mono(282,560,'"quantity": 112','#1f5b9c')+mono(265,582,'}')+
 t(564,469,'OUTPUT',12,700,gray,'start',.6)+t(564,502,'Quantity change',19,700,ink)+
 t(563,533,'96 pieces  →  112 pieces',15,400)+t(563,562,'+16 pieces · Review required.',14,500,gray);
 return header+graph+inspect;
}

export function data(detail:boolean){
 const steel='#263853',azure='#447bc1',gray='#667991',border='#dce3ed';
 const top=rect(0,0,840,600,'#f7f9fc')+rect(0,0,840,55,white)+
 Array.from({length:9},(_,i)=>circ(18+i%3*7,20+Math.floor(i/3)*7,2.45,azure)).join('')+
 t(50,33,'Operations',15,600,steel)+t(147,33,'/',15,400,gray)+t(164,33,'Dispatch report',15,600,steel)+
 rect(487,10,236,34,'#eff3f8',6)+icon('magnify',500,19,gray,16)+t(526,32,'Search reports',14,500,gray)+
 rect(738,10,86,34,azure,5)+t(780,32,'+   New',14,600,white,'middle')+rule(0,55,840,border)+
 heading(22,96,detail?'Four dispatch records':'European deliveries',25,steel)+
 card(539,69,153,36,6,white,border)+icon('time',550,78,azure,17)+t(577,92,'1–7 March',14,500,steel)+icon('down',665,79,gray,14)+
 card(703,69,117,36,6,white,border)+t(715,92,'All items',14,500,steel)+icon('down',792,79,gray,14)+
 ['Overview','Source rows','Returns'].map((s,i)=>t([23,130,253][i],137,s,15,600,i===Number(detail)?azure:gray)).join('')+
 rule(20,150,800,border)+rect(detail?130:22,149,detail?91:74,3,azure);
 const rows=[['D-510','Cotton towels','Germany',48,4,'#2e63ad'],['D-511','Bed sheets','France',36,0,'#5f97d9'],['D-512','Hand towels','Netherlands',24,2,'#81b6ec'],['D-513','Pillowcases','Italy',12,2,'#a8cff3']] as const;
 const totals=['Dispatched','Returns','Net pieces'].map((label,i)=>{const x=27+i*266;return t(x,200,label,15,500,gray)+t(x,239,[120,8,112][i],35,700,steel)+
   path(`M${x+115} 228${['l14 -10 14 4 13-12 14 5 14-10 14 3 14-12','l14-3 14 5 13-7 14 2 14-17 14 16 14-5','l14-12 14 7 13-10 14 4 14-12 14 3 14-16'][i]}`,[azure,'#bc805c','#3a9985'][i],2.4)
 }).join('');
 const bars=card(496,275,324,305,7,white,border)+t(515,308,'By destination',17,600,steel)+
 rows.map(([, ,name,q,r,c],i)=>{const y=352+i*58;return t(515,y,name,15,500,steel)+t(795,y,q-r,16,600,steel,'end')+rect(515,y+11,277,9,'#f1f3f7',3)+rect(515,y+11,(q-r)*6,9,c,3)}).join('');
 const shades:Record<string,string>={DEU:rows[0][5],FRA:rows[1][5],NLD:rows[2][5],ITA:rows[3][5]};
 const map=card(20,275,462,305,7,white,border)+t(37,308,'Net pieces by country',17,600,steel)+
 `<clipPath id="map">${rect(24,323,452,251)}</clipPath><g clip-path="url(#map)">`+
 at(12,213,path(geography.context,white,1.2,'#ecf0f6')+Object.entries(geography.markets).map(([id,g])=>path(g.d,white,1.5,shades[id]||'#e6ebf2')).join(''),.97)+'</g>'+
 rect(33,339,35,66,white,5,border)+rule(34,372,32,border)+t(50,363,'+',18,500,gray,'middle')+t(50,396,'−',18,500,gray,'middle')+
 path('M259 446l47-40',steel,1.2)+circ(259,446,4,'#223957')+rect(301,366,148,53,steel,5)+t(314,387,'Germany',14,600,white)+t(314,407,'44 net pieces',13,500,'#c9e2ff');
 const table=card(20,275,800,256,7,white,border)+rect(21,276,798,45,'#edf3fa',4)+
 ['Dispatch','Product','Country','Sent','Returned','Net'].map((s,i)=>t([43,176,391,582,694,783][i],305,s,14,600,gray,i>=3?'end':'start')).join('')+
 t(21,562,'4 of 4 rows   /   Sorted by net pieces',14,500,gray)+t(820,562,'Download CSV   ↓',14,600,azure,'end')+
 rows.map(([id,item,country,q,r],i)=>{const y=353+i*51;return rule(21,y-32,798,border)+t(44,y,id,16,600,azure)+t(176,y,item,16,500,steel)+t(391,y,country,15,500,steel)+t(582,y,q,17,400,steel,'end')+t(694,y,r,17,400,steel,'end')+t(783,y,q-r,17,600,steel,'end')}).join('');
 return top+totals+(detail?table:map+bars);
}
