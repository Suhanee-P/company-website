// Four practical capabilities per service, in reading order.
export type ServiceView={
  heading:string;
  includes:[string,string][];
};
export const serviceViews:Record<string,ServiceView>={
 ai:{
   heading:'Which parts of the inbox can we automate?',
   includes:[
    ['Read emails and documents','Extract references, dates, line items and units. Show the original text next to each value.'],
    ['Sort incoming work','Route orders, changes and support questions to the right person. Keep incomplete requests in a review queue.'],
    ['Search approved information','Help staff find a product detail or policy and open the source behind an answer.'],
    ['Draft replies and check quality','Prepare responses for approval. Track corrections, missed exceptions and time spent reviewing them.']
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
 buyers:{
   heading:'What goes into a buyer shortlist?',
   includes:[
    ['Market and product fit','Compare demand for a specific product in selected EU countries. Keep product codes, dates and reporting units consistent.'],
    ['Account and channel research','Distinguish importers, wholesalers, retailers and agents. Check their ranges, published requirements and possible overlaps with your distributors.'],
    ['Evidence and exclusions','Link each candidate to dated sources and explain what could rule it out. Separate reported facts from open questions.'],
    ['An approach for each priority account','Identify an appropriate contact route and a product-specific question. Agree on any introductions before making them.']
   ]
 },
 suppliers:{
   heading:'How do we compare suppliers in India?',
   includes:[
    ['One specification for every supplier','Agree on material, dimensions, performance, tolerance and order size so replies can be compared.'],
    ['Factory and capability research','Check the production site, operations performed in-house, subcontracted steps and evidence relevant to the product.'],
    ['Side-by-side responses','Compare minimum batches, lead times, sample terms and unresolved questions without guessing missing answers.'],
    ['Sample and review plan','Define which sample to request, who should test it and what evidence is needed before committing to production.']
   ]
 },
 orders:{
   heading:'What can an export team manage together?',
   includes:[
    ['Enquiries and follow-ups','Turn a fair conversation or website enquiry into a record with a product, owner and agreed next action.'],
    ['Samples and approvals','Track versions, dispatches, test results and what the buyer actually approved. Keep requested changes visible.'],
    ['Order review','Compare units, item codes and delivery dates. Highlight differences between a new request and the accepted order.'],
    ['Connections to existing tools','Link approved work to your CRM, ERP or spreadsheet so staff can avoid retyping it.']
   ]
 },
 documents:{
   heading:'What can we prepare for a document review?',
   includes:[
    ['An evidence index','Group invoices, packing lists, production records and supplier statements by order, item and lot.'],
    ['Checks across records','Compare references, dates and quantities. Separate missing records from numbers that disagree.'],
    ['A list of open questions','Describe the gap, name the person who can clarify it and record which evidence would resolve it.'],
    ['An adviser handover','Organise the supporting files and unresolved points for your customs professional. The adviser determines what the rules require.']
   ]
 }
};
