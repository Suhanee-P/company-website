import {technology} from '../data/technology.ts';
import {guideQuestions} from '../data/guideQuestions.ts';

// Page labels come from published routes at build time, never the visitor's
// query, language preference, topic selection or message.
export const surfaces=new Map<string,string>([
 ['/', 'home'],['/services','software'],['/freelance','freelance'],['/contact','contact'],
 ...guideQuestions.map(({slug,key}):[string,string]=>['/guides/'+slug,key]),
 ['/hi','hi'],['/gu','gu'],
 ...technology.map((s):[string,string]=>['/services/'+s.slug,s.topic])
]);
