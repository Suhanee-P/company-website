import {ink,muted,white,line,green,mint,blue,ice,brown,peach,rect,card,circ,path,rule,text,heading,cap,frame,icon,pill,mark,tag,photo,avatar} from './common';

export function buyers(detail:boolean){
 const top=heading(94,109,'Buyer research')+pill(610,84,204,'Illustrative accounts',blue,ice,false);
 if(detail){
  const lines=[['Range evidence','White hotel sheets in the range'],['Unconfirmed','Who approves the wash test?'],['Before contact','Check for an existing distributor']];
  return frame('Trade research','Account notes',top+card(94,141,720,433)+rect(119,166,58,58,ice,15)+icon('shop',133,179,blue,30)+heading(192,189,'Account NL-04',23)+tag(192,216,'Netherlands   /   Hospitality wholesale')+pill(618,179,167,'Check route',brown,peach)+
  lines.map(([a,b],i)=>rule(120,249+i*60,665)+text(120,286+i*60,a,16,500,muted)+text(320,286+i*60,b,17,600)).join('')+
  rect(119,435,670,110,'#ecf5f0',11)+cap(140,463,'Question to prepare',green)+text(139,495,'Which wash programme and finished dimensions',20,500)+text(139,521,'would your laundry use to accept one test sheet?',20,500),'#276c56',4);
 }
 const list=[['NL','NL-04','Hotel sheets','Wholesaler','Check route'],['DK','DK-03','Contract linen','Distributor','Check size'],['NL','NL-08','Printed covers','Online shop','Exclude']];
 const table=card(94,141,720,433)+text(119,180,'White cotton sheets',22,700)+tag(120,207,'Two markets   /   Three profiles')+card(639,163,148,42,8)+text(655,190,'All markets',16,600)+icon('down',755,175,muted,19)+
 rect(95,232,718,48,'#edf3f0')+['Account','Range','Channel','Decision'].map((v,i)=>text([120,287,468,654][i],262,v,15,600,muted)).join('')+
 list.map(([iso,code,category,channel,status],i)=>{
  const y=322+i*76;return rect(119,y-23,39,36,iso==='DK'?peach:ice,9)+text(138,y,iso,14,700,iso==='DK'?brown:blue,'middle')+text(169,y,code,16,600)+text(287,y,category,16,500)+text(468,y,channel,16,500)+pill(639,y-20,149,status,i===2?muted:i===1?blue:brown,i===2?'#edf0ef':i===1?ice:peach)+rule(119,y+32,666)
 }).join('')+circ(129,542,5,brown)+text(147,548,'Buyer interest has not been confirmed.',16,500,muted);
 return frame('Trade research','Account list',top+table,'#276c56',4);
}

export function suppliers(detail:boolean){
 const top=heading(94,109,'Supplier comparison')+pill(627,85,185,'Sample review',blue,ice);
 if(detail){
  const checks=[['Finished dimensions','Supplier statement','70 × 140 cm'],['Fabric weight','Supplier statement','500 g/m²'],['Wash performance','Test report','Missing'],['Sample reference','Matching lot ID','Pending']];
  const box=card(94,141,720,433)+text(119,181,'Mill A   /   Bath towel',22,700)+tag(119,211,'Evidence required for this exact item')+pill(609,171,177,'2 open checks',brown,peach)+
    checks.map(([item,source,status],i)=>{
      const y=274+i*59;return rule(116,y-34,674)+text(117,y,item,17,600)+tag(357,y,source)+text(770,y,status,17,600,i<2?ink:brown,'end')
    }).join('')+rect(115,482,678,66,'#fff1e5',9)+icon('flag',134,502,brown)+text(171,521,'Obtain a matching sample and wash report before approval.',17,500,brown);
  return frame('India sourcing','Evidence',top+box,'#8a5130',5);
 }
 const rows=[['Dimensions','70 × 140 cm','70 × 140 cm','70 × 140 cm'],['Weight','500 g/m²','500 g/m²','450 g/m²'],['Minimum batch','Up to 1,000','800 pcs','600 pcs'],['Wash report','Same item','Pending','Other item']];
 const content=card(94,141,720,433)+heading(119,181,'White bath towel',23)+tag(119,209,'Two illustrative mill responses')+rect(95,233,718,48,'#eff1ec')+
 ['Requirement','Target','Mill A','Mill B'].map((v,i)=>text([117,316,489,648][i],263,v,16,600,muted)).join('')+
 rows.map((row,i)=>{const y=316+i*55;return rule(116,y+20,675)+row.map((v,j)=>{const alert=(i===1&&j===3)||(i===3&&j>1);return (alert?rect([117,316,489,648][j]-6,y-21,112,30,peach,6):'')+text([117,316,489,648][j],y,v,16,j===0||alert?600:400,alert?brown:ink)}).join('')}).join('')+
 tag(117,548,'Next action')+text(316,548,'Request a sample',17,600,green)+text(649,548,'Hold',17,600,brown);
 return frame('India sourcing','Specifications',top+content,'#8a5130',5);
}

export function orders(detail:boolean,image:string){
 const top=heading(94,109,'Sample board')+pill(630,84,183,'3 active samples',green,mint);
 if(detail){
  const history=[['1 Mar','Sent to buyer'],['4 Mar','Delivery confirmed'],['6 Mar','Wash test requested'],['8 Mar','Awaiting review']];
  const inside=card(94,141,720,433)+photo('packed',image,116,166,285,183)+text(117,392,'Sheet   /   S-027',23,700)+tag(117,421,'Revision 02   •   Ivory')+
  pill(117,453,185,'Awaiting review',brown,peach)+path('M429 171v322',line,1.3)+text(454,192,'Approval history',20,700)+
  history.map(([date,label],i)=>{const y=238+i*58;return (i<3?path(`M463 ${y}v58`,line,2):'')+(i<3?mark(463,y):circ(463,y,8,brown))+tag(484,y+6,date)+text(550,y+6,label,16,500)}).join('')+
  rect(115,505,676,49,'#eaf2ed',9)+text(133,536,'M. Shah  ·  Confirm the buyer’s wash result on 8 March.',17,600,green);
  return frame('Export desk','Sample S-027',top+inside,green,1);
 }
 const items=[['Ready to send','S-029','Hand towel','Check the label','9 Mar','MF'],['In transit','S-028','Duvet cover','Confirm receipt','8 Mar','PV'],['Buyer review','S-027','Sheet','Ask for wash test','8 Mar','MS']];
 const board=items.map(([name,code,item,action,date,initial],i)=>{
  const x=94+i*245,c=[green,blue,brown][i],bg=[mint,ice,peach][i];
  return rect(x,143,229,419,'#e9eeeb',13)+circ(x+19,175,5,c)+text(x+34,181,name,17,600)+text(x+202,181,'1',15,600,muted,'middle')+card(x+10,206,209,314,11)+
  (i===2?photo('box',image,x+20,217,189,107,8):rect(x+20,217,189,107,bg,8)+icon(i===1?'track':'box',x+89,244,c,52))+
  tag(x+24,357,code)+text(x+24,387,item,20,700)+text(x+24,420,action,16,400,muted)+rule(x+24,440,178)+avatar(x+45,479,initial,bg,c,17)+icon('time',x+117,469,muted,18)+text(x+144,485,date,15,500)
 }).join('');
 return frame('Export desk','Pipeline',top+board,green,1);
}

export function documents(detail:boolean){
 const top=heading(94,109,'Lot evidence')+pill(609,85,205,'One missing link',brown,peach);
 const entries=[['Cotton yarn','Batch Y-809','Invoice linked'],['Weaving','Roll W-044','Lot recorded'],['Finishing','Batch F-102','Link missing'],['Packing','Lot PK-82','List received']];
 const list=entries.map(([name,id],i)=>{const y=180+102*i;return(i<3?path(`M123 ${y+12}v90`,i===1?'#d59460':line,2.8,'none',i===1?'5 6':''):'')+
  (i===2?circ(123,y+12,13,peach)+icon('alert',114,y+3,brown,18):mark(123,y+12))+
  rect(148,y-26,264,85,i===2?'#fff3ea':white,11,i===2?'#dda574':line)+text(165,y+1,name,18,700)+tag(165,y+30,id)+(i===2?icon('flag',367,y-2,brown):icon('document',368,y-2,muted))}).join('');
 const side=detail?card(434,154,379,390)+icon('mail',458,183,blue)+text(492,202,'Question for the mill',20,700)+rule(458,227,330)+cap(458,264,'Needed record')+
 text(458,297,'Roll-to-batch register',20,600)+text(458,342,'Which record ties roll W-044',18)+text(458,369,'to finishing batch F-102?',18)+text(458,407,'Please include the lot IDs,',18)+text(458,434,'units and processing date.',18)+pill(459,479,186,'Draft for review',blue,ice):
 card(434,154,379,390)+icon('folder',457,182,green)+text(492,202,'Lot PK-82',21,700)+rule(458,227,330)+entries.map(([a,,state],i)=>{const y=267+i*51;return text(458,y,a,16,500,muted)+text(788,y,state,16,600,i===2?brown:ink,'end')}).join('')+
 rect(457,455,333,64,peach,9)+text(473,481,'Check W-044 against F-102',17,600,brown)+text(473,505,'before adviser review.',16,400,brown);
 return frame('Trade records','Trace a lot',top+list+side,'#235965',5);
}
