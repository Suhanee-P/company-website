// Keep the service descriptions and customer enquiry topics together.
export const technology = [
  {
    slug:'ai-solutions',topic:'ai',key:'AI',short:'AI automation',icon:'spark',
    meta:'AI agents, RAG search and voice AI development | Aresyn',
    title:'AI agents and document search',
    summary:'Search documents with citations, turn scans into structured records and build voice agents that can hand a call to a person.',
    intro:'When a customer calls about a delivery, an agent can find the order and read back a confirmed date. If an email and the order disagree, we can show a reviewer both sources and pass the question to them.',
    bring:'Describe one recurring email, document or question. Tell us which fields matter, which mistakes are costly and who can confirm the right answer. Invented examples work for the first discussion.',
    steps:[
      ['Identify the decisions','We separate exact checks, such as a valid date, from tasks like interpreting a buyer’s wording. We agree when the software should stop and ask for help.'],
      ['Build the review step','We can connect a mailbox or upload queue, extract fields, search approved documents and prepare a draft. The reviewer can check a source passage, fix a value or reject the result.'],
      ['Test difficult cases','We test missing pages, unexpected units, languages and conflicting instructions. We track missed errors and the time reviewers spend correcting them.']
    ],
    output:'Depending on the task, you receive a document pipeline, a search interface or an AI agent with tests, a review process and instructions for changing approved sources.',
    limit:'We agree where information may be processed and what can be retained before using business records. Your team decides which actions require approval.',
    example:['Discuss document processing','/contact?topic=ai'],
    prompt:'We receive orders by email in several formats. Can we extract the delivery date and show an operator the source before saving it?'
  },
  {
    slug:'erp-api-integration',topic:'integrations',key:'APIs',short:'ERP and API integration',icon:'connect',
    meta:'ERP, CRM and API integration services | Aresyn',
    title:'Keep orders and stock in sync',
    summary:'Connect your ERP, CRM, online store and spreadsheets. Catch duplicates and show what needs attention.',
    intro:'A customer revises an order after someone has entered it. We can compare the two versions, show what changed and pass the approved update to the right system.',
    bring:'Name the two systems and the record that travels between them. Explain which system owns each field and how your team spots a failed update. Keep access credentials out of the enquiry.',
    steps:[
      ['Map the records','We check existing import options, available APIs, unique identifiers and field formats. The map covers changes, cancellations and data that arrives late.'],
      ['Connect the systems','We build the agreed connection using APIs, webhooks or file imports. We design retries so that a repeated message cannot create a second order.'],
      ['Make exceptions visible','An operator can see what failed, what was accepted and how to retry safely. We reconcile results against the source before enabling live updates.']
    ],
    output:'A tested connection with field mappings, an exception view, reconciliation checks and a recovery procedure.',
    limit:'We can start with a read-only comparison. Live changes require your approval and appropriate access to the systems involved.',
    example:['Discuss a connection','/contact?topic=integrations'],
    prompt:'Our online store and ERP disagree after an order changes. Can you help us trace and reconcile each update?'
  },
  {
    slug:'data-analytics',topic:'data',key:'Data',short:'Data and reporting',icon:'chart',
    meta:'Financial data pipelines, dashboards and reporting | Aresyn',
    title:'Trace a report back to each record',
    summary:'Bring financial filings, business records and spreadsheets into a reliable pipeline. Follow each dashboard total back to its source.',
    intro:'If a total changed overnight, was it a new record, a correction or a duplicate? We build data pipelines that keep versions, check for missing records and explain the numbers on a dashboard.',
    bring:'Name one report your team prepares regularly, which systems feed it and the decision that depends on it. Describe one case where the totals disagreed.',
    steps:[
      ['Agree on definitions','We document how the business treats returns, cancelled lines, partial orders, units and reporting time zones.'],
      ['Prepare reliable data','We clean and join records, flag missing identifiers, preserve their source and check totals during each refresh.'],
      ['Build a useful view','We create a dashboard with filters, visible refresh times, row-level explanations and exports. The person responsible for each exception can see what to do.']
    ],
    output:'A reporting view, repeatable data updates, an explanation of each measure and checks a team member can run to verify totals.',
    limit:'If the source is incomplete, we show the gap and its impact. Your team approves the business definitions before the report becomes operational.',
    example:['Discuss a report','/contact?topic=data'],
    prompt:'We reconcile three spreadsheets every Monday. Can a dashboard show which lines account for the difference?'
  },
  {
    slug:'custom-web-applications',topic:'web',key:'Web',short:'Web apps and portals',icon:'browser',
    meta:'React and Next.js web apps and customer portals | Aresyn',
    title:'Build a portal that works for both sides',
    summary:'Build business websites, product configurators, ordering portals and internal tools that work on any screen.',
    intro:'Customers can configure a product, send a request and follow its progress. Your team can review the details, assign the work and keep the customer informed in the same application.',
    bring:'Tell us who visits, the main task they need to finish and what your team does next. If you have a site already, share the public URL and the part you want to improve.',
    steps:[
      ['Design the important screens','We map how a visitor finds the right information and completes the task. We prototype forms, navigation, status updates and the staff view.'],
      ['Build the application','We develop the interface, database and server logic. Where needed, we add content editing, multilingual pages, role-based access and connections to existing services.'],
      ['Prepare the release','We test on phones and desktops, check keyboard navigation and slow connections, and plan the move from existing pages without breaking useful links.']
    ],
    output:'A deployed website or web application, source code, tested user flows and a guide to maintaining content and releasing updates.',
    limit:'For a rebuild, we map the content and records to keep before switching over. We agree who manages the domain, hosting and support.',
    example:['Discuss a web application','/contact?topic=web'],
    prompt:'We want customers to configure a product online and staff to review each enquiry in one place. How would you start?'
  },
  {
    slug:'cloud-it-support',topic:'cloud',key:'Cloud',short:'Cloud and IT support',icon:'cloud',
    meta:'Cloud migration, AWS Lambda and IT support | Aresyn',
    title:'Keep your software running through every release',
    summary:'Move applications to the cloud, improve release reliability and maintain software you already use.',
    intro:'We can take on an existing application, understand its dependencies and make changes easier to test, deploy and reverse. You keep control of the service accounts.',
    bring:'Tell us what the application does, the hosting platform, the symptoms and who is affected. No passwords, access tokens or production records are needed to start.',
    steps:[
      ['Understand the current setup','We map the application, database, hosting, key integrations, ownership and release steps. We identify the issues that interrupt normal work.'],
      ['Make changes safely','We can prepare a separate test environment, update dependencies, improve performance and set up repeatable releases with a rollback plan.'],
      ['Plan for recovery','We can add health checks, alerts and backup checks. We rehearse restoration in an isolated environment and write down how to investigate a failure.']
    ],
    output:'A maintained application or cloud deployment with a release procedure, recovery instructions and an agreed support plan.',
    limit:'We agree support hours, escalation contacts and responsibility for vendor accounts before taking over maintenance.',
    example:['Discuss your existing system','/contact?topic=cloud'],
    prompt:'We have an existing web app. Releases are hard to reverse and we need a reliable backup and recovery process.'
  },
  {
    slug:'mobile-app-development',topic:'mobile',key:'Mobile',short:'Mobile apps',icon:'phone',
    meta:'React Native app development for Android and iOS | Aresyn',
    title:'Keep field teams working offline',
    summary:'Create iOS and Android apps for customers and field teams, including offline work and barcode scanning.',
    intro:'A team member can scan a label, record a quantity and save a note in a warehouse with a weak signal. The app shows which records are saved and which still need to sync.',
    bring:'Describe the task, where it happens, the devices people have and what must work without a connection. Tell us who checks the result back at the office.',
    steps:[
      ['Watch the task','We plan for the real setting, including screen size, lighting, connection quality, languages and how much someone can type while they work.'],
      ['Build the app and its backend','We design the screens and implement sign-in, device features and the server connection. Depending on the task, we can support scanning, notifications or offline records.'],
      ['Test on devices','We check interrupted connections, duplicate submissions and conflicting edits. We prepare the agreed app store or internal release and handover.']
    ],
    output:'A mobile app, the agreed supporting services, test instructions and release materials for your own accounts.',
    limit:'Release channels and device coverage are agreed during scoping. External app stores control review and approval.',
    example:['Discuss a mobile app','/contact?topic=mobile'],
    prompt:'Field staff need to scan items without a stable connection and sync the records later. Can we plan an app for that?'
  }
] as const;
export type Technology = typeof technology[number];
