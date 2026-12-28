// Four practical capabilities per service, in reading order.
export type ServiceView={
  heading:string;
  includes:[string,string][];
};
export const serviceViews:Record<string,ServiceView>={
  "ai": {
    "heading": "Where can AI help your team?",
    "includes": [
      [
        "Read scans and PDFs",
        "Use OCR to capture fields from documents. Highlight the source page and region so a reviewer can check an extracted number."
      ],
      [
        "Document search and RAG evaluation",
        "Combine exact terms with vector search. Test which passages come back, whether they support the answer and when the system should ask for help."
      ],
      [
        "Research agents and MCP",
        "Give agents access to selected sources through the Model Context Protocol (MCP) and controlled SQL queries. Compare model outputs and hold unsupported claims for review."
      ],
      [
        "Inbound voice agents",
        "Connect a phone line through LiveKit and SIP. Test speech recognition, interruptions, response time and the handoff to a person."
      ]
    ]
  },
  "integrations": {
    "heading": "Which systems can we connect?",
    "includes": [
      [
        "Data feeds and APIs",
        "Connect approved research feeds to internal systems. Preserve the source ID, revision and time of each update."
      ],
      [
        "CRM and ERP connections",
        "Send a website enquiry to the right person, link it to an existing account and keep the response visible to the team."
      ],
      [
        "Background jobs",
        "Separate long jobs from web requests. Let an app check progress and find the saved result after a connection drops."
      ],
      [
        "Webhook retries",
        "Distinguish repeated messages from corrections, check which records changed and resume from the last successful step."
      ]
    ]
  },
  "data": {
    "heading": "Which numbers can your team verify?",
    "includes": [
      [
        "Financial data pipelines",
        "Collect filings, XBRL facts and licensed market data. Keep original versions so an analyst can reproduce an earlier report."
      ],
      [
        "Document processing at scale",
        "Use GPU workers for OCR, table extraction and embeddings. Retain page coordinates so reviewers can check an extracted figure."
      ],
      [
        "Data warehouses and backfills",
        "Load years of history into PostgreSQL or DuckDB in batches. Resume failed jobs and flag gaps before a report goes out."
      ],
      [
        "Quality checks and reporting",
        "Track missing sources, duplicate entries and processing delays. Compare a dashboard total with the records behind it."
      ]
    ]
  },
  "web": {
    "heading": "What can people do in the browser?",
    "includes": [
      [
        "Customer portals",
        "Use React and Next.js to give customers a place to upload files, check progress and see records based on their role."
      ],
      [
        "Research interfaces",
        "Open a source page alongside an AI answer. Save filters and share reviewed findings with the right people."
      ],
      [
        "Collaboration",
        "Keep drafts, reviewer comments and publication history together. Show which version each person can see."
      ],
      [
        "Internal tools and approvals",
        "Connect a shared queue to a TypeScript or Python API. Track approvals and show staff who changed a record."
      ]
    ]
  },
  "cloud": {
    "heading": "What can we maintain and improve?",
    "includes": [
      [
        "Isolated workspaces",
        "Give each user a separate environment, retain their files and test snapshot recovery. Measure how long it takes to resume useful work."
      ],
      [
        "AWS Lambda and Node.js upgrades",
        "Move functions to TypeScript, test runtime changes against saved events and prepare a rollback before switching traffic."
      ],
      [
        "Cloud migration and hosting",
        "Plan the move of an application, database or object store. Compare file counts and checksums, then verify access before switching traffic."
      ],
      [
        "Backups and recovery",
        "Check that backups are usable with a supervised restore and record the steps needed to resume work."
      ]
    ]
  },
  "mobile": {
    "heading": "What can your team do on a phone?",
    "includes": [
      [
        "React Native and Expo",
        "Develop for Android and iOS from a shared codebase. Handle device permissions, deep links and app lifecycle changes."
      ],
      [
        "Offline capture and sync",
        "Save changes on the device, retry when signal returns and flag conflicts for a person to resolve."
      ],
      [
        "Customer apps",
        "Let people book appointments, check a request, attach a file or receive a notification when a report is ready."
      ],
      [
        "Backend and release support",
        "Connect the app to your business systems. Test on agreed devices and prepare releases in your own accounts."
      ]
    ]
  }
};
