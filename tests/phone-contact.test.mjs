import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {encode} from 'uqr';
import {site} from '../src/data/site.ts';

const read=path=>readFileSync('dist/'+path,'utf8');
const html=read('contact.html');
const file='downloads/hardik-prajapati.vcf';

test('contact file has exactly the approved business details and works without client scripts',()=>{
 const card=read(file);
 assert.deepEqual(card.split('\r\n'),[
   'BEGIN:VCARD','VERSION:3.0','N:Prajapati;Hardik;;;','FN:Hardik Prajapati',
   'ORG:Aresyn Technologies','TITLE:Software Engineer','TEL;TYPE=WORK,CELL:+918160772870',
   'EMAIL;TYPE=INTERNET,WORK:hardik@aresyntechnologies.com','URL:https://aresyntechnologies.com',
   'END:VCARD',''
 ]);
 assert.ok(card.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
 assert.ok(card.includes(':'+site.phoneE164+'\r\n'));
 assert.ok(card.includes(':'+site.email+'\r\n'));
 assert.ok(card.includes(':'+site.url+'\r\n'));
 assert.ok(card.includes('ORG:'+site.name+'\r\n'));
 assert.match(html,/<a [^>]*href="\/downloads\/hardik-prajapati\.vcf" download="Hardik-Prajapati\.vcf" type="text\/vcard" rel="nofollow"/);
 assert.ok(html.indexOf(file)<html.indexOf('id="composer"'));
 assert.doesNotMatch(read('sitemap-0.xml'),/\.vcf/);
 const headers=read('_headers').split('/'+file+'\n')[1].split('\n/')[0];
 assert.match(headers,/Content-Type: text\/vcard; charset=utf-8/);
 assert.match(headers,/Content-Disposition: attachment; filename="Hardik-Prajapati\.vcf"/);
 assert.match(headers,/X-Robots-Tag: noindex/);
});

test('the inline WhatsApp QR is a fixed phone link with no draft or tracking fields',()=>{
 const codes=html.match(/<svg\b[^>]*data-chat-code[^>]*>[\s\S]*?<\/svg>/g);
 assert.equal(codes?.length,1);
 const [svg]=codes;
 const target='https://wa.me/918160772870';
 assert.equal(site.whatsapp,target);
 assert.ok(html.includes('href="'+target+'"'));
 assert.match(svg,/role="img" aria-label="Scan this code to open a WhatsApp chat with Hardik Prajapati"/);
 assert.doesNotMatch(svg,/\bhref|<script|<image|data:|https?:\/\//);
 const {size,data}=encode(target,{ecc:'Q',border:4});
 assert.ok(svg.includes('viewBox="0 0 '+size+' '+size+'"'));
 const pixels=Array.from({length:size},()=>Array(size).fill(false));
 const blocks=[...svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g)];
 for(const [,x,y] of blocks){
  assert.ok(x>=4&&y>=4&&x<size-4&&y<size-4);
  assert.equal(pixels[y][x],false);
  pixels[y][x]=true;
 }
 assert.deepEqual(pixels,data);
 assert.ok(svg.includes('d="'+blocks.map(m=>m[0]).join('')+'"'));
});
