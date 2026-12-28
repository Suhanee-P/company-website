import {technology} from '../data/technology.ts';

// Page labels come from published routes at build time, never the visitor's
// query, language preference, topic selection or message.
export const surfaces=new Map<string,string>([
 ['/', 'home'],['/services','software'],['/freelance','freelance'],['/contact','contact'],
 ['/guides/physical-stock-count','count'],['/guides/website-enquiries-to-crm','crm'],
 ['/guides/inventory-stock-sync','stock'],
 ['/hi','hi'],['/gu','gu'],
 ...technology.map((s):[string,string]=>['/services/'+s.slug,s.topic])
]);
