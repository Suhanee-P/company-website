# Aresyn Trade

India–EU buyer research, supplier research and trade operations software from [Aresyn Technologies](https://aresyntechnologies.com). The site uses Astro, local web fonts and Cloudflare Workers static assets.

## Local checks

Use Node 22.12+ or 24. Run `npm ci`, `npm run check`, then `npm test` to build and test the rendered site. Run `npm run worker:dev` after building to verify redirects, security headers and the 404 response. Use `npm run dev` during editing.

The existing Cloudflare Workers Builds connection deploys the main branch using `wrangler.jsonc`. Review the branch preview, then check production HTML, the sitemap, legacy redirects, mobile navigation and both enquiry links. Roll back via Workers deployments or revert the release commit. Avoid force pushes.

## Content and data

- `src/data/site.ts` defines the organisation and contact routes.
- `src/data/markets.ts` contains UN Comtrade data from World Bank WITS. Each row links to its corresponding trade table. Use the same reporter, partner, period, unit and product definition when refreshing. Member reports and external EU totals have different coverage.
- `src/data/profiles.ts` contains illustrative research. Confirm company claims and current availability at the linked sources before using an example commercially. Keep public evidence distinct from a conversation or order.
- `src/data/guides.ts` and `src/data/services.ts` supply the website and machine-readable summaries. Update the review date when the content is checked. Refresh or archive dated event pages when events have passed.
- `public/cotton-bedding-brief.pdf` is the public one-page sample. `node scripts/share-card.mjs` regenerates the social card from the illustrative textile artwork.

The site stores no lead database. Email and WhatsApp links open editable messages. Only a user-sent message reaches the company. The sample tracker uses browser local storage and exports CSV. The historical email API is retired. No mail credentials, account notes, private customer records or commercial terms belong in this repository.
