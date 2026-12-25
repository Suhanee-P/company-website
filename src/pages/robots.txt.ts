import type { APIRoute } from 'astro';
import { site } from '../data/site';
export const GET:APIRoute=()=>new Response([
  ...['*','OAI-SearchBot','ChatGPT-User','PerplexityBot','Claude-SearchBot','Claude-User','Bingbot','Googlebot'].flatMap(agent=>['User-agent: '+agent,'Allow: /','Disallow: /api/','Disallow: /talk/','']),
  'Sitemap: '+site.url+'/sitemap-index.xml',''
].join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
