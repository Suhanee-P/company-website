import {firstContact,whatsappRoute} from '../src/lib/firstContact.ts';
import {surfaces as known} from '../src/lib/contactSurfaces.ts';
import {contactAction} from '../src/lib/contactActions.ts';
import {site} from '../src/data/site.ts';

// Old service and research links have no equivalent. Let search engines remove them.
// A person following a bookmark still gets the normal navigation on our error page.
export const retired=new Set([
 '/tools',
 '/tools/case-packs',
 '/tools/field-notes',
 '/tools/match-records',
 '/tools/material-stock',
 '/tools/order-changes',
 '/tools/order-check',
 '/tools/order-reader',
 '/tools/software-brief',
 '/tools/trim-planner',
 '/resources',
 '/trade',
 '/research',
 '/research/distribution-requests',
 '/services/eu-buyer-research',
 '/services/india-sourcing',
 '/services/trade-workflow-software',
 '/services/export-document-readiness',
 '/tools/brief',
 '/tools/markets',
 '/tools/sheet-size',
 '/tools/tracker',
 '/tools/lot-trace',
 '/guides/brass-sleeves-capacity',
 '/guides/heimtextil-frankfurt-follow-up',
 '/guides/european-bed-linen-buyers',
 '/guides/india-eu-origin-records',
 '/guides/finland-textiles-distribution',
 '/guides/india-supplier-rfq',
 '/guides/inventory-stock-sync',
 '/guides/physical-stock-count',
 '/guides/when-to-automate-order-entry',
 '/guides/check-erp-import-files',
 '/previews/examples/inventory-stock-sync.jpg',
 '/previews/examples/physical-stock-count.jpg',
]);

function excluded(request){
 const h=request.headers;
 // Search for Agents and Browser Run can perform document navigations too.
 // Check presence only. Never log headers, and keep every resource accessible.
 return h.get('sec-gpc')==='1'||h.get('dnt')==='1'||
    h.has('cf-brapi-request-id')||h.has('cf-brapi-devtools')||h.has('cf-biso-devtools')||h.has('signature-agent')||
    h.has('sec-purpose')||h.has('purpose')||
    /bot|crawler|spider|preview|headless|verification|Cloudflare-AI-Search|ChatGPT-User|Claude-User|Epochal-Search/i.test(h.get('user-agent')||'');
}
function record(request,step,topic){
 const h=request.headers;
 if(request.method!=='GET'||h.get('sec-fetch-mode')!=='navigate'||h.get('sec-fetch-dest')!=='document'||
    h.get('sec-fetch-user')!=='?1'||excluded(request))return;
 // A navigation is neither proof of a unique visitor nor confirmation of a sent message.
 console.log({event:'aresyn_navigation',step,topic});
}

async function isEmpty(request){
 // Workers may present an empty POST as a readable stream of length zero.
 // Reject declared payloads without opening them. In the zero-length case,
 // require the stream to be at EOF, just as a null body would be.
 const length=request.headers.get('content-length');
 if(length!==null&&length!=='0')return false;
 if(!request.body)return true;
 if(length!=='0')return false;
 const reader=request.body.getReader();
 try{return (await reader.read()).done}
 catch{return false}
 finally{reader.releaseLock()}
}

const headers={
 'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"
};
const plainSite='http://'+new URL(site.url).host;
export default {async fetch(request,env){
 const {pathname,origin,search}=new URL(request.url);
 if(retired.has(pathname.replace(/(?:\.html|\/+)$/,''))){
   const page=await env.ASSETS.fetch(new Request(origin+'/404'));
   const responseHeaders=new Headers(page.headers);
   responseHeaders.set('X-Robots-Tag','noindex');
   responseHeaders.set('Cache-Control','no-store');
   responseHeaders.delete('Location');
   return new Response(request.method==='HEAD'?null:page.body,{status:410,headers:responseHeaders});
 }
 if(pathname.startsWith('/api/'))return new Response('Use the contact page.',{status:410,headers});
 // Use the canonical origin on a first visit, before any contact measurement.
 // A request header or a query parameter can never choose a destination host.
 if(origin===plainSite){
   if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:400,headers});
   return new Response(null,{status:308,headers:{
     Location:site.url+pathname+search,'Cache-Control':'public, max-age=3600','Referrer-Policy':'no-referrer'
   }});
 }
 if(pathname.startsWith('/talk/choice/')){
   // These bodyless POSTs never redirect. Log just the two validated labels,
   // independently from navigation logs. A click need not lead to a message.
   const parts=pathname.match(/^\/talk\/choice\/([a-z_]+)\/([a-z]+)$/);
   const choice=parts&&contactAction(parts[1],parts[2]);
   if(!choice||search)return new Response(null,{status:404,headers});
   if(request.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:'POST'}});
   const h=request.headers;
   if(!excluded(request)&&h.get('sec-fetch-site')==='same-origin'&&h.get('sec-fetch-mode')==='same-origin'&&
      h.get('sec-fetch-dest')==='empty'&&[null,'null',origin].includes(h.get('origin'))&&
      !h.has('cookie')&&!h.has('referer')&&!h.has('authorization')&&!h.has('content-type')&&
      !h.has('transfer-encoding')&&await isEmpty(request)){
     console.log({event:'aresyn_contact',...choice});
   }
   return new Response(null,{status:204,headers});
 }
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
