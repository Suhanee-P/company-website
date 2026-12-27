import {names} from '../data/searchLanguages.ts';
import {stockCases} from '../data/stockCases.ts';

// A closed directory of public destinations. Visitor terms never become URLs.
export type Entry = readonly [name:string, path:string, keywords:string];
export const directory:readonly Entry[]=[
 ['Compare shop and warehouse stock','/guides/inventory-stock-sync#stock-check','inventory mismatch stock count wrong out of sync oversell overselling online available stores quantities reserved shopify ecommerce woocommerce warehouse erp holds sku sell shop limit channel allocation marketplace dedicated inventory સ્ટોક સ્ટોકનો માલ દુકાન જથ્થો ગોડાઉન माल गोदाम दुकान स्टॉक भंडार lagerbestand'],
 ['Check a physical stock count against the ERP','/guides/physical-stock-count#count-check','physical shelf count dispatch timing difference stocktake cycle counting piece short posted warehouse stock reconciliation barcode bin check stocktaking audit स्टॉक गिनती गणना माल शेल्फ स्टॉकटेक સ્ટોક ગણતરી જથ્થો ગણવો શેલ્ફ'],
 ['Route website enquiries into a CRM','/guides/website-enquiries-to-crm#route-test','enquiry inquiry inquiries missing lost lead leads contact forms repeated duplicate follow up sales assign crm zoho webhook requests website questions પૂછપરછ સંપર્કપત્ર પૂછતાછ ફોર્મ લીડ पूछताछ फॉर्म लीड लीड्स'],
 ['Read a purchase order PDF and email','/tools/order-reader','AI extraction compare copy retyping manual data entry sales orders attachment invoice document reader difference revision dates messages पीडीएफ ऑर्डर आर्डर ઓર્ડર પીડીએફ bestellung'],
 ['Find European buyers','/services/eu-buyer-research','buyer importers distributors customers export companies EU Netherlands Germany market research target product textiles towels europe खरीदार ग्राहक ગ્રાહક ખરીદદાર નિકાસ europa'],
 ['Find and compare Indian suppliers','/services/india-sourcing','factory manufacturers sourcing vendor India Gujarat factories import quotations supplier ખરીદી સપ્લાયર પુરવઠો आपूर्तिकर्ता भारत lieferanten'],
 ['Contact Hardik','/contact','phone number call meeting email whatsapp callback message address ask question online reply form without app speak team quote enquiry request discuss talk consultation book cost estimate charge charges sales फ़ोन नंबर जुड़ें बात बातचीत નંબર જોડાવું વાત सम्पर्क संपर्क फोन हार्दिक ईमेल હાર્દિક ઈમેલ સંપર્ક ફોન व्हाट्सऐप વોટ્સએપ kontakt'],
 ['ERP and API integration','/services/erp-api-integration#replay','replay implementation partner connect systems order sync erpnext sap odoo tally webhook repeated duplicate event import ecommerce integrations crm orders automation two systems एपीआई જોડાણ'],
 ['AI and workflow automation','/services/ai-solutions','artificial intelligence automate manual tasks document extraction invoice order reading repetitive work chatbot machine learning एआई ऑटोमेशन એઆઈ ઓટોમેશન'],
 ['Websites, web apps and customer portals','/services/custom-web-applications','build company developer agency website websites web application development custom dashboard login B2B ecommerce booking business site SaaS frontend backend वेबसाइट वेबसाइट्स बनवानी बनानी બનાવવી બનાવડાવવી વેબસાઇટ વેબસાઈટ'],
 ['Mobile app development','/services/mobile-app-development','phone एप्लीकेशन एप्लिकेशन એપ્લિકેશન applications app company developer engineer android ios tablet offline barcode scan devices mobile apps मोबाइल ऐप एप એપ મોબાઇલ મોબાઈલ ઍપ'],
 ['Data and reporting','/services/data-analytics','spreadsheet excel एक्सेल એક્સેલ analytics dashboard reconcile wrong totals reports business intelligence power bi report mismatch डेटा રિપોર્ટ'],
 ['Cloud and IT support','/services/cloud-it-support','cloud hosting maintain maintenance downtime website slow migration backup recovery performance broken fix repair server AWS Azure DevOps reliability आईटी क्लाउड सपोर्ट ક્લાઉડ સપોર્ટ'],
 ['Compare two versions of an order','/tools/order-changes','purchase order changes revised revision delivery dates quantity item code differences earlier replacement'],
 ['Check quantities per carton and pallet','/tools/case-packs','case pack pieces packs pallets carton box shortage sheets units towels tissue refill packaging order ગણો ડબ્બા બોક્સ પેક પેલેટ નંગ हिसाब डिब्बे गिनें पैक'],
 ['Plan corrugated board cuts','/tools/trim-planner','cutting trim optimisation optimization layout boxes waste paper roll reel width રીલ કાપ કટિંગ બોક્સ પૂંઠું બચત કચરો रील कटिंग कटाई गत्ता डिब्बे strip cardboard deckle slitter packaging corrugator'],
 ['Compare raw material stock','/tools/material-stock','factory check excel spreadsheet erp records movement inventory missing receipts goods incoming outgoing issues inward outward count physical reconciliation counting production warehouse closing running balance register ledger equal totals offsetting movements cancel same total balances recount erpnext voucher transaction statement slips ચલ સિલક જમા ઉધાર चल शेष बही weight quantity difference kg materials steel stores માલનો જથ્થાનો હિસાબ માલની આવક જાવક हिसाब आवक जावक કાચો માલ કાચા સરવાળો કાચોમાલ કાચામાલના ગણતરી कच्चा कच्चे माल मिलान गिनती वजन materialbestand'],
 ['Match two CSV lists','/tools/match-records','proof of delivery pod epod carrier shipment numbers consignment stop dispatch logistics freight packages डिलीवरी प्रमाण डिलीवरी का सबूत डिलीवरी रसीद ડિલિવરી પુરાવો પાવતી પહોંચ માલની ડિલિવરીનો liefernachweis abliefernachweis sku spreadsheets reconcile files duplicates reviews merge mismatch supplier codes receipts catalogue music cues matching records excel'],
 ['Check an order before import','/tools/order-check','purchase orders carton item code csv validate exceptions human review worksheet'],
 ['Hand over shift notes offline','/tools/field-notes','german english जर्मन हस्तांतरण शिफ्ट જર્મન શિફ્ટ maintenance captions subtitles transcript recording audio training search knowledge shift notes srt vtt deutsch schichtübergabe'],
 ['Write a software project brief','/tools/software-brief','requirements scope plan builder project specification define describe app idea feature checklist'],
 ['Check an ERP import file','/guides/check-erp-import-files','spreadsheet migration rows rejected csv upload duplicate errors inventory data columns validate erp check'],
 ['Plan a customer portal','/guides/customer-portal-requirements','permissions login roles client access requirements features web application account'],
 ['Test a backup restore','/guides/test-a-backup-restore','recover recovery backup database downtime restore cloud copies testing'],
 ['Test AI document extraction','/guides/test-ai-document-extraction','pdf accuracy reading human review measure errors scanned files checklist records AI'],
 ['Write better software requirements','/guides/how-to-write-a-software-project-brief','project brief acceptance checklist scope planning requirements developer'],
 ['Choose custom software or SaaS','/guides/custom-software-vs-saas','build buy subscribe existing tool off shelf decision platform'],
 ['Explore in-house software and IT services','/services','development engineer agency agencies partner company digital services software capabilities all options technology Gujarat India EU सॉफ्टवेयर सॉफ़्टवेयर तकनीक सेवाएं સેવાઓ સોફ્ટવેર સૉફ્ટવેર'],
 ['Explore India–EU trade services','/trade','trading import export support sourcing samples manufacturing textile भारत निर्यात વેપાર યુરોપ આયાત'],
 ['Track export enquiries and orders','/services/trade-workflow-software','sales software export management follow up enquiries orders sample register order entry automation crm'],
 ['Prepare export documents for review','/services/export-document-readiness','documentation customs evidence origin records documents shipment compliance file broker निर्यात દસ્તાવેજો'],
 ['Compare European import markets','/tools/markets','trade data cotton linen countries exports EU India market size WITS compare statistics'],
 ['Build a product brief','/tools/brief','trade specification buyer supplier sample production minimum order requirements MOQ sourcing'],
 ['Check sheet dimensions after washing','/tools/sheet-size','textile cotton bed linen width length roll fabric shrinkage size wash'],
 ['Track buyer samples','/tools/tracker','requests follow up trade fair export prospects enquiry sample log next action સૅમ્પલ સેમ્પલ નમૂનો नमूना'],
 ['Trace a production lot','/tools/lot-trace','factory handover shipment origin lot register cotton movements batch missing records traceability'],
 ['Check brass sleeve capacity','/guides/brass-sleeves-capacity#capacity-check','german sourcing manufacturing quantity factory production volume metal engineering Germany supplier'],
 ['Follow up after Heimtextil','/guides/heimtextil-frankfurt-follow-up','trade fair Frankfurt buyer sample textile'],
 ['Research bed linen buyers','/guides/european-bed-linen-buyers','cotton bedding distributors EU European wholesale sales market research retailers'],
 ['Organise India–EU origin evidence','/guides/india-eu-origin-records','FTA free trade agreement customs records supporting proof export file origin documentation'],
 ['Screen a Finland textile request','/guides/finland-textiles-distribution','EEN finnish distributor towels opportunity wholesale textile'],
 ['Compare Indian supplier quotes','/guides/india-supplier-rfq','sourcing rfq quotations quote questions factory sample checklist compare suppliers'],
 ['Decide when to automate order entry','/guides/when-to-automate-order-entry','retyping repeated orders spreadsheet export workflow automation decision'],
 ['Cotton bedding market research','/research','european buyer examples Netherlands Denmark textile bed linen market buyer profiles cotton sheets કાપડ કપડાં સુતરાઉ कपड़ा कपड़े सूती वस्त्र'],
 ['Review distribution requests','/research/distribution-requests','EEN Europe network opportunities mandates distributors tissue wholesale professional hygiene bath tissue'],
 ['Company profile and worked examples','/resources','one page PDF downloads pilot capability brochure profile examples sample tools demos demonstration work portfolio નમૂનાઓ उदाहरण सैंपल ઉદાહરણ'],
 ['All tools','/tools','calculators interactive software trade demonstrations demos examples'],
 ['All guides and checklists','/guides','learning articles process examples fields how to checklists'],
 ['About Aresyn Technologies','/about','Hardik Prajapati experience team based Gujarat Anand business about company location languages'],
 ['Privacy and contact choices','/privacy','personal information data privacy cookies tracking storage delete policy'],
 ['Aresyn homepage','/','home English India EU Gujarat start'],
 ['ગુજરાતી · Gujarati','/gu','ગુજરાતી gujarati language India'],
 ['हिन्दी · Hindi','/hi','हिंदी हिन्दी hindi language India']
];
const ignore=new Set('a an and are at can could do does doesnt for from get how i in into is it me my need not of on or our the to us we what where which with work would you your help should want looking please also am like છે શું અને કરો કેવી રીતે કે કોણ હું માટે વિશે છો તમારી मेरा हम में कैसे क्या की के और करें लिए पर है का हैं से चाहिए'.split(' '));
const words=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim().split(/\s+/u).filter(Boolean);
const stem=(s:string)=>s.length>=5&&s.endsWith('s')&&!s.endsWith('ss')?s.slice(0,-1):s;
// Broad queries should lead to the service or direct contact, before a specialist example.
const broad=new Map<string,string>([
 ['वेबसाइट','/services/custom-web-applications'],['વેબસાઇટ','/services/custom-web-applications'],['વેબસાઈટ','/services/custom-web-applications'],
 ['वेब','/services/custom-web-applications'],['વેબ','/services/custom-web-applications'],
 ['सॉफ़्टवेयर','/services'],['सॉफ्टवेयर','/services'],['સૉફ્ટવેર','/services'],['સોફ્ટવેર','/services'],
 ['ઈમેઇલ','/contact'],['ઈમેલ','/contact'],['ईमेल','/contact'],['કામ','/services'],
 ['sample work','/resources'],['work samples','/resources'],['examples','/resources'],['show examples','/resources'],
 ['company','/about'],['agency','/services'],['developer','/services'],['partner','/services'],
 ['app development','/services/mobile-app-development'],['mobile','/services/mobile-app-development'],
 ['website fix','/services/cloud-it-support'],['fix website','/services/cloud-it-support'],
 ['whats app','/contact'],['how much','/contact'],['how much charge','/contact'],['much charge','/contact'],
 ['get estimate','/contact'],['સંપર્ક','/contact'],['संपर्क','/contact'],['કાપડ','/research'],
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

// Send a specific question to the right example on the winning page. If two
// different examples are requested, leave the visitor at the general picker.
export function searchDestinations(raw:string,limit=6):Entry[]{
 const rows=searchPages(raw,limit);
 const first=rows[0];
 if(!first||first[1]!=='/tools/material-stock')return rows;
 const phrase=words(raw.slice(0,120)).join(' ');
 const cues={
  offset:/\b(?:(?:equal|same|matching) totals?|offsetting movements?|movements? cancel)\b/,
  ledger:/\brunning balances?\b/,
  counted:/\brecount\b/,
  missing:/\bmissing issues?\b/
 };
 const candidates=stockCases.filter(c=>cues[c.id].test(phrase));
 if(candidates.length===1){
   const fixed=candidates[0];
   rows[0]=[first[0]+' · '+fixed.label,first[1]+fixed.fragment,first[2]];
 }
 return rows;
}
