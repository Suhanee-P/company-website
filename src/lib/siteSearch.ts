import {names} from '../data/searchLanguages.ts';

// A closed directory of public destinations. Visitor terms never become URLs.
export type Entry = readonly [name:string, path:string, keywords:string];
export const directory:readonly Entry[]=[
 ["How we built a financial document corpus","/guides/financial-document-corpus","ingestion archive financial filings processing historical PDF pipeline OCR workers PostgreSQL 30 TB corpus 12 million ETL GPU indexing reconciliation backfill embeddings"],
 ["Measure hybrid search precision","/guides/hybrid-search-precision","precision ranking recall relevance retrieval evaluation RAG nDCG hybrid keyword vector BM25 LanceDB embedding accuracy company search benchmarks model grading"],
 ["Build research agents with source checks","/guides/ai-research-agents","multi agent analyst LLM agents architecture workflows investment equity securities verification finance research MCP tools tool use SQL DuckDB model inference"],
 ["Resume an isolated AI workspace","/guides/isolated-ai-workspaces","snapshot isolation Rust microVM persistent virtual machines hypervisor Cloud Hypervisor resume latency agents cloud hosting restore"],
 ["Test a React Native release","/guides/mobile-release-recovery","Expo TypeScript Lambda Node.js offline app mobile React Native iOS Android TestFlight notification drafts release retry"],
 ['Verify a cloud data migration','/guides/object-storage-migration','file integrity checksums object storage migration cloud move S3 checks compare transfer hash copy rollback'],
 ['Route website enquiries into a CRM','/guides/website-enquiries-to-crm','enquiry inquiry inquiries missing lost lead leads contact forms repeated duplicate follow up sales assign crm zoho webhook requests website questions પૂછપરછ સંપર્કપત્ર પૂછતાછ ફોર્મ લીડ पूछताछ फॉर्म लीड लीड्स'],
 ['Hire a freelance developer','/freelance','hire engineer part time part-time remote independent contractor freelancer project contract agency support feature API bug release availability Gujarat India worldwide फ्रीलांस डेवलपर पार्ट टाइम ફ્રીલાન્સ ડેવલપર પાર્ટ ટાઇમ'],
 ['Contact Hardik','/contact','phone number call meeting email whatsapp callback message address ask question online reply form without app speak team quote enquiry request discuss talk consultation book cost estimate charge charges sales फ़ोन नंबर जुड़ें बात बातचीत નંબર જોડાવું વાત सम्पर्क संपर्क फोन हार्दिक ईमेल હાર્દિક ઈમેલ સંપર્ક ફોન व्हाट्सऐप વોટ્સએપ kontakt'],
 ['API and system integration','/services/erp-api-integration','replay implementation partner connect systems API sync ERP webhook repeated duplicate event import integrations crm automation two systems एपीआई જોડાણ'],
 ['AI agents and search','/services/ai-solutions','artificial intelligence AI agents LLM RAG retrieval augmented generation OCR semantic hybrid search evaluation MCP Python voice agent developer livekit SIP speech transcription assistant citations embeddings vLLM automate manual tasks document extraction reading repetitive work chatbot machine learning एआई ऑटोमेशन એઆઈ ઓટોમેશન'],
 ['Websites, web apps and customer portals','/services/custom-web-applications','build company developer agency website websites web application development custom dashboard login B2B booking business site SaaS frontend backend React Next.js Nextjs TypeScript Node.js वेबसाइट वेबसाइट्स बनवानी बनानी બનાવવી બનાવડાવવી વેબસાઇટ વેબસાઈટ'],
 ['Mobile app development','/services/mobile-app-development','phone एप्लीकेशन एप्लिकेशन એપ્લિકેશન applications app company developer engineer android ios tablet offline drafts devices React Native Expo Firebase mobile apps मोबाइल ऐप एप એપ મોબાઇલ મોબાઈલ ઍપ'],
 ['Data engineering','/services/data-analytics','spreadsheet excel एक्सेल એક્સેલ analytics PostgreSQL Supabase SQL data migration ETL DuckDB financial reporting filings SEC EDGAR XBRL market data pipeline investment research dashboard reconcile wrong totals reports business intelligence power bi report mismatch डेटा રિપોર્ટ'],
 ['Cloud infrastructure','/services/cloud-it-support','cloud IT support hosting maintain maintenance downtime website slow migration backup recovery performance broken fix repair server AWS Lambda Node.js TypeScript upgrade runtime serverless Azure DevOps reliability आईटी क्लाउड सपोर्ट ક્લાઉડ સપોર્ટ'],
 ['Evaluate RAG search results','/guides/test-rag-search','measure retrieval test evaluate RAG ranking sources accuracy citations keyword embeddings vector documents blind grading answers'],
 ['Reproduce a financial report','/guides/financial-data-pipelines','point in time as of finance financial data filings pipeline SEC EDGAR revisions corrections historic historical market data XBRL backfill quarterly'],
 ['Test a LiveKit phone agent','/guides/livekit-sip-voice-agent','voice AI SIP LiveKit telephony inbound call dispatch trunk audio silent silence recording phone agent debug troubleshoot'],
 ['Plan a customer portal','/guides/customer-portal-requirements','permissions login roles client access requirements features web application account'],
 ['Test a backup restore','/guides/test-a-backup-restore','recover recovery backup database downtime restore cloud copies testing'],
 ['Test AI document extraction','/guides/test-ai-document-extraction','pdf accuracy reading human review measure errors scanned files checklist records AI'],
 ['Write better software requirements','/guides/how-to-write-a-software-project-brief','project brief acceptance checklist scope planning requirements developer'],
 ['Choose custom software or SaaS','/guides/custom-software-vs-saas','build buy subscribe existing tool off shelf decision platform'],
 ['Explore in-house software and IT services','/services','development engineer agency agencies partner company digital services software capabilities work samples sample examples all options technology Gujarat India worldwide सॉफ्टवेयर सॉफ़्टवेयर तकनीक सेवाएं સેવાઓ સોફ્ટવેર સૉફ્ટવેર'],
 ['All guides and checklists','/guides','learning articles process examples fields how to checklists'],
 ['About Aresyn Technologies','/about','Hardik team based Gujarat Anand business about company location languages'],
 ['Privacy and contact choices','/privacy','personal information data privacy cookies tracking storage delete policy'],
 ['Aresyn homepage','/','home English India worldwide Gujarat start'],
 ['ગુજરાતી · Gujarati','/gu','ગુજરાતી gujarati language India'],
 ['हिन्दी · Hindi','/hi','हिंदी हिन्दी hindi language India']
];
const ignore=new Set('a an and are at can could do does doesnt for from get how i in into is it me my need not of on or our the to us we what where which with work would you your help should want looking please also am like છે શું અને કરો કેવી રીતે કે કોણ હું માટે વિશે છો તમારી मेरा हम में कैसे क्या की के और करें लिए पर है का हैं से चाहिए'.split(' '));
const words=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim().split(/\s+/u).filter(Boolean);
const stem=(s:string)=>s.length>=5&&s.endsWith('s')&&!s.endsWith('ss')?s.slice(0,-1):s;
// Broad queries should lead to the service or direct contact, before a specialist example.
const broad=new Map<string,string>([
 ['react native','/services/mobile-app-development'],['aws lambda','/services/cloud-it-support'],['typescript lambda','/services/cloud-it-support'],
 ['postgresql','/services/data-analytics'],['support','/services/cloud-it-support'],['it support','/services/cloud-it-support'],['hybrid search','/services/ai-solutions'],
 ['corpus','/guides/financial-document-corpus'],['search precision','/guides/hybrid-search-precision'],['microvm','/guides/isolated-ai-workspaces'],
 ['research agent','/guides/ai-research-agents'],['research agents','/guides/ai-research-agents'],['data engineering','/services/data-analytics'],['ai','/services/ai-solutions'],['ai agents','/services/ai-solutions'],
 ['वेबसाइट','/services/custom-web-applications'],['વેબસાઇટ','/services/custom-web-applications'],['વેબસાઈટ','/services/custom-web-applications'],
 ['वेब','/services/custom-web-applications'],['વેબ','/services/custom-web-applications'],
 ['सॉफ़्टवेयर','/services'],['सॉफ्टवेयर','/services'],['સૉફ્ટવેર','/services'],['સોફ્ટવેર','/services'],
 ['ઈમેઇલ','/contact'],['ઈમેલ','/contact'],['ईमेल','/contact'],['કામ','/services'],
 ['part time','/freelance'],['hire','/freelance'],['freelance','/freelance'],['freelancer','/freelance'],['hire developer','/freelance'],
 ['example','/guides'],['examples','/guides'],['project brief','/guides/how-to-write-a-software-project-brief'],
 ['company','/about'],['agency','/services'],['developer','/services'],['partner','/services'],
 ['app development','/services/mobile-app-development'],['mobile','/services/mobile-app-development'],
 ['rag','/services/ai-solutions'],['livekit','/services/ai-solutions'],['voice ai','/services/ai-solutions'],['voice agent','/services/ai-solutions'],['financial data','/services/data-analytics'],
 ['website fix','/services/cloud-it-support'],['fix website','/services/cloud-it-support'],
 ['whats app','/contact'],['how much','/contact'],['how much charge','/contact'],['much charge','/contact'],
 ['software','/services'],['it','/services'],['it services','/services'],['software development','/services'],
 ['website','/services/custom-web-applications'],['websites','/services/custom-web-applications'],
 ['contact form','/contact'],['online form','/contact'],['ask online','/contact'],['send a question','/contact'],
 ['ask a question','/contact'],['zoho form','/contact'],['zoho forms','/contact'],['enquiry form','/contact'],
 ['सवाल पूछें','/contact'],['संपर्क फ़ॉर्म','/contact'],['પ્રશ્ન પૂછો','/contact'],['સંપર્ક ફોર્મ','/contact'],
 ['email','/contact'],['phone','/contact'],['quote','/contact'],['request quote','/contact'],['get in touch','/contact'],['meeting','/contact']
]);
const records=directory.map(entry=>{
 const title=words(entry[0]),tags=words(entry[2]);
 const translations=names[entry[1].split('#')[0]].map(s=>words(s));
 const headings=[title,...translations];
 const native=translations.flat().filter(s=>/[^a-z0-9]/.test(s));
 return {entry,title,headings:headings.map(parts=>parts.join(' ')),all:[...title,...tags,...native]};
});
export function searchPages(raw:string,limit=6):Entry[]{
 const wordsIn=words(raw.slice(0,120));
 const terms=[...new Set(wordsIn.filter(w=>!ignore.has(w)&&w.length>=2))].slice(0,12);
 if(!raw.trim())return directory.slice(0,Math.min(6,limit));
 if(!terms.length&&wordsIn.length===1&&wordsIn[0]==='it')terms.push('it');
 const phrase=wordsIn.join(' ');
 const exact=records.find(r=>r.headings.includes(phrase));
 const preferred=exact?.entry[1]??broad.get(phrase)??broad.get(terms.join(' '));
 if(!terms.length&&!preferred)return [];
 const ranked=records.map(({entry,title,all})=>{
   let matches=entry[1]===preferred?20:0,points=0;
   for(const q of terms){
     const equals=(s:string)=>stem(s)===stem(q);
     const begins=(s:string)=>q.length>=3&&s.startsWith(q);
     const score=title.some(equals)?6:all.some(equals)?4:title.some(begins)?3:all.some(begins)?2:0;
     if(score){matches++;points+=score}
   }
   return {entry,matches,points};
 }).filter(v=>v.matches>0).sort((a,b)=>b.matches-a.matches||b.points-a.points);
 return ranked.slice(0,limit).map(row=>row.entry);
}

export const searchDestinations=searchPages;
