import type {APIRoute} from 'astro';
import {site} from '../../data/site';

// Static vCard 3.0, no visitor input. Keep the file useful offline.
// This intentionally omits any street address, personal account or calendar.
export const GET:APIRoute=()=>{
  const fields=[
    'BEGIN:VCARD','VERSION:3.0',
    'N:Aresyn Technologies;;;;','FN:Aresyn Technologies',
    'ORG:'+site.name,'X-ABShowAs:COMPANY',
    'TEL;TYPE=WORK,CELL:'+site.phoneE164,
    'EMAIL;TYPE=INTERNET,WORK:'+site.email,
    'URL:'+site.url,
    'END:VCARD',''
  ];
  return new Response(fields.join('\r\n'),{headers:{'Content-Type':'text/vcard; charset=utf-8'}});
};
