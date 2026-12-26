import type {Language} from './homeLanguages.ts';

// Use the public page path as the key so reordering results cannot swap translations.
// Each pair is Hindi followed by Gujarati. The example pages themselves are English.
export const names:Readonly<Record<string,readonly [string,string]>>={
 '/guides/inventory-stock-sync':['दुकान और गोदाम के स्टॉक का मिलान करें','દુકાન અને ગોડાઉનનો સ્ટૉક સરખાવો'],
 '/guides/physical-stock-count':['गिने हुए स्टॉक का ERP से मिलान करें','ગણેલા સ્ટૉકને ERP સાથે સરખાવો'],
 '/guides/website-enquiries-to-crm':['वेबसाइट से आई पूछताछ CRM में भेजें','વેબસાઇટની પૂછપરછ CRMમાં મોકલો'],
 '/tools/order-reader':['खरीद ऑर्डर की PDF और ईमेल मिलाएँ','ખરીદ ઑર્ડરની PDF અને ઈમેઇલ સરખાવો'],
 '/services/eu-buyer-research':['यूरोप में खरीदार खोजें','યુરોપમાં ખરીદદારો શોધો'],
 '/services/india-sourcing':['भारत के सप्लायर खोजें और तुलना करें','ભારતના સપ્લાયર શોધો અને સરખાવો'],
 '/contact':['हार्दिक से संपर्क करें','હાર્દિકનો સંપર્ક કરો'],
 '/services/erp-api-integration':['ERP और API को जोड़ें','ERP અને API જોડો'],
 '/services/ai-solutions':['AI से रोज़ के काम अपने आप करें','AIથી રોજિંદાં કામ આપમેળે કરો'],
 '/services/custom-web-applications':['वेबसाइट, वेब ऐप और ग्राहक पोर्टल','વેબસાઇટ, વેબ ઍપ અને ગ્રાહક પોર્ટલ'],
 '/services/mobile-app-development':['मोबाइल ऐप बनवाएँ','મોબાઇલ ઍપ બનાવડાવો'],
 '/services/data-analytics':['डेटा और रिपोर्ट','ડેટા અને રિપોર્ટ'],
 '/services/cloud-it-support':['क्लाउड और आईटी सहायता','ક્લાઉડ અને આઇટી સપોર્ટ'],
 '/tools/order-changes':['पुराने और बदले हुए ऑर्डर मिलाएँ','જૂના અને બદલાયેલા ઑર્ડર સરખાવો'],
 '/tools/case-packs':['कार्टन और पैलेट में कितने पीस आएँगे?','કાર્ટન અને પૅલેટમાં કેટલા નંગ સમાશે?'],
 '/tools/trim-planner':['गत्ते की कटाई की योजना बनाएँ','કોરુગેટેડ બોર્ડના કાપની ગોઠવણ કરો'],
 '/tools/material-stock':['कच्चे माल के स्टॉक का मिलान करें','કાચા માલના સ્ટૉકનો હિસાબ મેળવો'],
 '/tools/match-records':['दो CSV सूचियों का मिलान करें','બે CSV યાદી સરખાવો'],
 '/tools/order-check':['सिस्टम में डालने से पहले ऑर्डर जाँचें','સિસ્ટમમાં દાખલ કરતાં પહેલાં ઑર્ડર તપાસો'],
 '/tools/field-notes':['अगली शिफ़्ट के लिए ऑफ़लाइन नोट्स','પછીની શિફ્ટ માટે ઑફલાઇન નોંધો'],
 '/tools/software-brief':['अपने सॉफ़्टवेयर की ज़रूरत लिखें','સૉફ્ટવેર માટે તમારી જરૂરિયાત લખો'],
 '/guides/check-erp-import-files':['ERP में डालने से पहले फ़ाइल जाँचें','ERPમાં દાખલ કરતાં પહેલાં ફાઇલ તપાસો'],
 '/guides/customer-portal-requirements':['ग्राहक पोर्टल में क्या होना चाहिए?','ગ્રાહક પોર્ટલમાં શું હોવું જોઈએ?'],
 '/guides/test-a-backup-restore':['बैकअप से डेटा वापस लाकर देखें','બૅકઅપમાંથી ડેટા પાછો મેળવીને જુઓ'],
 '/guides/test-ai-document-extraction':['AI ने दस्तावेज़ से सही जानकारी निकाली?','AIએ દસ્તાવેજમાંથી સાચી માહિતી કાઢી?'],
 '/guides/how-to-write-a-software-project-brief':['सॉफ़्टवेयर की ज़रूरत कैसे बताएँ?','સૉફ્ટવેરની જરૂરિયાત કેવી રીતે સમજાવશો?'],
 '/guides/custom-software-vs-saas':['सॉफ़्टवेयर बनवाएँ या तैयार लें?','સૉફ્ટવેર બનાવડાવવું કે તૈયાર લેવું?'],
 '/services':['सॉफ़्टवेयर और आईटी सेवाएँ','સૉફ્ટવેર અને આઇટી સેવાઓ'],
 '/trade':['भारत और यूरोपीय संघ के बीच व्यापार','ભારત અને યુરોપિયન યુનિયન વચ્ચે વેપાર'],
 '/services/trade-workflow-software':['निर्यात की पूछताछ और ऑर्डर का रिकॉर्ड','નિકાસની પૂછપરછ અને ઑર્ડરની નોંધ'],
 '/services/export-document-readiness':['जाँच के लिए निर्यात दस्तावेज़ तैयार करें','તપાસ માટે નિકાસના દસ્તાવેજો તૈયાર કરો'],
 '/tools/markets':['यूरोप के आयात बाज़ारों की तुलना करें','યુરોપનાં આયાત બજારો સરખાવો'],
 '/tools/brief':['उत्पाद का विवरण तैयार करें','ઉત્પાદનની વિગતો તૈયાર કરો'],
 '/tools/sheet-size':['धुलाई के बाद चादर का माप जाँचें','ધોયા પછી ચાદરનું માપ તપાસો'],
 '/tools/tracker':['खरीदार को भेजे नमूनों का रिकॉर्ड','ખરીદદારને મોકલેલા નમૂનાની નોંધ'],
 '/tools/lot-trace':['उत्पादन के बैच का पता लगाएँ','ઉત્પાદન બૅચની વિગતો શોધો'],
 '/guides/brass-sleeves-capacity':['पीतल की स्लीव बनाने की क्षमता जाँचें','પિત્તળની સ્લીવ બનાવવાની ક્ષમતા તપાસો'],
 '/guides/heimtextil-frankfurt-follow-up':['Heimtextil के बाद खरीदार से बात करें','Heimtextil પછી ખરીદદારનો સંપર્ક કરો'],
 '/guides/european-bed-linen-buyers':['यूरोप में चादरों के खरीदार खोजें','યુરોપમાં ચાદરના ખરીદદારો શોધો'],
 '/guides/india-eu-origin-records':['माल कहाँ बना, इसके प्रमाण जुटाएँ','માલ ક્યાં બન્યો તેના પુરાવા સાચવો'],
 '/guides/finland-textiles-distribution':['फ़िनलैंड से आई कपड़े की माँग की जाँच करें','ફિનલૅન્ડથી આવેલી કાપડની માંગ તપાસો'],
 '/guides/india-supplier-rfq':['भारतीय सप्लायर के प्रस्तावों की तुलना करें','ભારતીય સપ્લાયરની દરખાસ્તો સરખાવો'],
 '/guides/when-to-automate-order-entry':['ऑर्डर एंट्री कब अपने आप होनी चाहिए?','ઑર્ડરની નોંધ ક્યારે આપમેળે કરવી?'],
 '/research':['सूती चादरों के बाज़ार की जानकारी','સુતરાઉ ચાદરના બજારની માહિતી'],
 '/research/distribution-requests':['वितरकों की माँग की जाँच करें','વિતરકોની માંગ તપાસો'],
 '/resources':['हमारी टीम और काम के उदाहरण','અમારી ટીમ અને કામનાં ઉદાહરણો'],
 '/tools':['सभी टूल','બધાં સાધનો'],
 '/guides':['सभी गाइड और जाँच सूचियाँ','બધી માર્ગદર્શિકા અને તપાસ યાદીઓ'],
 '/about':['Aresyn Technologies के बारे में','Aresyn Technologies વિશે'],
 '/privacy':['गोपनीयता और संपर्क के विकल्प','ગોપનીયતા અને સંપર્કના વિકલ્પો'],
 '/':['Aresyn का अंग्रेज़ी होमपेज','Aresynનું અંગ્રેજી મુખ્ય પાનું'],
 '/gu':['गुजराती में पढ़ें','ગુજરાતીમાં વાંચો'],
 '/hi':['हिन्दी में पढ़ें','હિન્દીમાં વાંચો']
};

const onPage:Readonly<Record<string,string>>={
 '/contact':'#contact','/services':'#software','/trade':'#trade',
 '/services/ai-solutions':'#svc-ai','/services/erp-api-integration':'#svc-integrations',
 '/services/custom-web-applications':'#svc-web','/services/mobile-app-development':'#svc-mobile',
 '/services/data-analytics':'#svc-data','/services/cloud-it-support':'#svc-cloud'
};
const kinds={
 en:['Tool','Guide','Service','Research','Page','Here'],
 hi:['टूल','गाइड','सेवा','शोध','पेज','इसी पेज पर'],
 gu:['સાધન','માર્ગદર્શિકા','સેવા','સંશોધન','પાનું','આ જ પાને']
};
export function searchLink(title:string,destination:string,language:Language){
 const path=destination.split('#')[0];
 const fragment=language!=='en'&&Object.hasOwn(onPage,path)?onPage[path]:null;
 const kind=fragment?5:path.startsWith('/tools/')?0:path.startsWith('/guides/')?1:
  path.startsWith('/services/')?2:path.startsWith('/research')?3:4;
 const name=language==='en'?title:names[path]?.[language==='hi'?0:1]??title;
 const hreflang=fragment?language:path==='/hi'?'hi':path==='/gu'?'gu':'en';
 return {name,href:fragment??destination,type:kinds[language][kind],hreflang};
}
