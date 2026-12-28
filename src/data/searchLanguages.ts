import type {Language} from './homeLanguages.ts';

// Use the public page path as the key so reordering results cannot swap translations.
// Each pair is Hindi followed by Gujarati. The example pages themselves are English.
export const names:Readonly<Record<string,readonly [string,string]>>={
 '/guides/financial-document-corpus':["वित्तीय दस्तावेज़ों का खोज योग्य संग्रह","નાણાકીય દસ્તાવેજોનો શોધી શકાય એવો સંગ્રહ"],
 '/guides/hybrid-search-precision':["AI खोज की सटीकता कैसे मापें","AI શોધની ચોકસાઈ કેવી રીતે માપવી"],
 '/guides/ai-research-agents':["रिसर्च एजेंट के स्रोत कैसे जाँचें","રિસર્ચ એજન્ટના સ્ત્રોત કેવી રીતે ચકાસવા"],
 '/guides/isolated-ai-workspaces':["अलग AI कार्यक्षेत्र में काम फिर शुरू करें","અલગ AI કાર્યસ્થળમાં કામ ફરી શરૂ કરો"],
 '/guides/mobile-release-recovery':["मोबाइल ऐप का नया संस्करण जाँचें","મોબાઇલ ઍપની નવી આવૃત્તિ તપાસો"],
 '/guides/object-storage-migration':['डेटा माइग्रेशन के बाद फ़ाइलों की जाँच','ડેટા ખસેડ્યા પછી ફાઇલની તપાસ'],
 '/guides/test-rag-search':['RAG खोज के स्रोत जाँचें','RAG શોધના સ્રોત તપાસો'],
 '/guides/financial-data-pipelines':['पुरानी वित्तीय रिपोर्ट दोबारा बनाएँ','જૂનો નાણાકીય અહેવાલ ફરી બનાવો'],
 '/guides/livekit-sip-voice-agent':['LiveKit पर कॉल की आवाज़ जाँचें','LiveKit પર કૉલનો અવાજ તપાસો'],
 '/guides/website-enquiries-to-crm':['वेबसाइट से आई पूछताछ CRM में भेजें','વેબસાઇટની પૂછપરછ CRMમાં મોકલો'],
 '/freelance':['फ़्रीलांस डेवलपर के साथ काम करें','ફ્રીલાન્સ ડેવલપર સાથે કામ કરો'],
 '/contact':['हार्दिक से संपर्क करें','હાર્દિકનો સંપર્ક કરો'],
 '/services/erp-api-integration':['ERP और API को जोड़ें','ERP અને API જોડો'],
 '/services/ai-solutions':['AI से रोज़ के काम अपने आप करें','AIથી રોજિંદાં કામ આપમેળે કરો'],
 '/services/custom-web-applications':['वेबसाइट, वेब ऐप और ग्राहक पोर्टल','વેબસાઇટ, વેબ ઍપ અને ગ્રાહક પોર્ટલ'],
 '/services/mobile-app-development':['मोबाइल ऐप बनवाएँ','મોબાઇલ ઍપ બનાવડાવો'],
 '/services/data-analytics':['डेटा और रिपोर्ट','ડેટા અને રિપોર્ટ'],
 '/services/cloud-it-support':['क्लाउड और आईटी सहायता','ક્લાઉડ અને આઇટી સપોર્ટ'],
 '/guides/customer-portal-requirements':['ग्राहक पोर्टल में क्या होना चाहिए?','ગ્રાહક પોર્ટલમાં શું હોવું જોઈએ?'],
 '/guides/test-a-backup-restore':['बैकअप से डेटा वापस लाकर देखें','બૅકઅપમાંથી ડેટા પાછો મેળવીને જુઓ'],
 '/guides/test-ai-document-extraction':['AI ने दस्तावेज़ से सही जानकारी निकाली?','AIએ દસ્તાવેજમાંથી સાચી માહિતી કાઢી?'],
 '/guides/how-to-write-a-software-project-brief':['सॉफ़्टवेयर की ज़रूरत कैसे बताएँ?','સૉફ્ટવેરની જરૂરિયાત કેવી રીતે સમજાવશો?'],
 '/guides/custom-software-vs-saas':['सॉफ़्टवेयर बनवाएँ या तैयार लें?','સૉફ્ટવેર બનાવડાવવું કે તૈયાર લેવું?'],
 '/services':['सॉफ़्टवेयर और आईटी सेवाएँ','સૉફ્ટવેર અને આઇટી સેવાઓ'],
 '/guides':['सभी गाइड और जाँच सूचियाँ','બધી માર્ગદર્શિકા અને તપાસ યાદીઓ'],
 '/about':['Aresyn Technologies के बारे में','Aresyn Technologies વિશે'],
 '/privacy':['गोपनीयता और संपर्क के विकल्प','ગોપનીયતા અને સંપર્કના વિકલ્પો'],
 '/':['Aresyn का अंग्रेज़ी होमपेज','Aresynનું અંગ્રેજી મુખ્ય પાનું'],
 '/gu':['गुजराती में पढ़ें','ગુજરાતીમાં વાંચો'],
 '/hi':['हिन्दी में पढ़ें','હિન્દીમાં વાંચો']
};

const onPage:Readonly<Record<string,string>>={
 '/contact':'#contact','/services':'#software','/freelance':'#hire',
 '/services/ai-solutions':'#svc-ai','/services/erp-api-integration':'#svc-integrations',
 '/services/custom-web-applications':'#svc-web','/services/mobile-app-development':'#svc-mobile',
 '/services/data-analytics':'#svc-data','/services/cloud-it-support':'#svc-cloud'
};
const kinds={
 en:['Guide','Service','Page','Here'],
 hi:['गाइड','सेवा','पेज','इसी पेज पर'],
 gu:['માર્ગદર્શિકા','સેવા','પાનું','આ જ પાને']
};
export function searchLink(title:string,destination:string,language:Language){
 const path=destination.split('#')[0];
 const fragment=language!=='en'&&Object.hasOwn(onPage,path)?onPage[path]:null;
 const kind=fragment?3:path.startsWith('/guides/')?0:
  path.startsWith('/services/')||path==='/freelance'?1:2;
 const name=language==='en'?title:names[path]?.[language==='hi'?0:1]??title;
 const hreflang=fragment?language:path==='/hi'?'hi':path==='/gu'?'gu':'en';
 return {name,href:fragment??destination,type:kinds[language][kind],hreflang};
}
