# Aresyn Technologies

[Aresyn Technologies](https://aresyntechnologies.com) provides in-house software development and IT for India and the EU. [Aresyn Trade](https://aresyntechnologies.com/trade) is the specialist research, sourcing and document service. The site uses Astro, local web fonts and Cloudflare Workers static assets.

## Local checks

Use Node 24.14 or a compatible later 24.x version. Run `npm ci`, `npm run check`, then `npm test` to build and test the rendered site. Run `npm run worker:dev` after building to verify redirects, security headers and the 404 response. Use `npm run dev` during editing.

## Release

Push reviewed code to GitHub, then check the latest production version in Cloudflare. The Workers Builds integration reported a Git installation error on 24 December 2026. Until a new Git push is confirmed on the production domain, use the release command from a clean checkout of the intended main commit.

1. Run `npx wrangler whoami` to check the signed-in account. For a temporary session use `npx wrangler login --scopes account:read user:read workers_scripts:write`.
2. Run `npm run release -- --message "Release $(git rev-parse --short HEAD)"`. This runs checks, builds, tests and deploys the configured Worker with dashboard variables preserved. Check `npx wrangler deployments status --name company-website` and inspect the apex domain. The www redirect is a separate Cloudflare Single Redirect for the exact www hostname.
3. Verify primary pages, static assets, retired links, the correct contact details, mobile navigation and sitemap. Use the previous Workers version to roll back a bad deployment or revert the source commit. Log out of a temporary Wrangler session with `npx wrangler logout`.

## Search visibility

The contact page generates the WhatsApp code from `site.whatsapp` at build time using `uqr`. It is a fixed link. A visitor's draft is only used in the separate message links. Keep a four-module margin, test the result with an independent reader and compare the business vCard against the published details. The file has an explicit download filename, text/vcard content type and noindex response header. Exclude the .vcf from document indexing when reviewing the managed search instance.

Keep the public Google and Bing verification tags on the homepage. The sitemap index lives at `/sitemap-index.xml`. The optional IndexNow challenge file is generated at build time from `INDEXNOW_KEY` in the environment or the ignored local `.env.local`. Use the same value at build and submission. For a new deployment machine, configure a new random hexadecimal value if needed. Never commit local environment files. After publication, submit only changed paths via `npm run notify-search -- / /research`. No submission runs automatically. Check the response separately from indexing or ranking.

The sitemap serialiser in `scripts/discovery.mjs` lists the local images used in the main content of each page. Add a dated entry in `src/data/revisions.ts` for each new page or material change. Preserve earlier entries for active routes. Dates also set the byline and article metadata on guide pages. Tests check that the sitemap matches the published images, pages and timestamps.

## Content and data

- `src/data/technology.ts` supplies the homepage keypad, software capability pages and contact topics. Keep the public site focused on capabilities and leave customer portfolios out of the build. Share previews use `public/aresyn-card.jpg` for technology and `public/trade-card.jpg` for trade.
- `src/data/site.ts` defines the organisation and contact routes.
- `src/data/serviceViews.ts` defines four capabilities for each service. `src/lib/serviceArt.ts` draws ten original diagrams for `/illustrations/`, guides, tools and social sharing. `ServiceDiagram.astro` provides three text steps. Keep the end position readable with motion disabled.
- `src/data/markets.ts` contains UN Comtrade data from World Bank WITS. Each row links to its corresponding trade table. Use the same reporter, partner, period, unit and product definition when refreshing. Member reports and external EU totals have different coverage.
- `src/data/profiles.ts` contains illustrative research. Confirm company claims and current availability at the linked sources before using an example commercially. Keep public evidence distinct from a conversation or order.
- The [form delivery exercise](/src/components/EnquiryCheck.astro) and `src/lib/enquiries.ts` use five fixed events. Keep contact identity separate from the source and submission reference. The exercise has no live form, mailbox or CRM connection. The guide checklist and the example each save their own local text file.
- The factory example in `/guides/brass-sleeves-capacity` uses a dated [chamber listing](https://indien.ahk.de/en/career-business-opportunities/business-opportunities/inquiries-from-germany) and invented stage limits. Recheck the official notice before treating it as current. The manufacturer handles the chamber form. `src/lib/capacity.ts` assumes steady monthly limits in accepted pieces after prior commitments, with even delivery across shipping months. It does not model changeovers or inventory.
- `src/data/guides.ts` and `src/data/services.ts` supply the website and machine-readable summaries. Update the review date when the content is checked. Refresh or archive dated event pages when events have passed.
- `public/aresyn-software-and-it.pdf` is a one-page introduction linked from About and Services. Keep the six software links, WhatsApp number, Zoho email, order example and brief QR in sync. Use fictional data and omit terms and client claims.
- `public/cotton-bedding-brief.pdf` is the public one-page sample. `node scripts/share-card.mjs` regenerates the social card from the illustrative textile artwork.

- The flat sheet size tool in `src/lib/sheet.ts` compares one specimen before washing and after drying with inclusive tolerances. Inputs use centimetres. The nominal panel estimate assumes constant retention, with side allowances added once after reversing the observed width change.
- The purchase order checker in `src/lib/order.ts` validates redacted, single-order CSV or tab-separated rows in memory. It has no ERP connection. The check log can show errors. Only a fully matched table that the user explicitly reviews can be exported as reviewed.
- `public/cotton-lot-handover.pdf` contains a fictional evidence handover and `public/order-review-pilot.pdf` describes the IT pilot. Check embedded links, example units and QR destinations whenever these documents change.

The English and German Field notes prototype at `/tools/field-notes` accepts local text, SRT and WebVTT with optional file playback. It uses an inspectable phrase matcher from `src/lib/fieldNotes.ts`. It has no speech recognition, translation, camera, microphone or cloud data processing. Keep the explicit selection and approval gate on exports, separate examples from user entries, and test both languages with a local, non-sensitive sample after changes. The German interface opens via `?lang=de`.

The build also creates `dist/downloads/aresyn-field-notes.zip` from the same editor code. The archive must contain only a standalone HTML file and a readme. Test playback on a silent fixture after a change, including opt-in keyboard controls. The [separate local draft caption program](pilot/field-notes/README.md) is outside the public build. Check it with `python3 -B -m unittest discover pilot/field-notes`. Never bundle models, recordings or transcripts.

The site stores no lead database. Email and WhatsApp links open editable messages. The optional online enquiry link on Contact and the Hindi and Gujarati contact sections points only to the blank public Zoho Forms page. Zoho receives the email and question once the visitor submits. No form embedding, drafts, topic parameters, trackers or account links belong in that URL. Before changing it, verify required fields, delivery to the business inbox and restricted access to entries from a signed-out browser. Exclude these tests from inbound counts. The sample tracker uses browser local storage and exports CSV. The historical email API is retired. No mail credentials, account notes, private customer records or commercial terms belong in this repository.


## Order delivery after a lost confirmation

The [local integration sample](pilot/order-integration/README.md) runs the same fictional order as the [browser replay](https://aresyntechnologies.com/services/erp-api-integration#replay). Run `node pilot/order-integration/demo.mjs` from the repository root on Node 24.14. The demo stops a delivery process after a database commit, then checks that retrying recovers its receipt. It runs separately from the website. The integration tests also run under `npm test`.

## Local record matcher

The data tool at `/tools/match-records` supports stock records and an optional `?example=cues` case for text-only catalogue links. Exact multi-column matching holds ambiguous rows. Each release needs explicit approval, and an incoming conflict requires the canonical replacement value. Keep the output, `public/data/record-matcher-v1.txt`, field labels and tests aligned. Use fictional identifiers and avoid claims about registry status or rights. Nothing in the matching code processes media.

## Homepage languages

English is the default. The Gujarati and Hindi versions at `/gu` and `/hi` are alternative homepages, with self-canonical URLs and reciprocal language links. Only link equivalents with hreflang. Detailed pages and tools remain in English. Keep the native labels, examples and order of services aligned with the English pages. Contact links prepare a short message in the selected language with no customer fields or example values. Never add automatic language redirection or message sending.

The site hosts [Noto Sans Gujarati](https://fontsource.org/fonts/noto-sans-gujarati) and [Noto Sans Devanagari](https://fontsource.org/fonts/noto-sans-devanagari) as unmodified script-specific Fontsource files under SIL OFL 1.1. Refresh the notices in `public/fonts` from their packages when upgrading. Check both scripts visually at narrow and wide widths and try each enquiry topic.

## Local purchase order reader

At `/tools/order-reader`, labelled text supplies candidate fields for one order line. A separate nearest-neighbour classifier suggests a queue from fictional examples. The reply is a template. A reference mismatch blocks the combination of the records. Preserve the line numbers, uncertainty indicators, approval gate and discard-on-edit behaviour. Avoid storage, network calls with inputs and any integration that automatically sends a message or changes an order.

The sample is fictional. Read its selectable PDF text through the file chooser as well as the pasted-text path before release. The Mozilla PDF.js library and worker are pinned in the lockfile and served as same-origin modules on demand. Check the response MIME types and the included Apache licence after an update. The site does not read scans. For support, use a fabricated test fixture.

## Enquiry paths and measurement

A link to `/contact#call-options` must land on a visible explanation even when scripts are blocked. Keep the optional editor hidden until both message links can reflect edits. Selecting a date only previews it. Only the proposed times explicitly added by the visitor belong in the draft. Check reopening the call panel from the footer with a topic already selected, and compare both sets of links without sending anything.

Shortcuts work with no JavaScript. `/talk/whatsapp/<topic>` accepts only fixed labels defined by `src/lib/firstContact.ts` and opens a reviewable message to the approved business number. The Worker ignores query values. A visitor’s edited text always goes straight to the chosen app. Verify the production-style links locally with `npm run worker:dev` after a build. Astro dev links directly to WhatsApp.

The Worker logs the event `aresyn_navigation` only for a user-activated document navigation to a listed page or shortcut. In Cloudflare Workers Logs group the application messages by step and topic. The two steps are `page` and `open_whatsapp`. Default invocation logging is disabled. Cloudflare still processes standard operational metadata. No per-person profiles, marketing pixels or tracking cookies are used. A browser may omit headers, crawlers can imitate them and reloads count again. Confirm actual conversations in the business inboxes.

On the pages listed in `src/lib/contactSurfaces.ts`, a second event `aresyn_contact` counts trusted visible clicks on explicitly labelled controls. Group by `step` and `topic`. The steps are `email`, `whatsapp`, `copy_address`, `save_contact` and `online_form`. The last label is accepted only for the three pages where the public form link appears. An online form click says nothing about whether an enquiry arrived. One press per step per page load can make a bodyless same-origin POST under `/talk/choice/`. It omits credentials and referrer, never reads contact URLs or fields and does not wait before opening the chosen link. The Worker accepts fixed label pairs, skips known automated requests, and respects DNT and GPC opt-outs for both types of event. QR scans, footer links and successful delivery are outside this measurement. A WhatsApp click and shortcut navigation can overlap. Never total them as contacts. A blocked request, missing browser metadata or disabled JavaScript can reduce these counts. Never loosen the site's script policy to allow an analytics script into file-handling pages.

The resources page offers HTML equivalents and context for downloadable documents. Keep its example numbers and claims aligned with the PDFs. The case pack tool counts only equal units and offers local plain-text exports.

[Browser Run signals](https://developers.cloudflare.com/browser-run/reference/automatic-request-headers/) and known search agents can appear to be normal navigation. Where present, the application uses the headers only to skip a log entry. Results still reach the requester. Count a received enquiry only in the business inbox. A successful search job, click or app opening cannot confirm it.

### Links to worked examples

The inventory sync, physical count and CRM guides and six tools have distinct 1200 × 630 JPEG previews generated by Astro at build time. The entry in `src/data/exampleLinks.ts` supplies the shared path and equivalent text. Change the diagram, alternative text and example test together whenever a worked input changes. Keep the fictional label visible. Use only public examples. Neither an edited calculator nor a visitor draft changes the preview. Messaging clients decide how a preview appears and when to refresh it.

## Search on the site

The magnifying glass opens a search dialog. Match exact Hindi, Gujarati and English titles before keyword matches. `src/data/searchLanguages.ts` supplies result titles and local destinations. On the Hindi and Gujarati homepages, show the six in-language service summaries, software overview, trade overview and contact section before sending people to the English detail pages. Keep those nine fragment identifiers in sync with the page. The directory should contain one result per published page. The browser ranks a bundled list of public destinations from `src/lib/siteSearch.ts`. There is no search API call, history log, query in a URL or lead record. Close clears the field. Keep the guide, service, tool and home language entries aligned with the public sitemap. Validate every fragment and check the keyboard path through both navigation and search. Check small screens in English, Gujarati and Hindi.

Cloudflare’s [Search for Agents](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) is separate. It indexes public content for compatible clients. Do not send visitor queries, files or contact drafts to that endpoint. A search request is not evidence of a message or commercial interest.

### Browser assistants

In browsers that provide [WebMCP](https://developer.chrome.com/docs/ai/webmcp/imperative-api), `search_aresyn` finds up to five links in the public directory. Only the case pack page also offers `compare_case_packs`. The latter uses the same whole-carton arithmetic as the manual calculator. Decimal strings preserve exact counts. A negative difference is a shortfall if the first carton count is kept with the second configuration.

Both tools are optional and read-only. They operate locally on the assistant's arguments. They do not read form fields, files, session content or storage, navigate the page, log inputs, send requests or contact anyone. No tool is shared across origins. On a page restored from browser history, the tool registers again after the previous session ends. Test the normal interface independently. The availability of browser tools makes no prediction about indexing or search rankings.

For a local check, start the Worker and open `/tools/case-packs`. A search for “ERP stock” should return a link to the inventory check. Comparing a target of 1,000 pieces with 20 per pack × 5 packs and 24 × 4 should return 10 versus 11 cartons with a difference of −40 if the carton count stays at 10. The page's own fields should be unchanged. Verify both tools with a real compatible browser before publication.

## Corrugated board planner

At `/tools/trim-planner`, the planner groups up to three exact orders with one board grade, one flute direction, one fixed width and a common cut length. Check the counts for every pattern before changing the solver. A 100-repeat block with 740 + 505 + 505 mm across a 1,800 mm reel leaves 5 m² unused at a one-metre cut length. Fractional order blocks are refused. The objective is fewest blocks, then fewest mixed blocks. The tool does not optimise for setup time, run feasibility on a particular machine or money. Keep comparison inputs out of public URLs, analytics and contact links. Tests use an independent partition enumeration to check small cases.

## Raw material stock check

At `/tools/material-stock`, compare the spreadsheet and ERP movements for one item in one store, with the same stock unit, cut-off and opening count. The standard format for either list uses the header `ref,item,store,unit,move,qty` with commas or tabs. References are case-sensitive and a repeated reference in either source stops the calculation. Positive IN and OUT quantities are represented in thousandths, with pieces restricted to whole units. Each list is limited to 250 rows and 24,000 characters.

The first fixture reconciles 400 + 120 − 165 − 35 with a ledger missing the final issue. The second shows why equal totals can hide two missing rows. The third requires a physical recount. The fourth catches an unexplained running balance even when the two movement lists and count agree. The tool saves a local review only. It does not post, value, time-order or approve movements. A matching quantity cannot detect the same omission in both inputs.

### Selected columns from a stock ledger

The ERP input also accepts exactly seven columns in any column order. Use `Item,Stock UOM,In Qty,Out Qty,Balance Qty,Warehouse,Voucher #`. These names and negative issues follow the English [ERPNext stock ledger report source](https://github.com/frappe/erpnext/blob/develop/erpnext/stock/report/stock_ledger/stock_ledger.py). Confirm the fields for your installation. This is a local arithmetic check on a prepared, anonymised extract. It has no ERP or network connection. Keep valuation, contact and other report fields out.

Use one stock unit (`kg`, `m` or `pcs`) and one reference per movement. Keep the original posting sequence and include every change. In each row, one side must be active, with a positive receipt or a negative issue. The other side must be blank or zero. Check opening, total, multi-line and stock reconciliation entries separately. A missing, repeated or ambiguous reference stops the comparison. Do not arbitrarily rename or drop duplicate rows to make the check pass.

The running check uses the previous reported quantity, or the opening quantity for the first row, plus the signed movement. The three bars separately compare the totals implied by each list and the physical count. A mismatch in any transition holds the review even when both totals agree. Order, date, unit mapping and completeness remain the user's responsibility. Each sample has its own pair of CSV files and a fixed fragment. Use `#missing-issue`, `#equal-totals`, `#recount` or `#running-balance`. A shared link and the original files always refer to the published example, even after editing. When this page is the top result, both site search and browser assistant search can link directly to a requested example. The links come from the fixed list in `src/data/stockCases.ts`. A request for more than one example leads to the general page. The personal tab offers a blank header. The local text review can contain entered identifiers and discrepancies.

When some unmatched movements raise the ERP balance and others lower it, the two bars show these effects separately. Each bar scales to the larger absolute subtotal. The signed sum equals the closing ERP balance calculated from movements minus the spreadsheet closing balance. It is independent of a physical recount or unexplained ledger steps.

## Inventory guide

The [stock comparison](https://aresyntechnologies.com/guides/inventory-stock-sync#stock-check) uses one unit, location and snapshot time. Inputs stay in the browser. Committed stock and other holds must be disjoint. Receiving the fictional delivery releases all incoming pieces immediately. Backorders and split releases need different rules. Use the 120, 24, 6 and 36 example to verify availability goes from 90 to 126 once and that the shop stays at 96 until the user changes it. With a fixed shop limit of 30, the target stays at 30 after delivery. The limit is the remaining unit allocation after orders. Zero is valid. A blank field lets the shop list all available units. Confirm the actual channel rules before making changes. Test an impossible count and check phone layouts and the text export. A contact shortcut must never include quantities.

The [physical count example](https://aresyntechnologies.com/guides/physical-stock-count#count-check) compares one dispatch with one shelf cut-off. Only an effective ERP deduction and actual departure on opposite sides of the count change the expected quantity. Never infer event order from a matching number. The quantities only enter a local text download and remain outside contact links. Contact steps from the CRM guide, CSV matcher and physical count use the fixed page labels `crm`, `matching` and `count`.

The 30 known feature paths from the old site each have a direct permanent redirect to an active service or exercise. Keep the broad fallback last. Verify both the target and the absence of an intermediate hop when deploying new routes.

## Service link previews

The static route in `src/pages/previews/[slug].jpg.ts` generates one 1200 × 630 JPEG for each service from a short, accurate example and a static copy of its original diagram. Check both the art and the type at chat size. Verify the Open Graph and Twitter URLs and alternative descriptions.

## Sample journey and map

The interactive sample at `/trade#sample-journey` uses the same measurement example as the sheet tool. Its sample decisions are illustrative. Country shares come from the market data module. The market map buttons select a country and product, and the brief uses those two public codes only. Confirm the selection and the source link after a market data update. The sample story never transmits a message.

Geography uses public-domain [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 1:50m data. The simplified European market outlines in `src/data/europe.json` use [countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson) in EPSG:3035 for display only. The coastline in `public/trade-coast.svg` uses [land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson) in an azimuthal equidistant view centred on 41°N, 38°E. The arc illustrates the two regions under study. It does not represent a physical route. The mill, sample and parcel images are AI-generated illustrations of fictional subjects.
