import type {APIRoute,GetStaticPaths} from 'astro';
import sharp from 'sharp';
import {technology} from '../../data/technology';
import {services} from '../../data/services';
import {render} from '../../lib/screens/render';
import {rect,rule,text,at} from '../../lib/screens/common';

// A small amount of type stays readable even in a chat thumbnail. The right
// panel comes from the page's actual first view, including its fictional data.
type Card={paper:string;ink:string;accent:string;headline:[string,string];detail:[string,string]};
const copy:Record<string,Card>={
 ai:{paper:'#f8f1e8',ink:'#302320',accent:'#a43d13',headline:['AI','automation'],detail:['Catch conflicting dates','in an email and a PDF.']},
 integrations:{paper:'#142b29',ink:'#fbfaf0',accent:'#9ee8be',headline:['ERP and API','integration'],detail:['Apply each order','change only once.']},
 data:{paper:'#eef3fb',ink:'#162640',accent:'#15548f',headline:['Data and','reporting'],detail:['Trace a delivery total','back to its source.']},
 web:{paper:'#f7efe5',ink:'#402c25',accent:'#884123',headline:['Web apps','and portals'],detail:['Turn a fabric choice','into a sample request.']},
 cloud:{paper:'#202236',ink:'#fcf9f3',accent:'#c9bcff',headline:['Cloud and','IT support'],detail:['Spot a failed import','and plan recovery.']},
 mobile:{paper:'#e0f2ed',ink:'#12392e',accent:'#12694f',headline:['Mobile','apps'],detail:['Scan cartons offline.','Sync on reconnect.']},
 buyers:{paper:'#efe9da',ink:'#29291d',accent:'#86530f',headline:['EU buyer','research'],detail:['Check who carries','your product line.']},
 suppliers:{paper:'#e8f4e4',ink:'#142d23',accent:'#285c3b',headline:['Indian supplier','research'],detail:['Compare two mills','on one specification.']},
 orders:{paper:'#122e39',ink:'#ffffff',accent:'#8ce2d5',headline:['Export sales','software'],detail:['Follow a sample from','dispatch to approval.']},
 documents:{paper:'#e8edf1',ink:'#1a2c38',accent:'#1c6179',headline:['Export record','review'],detail:['Find the missing link','in a cotton batch.']}
};
export const getStaticPaths:GetStaticPaths=()=>[...technology,...services].map(s=>({
 params:{slug:s.slug},props:{id:s.topic==='software'?'orders':s.topic,trade:!('icon' in s)}
}));

// Raster SVG loaders may lack WebP support. Use native PNG for the photo
// inserts in this server-side render. Browser SVGs stay lightweight.
async function embed(body:string){
 const photos=new Set(body.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g));
 for(const photo of photos){
   const png=await sharp(Buffer.from(photo.split(',')[1],'base64')).png().toBuffer();
   body=body.replaceAll(photo,'data:image/png;base64,'+png.toString('base64'));
 }
 return body;
}
export const GET:APIRoute=async({props})=>{
 const {id,trade}=props as {id:string;trade:boolean};
 const {paper,ink,accent,headline,detail}=copy[id];
 const screen=await embed(render[id](false));
 const brand=trade?'Trade':'Technologies';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Arial, Helvetica, sans-serif">
 ${rect(0,0,1200,630,paper)}
 <text x="50" y="83" font-size="35" fill="${ink}" font-weight="700" letter-spacing="-1.8">ARESYN<tspan fill="${accent}">.</tspan><tspan dx="8" letter-spacing="-1" font-weight="400" font-size="26"> ${brand}</tspan></text>
 ${text(52,191,'INDIA   /   EU',20,700,accent,'start',2.9)}
 ${headline.map((line,i)=>text(48,266+i*66,line,line.length>13?49:line.length>12?53:61,700,ink,'start',-2.5)).join('')}
 ${detail.map((line,i)=>text(52,404+i*37,line,30,400,ink,'start',-.4)).join('')}
 ${rule(52,512,325,accent)}
 ${text(52,561,'Fictional example',23,500,accent)}
 <g opacity=".11">${rect(447,73,714,510,'#111b1c',20)}</g>
 <clipPath id="card-window">${rect(442,60,714,510,'#fff',18)}</clipPath>
 <g clip-path="url(#card-window)">${rect(442,60,714,510,'#fff',18)}${at(442,60,screen,.85)}</g>
 <g opacity=".16">${rect(442,60,714,510,'none',18,ink,1)}</g>
 </svg>`;
 const image=await sharp(Buffer.from(svg),{density:144}).resize(1200,630).jpeg({quality:89,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer();
 return new Response(new Uint8Array(image),{headers:{'Content-Type':'image/jpeg'}});
};
