import {white,rect,circ,path,rule,text as t,icon,at,photo,mark} from './common';

const ink='#111927',blue='#144fe1',gray='#626d81',green='#056f4d',mint='#d6f8e4';
function handset(x:number,y:number,id:string,body:string,night:boolean,online:boolean){
 const fg=night?white:ink;
 const battery=rect(224,11,17,8,'none',2,fg)+rect(225.5,12.5,11,5,fg,1)+rect(242,13,1.5,4,fg,1);
 const chrome=t(17,20,online?'10:47':'10:43',12,700,fg)+
  (online?icon('bars',198,6,fg,17):path('M201 19l11-10v10Z',fg,1)+path('M197 7l19 15',fg,1.6))+
  battery+circ(130,16,6,'#0c0e13')+circ(130,16,3,'#242934')+circ(129,15,1,'#4c5666')+rect(88,504,84,4,fg,2);
 return at(x,y,rect(-11,84,4,64,'#25272d',2)+rect(267,148,4,46,'#161823',2)+
    rect(-8,-8,276,534,'#090a10',32,'#868a93',2.5)+rect(-5,-5,270,528,'#070708',30,'#292b30')+
    `<clipPath id="${id}">${rect(0,0,260,518,white,25)}</clipPath><g clip-path="url(#${id})">${body}${chrome}</g>`);
}
export function mobile(online:boolean,image:string){
 const stage=`<defs><linearGradient id="floor" x1="10%" x2="90%" y2="100%"><stop stop-color="#7badff"/><stop offset=".61" stop-color="#3560df"/><stop offset="1" stop-color="#1630a1"/></linearGradient><filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>`+
  rect(0,0,840,600,'url(#floor)')+path('M0 550L840 80V600H0Z','none',0,'#111e9024')+
  `<g filter="url(#shadow)">${rect(109,56,278,533,'#09144496',35)}${rect(460,80,278,528,'#09144491',35)}</g>`;
 const badge=online?mint:'#ffedae',tone=online?green:'#884609';
 const camera=rect(0,0,260,518,'#101318')+
    icon('left',13,45,white,23)+t(50,63,'Scan carton',18,600,white)+icon('bolt',221,46,white,21)+
    photo('barcode',image,0,83,260,256,0)+
    path('M0 83H260V172H0ZM0 172H31V279H0ZM229 172H260V279H229ZM0 279H260V339H0Z','none',0,'#10131965')+
    path('M32 193v-21h22M206 172h22v21M32 258v21h22M206 279h22v-21',white,3)+
    path('M40 225h180','#ff3d4b',2)+rect(50,297,160,27,'#090b10bf',15)+t(130,315,'Centre the barcode',13,500,white,'middle')+
    t(17,368,'Last scanned',13,500,'#bbc4cf')+rect(167,351,78,24,badge,13)+circ(180,363,3,tone)+t(191,368,'Offline',13,600,tone)+
    icon('box',17,385,'#82a9ff',21)+t(47,402,'CTN-030',19,600,white)+icon('check',221,383,'#85ebbd',23)+
    t(17,427,'3 saved on device',15,500,'#c5cddc')+
    rect(15,446,230,40,'#374254',21)+t(130,471,'View receipt',15,600,white,'middle');
 const history=rect(0,0,260,518,'#111a29')+icon('left',13,45,white,23)+t(49,63,'Sync history',18,600,white)+icon('sync',222,47,white,18)+
  circ(130,136,39,'#1d443d')+circ(130,136,26,'#48d8a5')+icon('check',114,120,ink,32)+
  t(130,207,'3 of 3 received',22,700,white,'middle')+t(130,233,'WH/IN/00027',15,500,'#aebedb','middle')+
  path('M24 276v109','#40516f',2)+
  [['10:43','Saved on this device'],['10:46','Connection restored'],['10:47','Receipt confirmed']].map(([time,state],i)=>
    circ(24,279+51*i,5,i===2?'#48d8a5':'#adc1db')+t(39,284+51*i,time,13,500,'#adbfdd')+t(86,284+51*i,state,13.5,500,white)).join('')+
  rule(15,405,230,'#3d4e69')+t(17,430,'Last item',14,400,'#adbfdd')+t(242,430,'CTN-030',15,700,white,'end')+
  rect(15,449,230,40,'#33425f',20)+t(130,474,'View receipt',15,600,white,'middle');
 const lines=['028','029','030'].map((id,i)=>{
    const y=178+74*i;
    return icon('box',16,y+15,gray,19)+t(43,y+21,'CTN-'+id,15.5,600,ink)+t(43,y+43,'A-03   /   Bin '+(4+i),12.5,500,gray)+
     (online?t(180,y+30,'1 unit',14,500,gray)+mark(231,y+25,green):
      rect(155,y+8,90,34,white,7,'#cbd0da')+t(169,y+31,'−',19,500,blue,'middle')+t(200,y+30,1,16,700,ink,'middle')+t(231,y+31,'+',19,500,blue,'middle'))+
     rule(15,y+62,229,'#dde0e6');
 }).join('');
 const entries=rect(0,0,260,518,white)+icon('left',13,45,ink,22)+t(47,62,'Receipts',18,600,ink)+
   [0,6,12].map(d=>circ(236,49+d,1.55,ink)).join('')+t(15,105,'WH/IN/00027',23,700,ink)+
   rect(15,122,230,34,badge,6)+icon(online?'check':'sync',25,130,tone,18)+t(54,144,online?'Synced at 10:47':'Waiting for a connection',13.5,600,tone)+lines+
   t(16,422,online?'Received':'Total scanned',14,500,gray)+t(244,422,'3 cartons',15,600,ink,'end')+
   rect(15,446,230,40,online?green:blue,21)+t(130,471,online?'Done':'Save for sync',15,600,white,'middle');
 return stage+handset(111,29,'scan',online?history:camera,true,online)+handset(468,51,'receipt',entries,false,online);
}
