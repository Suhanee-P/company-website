import type {APIRoute,GetStaticPaths} from 'astro';
import {artKeys,illustration} from '../../lib/serviceArt';

export const getStaticPaths:GetStaticPaths=()=>artKeys.map(name=>({params:{name}}));
export const GET:APIRoute=({params})=>new Response(illustration(params.name!),{
 headers:{'Content-Type':'image/svg+xml;charset=utf-8','Cache-Control':'public, max-age=3600'}
});
