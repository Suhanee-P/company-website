import {technology} from '../data/technology.ts';

// Page labels come from published routes at build time, never the visitor's
// query, language preference, topic selection or message.
export const surfaces=new Map<string,string>([
 ['/', 'home'],['/services','software'],['/freelance','freelance'],['/contact','contact'],
 ['/guides/physical-stock-count','count'],['/guides/website-enquiries-to-crm','crm'],['/tools/match-records','matching'],
 ['/guides/inventory-stock-sync','stock'],['/tools/software-brief','brief'],
 ['/tools/case-packs','packs'],['/tools/trim-planner','trim'],['/tools/material-stock','materials'],
 ['/resources','resources'],['/hi','hi'],['/gu','gu'],
 ...technology.map((s):[string,string]=>['/services/'+s.slug,s.topic])
]);
