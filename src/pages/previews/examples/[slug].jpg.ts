import type {APIRoute,GetStaticPaths} from 'astro';
import sharp from 'sharp';
import {exampleLinks,type ExamplePath} from '../../../data/exampleLinks';
import {diagramFor} from '../../../lib/exampleDiagrams';

export const getStaticPaths:GetStaticPaths=()=>Object.keys(exampleLinks).map(path=>({
 params:{slug:path.split('/').at(-1)},props:{path}
}));

export const GET:APIRoute=async({props})=>{
 const {path}=props as {path:ExamplePath};
 const svg=diagramFor(path);
 const data=await sharp(Buffer.from(svg),{density:144}).resize(1200,630).jpeg({quality:89,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer();
 return new Response(new Uint8Array(data),{headers:{'Content-Type':'image/jpeg'}});
};
