import {ink,muted,white,line,green,mint,blue,ice,brown,peach,rect,card,circ,path,rule,text,heading,cap,frame,icon,pill,mark,button,tag,photo,avatar,logo,at} from './common';

export function portal(staff:boolean,image:string){
 if(staff){
  const tasks=['Request received','Assigned to sample desk','Check fabric availability','Confirm dispatch'];
  return frame('Sample desk','Request SR-018',heading(94,108,'Sample request SR-018')+pill(672,84,140,'In review',blue,ice)+
    card(94,143,720,162)+photo('swatches',image,113,163,136,121)+text(273,196,'Cotton percale',23,700)+
    tag(273,228,'Ivory   /   240 × 280 cm')+tag(273,260,'Request for one sample')+avatar(651,226,'MS',peach,brown,20)+tag(689,220,'Assigned to')+text(689,243,'M. Shah',17,600)+
    card(94,326,720,245)+text(117,364,'Request progress',20,700)+
    tasks.map((s,i)=>{const y=395+i*44;return (i<3?path(`M129 ${y+6}v38`,i<1?green:line,2):'')+(i<2?mark(129,y):circ(129,y,10,i===2?blue:line)+circ(129,y,5,white))+text(155,y+6,s,17,i===2?700:400,i===2?blue:ink)+text(782,y+6,['09:24','09:28','Up next','Waiting'][i],15,500,muted,'end')}).join(''),green,1);
 }
 return rect(0,0,840,600,'#f9f7f0')+rect(0,0,840,78,white)+rule(0,78,840)+logo(28,23,'#27453e')+
 text(73,48,'Sample room',22,700)+text(385,46,'Collection',17,600)+text(508,46,'Requests',17,500,muted)+text(624,46,'Help',17,500,muted)+avatar(787,40,'NK',peach,brown,21)+
 icon('left',28,102,muted,18)+tag(57,117,'Collection    /    Bed linen')+photo('fabric',image,29,145,377,419,15)+
 cap(444,166,'Bedding   /   01')+heading(443,215,'Cotton percale',34)+text(444,247,'Choose a finish for your sample.',17,400,muted)+
 rule(444,272,360)+text(444,304,'Colour',16,700)+text(514,304,'Ivory',16,400,muted)+
 ['#efe9dc','#b6bfae','#95979e','#a37b63'].map((color,i)=>circ(467+i*54,345,22,i===0?'#285b49':'none')+circ(467+i*54,345,20,white)+circ(467+i*54,345,17,color)).join('')+
 text(444,407,'Finished size',16,700)+card(444,424,356,55,8)+text(462,458,'240 × 280 cm',18,500)+icon('down',756,441)+
 rect(444,505,356,57,'#24483e',10)+text(469,541,'Request a sample',18,600,white)+icon('arrow',751,521,white,24);
}

export function cloud(recovered:boolean){
 const bg='#192633',border='#334657',fog='#aec2d5',light='#edf6ff',ok='#70dfba',warn='#ffb381';
 const c=recovered?ok:warn;
 const head=heading(94,111,'Release monitor',29,light)+pill(649,84,163,recovered?'Checks passed':'Import failed',c,recovered?'#173e3c':'#47312b');
 const health=card(94,142,720,170,15,bg,border)+icon('server',116,164,fog,21)+text(150,182,'Inventory import',18,600,light)+
 text(789,182,recovered?'v1.8.2   /   Restored':'v1.8.3   /   Test',16,600,c,'end')+
 Array.from({length:54},(_,i)=>{
   const v=i+(recovered?14:0);
   const base=v>=46&&v<54?warn:ok;
   return rect(117+i*12.5,209,8,44,i===53?c:base,2);
 }).join('')+
 tag(117,284,recovered?'10:20':'10:06',fog)+text(451,284,'One check per minute',15,400,fog,'middle')+text(786,284,recovered?'11:13':'10:59',15,400,fog,'end');
 const events=recovered?[['11:00','Previous version restored'],['11:02','Import completed'],['11:13','Records reconciled']]:[['10:47','New version deployed'],['10:52','First missed import'],['10:59','Support alerted']];
 const log=card(94,333,457,237,15,bg,border)+text(117,372,'Event log',19,600,light)+events.map(([time,label],i)=>rule(117,393+i*54,410,border)+text(117,427+i*54,time,15,500,fog)+circ(183,421+i*54,4,i===0?ok:c)+text(201,427+i*54,label,17,500,light)).join('');
 const next=card(569,333,245,237,15,bg,border)+icon(recovered?'check':'time',591,351,c,23)+text(627,371,recovered?'Recovered':'Recovery',18,600,light)+
 tag(591,416,'Last good version',fog)+heading(591,455,'v1.8.2',29,light)+rect(590,494,202,49,recovered?'#20423d':'#fcb078',8)+text(691,524,recovered?'View checks':'Review rollback',16,600,recovered?ok:'#212934','middle');
 return frame('Cloud operations','Test environment',head+health+log+next,'#387c70',0,true);
}

export function mobile(synced:boolean,image:string){
 const back=`<defs><linearGradient id="mint" x2="1" y2="1"><stop stop-color="#ebf1e9"/><stop offset="1" stop-color="#b9ccbf"/></linearGradient><pattern width="18" height="18" id="paper" patternUnits="userSpaceOnUse">${circ(4,4,1.1,'#b0c6b856')}</pattern></defs>`+rect(0,0,840,600,'url(#mint)')+rect(0,0,840,600,'url(#paper)');
 const phone=rect(2,9,284,551,'#1a302531',44)+rect(0,0,284,551,'#0f1816',43,'#50645a',3)+rect(8,8,268,535,'#f9faf8',36)+
 text(30,35,synced?'10:15':'10:12',14,700)+rect(105,17,75,22,'#101715',11)+icon('bars',209,18,ink,19)+rect(234,24,19,10,ink,2)+rect(252,27,3,4,ink,1)+
 icon('left',23,61,ink,23)+text(58,79,'Receive stock',20,700)+
 photo('camera',image,21,105,242,216,15)+path('M44 196v-15h17m162 0h17v15m0 59v15h-17m-162 0H44v-15',white,3)+path('M46 226h192','#7fffd7',2)+
 pill(32,116,107,synced?'Online':'Offline',synced?green:brown,synced?mint:peach)+
 tag(25,355,'Last scan')+heading(24,385,'CTN-030',23)+rect(217,350,41,41,mint,11)+icon('check',226,359,green,23)+
 rule(26,405,230)+icon(synced?'cloud':'time',25,422,synced?green:brown,21)+text(54,439,synced?'3 records synced':'3 saved on device',16,600,synced?green:brown)+button(23,465,238,'Scan next carton','#194c3b')+rect(92,525,101,5,ink,3);
 const desk=rect(400,107,390,397,'#12302216',23)+card(399,100,390,395,23)+rect(423,126,43,43,mint,12)+icon('box',433,136,green,23)+
 text(478,143,'Stock register',20,700)+tag(478,165,'Receiving bay 04')+rule(423,190,341)+
 ['CTN-028','CTN-029','CTN-030'].map((label,i)=>icon('scan',423,214+i*64,muted)+text(459,232+i*64,label,17,600)+pill(643,210+i*64,120,synced?'Synced':'Waiting',synced?green:brown,synced?mint:peach)).join('')+
 rule(424,400,340)+text(424,443,synced?'3 of 3 received':'0 of 3 received',19,600)+text(759,443,synced?'10:15':'10:12',15,400,muted,'end')+rect(424,462,338,7,synced?green:line,4);
 return back+path('M337 302h65',synced?green:'#849d89',2,'none','4 7')+at(55,24,phone)+desk+circ(372,302,23,synced?green:white)+icon(synced?'check':'sync',361,291,synced?white:muted);
}
