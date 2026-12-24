export const site = {
  name: 'Aresyn Technologies', shortName: 'Aresyn Trade', url: 'https://aresyntechnologies.com',
  tagline: 'India–EU buyer research and sourcing',
  description: 'Aresyn Technologies in Gujarat researches European buyers for Indian manufacturers and Indian suppliers for EU importers. We also build tools for export sales teams.',
  email: 'hardik@aresyntechnologies.com', general: 'contact@aresyntechnologies.com',
  phoneDisplay: '+91 816 077 2870', phoneE164: '+918160772870', whatsapp: 'https://wa.me/918160772870',
  location: {city:'',region:'Gujarat',country:'India',countryCode:'IN'},
  updated:'2026-12-24'
} as const;
export const nav = [
  ['/services','Services'], ['/research','Sample research'], ['/tools','Tools'], ['/guides','Guides'], ['/about','About']
] as const;
export function emailLink(subject:string, body:string) {
  return 'mailto:' + site.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
export const chatLink = (body:string) => site.whatsapp + '?text=' + encodeURIComponent(body);
