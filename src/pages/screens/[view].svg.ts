import type {APIRoute,GetStaticPaths} from 'astro';
import {technology} from '../../data/technology';
import {services} from '../../data/services';
import {serviceViews} from '../../data/serviceViews';
import {documentSvg} from '../../lib/screens/common';
import {render} from '../../lib/screens/render';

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
