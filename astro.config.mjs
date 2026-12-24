import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site:'https://aresyntechnologies.com',
  output:'static',trailingSlash:'never',build:{format:'file'},compressHTML:true,
  vite:{build:{assetsInlineLimit:0}},
  integrations:[sitemap({filter:page=>!page.includes('/404')})]
});
