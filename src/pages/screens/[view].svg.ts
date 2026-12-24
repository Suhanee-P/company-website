import type {APIRoute,GetStaticPaths} from 'astro';
import {readFileSync} from 'node:fs';
import {technology} from '../../data/technology';
import {services} from '../../data/services';
import {serviceViews} from '../../data/serviceViews';
import {documentSvg} from '../../lib/screens/common';
import {ai,integrations,data} from '../../lib/screens/operations';
import {portal,cloud,mobile} from '../../lib/screens/apps';
import {buyers,suppliers,orders,documents} from '../../lib/screens/trade';

// Embed only locally produced pictures. SVG image documents cannot load outside resources.
const photo=(name:string)=>'data:image/webp;base64,'+readFileSync(name).toString('base64');
const render:Record<string,(next:boolean)=>string>={
  ai,integrations,data,cloud,buyers,suppliers,documents,
  web:b=>portal(b,photo('public/linen-samples-560.webp')),
  mobile:b=>mobile(b,photo('src/assets/screens/carton-camera.webp')),
  orders:b=>orders(b,photo('public/sample-box-640.webp'))
};
export const getStaticPaths:GetStaticPaths=()=>{
 return [...technology,...services].flatMap(({short,topic})=>{
   const id=topic==='software'?'orders':topic;
   return [0,1].map(index=>({params:{view:id+'-'+(index+1)},props:{id,index,short}}));
 });
};
export const GET:APIRoute=({props})=>{
 const {id,index,short}=props as {id:string;index:0|1;short:string};
 const meta=serviceViews[id];
 const content=documentSvg(short+' · '+meta.labels[index],meta.captions[index],render[id](index===1));
 return new Response(content,{headers:{'Content-Type':'image/svg+xml;charset=utf-8'}});
};
