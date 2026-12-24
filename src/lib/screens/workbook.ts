import {white,rect,path,rule,text as t,icon,at,avatar} from './common';

const green='#147344',ink='#222628',muted='#515659',edge='#cdced0',pale='#f3f4f5';
const comparison=[
 ['Technical comparison   /   Cotton bath towel   /   RFQ 17'],
 ['Field','Requested','Mill A','Mill B','Review'],
 ['Composition','100% cotton','100% cotton','100% cotton','Both match'],
 ['Size (cm)','70 × 140','70 × 140','70 × 140','Both match'],
 ['Weight (g/m²)','500','500','450','B below spec'],
 ['Nominal mass (g)','490','490','441','Calculated'],
 ['Colour','White','White','White','Both match'],
 ['Min. batch (pcs)','≤ 1,000','800','1,500','B above limit'],
 ['Sample lead time','≤ 14 days','12 days','10 days','Both match'],
 ['Test report','Same item','Pending','Other style','Open'],
 ['Decision','','Verify sample','Hold',''],
 [''],['']
];
const records=[
 ['Verification register   /   Mill A   /   RFQ 17'],
 ['Record','Reference','Owner','Status','Check'],
 ['Product data sheet','TW-70-500','Mill A','Received','Stated only'],
 ['Fibre declaration','TW-70-500','Mill A','Received','Cotton'],
 ['Finished sample','S-017','Mill A','Requested','70 × 140 cm'],
 ['Fabric weight test','S-017','Testing lab','Missing','500 g/m²'],
 ['Wash test','S-017','Testing lab','Missing','After wash'],
 ['Sample decision','S-017','Buyer','On hold','Await tests'],
 [''],['Next step   /   Match both test reports to the finished sample before approval.'],
 [''],[''],['']
];
function ribbon(){
 const nav=rect(0,0,840,600,white)+rect(0,0,840,37,green)+icon('grid',13,10,white,17)+
   path('M53 25V10h12l4 4v11ZM57 11v5h7v-5m-8 14v-6h10v6M89 13l-5 4 5 4m-5-4c18-6 16 8 13 9',white,1.45)+
   t(419,24,'Towel sourcing.xlsx',15,500,white,'middle')+icon('magnify',720,10,white,17)+avatar(805,18,'AP','#e7f3e8',green,13)+
   rect(0,37,840,37,pale)+['File','Home','Insert','Page layout','Formulas','Data','Review','View'].map((s,i)=>t([19,78,154,230,352,454,524,612][i],61,s,14.5,i===1?700:400,i===1?green:ink)).join('')+
   rect(74,70,51,3,green)+rect(734,42,89,27,green,3)+t(779,60,'Share',14,600,white,'middle')+
   rect(0,74,840,68,'#fbfbfb')+rule(0,141,840,edge)+
   rect(14,91,23,26,'#ffd979',2,'#997640')+rect(20,87,11,7,'#c9cdd4',1,muted)+rect(25,101,16,20,white,1,muted)+t(52,111,'Paste',14,400,ink)+icon('down',90,100,muted,14);
 const align=[0,1,2].map(k=>at(436+k*32,91,[17,11,17,13].map((w,j)=>rule(k===0?0:k===1?(17-w)/2:17-w,5*j,w,ink)).join(''))).join('');
 return nav+[112,415,564,702].map(x=>path(`M${x} 81v51`,edge,1)).join('')+
   rect(126,81,157,24,white,2,edge)+t(132,98,'Calibri',14,400,ink)+icon('down',263,87,ink,13)+
   rect(288,81,55,24,white,2,edge)+t(295,98,11,14,400,ink)+icon('down',325,87,ink,13)+t(355,98,'A',18,600,ink)+t(385,98,'A',14,600,ink)+
   t(135,128,'B',17,700,ink)+t(164,128,'I',17,400,ink)+t(188,128,'U',17,400,ink)+rule(187,130,13,ink)+icon('grid',231,113,ink,17)+
   rect(283,126,21,5,'#ffdb37')+path('M287 118l7-7 7 7-7 6zM288 111l6 5',muted)+t(343,125,'A',16,500,ink)+rect(340,127,18,4,'#e21e27')+
   align+t(489,129,'Alignment',12,400,muted,'middle')+
   rect(578,81,110,24,white,2,edge)+t(585,98,'General',14,400,ink)+icon('down',667,87,ink,13)+t(587,128,'%      ,    .00',16,500,ink)+
   icon('grid',718,85,green,23)+icon('grid',769,85,'#2069a4',23)+t(721,128,'Cell styles',13,400,ink)+icon('down',790,116,muted,14);
}
export function suppliers(evidence:boolean){
 const activeRow=evidence?6:5,data=evidence?records:comparison;
 const formula=rect(0,142,840,38,pale)+rect(6,146,102,29,white,2,edge)+t(16,166,'D'+activeRow,15,500,ink)+icon('down',85,154,muted,14)+
  path('M128 155l11 11m0-11-11 11','#a64a44',1.8)+icon('check',154,151,green,19)+`<g font-style="italic" font-family="Georgia,serif">${t(191,166,'fx',19,600,muted)}</g>`+
  rect(225,146,613,29,white,2,edge)+t(236,166,data[activeRow-1][3],15,400,ink);
 const widths=[198,153,149,150,154],starts=[36,234,387,536,686];
 const top=rect(0,180,840,25,pale)+path('M15 201L30 186v15Z','none',0,'#a6a9ac')+
  widths.map((w,i)=>rect(starts[i],180,w,25,i===3?'#d7ecdc':pale,0,edge)+t(starts[i]+w/2,198,'ABCDE'[i],14,500,i===3?green:muted,'middle')).join('');
 const table=data.map((row,i)=>{
   const y=205+27*i,isActive=activeRow===i+1;
   const num=rect(0,y,36,27,isActive?'#d7ecdc':pale,0,edge)+t(18,y+19,i+1,14,400,muted,'middle');
   if(i===0||row.length===1&&row[0])return num+rect(36,y,804,27,i===0?'#214e48':'#e7f5eb')+t(44,y+19,row[0],i===0?15:14,600,i===0?white:green);
   const cells=widths.map((w,j)=>{
      const value=row[j]||'',numeric=/^[0-9,]+$/.test(value);
      const flag=evidence?['Missing','On hold'].includes(value):(j===3&&[4,7,10].includes(i));
      const good=evidence?value==='Received':(j===2&&[4,7].includes(i)||value==='Both match');
      const bg=i===1?'#d1e5e2':good?'#dcf2da':flag?'#ffe2d4':j===0&&value?'#f0f6f5':white;
      return rect(starts[j],y,w,27,bg,0,edge,.85)+
       t(starts[j]+(numeric?w-10:8),y+19,value,15,i===1||i===10||flag?600:400,good?'#12612d':flag?'#9f3511':ink,numeric?'end':'start')+
       (i===1?rect(starts[j]+w-18,y+7,14,14,'#f4f7f8',1,'#a9b3b2')+icon('down',starts[j]+w-17,y+8,ink,12):'');
   }).join('');
   return num+cells;
 }).join('')+rule(0,259,840,'#889493')+
 rect(536,205+27*(activeRow-1),150,27,'none',0,green,2.5)+rect(683,205+27*activeRow-3,6,6,green,0,white);
 const foot=rect(0,556,840,44,pale)+t(20,579,'‹     ›',20,500,muted)+
   ['Responses','Evidence','Notes'].map((s,i)=>{const active=+evidence===i;return at(80+i*116,556,(active?rect(0,0,116,31,white)+rect(0,29,116,3,green):'')+t(58,21,s,14,active?600:400,active?green:muted,'middle'))}).join('')+
   t(471,580,'+',22,400,muted)+rect(602,567,218,7,'#d6d7d9',4)+rect(603,566,77,9,'#95999d',5)+rect(0,592,840,8,green);
 return `<g font-family="Calibri, Arial, sans-serif">${ribbon()+formula+top+table+foot}</g>`;
}
