// Public examples only. The key is the sole value used in a shortcut or event.
// Keep all drafts independent of the reader's URL, search and contact fields.
export const guideQuestions = [
  {
    slug: 'financial-document-corpus', key: 'corpus', subject: 'Document pipelines',
    label: 'Ask about a document pipeline',
    question: 'Can you help us build a searchable document collection with a link to each source page?'
  },
  {
    slug: 'hybrid-search-precision', key: 'ranking', subject: 'Search quality',
    label: 'Ask about search quality',
    question: 'Can we compare our search results against a set of questions and measure which changes help?'
  },
  {
    slug: 'ai-research-agents', key: 'agents', subject: 'AI research agents',
    label: 'Ask about research agents',
    question: 'Could you help us check the numbers and citations in an AI research report before we share it?'
  },
  {
    slug: 'isolated-ai-workspaces', key: 'workspace', subject: 'Isolated AI workspaces',
    label: 'Ask about workspace isolation',
    question: 'Can you help us resume an AI session without exposing another user’s files?'
  },
  {
    slug: 'mobile-release-recovery', key: 'release', subject: 'Mobile app upgrades',
    label: 'Ask about mobile updates',
    question: 'How can we keep unfinished work safe when someone updates our mobile app?'
  },
  {
    slug: 'object-storage-migration', key: 'migration', subject: 'File migration checks',
    label: 'Ask about moving files',
    question: 'Can you check that all our files survived a migration and that our app opens the right version?'
  },
  {
    slug: 'test-rag-search', key: 'rag', subject: 'RAG evaluation',
    label: 'Ask about testing RAG',
    question: 'Could you help us test why our AI assistant sometimes cites the wrong document?'
  },
  {
    slug: 'financial-data-pipelines', key: 'filings', subject: 'Financial data revisions',
    label: 'Ask about financial data',
    question: 'Can you help us reproduce an earlier report after a company amends a filing?'
  },
  {
    slug: 'livekit-sip-voice-agent', key: 'voice', subject: 'Voice agents and SIP calls',
    label: 'Ask about a voice agent',
    question: 'Could you trace an incoming call from our phone system through LiveKit to the first spoken reply?'
  },
  {
    slug: 'website-enquiries-to-crm', key: 'crm', subject: 'Website forms and CRM',
    label: 'Ask about a CRM connection',
    question: 'Can you help us check how an enquiry gets from our website to the right person in our CRM?'
  },
  {
    slug: 'test-ai-document-extraction', key: 'extraction', subject: 'Document extraction',
    label: 'Ask about PDF extraction',
    question: 'Can you help us extract figures from tables and link each one to its place on the page?'
  },
  {
    slug: 'how-to-write-a-software-project-brief', key: 'brief', subject: 'Software project brief',
    label: 'Ask about a project brief',
    question: 'Can you help us turn a rough software idea into a first feature we can test?'
  },
  {
    slug: 'custom-software-vs-saas', key: 'build', subject: 'Custom software or SaaS',
    label: 'Ask about buying or building',
    question: 'Could we compare adapting our existing software with building a custom feature?'
  },
  {
    slug: 'customer-portal-requirements', key: 'portal', subject: 'Customer portal',
    label: 'Ask about a customer portal',
    question: 'Can you help us decide what customers and staff should each be able to see in a portal?'
  },
  {
    slug: 'test-a-backup-restore', key: 'restore', subject: 'Backup recovery',
    label: 'Ask about a restore test',
    question: 'Can we test whether our team could use the application again after restoring a backup?'
  }
] as const;
