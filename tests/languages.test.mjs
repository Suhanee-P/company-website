import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {site} from '../src/data/site.ts';
import {choices,translations,languages} from '../src/data/homeLanguages.ts';
import {technology} from '../src/data/technology.ts';
const read=name=>readFileSync('dist/'+name,'utf8');
const page=path=>read((path==='/'?'index':path.slice(1))+'.html');
const abs=path=>site.url+path;
const unescape=s=>s.replaceAll('&amp;','&');

test('home languages have reciprocal links, individual canonicals and the right page language',()=>{
 assert.deepEqual(choices.map(x=>x[0]),['en','gu','hi']);
 for(const [code,name,path] of choices){
  const html=page(path);
  assert.ok(html.includes('<html lang="'+code+'">'));
  assert.ok(html.includes('rel="canonical" href="'+abs(path)+'"'));
  assert.ok(html.includes('property="og:locale" content="'+languages[code]+'"'));
  assert.equal((html.match(/<link rel="alternate" hreflang=/g)||[]).length,4);
  for(const [dest,,href] of [...choices,['x-default','English','/']]){
   assert.ok(html.includes('rel="alternate" hreflang="'+dest+'" href="'+abs(href)+'"'),name+' → '+dest);
  }
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(n=>n['@type']==='WebPage').inLanguage,code);
  assert.deepEqual(graph.find(n=>n['@type']==='WebSite').inLanguage,['en','gu','hi']);
  assert.equal(graph.filter(n=>n['@type']==='Service').length,6);
  assert.equal(graph.find(n=>n['@type']==='FAQPage').mainEntity.length,4);
  assert.ok(read('sitemap-0.xml').includes('<loc>'+abs(path)+'</loc>'));
  if(code==='en')continue;
  for(const s of ['llms.txt','llms-full.txt'])assert.ok(read(s).includes(abs(path)+')'));
  assert.ok(page('/contact').includes('href="'+path+'#contact"'));
 }
 for(const path of ['/guides','/contact','/services','/services/ai-solutions','/freelance'])assert.doesNotMatch(page(path),/<link rel="alternate" hreflang=/);
});

for(const [code,t] of Object.entries(translations)){
 const html=page('/'+code);
 test(code+' service pad, navigation anchors, examples and destinations stay aligned',()=>{
  for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes('data-open="'+t.open+'" data-close="'+t.close+'"'));
  const order=[...html.matchAll(/data-target="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(order,technology.map(s=>s.topic));
  for(const s of technology){
   const [key,name,summary,example]=t.topics[s.topic];
   for(const phrase of [key,name,summary,example,'href="#svc-'+s.topic+'"','id="svc-'+s.topic+'"','href="/services/'+s.slug+'" hreflang="en"'])assert.ok(html.includes(phrase),phrase);
  }
  assert.ok(html.includes('href="/freelance"'));
  assert.ok(html.includes('<strong>'+t.original+'</strong>'));
  assert.ok(html.includes('<strong>'+t.earlier+'</strong>'));
  assert.ok(html.includes('52')&&html.includes('Precision@5')&&html.includes('/guides/hybrid-search-precision'));
  assert.ok(html.indexOf('id="software"')<html.indexOf('id="hire"'));
  assert.doesNotMatch(html,/Anand|388001|5267\b|customer case study|<form\b/);
 });
 test(code+' eight enquiry choices include just the chosen topic, addressed only to the business',()=>{
  const opts=[...html.matchAll(/<option value="([^"]+)" data-email="([^"]+)" data-wa="([^"]+)" data-body="([^"]+)">([^<]+)<\/option>/g)];
  assert.deepEqual(opts.map(m=>m[1]),['software',...technology.map(s=>s.topic),'freelance']);
  for(const [,key,email,chat,msg,subject] of opts){
   const mail=new URL(unescape(email)),wa=new URL(unescape(chat));
   const label=key==='software'?t.general:key==='freelance'?t.hireLink:t.topics[key][1];
   assert.equal(subject,label);
   assert.equal(mail.protocol,'mailto:');
   assert.equal(mail.pathname,'hardik@aresyntechnologies.com');
   assert.equal(mail.searchParams.get('subject'),'Aresyn · '+label);
   assert.deepEqual([...mail.searchParams.keys()],['subject','body']);
   assert.equal(wa.origin+wa.pathname,'https://wa.me/918160772870');
   assert.deepEqual([...wa.searchParams.keys()],['text']);
   assert.equal(msg,t.start+label+t.end);
   assert.equal(mail.searchParams.get('body'),msg);
   assert.equal(wa.searchParams.get('text'),msg);
   assert.doesNotMatch(msg,/0738|2027|[\n\r]|https?:\/\//);
  }
 });
}
test('local script fonts and their licences match the installed upstream files',()=>{
 for(const script of ['gujarati','devanagari']){
  const base='noto-sans-'+script,stem=base+'-'+script+'-wght-normal';
  const assets=readdirSync('dist/_astro').filter(f=>f.startsWith(stem+'.')&&f.endsWith('.woff2'));
  assert.equal(assets.length,1);
  const pkg='node_modules/@fontsource-variable/'+base+'/';
  assert.ok(readFileSync('dist/_astro/'+assets[0]).equals(readFileSync(pkg+'files/'+stem+'.woff2')));
  assert.equal(read('fonts/'+base+'-license.txt'),readFileSync(pkg+'LICENSE','utf8'));
 }
});
