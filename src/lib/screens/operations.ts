import {ink,muted,white,green,mint,blue,ice,brown,peach,rect,card,circ,path,rule,text,heading,cap,frame,icon,pill,mark,button,tag} from './common';

export function ai(done:boolean){
 const purple='#5953ab';
 const fields=[['Order number','PO-0738'],['Quantity','112 pcs'],['Delivery date','6 March']];
 const panel=heading(94,109,'Check the order')+pill(659,84,153,done?'Date reviewed':'Date conflict',done?green:brown,done?mint:peach)+
 card(94,140,340,433,15,'#e8ecef','#d8dfdf')+icon('document',113,159,muted,19)+text(142,175,'Order-0738.pdf',16,600)+tag(382,175,'1 / 1')+
 rect(120,202,291,247,'#d8dedf',4)+card(117,198,292,246,4)+rect(136,220,23,22,'#1e424b',4)+path('M142 235l6-10 5 10',white,2)+
 text(171,238,'Purchase order',20,700)+rule(136,261,255)+tag(136,289,'Reference')+text(389,289,'PO-0738',16,600,ink,'end')+
 tag(136,319,'Deliver by')+rect(315,301,77,24,done?mint:'#ffe5a7',3)+text(386,319,'6 March',16,700,ink,'end')+
 rule(136,342,255)+cap(136,367,'Item')+cap(360,367,'Qty')+text(136,395,'Cotton towel',17,500)+text(389,395,'112',17,600,ink,'end')+rule(136,414,255)+
 card(117,463,292,87,9)+icon('mail',134,478,muted,20)+text(163,495,'Buyer’s email',16,600)+text(135,526,'“Could we get it on 4 March?”',16,400)+
 card(450,140,362,433)+icon('bolt',473,164,purple)+text(505,183,'Extracted fields',20,700)+
 fields.map(([name,val],i)=>{const y=222+i*64;return tag(475,y,name)+text(475,y+25,val,20,600)+(i===2&&!done?icon('alert',765,y+3,brown):mark(775,y+15))+rule(475,y+39,312)}).join('')+
 rect(472,411,318,69,done?mint:'#fff4df',9)+text(486,438,done?'Original date retained':'Two dates found',17,700,done?green:brown)+text(486,462,done?'Reply still needs approval.':'Check the email before export.',16,400,ink)+
 button(472,502,318,done?'Review draft reply':'Review the date',done?green:purple);
 return frame('Document inbox','PO-0738',panel,purple,1);
}

export function integrations(done:boolean){
 const node=(x:number,label:string,amount:string,symbol:string,c:string,bg:string)=>card(x,146,250,143)+rect(x+19,165,39,39,bg,10)+icon(symbol,x+28,174,c,21)+text(x+70,191,label,18,600)+heading(x+19,245,amount,32)+tag(x+19,271,'Order  •  SO-1042');
 const details=done?[['10:12','Quantity updated','ERP now holds 112 pieces','Applied'],['10:13','Same update received','Revision 02 already processed','Skipped'],['10:14','Warehouse check','One order with 112 pieces','Matched']]:[['10:05','Order created','96 pieces in both systems','Matched'],['10:10','New shop quantity','112 pieces requested','Changed'],['10:11','ERP update paused','A person needs to review','On hold']];
 const content=heading(94,109,'Order sync')+pill(633,84,180,done?'Records match':'Review needed',done?green:brown,done?mint:peach)+
 node(94,'Online store','112 pieces','shop',blue,ice)+node(563,'Warehouse',done?'112 pieces':'96 pieces','box',green,mint)+
 path('M344 215h71m81 0h67',done?green:'#9cacae',2,'none',done?'':'6 7')+path('M551 209l8 6-8 6',done?green:'#8a9c9d',2)+circ(453,215,35,done?green:'#ffc78d')+icon(done?'check':'sync',438,200,done?white:'#7b3b0f',30)+
 text(453,164,'Revision 02',16,600,ink,'middle')+text(453,275,done?'Applied once':'+16 pieces',17,600,done?green:brown,'middle')+
 card(94,313,719,260)+text(118,352,'Activity',21,700)+tag(653,352,'SO-1042  /  v2')+
 details.map(([time,title,note,status],i)=>{const y=391+i*66;const c=status==='Skipped'||status==='Changed'?blue:status==='On hold'?brown:green;
 return rule(115,y-21,676)+tag(116,y+17,time)+text(193,y+5,title,18,600)+tag(193,y+28,note)+pill(676,y-4,114,status,c,c===blue?ice:c===green?mint:peach)
 }).join('');
 return frame('Connections','Order history',content,'#2863a0',2);
}

export function data(detail:boolean){
 const c='#235f52';
 const stats=[['Dispatched','120',blue,ice,'box'],['Returned','8',brown,peach,'left'],['Net pieces','112',green,mint,'charts']].map(([label,total,color,bg,sym],i)=>{
 const x=94+i*244;return card(x,141,230,110)+text(x+19,175,label,17,500,muted)+heading(x+19,225,total,38)+rect(x+166,165,44,44,bg,12)+icon(sym,x+176,175,color,24)
 }).join('');
 const top=heading(94,109,'Dispatch overview')+card(602,77,211,45,9)+icon('grid',616,90,muted,19)+text(647,105,'1 – 7 March',16,600)+icon('down',778,90)+stats;
 const weekly=[68,85,76,103,96,112];
 const chart=card(94,270,719,303)+text(116,310,'Net pieces by week ending',20,700)+tag(650,310,'Latest 6 weeks')+
 [0,40,80,120].map(v=>text(149,520-v*1.26,v,14,400,muted,'end')+rule(165,515-v*1.26,617)).join('')+
 weekly.map((qty,i)=>{const x=191+i*101,y=515-qty*1.26;return rect(x,y,57,515-y,i===5?c:'#b6d6ca',6)+text(x+29,y-10,qty,16,600,ink,'middle')+text(x+29,545,['31 Jan','7 Feb','14 Feb','21 Feb','28 Feb','7 Mar'][i],14,500,muted,'middle')}).join('');
 const rows=[['D-510','Cotton towels',48,4],['D-511','Bed sheets',36,0],['D-512','Hand towels',24,2],['D-513','Pillowcases',12,2]] as const;
 const table=card(94,270,719,303)+text(116,309,'Source records',20,700)+tag(707,309,'4 records')+rect(95,326,717,41,'#edf4f1')+
 ['Dispatch','Product','Sent','Returns','Net'].map((label,i)=>text([115,260,523,649,764][i],352,label,15,600,muted,i>1?'end':'start')).join('')+
 rows.map(([id,item,qty,returns],i)=>{const y=397+i*46;return text(116,y,id,16,600,blue)+text(260,y,item,16)+text(523,y,qty,17,400,ink,'end')+text(649,y,returns,17,400,ink,'end')+text(764,y,qty-returns,17,700,green,'end')+(i<3?rule(116,y+15,672):'')}).join('');
 return frame('Reporting','Weekly dispatch',top+(detail?table:chart),c,3);
}
