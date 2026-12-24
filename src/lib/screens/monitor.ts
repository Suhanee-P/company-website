import {white,rect,circ,rule,path,text as t,icon,at} from './common';

const canvas='#111217',panel='#1c1d22',border='#37393e',muted='#b2b6c2',text='#eaebf2',lime='#79d581',red='#ff7069',blue='#68b5f7',amber='#ffb658';
const mono=(x:number,y:number,s:string,c=text,w=400,size=14)=>`<g font-family="ui-monospace,Menlo,Consolas,monospace">${t(x,y,s,size,w,c)}</g>`;
const clock=(minute:number)=>minute<21?'10:'+String(39+minute):'11:'+String(minute-21).padStart(2,'0');

export function cloud(restored:boolean){
 const end=20, last=clock(restored?34:end);
 const shell=rect(0,0,840,600,canvas)+
   icon('charts',14,12,amber,22)+t(48,28,'Dashboards',15,500,muted)+t(149,28,'›',19,400,muted)+
   t(171,28,'Platform',15,500,muted)+t(246,28,'›',19,400,muted)+t(268,28,'Import worker',15,600,text)+
   icon('magnify',709,13,muted,20)+icon('grid',753,14,muted,18)+circ(805,23,13,'#815cb8')+t(805,27,'PV',11,700,white,'middle')+
   rule(0,45,840,border)+
   [['Cluster','staging-in',0],['Job','orders',219]].map(([key,value,offset])=>at(12+Number(offset),57,
    rect(0,0,Number(offset)?164:209,34,panel,4,border)+t(12,22,key,14,500,muted)+path('M'+(offset?45:68)+' 0v34',border)+
    t(offset?59:82,22,value,14,500,text)+icon('down',offset?136:181,10,muted,14))).join('')+
   rect(472,57,216,34,panel,4,border)+icon('time',484,65,muted,17)+t(513,79,'10:39  –  '+last+'  UTC',14,500,text)+icon('down',657,67,muted,14)+
   rect(696,57,132,34,'#282a30',4,border)+icon('sync',708,65,text,17)+t(735,79,'Refresh',14,500,text)+icon('down',802,67,text,14);
 const x=(m:number)=>59+537*m/end,y=(v:number)=>308-1.68*v;
 const points=Array.from({length:end*3+1},(_,i)=>{
    const min=i/3,stopped=min>=13&&min<21,nominal=64+Math.round(4*Math.sin(i*.68)+7*Math.cos(i*3)+5*Math.sin(i*1.7));
    return {min,ok:stopped?0:nominal,errors:stopped?nominal:0};
 });
 const axis=[0,25,50,75,100].map(v=>rule(59,y(v),537,border)+t(49,y(v)+4,v,12,400,muted,'end')).join('')+
  [0,4,8,12,16,20].map(m=>path(`M${x(m)} 140v168`,'#30323a',.9)+t(x(m),327,clock(m),12,400,muted,'middle')).join('');
 const lines=(['ok','errors'] as const).map((key,i)=>{
    const d='M'+points.map(p=>x(p.min).toFixed(1)+' '+y(p[key]).toFixed(1)).join('L');
    return path(d+'V308H59Z','none',0,i?'#ff715f1d':'#68da7621')+path(d,i?red:lime,2.1);
 }).join('');
 const markers=[8].map(m=>path(`M${x(m)} 140V309`,blue,1.35,'4 4')+circ(x(m),308,4,blue)+rect(x(m)-26,144,52,21,'#263f5d',3)+t(x(m),159,'v1.8.3',12,600,'#9dccff','middle')).join('');
 const selected=points[16*3],hoverX=x(selected.min),tipX=hoverX-163;
 const tooltip=path(`M${hoverX} 140V308`,'#ffffff8c',1)+circ(hoverX,y(selected.ok),4,lime)+circ(hoverX,y(selected.errors),4,red)+
   rect(tipX,219,153,78,'#0b0c11ee',3,'#555966')+mono(tipX+10,238,clock(selected.min)+':00 UTC',text,600,12)+
   [['Completed',selected.ok,lime],['Failed',selected.errors,red]].map(([title,v,c],i)=>rect(tipX+11,251+22*i,13,4,String(c))+t(tipX+31,258+i*22,title,13,500,text)+t(tipX+140,258+i*22,v,13,600,String(c),'end')).join('');
 const chart=rect(12,103,604,272,panel,4,border)+t(25,122,'Imports per minute',15,600,text)+axis+lines+markers+tooltip+
    rect(41,351,21,4,lime)+t(70,358,'Completed',13,500,text)+rect(163,351,21,4,red)+t(193,358,'Failed',13,500,text)+rect(261,351,21,4,blue)+t(293,358,'Deployment',13,500,text);
 const status=rect(626,103,202,130,panel,4,border)+t(639,126,'Failure rate',15,600,text)+t(807,126,'Last',12,400,muted,'end')+
    t(728,187,'100%',46,600,red,'middle')+
    t(728,215,'Import halted',14,500,text,'middle')+
    rect(626,243,202,132,panel,4,border)+t(639,267,'Active release',15,600,text)+
    mono(659,317,'v1.8.3',amber,600,33)+t(728,350,'Previous   v1.8.2',14,500,muted,'middle');
 const first=[['10:47:05','INFO','deploy','release v1.8.3    replicas=2   state=ready'],
   ['10:52:14','ERROR','worker','orders.csv    missing column order_ref'],
   ['10:53:01','WARN','queue','consumer paused    retries exhausted'],
   ['10:55:22','ERROR','probe','last successful import at 10:51:56'],
   ['10:58:31','INFO','deploy','rollback requested    target=v1.8.2']];
 const recovered=[first[1],first[4],['11:00:02','INFO','deploy','rollback complete    release=v1.8.2'],
   ['11:00:44','INFO','worker','replay complete    failed=0    duplicates=0'],
   ['11:13:00','INFO','probe','scheduled import passed    incident closed']];
 if(restored){
  const query=rect(12,104,816,80,panel,4,border)+rect(24,119,33,48,'#2e3039',4)+t(40,148,'A',16,600,text,'middle')+
    rect(69,119,594,48,canvas,4,border)+mono(81,148,'{job="orders", cluster="staging-in"} | json',lime,400,15)+
    rect(676,123,137,40,'#2865b6',4)+t(744,148,'Run query',15,600,white,'middle');
  const drawn=rect(12,196,816,392,panel,4,border)+t(26,222,'Logs',17,600,text)+t(90,222,'5 matches',14,500,muted)+
    t(692,222,'Oldest first',14,500,muted)+icon('down',783,208,muted,16)+
    recovered.map(([when,level,source,msg],i)=>{
      const y=260+i*38+(i===4?153:0),c=level==='INFO'?blue:red;
      return rule(13,y-21,814,border)+(i===3?rect(13,y-20,814,37,'#262f3b'):'')+rect(13,y-20,3,36,c)+
       (i===3?icon('down',22,y-10,text,16):t(30,y+4,'›',18,500,muted,'middle'))+
       mono(50,y+4,when,muted)+mono(149,y+4,level,c,600)+mono(217,y+4,source,'#ccadf2')+mono(307,y+4,msg);
    }).join('')+
    rect(43,393,784,151,'#15161b')+t(59,418,'Parsed fields',14,600,text)+t(193,418,'Labels',14,400,muted)+rule(57,426,750,border)+rect(57,424,92,2,amber)+
    [['release','v1.8.2','replayed','64'],['file','orders.csv','failed','0'],['state','complete','duplicates','0']].map(([name,val,k,v],i)=>{
     const y=453+i*33;return mono(60,y,name,muted)+mono(212,y,val,lime)+mono(440,y,k,muted)+mono(626,y,v,lime)+rule(58,y+10,747,border)
    }).join('');
  return shell+query+drawn;
 }
 const log=rect(12,385,816,203,panel,4,border)+t(27,410,'Logs',16,600,text)+t(98,410,'{ job = "orders" }',14,500,muted)+t(794,410,'Oldest first',13,500,muted,'end')+icon('down',798,397,muted,16)+
  first.map(([when,level,source,msg],i)=>{
    const y=436+i*32,c=level==='INFO'?blue:level==='WARN'?amber:red;
    return rule(13,y-17,814,border)+rect(13,y-15,3,30,c)+mono(30,y+4,when,muted)+mono(134,y+4,level,c,600)+mono(209,y+4,source,'#ccadf2')+mono(302,y+4,msg);
  }).join('');
 return shell+chart+status+log;
}
