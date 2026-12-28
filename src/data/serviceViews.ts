// Four practical capabilities per service, in reading order.
export type ServiceView={
  heading:string;
  includes:[string,string][];
};
export const serviceViews:Record<string,ServiceView>={
 ai:{
   heading:'Where can AI help your team?',
   includes:[
    ['Read emails and documents','Extract text from scans and PDFs with OCR. Show the original page alongside each reference, date or quantity.'],
    ['Search internal documents','Combine keyword and semantic search. Let staff open the passage behind an answer and flag gaps in the source material.'],
    ['Connect AI agents to your software','Give an agent access to approved tools through an API or MCP server. Require a person to approve changes before they reach a live system.'],
    ['Evaluate AI answers','Define a set of expected answers. Check citations, missed details and corrections before changing the model or releasing an update.']
   ]
 },
 integrations:{
   heading:'Which systems can we connect?',
   includes:[
    ['Orders, inventory and dispatch','Connect an online store with your ERP or warehouse. Carry changes, cancellations and returns through to the right record.'],
    ['Customer and sales records','Match enquiries with CRM contacts and orders. Keep a clear owner for each field.'],
    ['API and file imports','Connect platforms through APIs, webhooks or scheduled files. Check column names, item codes and units before an import.'],
    ['Recovery and reconciliation','Show skipped and failed updates, what caused them and whether it is safe to try again.']
   ]
 },
 data:{
   heading:'Which numbers can your team verify?',
   includes:[
    ['Operational dashboards','Track open orders, dispatches, inventory or returns by date, site and product. Show when each measure was updated.'],
    ['Reconcile conflicting reports','Trace a total back to source records. Separate duplicate rows, missing references and differences in reporting periods.'],
    ['Connect and clean data','Combine spreadsheets, business applications and databases. Make dates, units and product IDs consistent.'],
    ['Scheduled reports and alerts','Deliver a filtered report or notify the right team when a number crosses an agreed limit.']
   ]
 },
 web:{
   heading:'What can people do in the browser?',
   includes:[
    ['Customer and supplier portals','Let people sign in, upload files, check progress and see records based on their role.'],
    ['Business websites and online stores','Build editable pages, searchable catalogues, filters and checkout flows. Your team can manage the content in a CMS.'],
    ['Product configuration','Help visitors choose sizes, materials and options. Check which combinations are available before a request is sent.'],
    ['Internal tools and approvals','Give staff an admin dashboard with a shared queue, assignments and a history of approvals and changes.']
   ]
 },
 cloud:{
   heading:'What can we maintain and improve?',
   includes:[
    ['Application support and monitoring','Find slow screens, failed imports and interruptions. Agree which alerts need action, who responds and when.'],
    ['Releases and rollback','Set up a test environment, automated checks and a repeatable path back to a working release.'],
    ['Cloud migration and hosting','Plan the move of an application or database. Verify access, dependencies and records before switching traffic.'],
    ['Backups and recovery','Check that backups are usable with a supervised restore and record the steps needed to resume work.']
   ]
 },
 mobile:{
   heading:'What can your team do on a phone?',
   includes:[
    ['Field work and inventory','Scan labels, count stock, take delivery notes and attach authorised photos at the point of work.'],
    ['Offline capture and sync','Save changes on the device, retry when signal returns and flag conflicts for a person to resolve.'],
    ['Customer apps','Offer reordering, service requests, appointments and status updates on iOS and Android.'],
    ['Backend and release support','Connect the app to your business systems. Test on agreed devices and prepare releases in your own accounts.']
   ]
 },
};
