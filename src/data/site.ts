export const site = {
  name: 'Aresyn Technologies', shortName: 'Aresyn', url: 'https://aresyntechnologies.com',
  tagline: 'Software development in India for teams worldwide',
  description: 'Aresyn Technologies builds and supports software in Gujarat for clients in India and worldwide. Hire our engineers for a project or part-time help with web and mobile apps, ERP and API integrations, AI automation, reporting or cloud systems.',
  // Public respondent link only. Drafts, search terms and referral parameters stay out of it.
  questionForm: 'https://forms.zohopublic.in/hardikaresyntec1/form/AskAresynTechnologies/formperma/yCCDmOpIiE31LyvGZkYilRO-FE2LnUVqC8nQh0E3fJk',
  email: 'hardik@aresyntechnologies.com', general: 'contact@aresyntechnologies.com',
  phoneDisplay: '+91 816 077 2870', phoneE164: '+918160772870', whatsapp: 'https://wa.me/918160772870',
  location: {city:'',region:'Gujarat',country:'India',countryCode:'IN'}
} as const;
export const nav = [
  ['/services','Software & IT'], ['/freelance','Hire a developer'], ['/tools','Tools'], ['/guides','Guides'], ['/about','About']
] as const;
// Replace an isolated UTF-16 half without splitting valid characters such as emoji.
const plain=(text:string)=>text.replace(/[\uD800-\uDFFF]/gu,'�');
export function emailLink(subject:string, body:string) {
  return 'mailto:' + site.email + '?subject=' + encodeURIComponent(plain(subject)) + '&body=' + encodeURIComponent(plain(body));
}
export const chatLink = (body:string) => site.whatsapp + '?text=' + encodeURIComponent(plain(body));
// A conservative handoff threshold for the encoded link, independent of the field's character count.
export const fitsLink=(link:string)=>link.length<=1780;
export function channelDraft(subject:string,body:string){
  const message=plain(body),mail=emailLink(subject,message),chat=chatLink(message);
  return {message,links:fitsLink(mail)&&fitsLink(chat)?{mail,chat}:null};
}
