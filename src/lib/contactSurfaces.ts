import {technology} from '../data/technology.ts';

// Page labels come from published routes at build time, never the visitor's
// query, language preference, topic selection or message.
export const surfaces=new Map<string,string>([
 ['/', 'home'],['/services','software'],['/freelance','freelance'],['/contact','contact'],
 ['/guides/financial-document-corpus','corpus'],['/guides/website-enquiries-to-crm','crm'],
 ['/guides/hybrid-search-precision','ranking'],
 ['/hi','hi'],['/gu','gu'],
 ...technology.map((s):[string,string]=>['/services/'+s.slug,s.topic])
]);
