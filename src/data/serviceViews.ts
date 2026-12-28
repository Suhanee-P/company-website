// Four practical capabilities per service, in reading order.
export type ServiceView={
  heading:string;
  includes:[string,string][];
};
export const serviceViews:Record<string,ServiceView>={
 ai:{
   heading:'Where can AI help your team?',
   includes:[
    ['Read scans and PDFs','Use OCR to capture fields from documents. Highlight the source page and region so a reviewer can check an extracted number.'],
    ['Document search and RAG evaluation','Combine exact terms with vector search. Test which passages come back, whether they support the answer and when the system should ask for help.'],
    ['Connect AI agents through MCP','Use an API or a Model Context Protocol (MCP) server to read approved records. Check the result and ask a person before changing anything.'],
    ['Inbound voice agents','Connect a phone line through LiveKit and SIP. Test speech recognition, interruptions, response time and the handoff to a person.']
   ]
 },
 integrations:{
   heading:'Which systems can we connect?',
   includes:[
    ['Orders, inventory and dispatch','Connect an online store with your ERP or warehouse. Carry changes, cancellations and returns through to the right record.'],
    ['Customer and sales records','Match enquiries with CRM contacts and orders. Keep a clear owner for each field.'],
    ['API and file imports','Connect platforms through APIs, webhooks or scheduled files. Check column names, item codes and units before an import.'],
    ['Webhook retries and reconciliation','Trace each event by ID. Check for duplicates and out-of-order updates before replaying a failed delivery.']
   ]
 },
 data:{
   heading:'Which numbers can your team verify?',
   includes:[
    ['Operational dashboards','Track open orders, dispatches, inventory or returns by date, site and product. Show when each measure was updated.'],
    ['Reconcile conflicting reports','Trace a total back to source records. Separate duplicate rows, missing references and differences in reporting periods.'],
    ['Financial data pipelines','Combine SEC EDGAR filings, XBRL facts and licensed market data. Keep revisions separate so an analyst can reproduce an earlier report.'],
    ['Data warehouses and backfills','Load history into PostgreSQL or DuckDB in batches. Compare source totals, resume failed jobs and flag gaps before a report goes out.']
   ]
 },
 web:{
   heading:'What can people do in the browser?',
   includes:[
    ['Customer and supplier portals','Use React and Next.js to give customers a place to upload files, check progress and see records based on their role.'],
    ['Business websites and online stores','Build editable pages, searchable catalogues, filters and checkout flows. Your team can manage the content in a CMS.'],
    ['Product configuration','Help visitors choose sizes, materials and options. Check which combinations are available before a request is sent.'],
    ['Internal tools and approvals','Connect a shared queue to a TypeScript or Python API. Track approvals and show staff who changed a record.']
   ]
 },
 cloud:{
   heading:'What can we maintain and improve?',
   includes:[
    ['Application support and monitoring','Find slow screens, failed imports and interruptions. Agree which alerts need action, who responds and when.'],
    ['AWS Lambda and Node.js upgrades','Move functions to TypeScript, test runtime changes against saved events and prepare a rollback before switching traffic.'],
    ['Cloud migration and hosting','Plan the move of an application, database or object store. Compare file counts and checksums, then verify access before switching traffic.'],
    ['Backups and recovery','Check that backups are usable with a supervised restore and record the steps needed to resume work.']
   ]
 },
 mobile:{
   heading:'What can your team do on a phone?',
   includes:[
    ['Field work and inventory','Scan labels, count stock, take delivery notes and attach authorised photos at the point of work.'],
    ['Offline capture and sync','Save changes on the device, retry when signal returns and flag conflicts for a person to resolve.'],
    ['Customer apps','Build React Native apps with Expo for iOS and Android. Let customers book appointments, check a request or reorder supplies.'],
    ['Backend and release support','Connect the app to your business systems. Test on agreed devices and prepare releases in your own accounts.']
   ]
 },
};
