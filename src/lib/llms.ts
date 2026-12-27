import {serviceViews} from '../data/serviceViews';
import {site} from '../data/site';
import {technology} from '../data/technology';
import {services} from '../data/services';
import {guides} from '../data/guides';
import {profiles} from '../data/profiles';
export function summary(full=false){
 const line=(name:string,path:string,detail:string)=>'- ['+name+']('+site.url+path+') — '+detail;
 const offerings=(topic:string)=>serviceViews[topic==='software'?'orders':topic].includes.map(([name,copy],i)=>(i+1)+'. '+name+' — '+copy).join('\n');
 const body=[
   '# '+site.name,'','> '+site.description,'',
   'The in-house team is in Gujarat, India. Contact Hardik Prajapati in English, Hindi or Gujarati. For software and IT, describe the task, existing systems and the result you need. The service pages describe what we can build or research. The tools let teams try a task with fictional examples before sharing a brief. Do not send passwords, production records or confidential client information.','',
   '## Software and IT services',...technology.map(s=>line(s.short,'/services/'+s.slug,s.summary+(s.topic==='integrations'?' Try the order replay check with a duplicate, a late message, conflicting quantities or a missing revision.':''))+(full?'\n\n'+[s.intro,offerings(s.topic),s.bring,s.output,s.limit].join('\n\n')+'\n':'')),'',
   '## India–EU trade services',line('Aresyn Trade','/trade','A specialist service of Aresyn Technologies. Researching trade opportunities does not mean Aresyn represents the buyers, confirms orders or certifies origin.'), ...services.map(s=>line(s.short,'/services/'+s.slug,s.summary)+(full?'\n\n'+[s.intro,offerings(s.topic),s.bring,s.output,s.limit].join('\n\n')+'\n':'')),'',
   '## Evidence and tools',
   line('Company profile and worked examples','/resources','Read the in-house software profile, ERP pilot, European cotton buyer research and lot handover on the web. One-page PDFs are available.'),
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
   line('Sample research','/research','Cotton bed linen, Netherlands and Denmark. These profiles indicate product fit only. Interest is unconfirmed.'),
   ...(full?profiles.map(d=>'  - ['+d.name+']('+d.url+') — '+d.evidence+' '+d.decision):[]),
   line('Distribution requests','/research/distribution-requests','Three EEN examples reviewed on 24 December 2026. Check territory, product fit and distributor responsibilities with the network. No buyer mandate or introduction.'),
   line('Market explorer','/tools/markets','2025 reported imports across ten EU markets. Each figure links to WITS.'),
   ...(full?['  India’s share equals imports from India divided by imports from all origins. Country rows include trade within the EU. The EU aggregate excludes trade between EU members. The derived comparison and original WITS source links are available at '+site.url+'/data/india-import-shares.csv.']:[]),
   line('Product brief','/tools/brief','Create a product checklist in your browser.'),
   line('Flat sheet size check','/tools/sheet-size','Compare a flat sheet before washing and after drying against stated tolerances. Estimate the nominal width required for one panel.'),
   line('Order check','/tools/order-check','Compare item codes and carton counts in a redacted order, resolve exceptions and export a checked CSV.'),
   line('Compare purchase order revisions','/tools/order-changes','Compare two order copies by line ID. Highlight new or omitted lines and changes in product codes, quantities, packaging or dates. Prepare questions for a human decision.'),
   line('Lot record check','/tools/lot-trace','Trace a single production lot across stages. Flag missing records and mismatched handovers. No origin determination.'),
   line('Sample tracker','/tools/tracker','Filter enquiries by sample stage and due date, export a CSV and restore a local JSON backup.'),'',
   '## Guides',...guides.map(g=>line(g.title,'/guides/'+g.slug,g.intro)+(full?'\n\n'+g.sections.map(([t,...ps])=>'### '+t+'\n\n'+ps.join('\n\n')).join('\n\n')+'\n\n'+g.sources.map(([t,url])=>'  - ['+t+']('+new URL(url,site.url)+')').join('\n')+'\n':'')),'',
   '## Homepage languages',line('ગુજરાતી','/gu','Software and trade overview with Gujarati enquiries.'),line('हिन्दी','/hi','Software and trade overview with Hindi enquiries.'),'',
   '## Organisation',line('About','/about','In-house software, IT support and the scope of Aresyn Trade.'),line('Contact','/contact',site.email+' · WhatsApp '+site.phoneDisplay+' · A visitor can also open the online question form from the contact page. Zoho Forms requests a reply email and one question.'),line('Privacy','/privacy','Contact choices and local storage.'),''
 ];
 return new Response(body.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
