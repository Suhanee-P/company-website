// Keep the service descriptions and customer enquiry topics together.
export const technology = [
  {
    "slug": "ai-solutions",
    "topic": "ai",
    "key": "AI",
    "short": "AI agents and search",
    "icon": "spark",
    "meta": "AI agents, RAG search and voice AI development | Aresyn",
    "title": "AI that can show its sources",
    "summary": "Build document search, research agents and voice assistants. Measure what they find and let people check the evidence.",
    "intro": "When two reports disagree, your analyst needs the right version and the exact page. We build AI systems that find the passage, show the citation and ask for a review when evidence is missing.",
    "bring": "Describe one recurring email, document or question. Tell us which fields matter, which mistakes are costly and who can confirm the right answer. Invented examples work for the first discussion.",
    "steps": [
      [
        "Define the question",
        "Choose a few real tasks and write down what counts as a useful answer. Agree which sources the agent can read and which decisions need a person."
      ],
      [
        "Build the review step",
        "Connect approved files and APIs, extract text and tables, and rank relevant passages. Give the reviewer a short path from each answer to its source."
      ],
      [
        "Test difficult cases",
        "We test missing pages, unexpected units, languages and conflicting instructions. We track missed errors and the time reviewers spend correcting them."
      ]
    ],
    "output": "Depending on the task, you receive a document pipeline, a search interface or an AI agent with tests, a review process and instructions for changing approved sources.",
    "limit": "We agree where information may be processed and what can be retained before using business records. Your team decides which actions require approval.",
    "example": [
      "Discuss document processing",
      "/contact?topic=ai"
    ],
    "prompt": "Our assistant cites older reports. Can you test retrieval, improve the ranking and show the page behind each answer?"
  },
  {
    "slug": "data-analytics",
    "topic": "data",
    "key": "Data",
    "short": "Data engineering",
    "icon": "chart",
    "meta": "Financial data pipelines and document processing | Aresyn",
    "title": "From filings to searchable data",
    "summary": "Bring filings, PDFs, tables and licensed data into a searchable corpus. Keep each revision and trace numbers back to a page.",
    "intro": "A report changes overnight. Which version did yesterday’s analyst read? We build ingestion pipelines that preserve source files, capture corrections and let people reproduce an earlier result.",
    "bring": "Name one report your team prepares regularly, which systems feed it and the decision that depends on it. Describe one case where the totals disagreed.",
    "steps": [
      [
        "Define the data",
        "Choose stable identifiers and separate the reporting period, publication time and arrival time. Agree how to represent missing or revised values."
      ],
      [
        "Build a recoverable pipeline",
        "Queue work in batches, extract text and tables, and track which files need another pass. Keep the reference to the original page."
      ],
      [
        "Build a useful view",
        "We create a dashboard with filters, visible refresh times, row-level explanations and exports. The person responsible for each exception can see what to do."
      ]
    ],
    "output": "A reporting view, repeatable data updates, an explanation of each measure and checks a team member can run to verify totals.",
    "limit": "If the source is incomplete, we show the gap and its impact. Your team approves the business definitions before the report becomes operational.",
    "example": [
      "Discuss a report",
      "/contact?topic=data"
    ],
    "prompt": "We want to turn a document archive into a searchable dataset. Can we test ingestion and source links with a small batch?"
  },
  {
    "slug": "erp-api-integration",
    "topic": "integrations",
    "key": "APIs",
    "short": "API and system integration",
    "icon": "connect",
    "meta": "API development, CRM and ERP integrations | Aresyn",
    "title": "Connect systems without duplicate work",
    "summary": "Connect apps, databases, ERP and CRM software. Keep a record of every update and recover from interruptions.",
    "intro": "An API request times out. Did it fail, or did the other system save the change and lose the reply? We build integrations that can check before they retry.",
    "bring": "Name the two systems and the record that travels between them. Explain which system owns each field and how your team spots a failed update. Keep access credentials out of the enquiry.",
    "steps": [
      [
        "Map the records",
        "Check APIs, file formats, stable identifiers and the system responsible for each field. Include corrections that arrive late."
      ],
      [
        "Make updates repeatable",
        "Give each operation a stable key. Use it to find the saved result when the same message arrives again."
      ],
      [
        "Make exceptions visible",
        "An operator can see what failed, what was accepted and how to retry safely. We reconcile results against the source before enabling live updates."
      ]
    ],
    "output": "A tested connection with field mappings, an exception view, reconciliation checks and a recovery procedure.",
    "limit": "We can start with a read-only comparison. Live changes require your approval and appropriate access to the systems involved.",
    "example": [
      "Discuss a connection",
      "/contact?topic=integrations"
    ],
    "prompt": "When a request times out we sometimes get two records. Could you trace a retry across our API and database?"
  },
  {
    "slug": "custom-web-applications",
    "topic": "web",
    "key": "Web",
    "short": "Web apps and portals",
    "icon": "browser",
    "meta": "React and Next.js web apps and customer portals | Aresyn",
    "title": "A workspace for your team and clients",
    "summary": "Build React and Next.js applications with shared reports, review queues, access controls and live status updates.",
    "intro": "A researcher opens a report while a long analysis is still running. We can show progress, let them review the sources and keep their work available when they return.",
    "bring": "Tell us who visits, the main task they need to finish and what your team does next. If you have a site already, share the public URL and the part you want to improve.",
    "steps": [
      [
        "Design the important screens",
        "We map how a visitor finds the right information and completes the task. We prototype forms, navigation, status updates and the staff view."
      ],
      [
        "Build the application",
        "We develop the interface, database and server logic. Where needed, we add content editing, multilingual pages, role-based access and connections to existing services."
      ],
      [
        "Prepare the release",
        "We test on phones and desktops, check keyboard navigation and slow connections, and plan the move from existing pages without breaking useful links."
      ]
    ],
    "output": "A deployed website or web application, source code, tested user flows and a guide to maintaining content and releasing updates.",
    "limit": "For a rebuild, we map the content and records to keep before switching over. We agree who manages the domain, hosting and support.",
    "example": [
      "Discuss a web application",
      "/contact?topic=web"
    ],
    "prompt": "We need a portal where analysts can review a draft, check source pages and share an approved report with a client."
  },
  {
    "slug": "cloud-it-support",
    "topic": "cloud",
    "key": "Cloud",
    "short": "Cloud infrastructure",
    "icon": "cloud",
    "meta": "Cloud migration, isolated workspaces and AWS support | Aresyn",
    "title": "Keep long-running work recoverable",
    "summary": "Run workloads in isolated environments, move data safely and test recovery before a release.",
    "intro": "A job runs for hours. Closing the browser should leave it running, and a failed worker should have a clear recovery path. We build and maintain the services that make that possible.",
    "bring": "Tell us what the application does, the hosting platform, the symptoms and who is affected. No passwords, access tokens or production records are needed to start.",
    "steps": [
      [
        "Understand the current setup",
        "We map the application, database, hosting, key integrations, ownership and release steps. We identify the issues that interrupt normal work."
      ],
      [
        "Make changes safely",
        "We can prepare a separate test environment, update dependencies, improve performance and set up repeatable releases with a rollback plan."
      ],
      [
        "Plan for recovery",
        "We can add health checks, alerts and backup checks. We rehearse restoration in an isolated environment and write down how to investigate a failure."
      ]
    ],
    "output": "A maintained application or cloud deployment with a release procedure, recovery instructions and an agreed support plan.",
    "limit": "We agree support hours, escalation contacts and responsibility for vendor accounts before taking over maintenance.",
    "example": [
      "Discuss your existing system",
      "/contact?topic=cloud"
    ],
    "prompt": "We have an existing web app. Releases are hard to reverse and we need a reliable backup and recovery process."
  },
  {
    "slug": "mobile-app-development",
    "topic": "mobile",
    "key": "Mobile",
    "short": "Mobile apps",
    "icon": "phone",
    "meta": "React Native app development for Android and iOS | Aresyn",
    "title": "One app for iOS and Android",
    "summary": "Ship React Native and Expo apps with offline drafts, push notifications and a backend your team can maintain.",
    "intro": "Someone saves a note on a train and loses the signal before the app receives confirmation. We can keep the draft on the phone and show when the server has saved it.",
    "bring": "Describe the task, where it happens, the devices people have and what must work without a connection. Tell us who checks the result back at the office.",
    "steps": [
      [
        "Watch the task",
        "We plan for the real setting, including screen size, lighting, connection quality, languages and how much someone can type while they work."
      ],
      [
        "Build the app and its backend",
        "Connect the interface to sign-in, notifications and the server. Give users a way to distinguish a local draft from a confirmed update."
      ],
      [
        "Test on devices",
        "We check interrupted connections, duplicate submissions and conflicting edits. We prepare the agreed app store or internal release and handover."
      ]
    ],
    "output": "A mobile app, the agreed supporting services, test instructions and release materials for your own accounts.",
    "limit": "Release channels and device coverage are agreed during scoping. External app stores control review and approval.",
    "example": [
      "Discuss a mobile app",
      "/contact?topic=mobile"
    ],
    "prompt": "Our users lose notes when the connection drops. Could you review the offline flow and release the change on Android and iOS?"
  }
] as const;
export type Technology = typeof technology[number];
