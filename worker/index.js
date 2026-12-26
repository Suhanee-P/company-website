import {firstContact,whatsappRoute} from '../src/lib/firstContact.ts';
import {technology} from '../src/data/technology.ts';
import {services} from '../src/data/services.ts';

// Only fixed route names may reach the application log. We never record
// messages, queries, referrers, header values or visitor identifiers here.
const known=new Map([
 ['/', 'home'],['/services','software'],['/trade','trade'],['/contact','contact'],
 ['/guides/inventory-stock-sync','stock'],['/tools/software-brief','brief'],['/tools/case-packs','packs'],['/tools/trim-planner','trim'],['/tools/material-stock','materials'],['/resources','resources'],
 ...[...technology,...services].map(s=>['/services/'+s.slug,s.topic==='software'?'orders':s.topic])
]);

function record(request,step,topic){
 const h=request.headers;
 // Search for Agents and Browser Run can perform document navigations too.
 // Check presence only. Never log headers, and keep every resource accessible.
 if(h.has('cf-brapi-request-id')||h.has('cf-brapi-devtools')||h.has('cf-biso-devtools')||h.has('signature-agent'))return;
 if(request.method!=='GET'||h.get('sec-fetch-mode')!=='navigate'||h.get('sec-fetch-dest')!=='document'||
    h.get('sec-fetch-user')!=='?1'||h.has('sec-purpose')||h.has('purpose')||
    /bot|crawler|spider|preview|headless|verification|Cloudflare-AI-Search|ChatGPT-User|Claude-User|Epochal-Search/i.test(h.get('user-agent')||''))return;
 // A navigation is neither proof of a unique visitor nor confirmation of a sent message.
 console.log({event:'aresyn_navigation',step,topic});
}

const headers={
 'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"
};
export default {async fetch(request,env){
 const {pathname}=new URL(request.url);
 if(pathname.startsWith('/api/'))return new Response('Use the contact page.',{status:410,headers});
 if(pathname.startsWith('/talk/')){
   const topic=whatsappRoute(pathname);
   if(!topic)return new Response('Unknown service.',{status:404,headers});
   if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
   record(request,'open_whatsapp',topic);
   return new Response(null,{status:302,headers:{...headers,Location:firstContact(topic).chat}});
 }
 const response=await env.ASSETS.fetch(request);
 if(response.status===200&&known.has(pathname))record(request,'page',known.get(pathname));
 return response;
}};
