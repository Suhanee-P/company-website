import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {revisions} from '../src/data/revisions.ts';

const page=path=>readFileSync('dist'+(path==='/'?'/index':path)+'.html','utf8');

test('sitemap dates match the editorial record, with each service illustration on its page',()=>{
 const roots=readFileSync('dist/sitemap-index.xml','utf8');
 const xml=readFileSync('dist/sitemap-0.xml','utf8');
 const pages=[...xml.matchAll(/<url><loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>(.*?)<\/url>/g)];
 assert.equal(pages.length,Object.keys(revisions).length);
 assert.ok(roots.includes('<lastmod>'+pages.map(m=>m[2]).sort().at(-1)+'</lastmod>'));
 assert.doesNotMatch(xml,/<image:(?:caption|title|license)>/);
 const all=new Set();
 for(const [,href,last,images] of pages){
   const {pathname,origin}=new URL(href);
   const html=page(pathname);
   const {published,updated}=revisions[pathname];
   assert.equal(last,updated);
   assert.ok(published<=updated&&Date.parse(updated)<=Date.now());
   if(pathname.startsWith('/guides/')){
    assert.ok(html.includes('property="article:published_time" content="'+published+'"'));
    assert.ok(html.includes('property="article:modified_time" content="'+updated+'"'));
    assert.ok(html.includes('datetime="'+updated+'"'));
   }
   const urls=[...images.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(m=>m[1]);
   assert.equal(new Set(urls).size,urls.length);
   if(pathname.startsWith('/services/'))assert.equal(urls.filter(url=>url.includes('/illustrations/')).length,1);
   for(const url of urls){
     const image=new URL(url);
     assert.equal(image.origin,origin);
     assert.ok(html.includes('src="'+image.pathname+'"'));
     assert.ok(existsSync('dist'+image.pathname));
     all.add(image.pathname);
   }
 }
 assert.equal([...all].filter(x=>x.startsWith('/illustrations/')).length,6);
});
