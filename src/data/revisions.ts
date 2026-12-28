// Material changes only. Keep existing publication dates when appending a revision.
// Times are the content edits or release commits in India. A rebuild never changes them.
const changes: [string, string[]][] = [
  ['2026-12-24T11:02:47+05:30', ['/guides/when-to-automate-order-entry']],
  ['2026-12-24T13:34:03+05:30', ['/guides/when-to-automate-order-entry']],
  ['2026-12-24T14:42:20+05:30', ['/tools/order-check','/tools/order-changes']],
  ['2026-12-24T15:45:35+05:30', [
    '/',
    '/contact',
    '/tools/software-brief',
    '/guides/test-ai-document-extraction',
    '/guides/custom-software-vs-saas',
    '/guides/how-to-write-a-software-project-brief',
  ]],
  ['2026-12-24T16:41:08+05:30', [
    '/about',
    '/services',
  ]],
  ['2026-12-24T16:50:02+05:30', ['/services/ai-solutions','/services/mobile-app-development']],
  ['2026-12-24T17:18:56+05:30', [
    '/tools',
    '/tools/match-records',
  ]],
  ['2026-12-24T17:47:26+05:30', [
    '/privacy',
    '/tools/field-notes',
  ]],
  ['2026-12-24T18:01:22+05:30', [
    '/guides',
    '/guides/check-erp-import-files',
    '/guides/customer-portal-requirements',
    '/guides/test-a-backup-restore',
    '/services/erp-api-integration',
    '/services/data-analytics',
    '/services/custom-web-applications',
    '/services/cloud-it-support',
  ]],
  ['2026-12-24T18:42:05+05:30', [
    '/tools/order-reader',
    '/services/ai-solutions',
    '/tools',
    '/privacy',
    '/guides/test-ai-document-extraction',
  ]],
  ['2026-12-24T18:46:07+05:30', ['/tools/order-reader']],
  ['2026-12-24T18:59:32+05:30', ['/','/contact','/gu','/hi']],
  ['2026-12-24T19:40:14+05:30', ['/contact','/tools/software-brief']],
  ['2026-12-25T22:52:36+05:30', ['/','/services','/services/ai-solutions','/services/erp-api-integration','/services/data-analytics','/services/custom-web-applications','/services/cloud-it-support','/services/mobile-app-development','/about','/guides','/tools','/tools/order-check','/tools/software-brief','/tools/case-packs','/resources','/privacy','/contact']],
  ['2026-12-25T23:28:07+05:30', [
    '/guides/website-enquiries-to-crm',
    '/guides',
    '/guides/customer-portal-requirements',
    '/guides/how-to-write-a-software-project-brief',
    '/guides/test-a-backup-restore',
    '/services/erp-api-integration',
    '/services/custom-web-applications',
  ]],
  ['2026-12-25T23:36:04+05:30', ['/services','/resources','/tools/field-notes','/tools/match-records','/tools/order-reader','/tools/software-brief']],
  ['2026-12-26T00:14:45+05:30', ['/guides']],
  ['2026-12-26T08:02:51+05:30', ['/guides/inventory-stock-sync','/guides','/services/erp-api-integration','/services/custom-web-applications','/services/data-analytics','/privacy']],
  ['2026-12-26T08:42:52+05:30', [
    '/tools/trim-planner',
    '/tools',
    '/services/custom-web-applications',
    '/privacy',
  ]],
  ['2026-12-26T09:03:02+05:30', ['/privacy']],
  ['2026-12-26T09:37:09+05:30', ['/privacy','/tools/case-packs']],
  ['2026-12-26T09:47:43+05:30', ['/tools/material-stock','/tools','/services/data-analytics','/privacy']],
  ['2026-12-26T10:28:00+05:30', ['/gu','/hi']],
  ['2026-12-26T11:04:00+05:30', ['/contact']],
  ['2026-12-26T11:20:51+05:30', ['/tools/match-records','/tools','/services/erp-api-integration']],
  ['2026-12-26T11:43:10+05:30', ['/guides/inventory-stock-sync','/guides','/services','/tools/match-records']],
  ['2026-12-26T11:47:10+05:30', ['/privacy']],
  ['2026-12-26T12:33:10+05:30', ['/contact','/privacy','/gu','/hi']],
  ['2026-12-26T13:07:49+05:30', [
    '/guides/physical-stock-count','/guides/inventory-stock-sync','/guides/website-enquiries-to-crm',
    '/guides','/tools/match-records','/tools/material-stock','/services/mobile-app-development','/privacy',
  ]],
  ['2026-12-26T13:33:14+05:30', ['/tools/material-stock']],
  ['2026-12-26T14:20:10+05:30', ['/tools/order-reader']],
  ['2026-12-27T16:52:54+05:30', ['/tools/material-stock']],
  ['2026-12-27T17:16:40+05:30', ['/guides/inventory-stock-sync']],
  ['2026-12-28T12:29:00+05:30', [
    '/', '/about', '/services', '/freelance', '/gu', '/hi', '/contact', '/resources', '/tools', '/guides', '/privacy',
    '/services/erp-api-integration', '/services/ai-solutions', '/guides/when-to-automate-order-entry', '/tools/order-changes',
  ]],
];
export const revisions: Record<string, { published: string; updated: string }> = {};
for (const [stamp, routes] of changes) {
  const updated = new Date(stamp).toISOString();
  for (const path of routes) {
    const prior = revisions[path];
    if (prior && prior.updated >= updated) throw Error('Check revision order for ' + path);
    revisions[path] = {published: prior?.published ?? updated, updated};
  }
}
