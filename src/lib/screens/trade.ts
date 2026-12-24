import {white,rect,circ,path,rule,text as t,icon,at,avatar} from './common';
const ink='#243246',edge='#d5dadd',teal='#007978',purple='#704761',muted='#5a6672',rust='#98470d';

export function documents(detail:boolean){
 if(detail)return draft();
 const shell=rect(0,0,840,600,white)+rect(0,0,840,52,purple)+
  icon('grid',16,16,white,20)+t(48,33,'Inventory',19,600,white)+
  ['Overview','Operations','Products','Reporting'].map((s,i)=>t([167,261,368,468][i],32,s,15,500,white)).join('')+
  icon('time',665,15,white,22)+avatar(721,26,'RS','#f8d09f',purple,16)+t(749,32,'R. Shah',15,500,white)+
  t(16,81,'Lots   /   PK-82',16,500,teal)+t(16,116,'Traceability report',24,600,ink)+
  rect(465,73,354,38,white,4,edge)+icon('magnify',474,83,muted,17)+rect(500,79,35,26,teal,3)+icon('box',508,83,white,17)+
  rect(535,79,91,26,'#ededef')+t(546,97,'PK-82',14,500,ink)+t(609,97,'×',16,500,muted)+t(638,97,'Search…',14,400,muted)+icon('down',795,84,muted,16)+
  rect(16,139,110,35,purple,3)+t(71,162,'Expand all',15,500,white,'middle')+t(146,162,'Print',15,600,teal)+t(209,162,'Actions',15,600,teal)+icon('down',268,149,teal,14)+
  t(686,162,'1 – 4 / 4',15,400,ink)+rect(751,139,68,35,'#eaecee',3)+t(768,162,'‹',21,500,muted,'middle')+t(801,162,'›',21,500,muted,'middle');
 const x=[21,271,384,492,609,694];
 const table=rect(0,190,840,44,'#f0f2f3')+rule(0,190,840,edge)+
 ['Reference','Date','Product','Lot / Batch','Qty','Evidence'].map((s,i)=>t(x[i],218,s,15,600,ink)).join('')+
 path('M33 260v52h27v50h27v50h16','#a6adb2',1.4,'none','2 3')+
 [['Packing list','8 Mar','Sheets','PK-82','48 pcs','Received'],['Finishing','6 Mar','Percale','F-102','120 m','Received'],['Weaving','4 Mar','Greige','W-044','124 m','Link missing'],['Yarn issue','2 Mar','Cotton','Y-809','48 kg','Received']].map(([ref,date,product,lot,qty,status],i)=>{
    const y=234+50*i,start=24+27*i,gap=i===2;
    return (gap?rect(0,y,840,50,'#fff2e5c9'):'')+rule(0,y,840,edge)+
     (i<3?icon('down',start,y+16,gap?rust:ink,16):circ(start+8,y+25,3,muted))+
     icon(i===0?'document':'box',start+25,y+15,teal,20)+t(start+52,y+31,ref,15,600,teal)+
     [date,product,lot,qty].map((v,j)=>t(x[j+1],y+31,v,15,j===2?600:500,j===2?teal:ink)).join('')+
     icon(gap?'alert':'check',691,y+16,gap?rust:teal,17)+t(715,y+31,status,14,600,gap?rust:teal);
 }).join('')+rule(0,434,840,edge);
 const warning=rect(0,460,840,140,'#f5f6f7')+rect(19,478,800,94,white,3,edge)+rect(19,478,5,94,'#df8c34')+
 icon('alert',43,498,rust,21)+t(77,516,'Unverified link     W-044  →  F-102',17,600,ink)+
 t(44,548,'The finishing record does not identify the input roll.',16,400,muted)+
 rect(628,504,168,42,purple,4)+t(712,531,'Draft a question',15,600,white,'middle');
 return shell+table+warning;
}

function draft(){
 const bg='#f0f4f9',blue='#1652b8',light='#d9e7fb',grey='#4a586d';
 const mail=rect(0,0,840,600,bg)+icon('mail',20,19,blue,28)+t(59,41,'Mail',21,500,ink)+
 rect(190,10,524,47,'#e1e9f5',26)+icon('magnify',207,23,grey,21)+t(246,40,'Search messages',16,400,grey)+
 avatar(799,33,'RS','#9860a8',white,18)+
 rect(13,80,145,53,'#bee4fb',15)+path('M32 112l-1 5 5-1 13-13-4-4zM42 102l4 4',ink,1.6)+t(64,112,'Compose',15,600,ink)+
 ['Inbox','Starred','Snoozed','Sent','Drafts','Archive'].map((s,i)=>at(0,151+i*41,(i===4?rect(-20,-2,196,37,light,19):'')+
  icon(['inbox','flag','time','arrow','document','box'][i],22,7,grey,19)+t(57,22,s,15,i===4?700:500,ink)+(i===4?t(150,22,1,14,600,ink):''))).join('')+
 rect(189,75,632,509,white,12,'#d5ddea')+rect(190,75,630,46,'#e2edff',10)+rect(190,107,630,14,'#e2edff')+
 t(208,104,'New message',15,600,ink)+t(681,104,'Draft saved',13,500,grey)+path('M790 92l11 11m-11 0 11-11',ink,1.5)+
 t(211,154,'To',15,500,grey)+rect(247,132,184,33,white,18,'#ccd4df')+avatar(265,149,'M',purple,white,12)+t(284,154,'Mill records team',14,500,ink)+
 t(748,154,'Cc    Bcc',14,500,grey)+rule(208,174,591,edge)+
 t(211,204,'Roll reference for finishing batch F-102',17,600,ink)+rule(208,222,591,edge);
 const letter=['Hello,','','The packing list for PK-82 refers to finishing batch F-102.','We have a weaving note for W-044, but the input roll is blank','on the finishing record.','','Was W-044 used for F-102? Please share the register entry','showing the roll ID, date and length used in metres.','','Thank you,','R. Shah'].map((line,i)=>line?t(212,256+22*i,line,16.5,400,ink):'').join('');
 const tools=rect(211,521,114,43,blue,22)+t(246,549,'Send',16,600,white)+path('M289 523v39','#ffffff60',1)+icon('down',296,535,white,15)+
 t(347,550,'Aa',19,500,ink)+rule(347,553,21,ink)+path('M393 541l10-10c8-8 14 1 8 7l-14 14c-6 6-13 0-8-6l12-12m5 4-9 9',grey,2)+
 icon('time',438,532,grey,21)+icon('box',489,532,grey,21)+[0,6,12].map(d=>circ(551,537+d,1.8,grey)).join('')+
 path('M774 536h18m-14-4h10m-12 8 1 14h12l1-14',grey,1.8);
 return mail+letter+tools;
}
