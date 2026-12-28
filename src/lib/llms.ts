import {serviceViews} from '../data/serviceViews';
import {site} from '../data/site';
import {technology} from '../data/technology';
import {guides} from '../data/guides';
export function summary(full=false){
 const line=(name:string,path:string,detail:string)=>'- ['+name+']('+site.url+path+') — '+detail;
 const offerings=(topic:string)=>serviceViews[topic].includes.map(([name,copy],i)=>(i+1)+'. '+name+' — '+copy).join('\n');
 const body=[
   '# '+site.name,'','> '+site.description,'',
   'The in-house team is in Gujarat, India. Contact Hardik in English, Hindi or Gujarati. For software and IT, describe the task, existing systems and the result you need. We work with clients in India and worldwide. Do not send passwords, production records or confidential client information.','',
   '## Software and IT services',...technology.map(s=>line(s.short,'/services/'+s.slug,s.summary)+(full?'\n\n'+[s.intro,offerings(s.topic),s.bring,s.output,s.limit].join('\n\n')+'\n':'')),'',
   line('Hire a developer','/freelance','Aresyn offers project-based and part-time software development. Agree on a first task, working hours, acceptance criteria and handover.'),'',
   '## Engineering experience','The measurements below come from prior work by an engineer on our team. Results are specific to those evaluations and workloads.',...guides.filter(g=>g.proof).map(g=>line(g.title,'/guides/'+g.slug,g.intro)+(full?'\n\n'+g.sections.map(([t,...ps])=>'### '+t+'\n\n'+ps.join('\n\n')).join('\n\n')+'\n':'')),'',
   '## Guides',...guides.filter(g=>!g.proof).map(g=>line(g.title,'/guides/'+g.slug,g.intro)+(full?'\n\n'+g.sections.map(([t,...ps])=>'### '+t+'\n\n'+ps.join('\n\n')).join('\n\n')+'\n\n'+g.sources.map(([t,url])=>'  - ['+t+']('+new URL(url,site.url)+')').join('\n')+'\n':'')),'',
   '## Homepage languages',line('ગુજરાતી','/gu','Software services with Gujarati enquiries.'),line('हिन्दी','/hi','Software services with Hindi enquiries.'),'',
   '## Organisation',line('About','/about','In-house software engineers in Gujarat, India.'),line('Contact','/contact',site.email+' · WhatsApp '+site.phoneDisplay+' · A visitor can also open the online question form from the contact page. Zoho Forms requests a reply email and one question.'),line('Privacy','/privacy','Contact choices and local storage.'),''
 ];
 return new Response(body.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
