// Material changes only. Keep existing publication dates when appending a revision.
// Times are the content edits or release commits in India. A rebuild never changes them.
const changes: [string, string[]][] = [
  ['2026-12-24T15:45:35+05:30', ['/','/contact','/guides/test-ai-document-extraction','/guides/custom-software-vs-saas','/guides/how-to-write-a-software-project-brief']],
  ['2026-12-24T16:41:08+05:30', [
    '/about',
    '/services',
  ]],
  ['2026-12-24T16:50:02+05:30', ['/services/ai-solutions','/services/mobile-app-development']],
  ['2026-12-24T17:47:26+05:30', ['/privacy']],
  ['2026-12-24T18:01:22+05:30', [
    '/guides',
    '/guides/customer-portal-requirements',
    '/guides/test-a-backup-restore',
    '/services/erp-api-integration',
    '/services/data-analytics',
    '/services/custom-web-applications',
    '/services/cloud-it-support',
  ]],
  ['2026-12-24T18:42:05+05:30', ['/services/ai-solutions','/privacy','/guides/test-ai-document-extraction']],
  ['2026-12-24T18:59:32+05:30', ['/','/contact','/gu','/hi']],
  ['2026-12-24T19:40:14+05:30', ['/contact']],
  ['2026-12-25T22:52:36+05:30', ['/','/services','/services/ai-solutions','/services/erp-api-integration','/services/data-analytics','/services/custom-web-applications','/services/cloud-it-support','/services/mobile-app-development','/about','/guides','/privacy','/contact']],
  ['2026-12-25T23:28:07+05:30', [
    '/guides/website-enquiries-to-crm',
    '/guides',
    '/guides/customer-portal-requirements',
    '/guides/how-to-write-a-software-project-brief',
    '/guides/test-a-backup-restore',
    '/services/erp-api-integration',
    '/services/custom-web-applications',
  ]],
  ['2026-12-25T23:36:04+05:30', ['/services']],
  ['2026-12-26T00:14:45+05:30', ['/guides']],
  ['2026-12-26T08:02:51+05:30', ['/guides','/services/erp-api-integration','/services/custom-web-applications','/services/data-analytics','/privacy']],
  ['2026-12-26T08:42:52+05:30', ['/services/custom-web-applications','/privacy']],
  ['2026-12-26T09:03:02+05:30', ['/privacy']],
  ['2026-12-26T09:37:09+05:30', ['/privacy']],
  ['2026-12-26T09:47:43+05:30', ['/services/data-analytics','/privacy']],
  ['2026-12-26T10:28:00+05:30', ['/gu','/hi']],
  ['2026-12-26T11:04:00+05:30', ['/contact']],
  ['2026-12-26T11:20:51+05:30', ['/services/erp-api-integration']],
  ['2026-12-26T11:43:10+05:30', ['/guides','/services']],
  ['2026-12-26T11:47:10+05:30', ['/privacy']],
  ['2026-12-26T12:33:10+05:30', ['/contact','/privacy','/gu','/hi']],
  ['2026-12-26T13:07:49+05:30', ['/guides/website-enquiries-to-crm','/guides','/services/mobile-app-development','/privacy']],
  ['2026-12-28T12:29:00+05:30', ['/','/about','/services','/freelance','/gu','/hi','/contact','/guides','/privacy','/services/erp-api-integration','/services/ai-solutions',]],
  ['2026-12-28T12:54:00+05:30', [
    '/', '/about', '/gu', '/hi', '/services', '/freelance', '/privacy', '/contact', '/guides',
    '/services/ai-solutions', '/services/erp-api-integration', '/services/data-analytics',
    '/services/custom-web-applications', '/services/cloud-it-support', '/services/mobile-app-development',
    '/guides/website-enquiries-to-crm',
    '/guides/test-ai-document-extraction', '/guides/test-a-backup-restore',
    '/guides/how-to-write-a-software-project-brief', '/guides/customer-portal-requirements',
    '/guides/custom-software-vs-saas',
  ]],
  ['2026-12-28T14:02:00+05:30', [
    '/', '/services', '/freelance', '/guides', '/guides/test-ai-document-extraction',
    '/services/ai-solutions', '/services/erp-api-integration', '/services/data-analytics',
    '/services/custom-web-applications', '/services/cloud-it-support', '/services/mobile-app-development',
    '/guides/test-rag-search', '/guides/financial-data-pipelines', '/guides/livekit-sip-voice-agent',
  ]],
  ['2026-12-28T14:56:00+05:30', [
    '/', '/services', '/gu', '/hi', '/guides', '/about', '/freelance', '/contact',
    '/services/ai-solutions',
    '/services/erp-api-integration',
    '/services/data-analytics',
    '/services/custom-web-applications',
    '/services/cloud-it-support',
    '/services/mobile-app-development',
    '/guides/financial-document-corpus',
    '/guides/hybrid-search-precision',
    '/guides/ai-research-agents',
    '/guides/isolated-ai-workspaces',
    '/guides/mobile-release-recovery',
    '/guides/object-storage-migration',
    '/guides/test-rag-search',
    '/guides/financial-data-pipelines',
    '/guides/livekit-sip-voice-agent',
    '/guides/website-enquiries-to-crm',
    '/guides/test-ai-document-extraction',
    '/guides/how-to-write-a-software-project-brief',
    '/guides/custom-software-vs-saas',
    '/guides/customer-portal-requirements',
    '/guides/test-a-backup-restore',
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
