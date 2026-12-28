import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import sharp from 'sharp';
import {studyIds,studies} from '../src/data/engineering.ts';
import {guides} from '../src/data/guides.ts';
import {directory} from '../src/lib/siteSearch.ts';
const read=path=>readFileSync('dist/'+path,'utf8');
const banned=/\b(?:stock(?:taking)?|orders?|trades?|trading|supplier[s]?|purchas(?:e|es|ing)|cartons?|fabrics?|parcel[s]?|inventory|warehousing|wholesalers?|rfqs?|dispatches|fulfilment|towels?|samples? requests?|shipping|checkout|retailers?|oversell(?:ing)?|shopify|buyers?|merchandise|return window|curriculum vitae)\b|ऑर्डर|स्टॉक|गोदाम|ऑनलाइन स्टोर|ખરીદ|[ઑઓ]ર્ડર|સ્ટ[ૉો]ક|ગોડાઉન|PO-0738|SO-1042|GR-214/i;
test('the published site, directory, metadata and language variants are clear of old commercial examples and personal IDs',()=>{
 for(const path of readdirSync('dist',{recursive:true})){
  if(!/\.(?:txt|html|js|xml|svg|vcf)$/.test(path)||path.includes('license'))continue;
  const content=read(path).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/(\w+-)?order\s*:\s*-?\d+/g,'');
  const found=content.match(banned) ?? content.match(/\bHardik[ \t]+[A-Z][a-z]{2,}\b/);
  assert.ok(!found,path+' includes '+found?.[0]);
 }
 for(const item of directory)assert.doesNotMatch(item.join(' '),banned);
});
test('each real engineering note carries the measured scope, a distinct preview and a live path to the service',async()=>{
 const cards=new Set();
 const all=guides.filter(g=>g.proof);
 assert.equal(all.length,6);
 assert.deepEqual(all.map(g=>g.proof).sort(),[...studyIds].sort());
 for(const g of all){
  const study=studies[g.proof],slug=study.slug;
  assert.equal(g.slug,slug);
  const html=read('guides/'+slug+'.html');
  const href='/guides/'+slug;
  const file='previews/engineering/'+slug+'.jpg';
  assert.ok(html.includes('id="figure-'+g.proof+'"'));
  assert.ok(html.includes('Measurements refer to prior work'));
  assert.ok(html.includes('content="https://aresyntechnologies.com/'+file+'"'));
  assert.ok(html.includes('href="/contact?topic='+g.topic));
  assert.ok(read('llms-full.txt').includes(g.sections[1][1]));
  for(const f of ['guides.html','sitemap-0.xml','llms.txt','llms-full.txt'])assert.ok(read(f).includes(href),f+' '+href);
  const img=await sharp('dist/'+file).metadata();
  assert.deepEqual([img.width,img.height,img.format],[1200,630,'jpeg']);
  cards.add(readFileSync('dist/'+file).toString('base64'));
 }
 assert.equal(cards.size,6);
});
test('benchmark results have the correct unit, population and metric',()=>{
 const search=read('guides/hybrid-search-precision.html');
 for(const t of ['53.1%','90.8%','52 graded questions','37.7 percentage points','119 queries','76.3%','91.6%','precision@5','nDCG@10','0.69 to 0.84'])assert.ok(search.includes(t),t);
 assert.match(read('guides/isolated-ai-workspaces.html'),/median resume time fell from 1,240 ms to 616 ms/);
 const corpus=read('guides/financial-document-corpus.html');
 for(const t of ['30 TB+','12 million','13 markets','40 million files','3.66 million documents','88.6 million pages','5.6 days'])assert.ok(corpus.includes(t),t);
 for(const name of ['index','freelance'])for(const key of ['corpus','ranking','workspace'])assert.ok(read(name+'.html').includes('href="/guides/'+studies[key].slug+'"'));
});
