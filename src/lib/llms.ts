import {serviceViews} from '../data/serviceViews';
import {site} from '../data/site';
import {technology} from '../data/technology';
import {guides} from '../data/guides';
export function summary(full=false){
 const line=(name:string,path:string,detail:string)=>'- ['+name+']('+site.url+path+') — '+detail;
 const offerings=(topic:string)=>serviceViews[topic].includes.map(([name,copy],i)=>(i+1)+'. '+name+' — '+copy).join('\n');
 const body=[
   '# '+site.name,'','> '+site.description,'',
   'The in-house team is in Gujarat, India. Contact Hardik Prajapati in English, Hindi or Gujarati. For software and IT, describe the task, existing systems and the result you need. We work with clients in India and worldwide. The tools let teams try a task with fictional examples before sharing a brief. Do not send passwords, production records or confidential client information.','',
   '## Software and IT services',...technology.map(s=>line(s.short,'/services/'+s.slug,s.summary+(s.topic==='integrations'?' Try the order replay check with a duplicate, a late message, conflicting quantities or a missing revision.':''))+(full?'\n\n'+[s.intro,offerings(s.topic),s.bring,s.output,s.limit].join('\n\n')+'\n':'')),'',
   line('Hire a developer','/freelance','Hardik Prajapati is available for part-time and project work in React, TypeScript, Next.js, PostgreSQL, Supabase, React Native and Python. Ask about AI agents and document search. Agree on scope and working hours directly.'),'',
   '## Examples and tools',
   line('Company profile and worked examples','/resources','Read the software profile, order review pilot and an ERP integration example. One-page PDFs are available.'),
   line('Corrugated board trim planner','/tools/trim-planner','Compare separate and mixed layouts for up to three compatible box orders on one reel. Check repeat counts, unused area and number of layouts locally. Planning example only.'),
   line('Raw material stock check','/tools/material-stock','Compare spreadsheet receipts and issues with ERP records and a physical count. Find missing references and check running balances in seven selected ERPNext-style columns, even when the closing quantities agree. No records are posted.'),
   ...(full?[
     line('Equal totals, missing movements','/tools/material-stock#equal-totals','Both records close at 320 kg. An omitted receipt and issue of 15 kg each cancel out. This fictional case includes the two original CSV files.'),
     line('Check each running balance','/tools/material-stock#running-balance','A 165 kg issue from 520 kg leaves 355 kg. See why the sample ledger reports an unexplained 370 kg even though closing stock agrees.')
   ]:[]),
   line('Case pack comparison','/tools/case-packs','Compare packs, cartons and pallet counts for the same unit target. Check overages and shortages with whole cartons before agreeing a quantity.'),
   line('Purchase order reader','/tools/order-reader','Compare one purchase order line with an email on your device. Text rules flag differences in four fields. A small local classifier suggests a queue. Review a template reply before copying it. No mail is sent.'),
   line('Software brief builder','/tools/software-brief','Describe a task, your current systems and a way to test the result. Explore six fictional examples. Save a text copy or choose whether to contact Aresyn.'),
   line('Company profile','/aresyn-software-and-it.pdf','Brief overview of in-house software and IT capabilities and contacts.'),
   line('Match two CSV lists','/tools/match-records','Reconcile stock receipts, match proof of delivery to a dispatch stop or review cue sheet links locally. Ambiguous keys stay on hold. No delivery or rights verification.'),
   ...(full?[line('Record matcher file formats','/data/record-matcher-v1.txt','Input columns, match rules, approved rows and review log.')]:[]),
   line('Field notes','/tools/field-notes','A working prototype for English or German shift handovers with an optional offline editor. Search notes, review local captions and export selected text. Optional playback of a user-selected file. No speech recognition.'),
   line('Order check','/tools/order-check','Compare item codes and carton counts in a redacted order, resolve exceptions and export a checked CSV.'),
   line('Compare purchase order revisions','/tools/order-changes','Compare two order copies by line ID. Highlight new or omitted lines and changes in product codes, quantities, packaging or dates. Prepare questions for a human decision.'),
   '## Guides',...guides.map(g=>line(g.title,'/guides/'+g.slug,g.intro)+(full?'\n\n'+g.sections.map(([t,...ps])=>'### '+t+'\n\n'+ps.join('\n\n')).join('\n\n')+'\n\n'+g.sources.map(([t,url])=>'  - ['+t+']('+new URL(url,site.url)+')').join('\n')+'\n':'')),'',
   '## Homepage languages',line('ગુજરાતી','/gu','Software services with Gujarati enquiries.'),line('हिन्दी','/hi','Software services with Hindi enquiries.'),'',
   '## Organisation',line('About','/about','In-house software engineers in Gujarat, India.'),line('Contact','/contact',site.email+' · WhatsApp '+site.phoneDisplay+' · A visitor can also open the online question form from the contact page. Zoho Forms requests a reply email and one question.'),line('Privacy','/privacy','Contact choices and local storage.'),''
 ];
 return new Response(body.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
