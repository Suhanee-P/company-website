# Aresyn Technologies

[Aresyn Technologies](https://aresyntechnologies.com) builds and maintains software in Gujarat for customers across India and worldwide. The [developer page](https://aresyntechnologies.com/freelance) covers freelance projects and part-time engineering.

## Local checks

Use Node 24.14 or a compatible later 24.x version. Run `npm ci`, `npm run check`, then `npm test` to build and test the rendered site. Run `npm run worker:dev` after building to verify redirects, security headers and the 404 response. Use `npm run dev` during editing.

## Release

Push reviewed code to GitHub, then check the latest production version in Cloudflare. The Workers Builds integration reported a Git installation error on 24 December 2026. Until a new Git push is confirmed on the production domain, use the release command from a clean checkout of the intended main commit.

1. Run `npx wrangler whoami` to check the signed-in account. For a temporary session use `npx wrangler login --scopes account:read user:read workers_scripts:write`.
2. Run `npm run release -- --message "Release $(git rev-parse --short HEAD)"`. This runs checks, builds, tests and deploys the configured Worker with dashboard variables preserved. Check `npx wrangler deployments status --name company-website` and inspect the apex domain. The www redirect is a separate Cloudflare Single Redirect for the exact www hostname.
3. Verify primary pages, static assets, retired links, the correct contact details, mobile navigation and sitemap. Use the previous Workers version to roll back a bad deployment or revert the source commit. Log out of a temporary Wrangler session with `npx wrangler logout`.

## Search visibility

The contact page generates the WhatsApp code from `site.whatsapp` at build time using `uqr`. It is a fixed link. A visitor's draft is only used in the separate message links. Keep a four-module margin, test the result with an independent reader and compare the business vCard against the published details. The file has an explicit download filename, text/vcard content type and noindex response header. Exclude the .vcf from document indexing when reviewing the managed search instance.

Keep the public Google and Bing verification tags on the homepage. The sitemap index lives at `/sitemap-index.xml`. The optional IndexNow challenge file is generated at build time from `INDEXNOW_KEY` in the environment or the ignored local `.env.local`. Use the same value at build and submission. For a new deployment machine, configure a new random hexadecimal value if needed. Never commit local environment files. After publication, submit only changed paths via `npm run notify-search -- / /freelance`. No submission runs automatically. Check the response separately from indexing or ranking.

The sitemap serialiser in `scripts/discovery.mjs` lists the local images used in the main content of each page. Add a dated entry in `src/data/revisions.ts` for each new page or material change. Preserve earlier entries for active routes. Dates also set the byline and article metadata on guide pages. Tests check that the sitemap matches the published images, pages and timestamps.

## Content and data

- `src/data/technology.ts` supplies the homepage keypad, software capability pages and contact topics. Keep the public site focused on capabilities and leave customer portfolios out of the build. Share previews use `public/aresyn-card.jpg` as the site default. Rebuild this from the software keypad with `node scripts/share-card.mjs` after a build.
- `src/data/site.ts` defines the organisation and contact routes.
- `src/data/serviceViews.ts` defines four capabilities for each service. `src/lib/serviceArt.ts` draws six original diagrams for `/illustrations/`, guides and social sharing. `ServiceDiagram.astro` provides three text steps. Keep the end position readable with motion disabled.

- Keep the business contact card under `/downloads/aresyn.vcf` and verify its WhatsApp and email destinations with the page content.
- Engineering notes summarise prior work by an engineer, with test scope and limitations. Keep confidential sources, personal names, pricing, private repositories and credentials out of all outputs. Identify fictional examples separately.

## Homepage languages

English is the default. The Gujarati and Hindi versions at `/gu` and `/hi` are alternative homepages, with self-canonical URLs and reciprocal language links. Only link equivalents with hreflang. Detailed service pages remain in English. Keep the native labels, examples and order of services aligned with the English pages. Contact links prepare a short message in the selected language with no customer fields or example values. Never add automatic language redirection or message sending.

The site hosts [Noto Sans Gujarati](https://fontsource.org/fonts/noto-sans-gujarati) and [Noto Sans Devanagari](https://fontsource.org/fonts/noto-sans-devanagari) as unmodified script-specific Fontsource files under SIL OFL 1.1. Refresh the notices in `public/fonts` from their packages when upgrading. Check both scripts visually at narrow and wide widths and try each enquiry topic.

## Enquiry paths and measurement

Each guide has a short question after its byline. The native disclosure opens without JavaScript and previews the fixed question that will appear in WhatsApp or email. `src/data/guideQuestions.ts` ties each guide to one label, subject and example. Keep the question short enough to edit on a phone. The reader decides whether to send it. The header carries the service topic to the general contact editor. The original article date stays unchanged when only navigation changes.

The Worker upgrades HTTP requests on the public domain for all canonical pages, the contact card, the sitemaps, agent summaries and contact shortcuts. The www rule remains separate. The address bar should preserve service selections and fragments. Check both HTTP and HTTPS after releases. Retired pages continue to return 410 and local development continues over HTTP.

A link to `/contact#call-options` must land on a visible explanation even when scripts are blocked. Keep the optional editor hidden until both message links can reflect edits. Selecting a date only previews it. Only the proposed times explicitly added by the visitor belong in the draft. Check reopening the call panel from the footer with a topic already selected, and compare both sets of links without sending anything.

Shortcuts work with no JavaScript. `/talk/whatsapp/<topic>` accepts only fixed labels defined by `src/lib/firstContact.ts` and opens a reviewable message to the approved business number. The Worker ignores query values. A visitor’s edited text always goes straight to the chosen app. Verify the production-style links locally with `npm run worker:dev` after a build. Astro dev links directly to WhatsApp.

The Worker logs the event `aresyn_navigation` only for a user-activated document navigation to a listed page or shortcut. In Cloudflare Workers Logs group the application messages by step and topic. The two steps are `page` and `open_whatsapp`. Default invocation logging is disabled. Cloudflare still processes standard operational metadata. No per-person profiles, marketing pixels or tracking cookies are used. A browser may omit headers, crawlers can imitate them and reloads count again. Confirm actual conversations in the business inboxes.

On the pages listed in `src/lib/contactSurfaces.ts`, a second event `aresyn_contact` counts trusted visible clicks on explicitly labelled controls. Group by `step` and `topic`. The steps are `email`, `whatsapp`, `copy_address`, `save_contact` and `online_form`. The last label is accepted only for the three pages where the public form link appears. An online form click says nothing about whether an enquiry arrived. One press per step per page load can make a bodyless same-origin POST under `/talk/choice/`. It omits credentials and referrer, never reads contact URLs or fields and does not wait before opening the chosen link. The Worker accepts fixed label pairs, skips known automated requests, and respects DNT and GPC opt-outs for both types of event. QR scans, footer links and successful delivery are outside this measurement. A WhatsApp click and shortcut navigation can overlap. Never total them as contacts. A blocked request, missing browser metadata or disabled JavaScript can reduce these counts. Never loosen the site's script policy to allow an analytics script into file-handling pages.

[Browser Run signals](https://developers.cloudflare.com/browser-run/reference/automatic-request-headers/) and known search agents can appear to be normal navigation. Where present, the application uses the headers only to skip a log entry. Results still reach the requester. Count a received enquiry only in the business inbox. A successful search job, click or app opening cannot confirm it.

## Search on the site

The magnifying glass opens a search dialog. Match exact Hindi, Gujarati and English titles before keyword matches. `src/data/searchLanguages.ts` supplies result titles and local destinations. On the Hindi and Gujarati homepages, show the six in-language service summaries, software overview, freelance section and contact section before sending people to the English detail pages. Keep those nine fragment identifiers in sync with the page. The directory should contain one result per published page. The browser ranks a bundled list of public destinations from `src/lib/siteSearch.ts`. There is no search API call, history log, query in a URL or lead record. Close clears the field. Keep the guide, service, tool and home language entries aligned with the public sitemap. Validate every fragment and check the keyboard path through both navigation and search. Check small screens in English, Gujarati and Hindi.

Cloudflare’s [Search for Agents](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) is separate. It indexes public content for compatible clients. Do not send visitor queries, files or contact drafts to that endpoint. A search request is not evidence of a message or commercial interest.

## Service link previews

The static route in `src/pages/previews/[slug].jpg.ts` generates one 1200 × 630 JPEG for each service from a short, accurate example and a static copy of its original diagram. Check both the art and the type at chat size. Verify the Open Graph and Twitter URLs and alternative descriptions.

## Retired content

The Worker returns HTTP 410 and a navigable error page for retired content. Keep these URLs out of the sitemap, internal search, contact shortcuts and agent summaries. See `worker/index.js` and `tests/software-focus.test.mjs` for the list and routing checks.
