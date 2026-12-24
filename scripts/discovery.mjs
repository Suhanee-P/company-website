import {readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {revisions} from '../src/data/revisions.ts';

// Astro calls serialize after rendering static HTML. Only index content images on
// the page in question, never social previews, navigation logos or data URIs.
export function describePage(item) {
  const url = new URL(item.url);
  const path = url.pathname;
  const updated = revisions[path]?.updated;
  if (!updated || Date.parse(updated) > Date.now()) throw Error('Review content date for ' + path);
  const html = readFileSync(join('dist', (path === '/' ? 'index' : path) + '.html'), 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw Error('Missing primary content on ' + path);
  const images = new Set();
  for (const [, src] of main.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)) {
    if (!/^\/[a-zA-Z0-9/_-]+\.(webp|svg|jpe?g|png|avif)$/i.test(src) || src.includes('//')) continue;
    if (!statSync(join('dist', src)).isFile()) throw Error('Missing image ' + src);
    images.add(new URL(src, url).href);
  }
  return {...item, lastmod:updated, img:[...images].map(url=>({url}))};
}
