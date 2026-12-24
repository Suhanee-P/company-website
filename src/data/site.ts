export const site = {
  name: 'Aresyn Technologies', shortName: 'Aresyn', url: 'https://aresyntechnologies.com',
  tagline: 'In-house software and IT services for India and the EU',
  description: 'Aresyn Technologies builds software in-house for businesses in India and the European Union. We deliver AI automation, integrations, web and mobile apps, reporting and cloud support. Aresyn Trade provides buyer and supplier research between India and the EU.',
  email: 'hardik@aresyntechnologies.com', general: 'contact@aresyntechnologies.com',
  phoneDisplay: '+91 816 077 2870', phoneE164: '+918160772870', whatsapp: 'https://wa.me/918160772870',
  location: {city:'',region:'Gujarat',country:'India',countryCode:'IN'},
  updated:'2026-12-24'
} as const;
export const nav = [
  ['/services','Software & IT'], ['/trade','Trade services'], ['/tools','Tools'], ['/guides','Guides'], ['/about','About']
] as const;
export function emailLink(subject:string, body:string) {
  return 'mailto:' + site.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
export const chatLink = (body:string) => site.whatsapp + '?text=' + encodeURIComponent(body);
