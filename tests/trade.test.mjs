import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {whatsappRoute} from '../src/lib/firstContact.ts';
import {fields,makeBrief} from '../src/data/brief.ts';
import {imports,market,pct} from '../src/data/markets.ts';
import {asCsv} from '../src/lib/files.ts';
import {chatLink,emailLink,site} from '../src/data/site.ts';
const dist='dist/';
const files=readdirSync(dist,{recursive:true});
const read=path=>readFileSync(dist+path,'utf8');
const pages=files.filter(f=>f.endsWith('.html'));
const htmlPath=path=>path==='/'?'index.html':path.slice(1)+'.html';
const resolve=path=>existsSync(dist+path.slice(1))&&!files.includes(htmlPath(path))?path.slice(1):htmlPath(path);
test('market values, date, uniqueness, scale and product coverage',()=>{
 const ids=new Set(imports.map(x=>x.url));
 assert.equal(ids.size,imports.length);
 for(const d of imports){
  assert.ok(d.world>0 && d.india>0 && d.india<d.world && d.name);
  assert.ok(d.url.endsWith(d.code)&&d.url.includes('/'+d.iso+'/')&&d.url.includes('/'+d.year+'/'));
 }
 for(const code of ['630231','630260','630291'])assert.equal(imports.filter(d=>d.code===code&&d.year==='2025').length,11);
 assert.equal(pct(market('NLD').share),'4.6%');
 assert.equal(pct(market('DNK').share),'17.8%');
 assert.equal(market('EUN').india,76536.45);
 assert.equal(market('FIN','630231','2024').world,16388.39);
});
test('brief completeness, categories, special characters and correct draft recipients',()=>{
 const data=Object.fromEntries(fields.map(([k])=>[k,'  ']));
 assert.equal(makeBrief('other',true,data).missing.length,7);
 const input='Crème & navy #2 + thread?\n<note> 100%';
 data.spec=input;
 const brief=makeBrief('630260',true,data);
 assert.equal(brief.missing.length,6);assert.match(brief.text,/Supplier search in India/);assert.match(brief.text,/laundering/);
 const chat=new URL(chatLink(brief.text)), mail=new URL(emailLink(brief.title,brief.text));
 assert.equal(chat.host,'wa.me');assert.equal(chat.pathname,'/918160772870');
 assert.equal(mail.pathname,'hardik@aresyntechnologies.com');
 assert.equal(mail.searchParams.get('body'),brief.text);assert.equal(chat.searchParams.get('text'),brief.text);
 assert.ok(brief.text.includes(input));
});
test('export safely quotes cells and neutralises formula-like inputs',()=>{
 const csv=asCsv([[' =SUM(1,2)','+x','@a','-a','"sample"','plain, text',3]]);
 assert.ok(csv.includes("' =SUM")&&csv.includes("'+x")&&csv.includes("'@a")&&csv.includes("'-a"));
 assert.ok(csv.includes('"""sample"""')&&csv.endsWith(',"3"'));
});
test('public output contains no service rates or retired contact data',()=>{
 for(const file of files.filter(f=>/\.(html|xml|txt|js|json)$/.test(f))){
   assert.doesNotMatch(read(file),/₹|€|\$[0-9][0-9]+|\bpricing\b|\bpriceRange\b|\bpriceCurrency\b|\bhourly rates?\b|\bINR\b|919825435267|aresyntechnoligies|resend\.com|[\w-]+@gmail\.com|\/Users\/|user\.txt/i,file);
 }
 assert.ok(!files.some(f=>f.startsWith('cost/')||f.includes('calculator')));
});
test('canonical pages, static links, schema, robots, CSP-compatible scripts and sitemap agree',()=>{
 const map=read('sitemap-0.xml');
 const paths=new Set([...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
 assert.equal(pages.length-1,paths.size);
 const titles=new Set();
 for(const file of pages){
   const html=read(file);
   assert.equal((html.match(/<h1[ >]/g)||[]).length,1,file);
   const title=html.match(/<title>(.*?)<\/title>/)[1];assert.ok(!titles.has(title),title);titles.add(title);
   assert.match(html,/<meta name="description" content="[^"]+"/);
   const canon=new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]);
   assert.equal(canon.origin,site.url);
   assert.equal(htmlPath(canon.pathname),file);
   assert.equal(paths.has(canon.pathname),file!=='404.html');
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
   assert.ok(graph.some(n=>n['@type']==='Organization'&&n.email===site.email&&n.telephone===site.phoneE164));
   assert.doesNotMatch(html,/<script type="module">/);
   for(const [,link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
     const path=new URL(link,site.url).pathname;
     assert.ok(files.includes(resolve(path))||whatsappRoute(path),file+' → '+path);
   }
 }
 for(const agent of ['OAI-SearchBot','ChatGPT-User','Googlebot','Bingbot','PerplexityBot','Claude-SearchBot'])assert.ok(read('robots.txt').includes('User-agent: '+agent+'\nAllow: /'));
 for(const f of ['llms.txt','llms-full.txt']){
   assert.ok(read(f).includes(site.email));for(const [,path] of read(f).matchAll(/\(https:\/\/aresyntechnologies\.com(\/[^)]+)\)/g)){
     if(path==='/aresyn-software-and-it.pdf'||path==='/data/record-matcher-v1.txt'){
       assert.ok(files.includes(path.slice(1)),path);
       assert.ok(read(path.slice(1)).startsWith(path.endsWith('.pdf')?'%PDF-':'Aresyn Technologies | Record matcher v1'),path);
     }else{
       const [page,anchor,...extra]=path.split('#');
       assert.ok(paths.has(page),path);
       if(anchor!==undefined){
         assert.equal(extra.length,0,path);
         assert.match(anchor,/^[a-z][a-z0-9-]*$/,path);
         assert.equal(read(resolve(page)).split('id="'+anchor+'"').length,2,path);
       }
     }
   }
 }
});
