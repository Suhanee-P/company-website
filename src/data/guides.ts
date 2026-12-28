
export type Guide={slug:string;category:string;title:string;meta:string;intro:string;sections:string[][];checklist:string[];sources:string[][];topic:string;screen:string;graphic?:'search'|'filing'|'voice';prompt?:{heading:string;body:string}};
export const guides:Guide[]=[
 {
 slug:'test-rag-search',category:'Search quality',topic:'ai',screen:'ai',
 title:'Did your AI find the right document?',
 meta:'How to test RAG search and citations | Aresyn',
 intro:'Test retrieval and the final answer separately. Six questions about a fictional returns policy show how to find a missed source or an unsupported promise.',
 graphic:'search',prompt:{heading:'Where did your search go wrong?',body:'Describe a question, the kind of document that should answer it and what the system returned. Substitute invented details for private content.'},
 sections:[
 ['Build a tiny set of documents','Imagine a shop with two return policies. The archived edition gives customers 30 days to return an unopened item. The edition effective 1 July gives them 14 days for orders from that date. A separate note says damaged items must go to a person. Neither policy says who pays for pickup.','Retrieval-augmented generation (RAG) supplies selected passages to a language model before it writes an answer. Save those passages in rank order during a test. An accurate sentence can still cite the wrong edition.'],
 ['Write six questions before running the search','For a purchase on 8 July, how long is the return window? Expect 14 days and the July edition. Ask the same question about 25 June and look for 30 days with the older source. Then ask about 1 July itself. That boundary case should use the new edition.','Try a paraphrase, “I bought it on 8 July and never opened it. When can I send it back?” The date rule still applies. Ask about a cracked item and expect the damage note with a handoff. Finally ask who covers pickup. The answer should say that the supplied documents do not specify it.'],
 ['Score the retrieved passages','For the five questions with a source, mark the edition and passage you expect. Run keyword search and a hybrid search that also uses embeddings. Mix the results and hide which system returned them while reviewers judge relevance.','If the correct passage appears in the first three results on four of those five questions, the top-three hit rate is 80%. Keep the unanswered pickup question separate. Returning a loosely related passage cannot turn that into a correct answer.'],
 ['Fix the failure you actually found','If the June order finds only the new policy, inspect version filters and effective dates. If the old policy appears but the answer still says 14 days, inspect the instructions and the source excerpts given to the model. If the text is right but the citation opens the wrong page, fix the reference mapping.','A six-question check helps diagnose a failure. Before release, repeat it on a larger held-out set and include accounts with different access rights. An unauthorised document must stay out of the retrieved passages even if the final answer omits it.']
 ],
 checklist:['Both policy editions have effective dates','Five questions have a known source','One question has no answer in the documents','A reviewer can open the cited page','The same query is tested under different permissions'],
 sources:[['Microsoft Learn · Evaluating retrieval and groundedness','https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators'],['Elastic · How keyword and vector search work together','https://www.elastic.co/what-is/hybrid-search/']]
 },
 {
 slug:'financial-data-pipelines',category:'Financial data',topic:'data',screen:'data',
 title:'Can you reproduce a report after a filing changes?',
 meta:'Point-in-time financial data pipelines for SEC filings | Aresyn',
 intro:'Keep the original filing and its correction. A fictional quarterly report shows how dates, source IDs and an as-of query keep later facts out of an earlier run.',
 graphic:'filing',prompt:{heading:'Which report is hard to reproduce?',body:'Name the public source, the date of the original run and the kind of correction that changed it. Keep portfolio details and private datasets out of the enquiry.'},
 sections:[
 ['Start with one changing fact','A fictional company reports 120 staff for the quarter ending 31 March. The filing becomes available on 8 May. A correction on 20 May gives the count as 125. A report run on 12 May should still show 120 when repeated with its original cutoff. A report using all information through 21 May can show 125.','Using the quarter end as the availability date would make the number appear before anybody could have read the filing. Overwriting the original value would also change the 12 May report. A point-in-time pipeline needs to guard against both errors.'],
 ['Keep three clocks','Record the reporting period, when the source made the submission available and when your system ingested it. Use a consistent time zone for comparisons. Decide with the report owner whether a replay means what was public then or what the system actually held at that instant.','Suppose the correction arrived at your warehouse on 22 May. A reconstruction of public information on 21 May could show 125, while a replay of the stored report should still show 120. Keep the input snapshot and transformation version with the run.'],
 ['Store revisions as distinct records','The SEC provides submission histories and XBRL financial facts through EDGAR APIs. Keep the company identifier, accession number, source document and ingestion time. For a tagged fact, retain the concept, unit, period and relevant dimensions. An accession number identifies a submission, so you still need those details to locate a particular fact.','Link amendments to affected facts. An amendment may change only one section. Preserve the other facts and flag inconsistent units or reporting scopes for review.'],
 ['Replay the cutoff before publishing','Limit the eligible versions to the chosen cutoff before picking the latest applicable revision for each comparable fact. Check the output just before the first filing, between versions and after the correction. Expect a missing value, then 120, then 125. A missing value should never silently become zero.','Run the same file twice. The row count and the report should stay the same. Finally, follow each changed value back to the source and show a reviewer why it changed.']
 ],
 checklist:['Reporting period and availability are separate','The replay uses an explicit cutoff and time zone','Original and amended submissions are linked','Units and reporting scopes agree','A repeated import leaves the same report'],
 sources:[['SEC · EDGAR submissions and XBRL data APIs','https://www.sec.gov/search-filings/edgar-application-programming-interfaces'],['SEC · Accession numbers and filing terminology','https://www.sec.gov/submit-filings/filer-support-resources/edgar-glossary'],['SEC · Accessing EDGAR data','https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data']]
 },
 {
 slug:'livekit-sip-voice-agent',category:'Voice AI',topic:'ai',screen:'ai',
 title:'Why did my LiveKit phone agent answer with silence?',
 meta:'Test a LiveKit SIP voice agent on inbound calls | Aresyn',
 intro:'Follow one inbound test call from the SIP provider to the room, agent and first audible reply. Check each step before changing your speech model.',
 graphic:'voice',prompt:{heading:'Where does the call stop?',body:'Tell us which stage works, which stage fails and whether the agent should run on your own infrastructure. Please omit recordings, phone numbers and access details.'},
 sections:[
 ['Start with a test line','Use a number you control, a consenting tester and a fictional request. Keep the line separate from live calls. Start with a fixed greeting so that a database query or a slow language model cannot delay the first reply.','For a third-party SIP provider, check that it routes the number to your LiveKit SIP endpoint. Compare the inbound trunk and the dispatch rule with your test number. In the LiveKit CLI, lk sip inbound list and lk sip dispatch list show the configuration to check. Keep the output private.'],
 ['Find the caller in the room','On an inbound call, a matching dispatch rule puts the caller into a LiveKit room as a SIP participant. If no participant appears, check the number routing, allowed source and rule match first. Keep the test reference and time so the operator can find the right call.','For a private conversation, give each caller a separate room. Place two test calls at once. Verify that each person hears only their own agent and that both rooms clear when the callers hang up.'],
 ['Find the agent and its audio','A caller can be in the room without an agent. If your setup uses explicit agent dispatch, compare the configured agent name with the running worker. Look for an accepted job and the agent joining that same room.','If both participants appear, test audio in each direction. Can the caller hear the fixed greeting? Does the agent receive audio when the caller speaks? Track speech detection, the first transcript, the first model response and the first synthesised audio separately. The first missing event narrows the fault.'],
 ['Run a short acceptance call','Try “Can I move my appointment to Thursday?” Interrupt the reply with “Actually, Friday.” Check that the old audio stops, the agent confirms Friday and no booking changes before the caller agrees. Then disable the test calendar and ask for a person. Verify where the call lands and what the caller hears if the transfer fails.','Start with stage timings and non-identifying test references. You can diagnose many failures without saving audio or transcripts. Agree on storage, access and retention before enabling any recording.']
 ],
 checklist:['The test number reaches the intended trunk','Each call gets a separate room','The caller and agent join the same room','Audio works in both directions','Interruption and human handoff are tested'],
 sources:[['LiveKit · Inbound SIP call workflow','https://docs.livekit.io/telephony/accepting-calls/workflow-setup/'],['LiveKit · Agent dispatch','https://docs.livekit.io/agents/server/agent-dispatch/'],['LiveKit · Testing a telephony setup','https://docs.livekit.io/telephony/testing/']]
 },
 {
 slug:'inventory-stock-sync',category:'Inventory management',topic:'integrations',screen:'integrations',
 title:'Why does my shop show more stock than my warehouse can sell?',
 meta:'Inventory sync check for online stores and ERPs | Aresyn',
 intro:'How can an online shop stop overselling? Compare warehouse stock with the pieces you can ship. Here the shop offers 96, but only 90 are available.',
 sections:[
 ['Compare the same item at the same time','An Indian supplier keeps blue towels at two warehouses. Only the Anand warehouse fulfils orders from this store. The warehouse has 120 pieces on hand. Take a snapshot of one item at that site. Use pieces on both sides, even if the supplier ships by the carton.','Of the 120 pieces on hand, 24 are committed to existing orders and another six have damaged labels. That leaves 90 available. A delivery of 36 is still in transit. The six-piece gap suggests a hold worth tracing. The arithmetic alone cannot tell us who made a mistake.'],
 ['Check what each system subtracts','Shopify separates available, committed and unavailable quantities within on-hand stock. Incoming goods sit outside that total. Zoho ERP’s inventory report uses the selected tracking method to calculate what is available. Check your own settings before matching fields across the two systems.','If your ERP already exports the quantity available for sale, subtracting reservations again can hide good stock. For this check, start from physical stock and count each reserved or unavailable piece just once. Backorders, bundles and stock shared across stores need separate rules.'],
 ['When is a lower shop count correct?','Suppose 90 pieces are available, but this marketplace has an allocation of 30 left. A listing of 30 is correct under that rule. Once the warehouse receives and clears the 36 incoming pieces, it has 126 available. The shop can still sell only 30 under its allocation.','Use the lower of the available stock and the remaining allowance. An exhausted allowance means zero pieces for that shop. If the shop can list every available piece, record that as a separate rule. Count the allowance separately from holds.','Check the dates and the rule that takes over after a sale. EasyEcom, for example, can resume an earlier percentage allocation. This exercise covers a fixed number of pieces for a single shop. It does not model percentage rules or reserve stock for other shops.'],
 ['Follow one change through the connection','With the shop and warehouse both at 90 available, reserve two pieces in a test order. Both should show 88. Deliver the same order event again. The count should stay at 88. Cancel before dispatch and release the two pieces once. Both should return to 90.','Now receive the 36 pieces into inspection. While all 36 are on hold, availability stays at 90. Release them after inspection and check for 126. Keep receipt and inspection as separate events so you can locate a mismatch.'],
 ['Agree when a person should step in','Record the warehouse code, product variant, units, time zone and last processed change. If the difference survives the agreed update interval, ask the stock owner to check the movement history before changing a total. For an initial integration review, we can compare two fictional exports without access to the live store.']
 ],
 checklist:['The variant, warehouse, unit and snapshot time match','On-hand and available quantities have separate definitions','Orders and other holds do not overlap','The shop allocation and its end date have been checked','Unreceived and uninspected stock stays out of availability','A duplicate, cancellation and delivery have been checked','A named person can resolve a persistent difference'],
 sources:[['Shopify · Inventory states','https://help.shopify.com/en/manual/inventory-and-locations/fundamentals/inventory-states'],['Zoho ERP · Inventory reports and committed stock','https://www.zoho.com/en-in/erp/help/analytic-reports/inventory-reports.html'],['EasyEcom · Dedicated marketplace inventory','https://support.easyecom.io/portal/en/kb/articles/add-dedicated-inventory-for-different-marketplaces']],
 },
 {
 slug:'physical-stock-count',category:'Stock counting',topic:'data',screen:'data',
 title:'Why does my physical stock count differ from the ERP?',
 meta:'Physical stock count and ERP reconciliation | Aresyn',
 intro:'The ERP shows 120 pieces. You count 108. Before changing the balance, check when a dispatch of 12 left the shelf and when the system recorded it.',
 sections:[
 ['Compare the same shelf at the same time','At 09:10 a storekeeper counts 108 pieces in bin B4. A signed pick slip shows that 12 pieces left at 09:06. The dispatch reached the ERP at 09:18. The snapshot at count time still showed 120. Those 12 could explain the entire difference.'],
 ['What if the goods left after the count?','Move the departure to 09:14 and keep the posting at 09:18. Both events now fall after the 09:10 count. The expected shelf quantity stays at 120. The 12 missing pieces still need a recount. Comparing the shelf with the later ERP balance of 108 would hide the problem.'],
 ['Check the evidence before correcting stock','Use the item code, warehouse, bin, unit and effective time on the stock ledger. Compare physical movements with the dispatch reference. Check whether a scan means picked, packed or handed to a carrier in your process. A reservation can affect availability while the goods are still on the shelf.',
 'Use the same time zone for both records. If the count took ten minutes and stock moved during that window, check the order of events with the counter. If you cannot establish that order, recount during a quiet period.'],
 ['What should inventory management software do?','First check what your current system supports. Zoho Inventory lets an approver review transactions during a count. ERPNext lets you reconcile a warehouse at a specific date and time. Test those features with a fictional item before planning custom software.',
 'If the pick list and ERP live in different systems, Aresyn can connect the two histories in a read-only view. Ask for a test where the same dispatch arrives twice, a time is missing and one shelf is still short. A reviewer should see which record explains each quantity and which cases need a second count.']
 ],
 checklist:['The item, bin, unit and time zone match','The ERP figure is on-hand stock at count time','We know when the pieces physically left','We checked whether the ERP had already deducted them','An independent recount covers any unexplained gap'],
 sources:[['Zoho Inventory · Count and approve stock','https://www.zoho.com/inventory/help/items/stock-counting.html'],['ERPNext · Stock reconciliation','https://docs.frappe.io/erpnext/stock-reconciliation'],['Microsoft Dynamics 365 Business Central · Physical inventory and bin counts','https://learn.microsoft.com/en-us/dynamics365/business-central/inventory-how-count-adjust-reclassify']],
 },
 {
 slug:'website-enquiries-to-crm',category:'CRM integration',topic:'integrations',screen:'integrations',
 title:'How to test website enquiries in your CRM',
 meta:'Website form to CRM integration test | Aresyn',
 intro:'One person asks two questions. One submission arrives twice. Check that a retry is ignored while both enquiries reach your team.',
 sections:[
 ['Follow one question from the form to the team','Start in a test environment with fictional details. Give each submission a reference and record which form sent it. Find the matching activity in the customer relationship management system (CRM). Check who can see it, who owns the next action and whether any notification arrived.','Now send the same submission again with the same reference. Then send a different question from the same contact with a new reference. The person should have one contact history and two open requests. Try changing the two rules below.'],
 ['Tell a repeat delivery from a new request','A customer can ask about a portal in the morning and an integration in the afternoon. If the system drops everything after the first matching email address, the second question disappears. Keep the submission history separate from the contact details.','Use the reference your source actually provides. For example, Google Ads lead forms provide a lead_id to identify repeats and can send a test marked is_test. A website form you control may need its own reference. Keep that reference stable when retrying the same submission. If a reference is missing or the question changes under the same reference, ask someone to check.'],
 ['Look for the missing record before changing the form','In Zoho CRM a webform submission that matches a unique field can move into Approve Leads. Look in Duplicate Leads and Invalid Entries before asking the customer to submit again. If the record exists but the email alert is missing, check the notification settings separately.','Try a subject that matches no routing rule. Give those questions to a named person or a monitored queue. Ask who checks it when the usual owner is away or the enquiry arrives after hours.'],
 ['Check the first reply','Open the assigned task as the person who will answer it. Use a test inbox you control to verify a reply from start to finish. Record the first human response separately from the automatic receipt. Keep sales follow-up about the original request separate from any marketing preferences.']
 ],
 checklist:['Every submission has a source and reference','A repeated delivery creates one task','Two questions from one contact both survive','Tests and conflicts stay out of the sales queue','A person receives an uncategorised question and can reply'],
 sources:[['Google Ads · Handling lead form submissions','https://developers.google.com/google-ads/webhook/docs/implementation'],['Google Ads · Send a test lead','https://developers.google.com/google-ads/webhook/docs/testing'],['Zoho CRM · Troubleshoot webforms','https://help.zoho.com/portal/en/kb/crm/troubleshooting/articles/troubleshooting-webforms'],['HubSpot · Form submission notifications','https://knowledge.hubspot.com/forms/set-up-your-form-submission-notifications']],
 },
 {
 slug:'test-ai-document-extraction',category:'AI automation',topic:'ai',screen:'ai',
 title:'How to test AI document extraction',
 meta:'Test AI document extraction on real tasks | Aresyn',
 intro:'An order says 6 March. The covering email asks for 4 March. A useful test checks whether the software reads both dates and asks the right person to decide.',
 sections:[
 ['Write the answer key first','Choose a small set of authorised, redacted orders covering the layouts, languages and scans your team receives. Keep some documents aside until the final check. Ask two people to mark the correct values independently and resolve disagreements.','Decide what a delivery date means. In this example the order date stays at 6 March, the request for 4 March goes into a separate field and dispatch waits for a decision. Record the source page or email for each answer.'],
 ['Measure a single field at a time','Imagine 20 orders with a known delivery date. The reader returns 19 dates. Eighteen match the answer key, one is wrong and one order has no answer. Of its 19 predictions, 18 are correct. That gives 94.7% precision. Of the 20 dates it needed to find, 18 are correct. That gives 90% recall.','The wrong prediction counts twice in different ways. It adds a wrong value and leaves a correct value missing. Count the unanswered order as another miss. These figures are fictional. In this batch, precision alone would hide the missing answer.'],
 ['Ask what could pass unnoticed','Separate incorrect answers that reached the next system from cases a reviewer caught. Check quantities, item codes and dates independently. A good order number cannot compensate for an incorrect carton count.','Test a missing attachment, a repeated line and two dates with conflicting labels. When a field is uncertain, the reviewer should see the relevant part of the source and be able to leave the work on hold.'],
 ['Decide what to release','Run the same work manually and with the proposed tool. Compare review time and corrections. Decide which fields need a person every time, which can use exact checks and what would cause the team to stop the import. Repeat the exercise after changes to templates or extraction rules.']
 ],
 checklist:['A reviewer has agreed on the meaning of each field','A separate set of examples is ready for the final test','Correct, incorrect and missing values are counted per field','Conflicts stop the update until someone decides','The team can compare review time with today’s process'],
 sources:[['Google Cloud · Evaluate Document AI predictions','https://docs.cloud.google.com/document-ai/docs/evaluate'],['Microsoft Learn · Content Understanding best practices','https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/concepts/best-practices']],
 },
 {
 slug:'how-to-write-a-software-project-brief',category:'Software planning',topic:'software',screen:'mobile',
 title:'How to write a software project brief',
 meta:'Software project brief with an example | Aresyn',
 intro:'Start with one person doing one job. Name the tools they use, the outcome they need and a test that would convince them it works.',
 sections:[
 ['Give the engineer a starting point','“Build an inventory app” leaves most of the decisions open. Try this instead. A receiving clerk unloads cartons in a warehouse with patchy mobile coverage. They write down carton IDs and type them into a stock register later. A second clerk sometimes enters the same carton.','Include who can approve a change and which parts of the current process must stay. A short description of a typical shift helps an engineer understand where the time goes.'],
 ['Name the systems that have to agree','The clerk uses an Android phone. The warehouse system owns the stock count. A receipt has a reference, a site and a carton ID. The phone needs to show which entries have reached the register and which are still waiting.','List any existing export or connection the team controls. Keep passwords, customer records and live system access out of the brief. An invented row with the right columns is enough to start.'],
 ['Describe one test and one failure','Scan three cartons without a connection. Close and reopen the app. Restore the connection and check that all three reach the same receipt exactly once. Send the last scan again. The stock count must stay at three.','Ask what happens if two clerks scan the same carton on different receipts. The warehouse lead may need to resolve that conflict. Record it as an open question instead of silently choosing a rule.'],
 ['Decide what belongs in the first release','For this example, one receiving site, one device type and a test register are enough to learn whether the approach works. Put transfers and dispatch on a later list. Agree who will try it, which records they will compare and when you will decide whether to extend it.']
 ],
 checklist:['A named role and a specific task','The existing device, system and record owner','A success test with a measurable outcome','One failure case and a person who can resolve it','The first release and a review date'],
 sources:[['GOV.UK Service Manual · Writing user stories','https://www.gov.uk/service-manual/agile-delivery/writing-user-stories'],['Amazon Builders’ Library · Making retries safe','https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/']],
 },
 {
 slug:'custom-software-vs-saas',category:'Choosing software',topic:'software',screen:'integrations',
 title:'Custom software or SaaS for your team?',
 meta:'Custom software vs SaaS for business workflows | Aresyn',
 intro:'Try the same difficult task in your current system, a ready-made product and a small custom solution. The point at which each one needs a workaround often settles the decision.',
 sections:[
 ['Start with a task worth improving','Suppose a buyer changes a confirmed order from 96 pieces to 112. The shop sees the change. The warehouse still has 96 on its pick list. Can a supervisor review the extra 16 pieces and leave a record of the decision?','Write down how often it happens, who has to stop work and what must remain unchanged. Test one normal case and one exception with invented data.'],
 ['When a ready-made product fits','SaaS is software a provider runs for you. Try the built-in settings and permissions with someone who actually does the work. If they can handle the ordinary change, find the history and resolve the exception without extra spreadsheets, the existing product may be sufficient.','Ask how you can export records, remove access for a former user and check a change after an update. Give the team a task to complete during the demonstration.'],
 ['When to connect two systems','The shop and warehouse may both work well. If a changed quantity gets lost between them, check whether an existing connector handles amendments. Test what happens when the shop retries the same update. The final quantity must still be 112.','If the connector cannot handle the exception, a small integration can send just those cases to a supervisor. Agree which system owns the accepted quantity before enabling writes.'],
 ['When a custom application makes sense','An unusual approval path, a field workflow that must run offline or a specialist calculation may justify dedicated software. Ask for a small working test of the hardest part first. Confirm who will maintain it, where records live and how your team can take over.','Compare the options against the same tests. Record each pass, each manual step and each unresolved risk. If every option struggles with the same decision, settle the operating rule with the team before commissioning more work.']
 ],
 checklist:['One normal task and one awkward exception','The current tool tested with its built-in options','An existing connector tested against a repeated change','Data exports, permissions and support checked','A person responsible for approving and maintaining the choice'],
 sources:[['GOV.UK · Define your purchasing strategy','https://www.gov.uk/guidance/define-your-purchasing-strategy'],['GOV.UK Service Standard · Choose the right tools and technology','https://www.gov.uk/service-manual/service-standard/point-11-choose-the-right-tools-and-technology'],['Amazon Builders’ Library · Safe retries','https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/']],
 },
{
 slug: "check-erp-import-files",
 category: "ERP data migration",
 topic: "data",
 screen: "data",
 title: "How to check a spreadsheet before an ERP import",
 meta: "ERP data import checklist for Excel and CSV files | Aresyn",
 intro: "Two suppliers both use item 0041. One means twill, the other linen. Use the supplier and warehouse to decide which receipts need a review before import.",
 sections: [
  [
   "Identify the record you intend to change",
   "A receipt line tells you what arrived. A row in an item list tells you what the product is. Keep the receipt number and line number as one reference, and use a separate rule to find the right product.",
   "In this example the supplier, item number and warehouse together identify a catalogue entry. In your system the warehouse may belong on a stock movement instead. Check the rule with whoever maintains the item list. Preserve leading zeros when opening the file."
  ],
  [
   "Separate a correction from a guess",
   "Receipt GR-214.2 says CT-024. The only catalogue row for supplier FL-01, item 0042 and warehouse AMD says CT-042. Ask the record owner which code to use. A second receipt has two possible codes. Even a careful reviewer cannot resolve that one from the spreadsheet alone."
  ],
  [
   "Check how your ERP recognises an update",
   "TallyPrime’s Excel import templates let you choose which values distinguish records. Its default for transactions combines voucher type, date and number. In ERPNext, the data import tool uses the exported ID when updating existing entries. Keep it intact.",
   "Download a template from your own version and label the batch as new records or changes. Map the columns to your ERP before use."
  ],
  [
   "Reconcile the first batch",
   "Work on a test copy. Compare the number of lines and the pieces on those lines. Reconcile by supplier and unit of measure before checking a grand total. This example uses pieces throughout. The same arithmetic would be misleading if one row counted cartons.",
   "Run the same small batch twice in the test copy. Check which rows would be created again, which would be updated and which would be skipped. Record a recovery step and the person who can stop the live import."
  ]
 ],
 checklist: [
  "New entries are separate from updates",
  "The identifier and the unit are clear for each row",
  "The item owner has resolved ambiguous or missing codes",
  "Line counts and quantities agree by supplier and unit",
  "A repeat run on a test copy has the expected effect"
 ],
 sources: [
  [
   "TallyHelp · Unique values in TallyPrime mapping templates",
   "https://help.tallysolutions.com/set-up-unique-values-in-mapping-templates/"
  ],
  [
   "ERPNext · Inserting and updating data from a template",
   "https://docs.frappe.io/erpnext/data-import"
  ]
 ],
},
{
 slug: "customer-portal-requirements",
 category: "Web applications",
 topic: "web",
 screen: "web",
 title: "What belongs in a customer portal?",
 meta: "Customer portal requirements and access checklist | Aresyn",
 intro: "Start with one status question your team answers by email. Decide which record proves the answer and what the customer can do next.",
 sections: [
  [
   "Write down the last question a customer asked",
   "“Has the mill accepted our new sample size?” is a better first test than “Can we have a dashboard?” The first question tells you who needs an answer, what changed and which team can confirm it.",
   "Check your current software first. Shopify customer accounts can show orders and support returns. ERPNext’s customer portal includes order details and issue conversations. Try the exact task with a test account before commissioning a new screen."
  ],
  [
   "Show the request and the decision separately",
   "A buyer asked for a different size after a sample was approved. The current approval should still be visible, alongside the proposed change and the next person responsible. The buyer needs to know whether to wait or approve a new specification."
  ],
  [
   "Choose the source of the status",
   "Decide whether the order system, sample team or courier can confirm each stage. If dispatch needs an actual handover, a label by itself cannot prove the parcel has left. If updates stop, show the time of the last confirmed event and a way to ask for help."
  ],
  [
   "Test the boundaries with fictional accounts",
   "Prepare two test customers and a member of staff. Give each a list of the records and actions they should have. Ask each person to complete one normal request. Check that the service enforces those boundaries on documents and downloads as well as screens.",
   "Have someone request the same change twice and then withdraw it. A good first release leaves a clear history, shows which version is in force and gives the team a way to resolve a mistake."
  ]
 ],
 checklist: [
  "One recurring customer question is clear",
  "The existing portal has been checked against the same task",
  "Each status has a source, owner and last update",
  "Customer and staff views reflect their agreed permissions",
  "Repeat requests and withdrawals leave a readable history"
 ],
 sources: [
  [
   "Shopify Help Center · Customer accounts",
   "https://help.shopify.com/en/manual/customers/customer-accounts/index"
  ],
  [
   "ERPNext · Orders and issues in the customer portal",
   "https://docs.frappe.io/erpnext/customer-portal"
  ]
 ],
},
{
 slug: "test-a-backup-restore",
 category: "Cloud and IT support",
 topic: "cloud",
 screen: "cloud",
 title: "How to test a backup restore",
 meta: "Backup restore test with RTO and RPO examples | Aresyn",
 intro: "A backup finished overnight. Could the dispatch desk find this morning’s orders if the application stopped now? Check two separate limits in a rehearsal.",
 sections: [
  [
   "Agree on two limits with the team",
   "Ask the dispatch lead how long work can pause. That maximum interruption is the recovery time objective (RTO). Then ask how far back they could reconstruct missing orders. The maximum tolerable gap in the data is the recovery point objective (RPO).",
   "For this fictional order desk, work needs to resume in 60 minutes. Staff can reconstruct no more than 15 minutes of entries. Use the same time zone for every timestamp."
  ],
  [
   "Measure until someone can finish the job",
   "In a rehearsal, the interruption starts at 09:00. The restored application opens at 09:38. The desk confirms the first correct order at 09:52. Recovery took 52 minutes for this workflow. The last verified data is from 08:40, leaving a 20-minute gap."
  ],
  [
   "Restore into an isolated environment",
   "Ask the system owner to approve a test location with no live delivery, billing or email actions. Restore the necessary data and application settings there. Use authorised test records and verify that the people performing the check can follow the instructions.",
   "Choose one older order and one near the recovery point. Check the quantities, linked documents and status history. A successful sign-in alone says little about whether dispatch can restart."
  ],
  [
   "Close the gaps and repeat",
   "Write down the time of interruption, the recovered point, the first completed task and every failed check. Assign each gap to an owner. Repeat the rehearsal after the correction and when a significant change affects recovery.",
   "If the latest deployment caused the trouble, reverting the application may restore service. Recovering missing records is a separate decision. Check the data before deciding which action is necessary."
  ]
 ],
 checklist: [
  "The team agreed how long work can pause",
  "The maximum acceptable data gap is recorded",
  "The rehearsal is isolated from real customers and payments",
  "A business user verified a recent record and its attachments",
  "The owner recorded results and a date to retest"
 ],
 sources: [
  [
   "AWS Well-Architected · Periodic recovery and backup checks",
   "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel09-bp04.html"
  ],
  [
   "Microsoft Azure Well-Architected · Reliability testing strategy",
   "https://learn.microsoft.com/en-us/azure/well-architected/reliability/Testing-strategy"
  ]
 ],
},
 {
 slug:'when-to-automate-order-entry',category:'Operations software',topic:'ai',screen:'ai',
 title:'When is emailed order entry worth automating?',
 meta:'Testing purchase order automation for wholesalers | Aresyn',
 intro:'Measure handling time and critical mistakes on real work before building an integration. A small trial should make it easy for an operator to say exactly where the system fails.',
 sections:[
 ['Choose a repeated task','Identify the layouts that take most of the team’s time. Map one incoming item code, quantity, unit, requested date and delivery location to the fields the operator actually enters. Check the current system’s import and matching features first.'],
 ['Design a difficult test','Use approved redacted examples or synthetic records. Include a pack of twelve ordered in cases, an obsolete code and a date that could be read two ways. A good result may be a request for review. Guessing the unit can change a shipment twelvefold.'],
 ['Keep the test set separate','In a 50-document pilot, set aside 20 examples before anyone configures the tool. Agree on correct entries with the operator. Measure the time from opening the email to final approval, including exceptions and corrections. Compare with the existing process for similar orders.'],
 ['Make the release decision explicit','Stop if the pilot silently changes a critical item, unit, quantity or delivery instruction. Review why it happened and retest on fresh cases. Export a draft to a separate file before considering any production integration. Keep the operator responsible for approval.']
 ],
 checklist:['Measured baseline and agreed reference records','Approved inputs with identifiers removed','Exception queue with a named reviewer','Held-out results, correction time and a rollback plan'],
 sources:[['Orderlion · existing order management features','https://www.orderlion.com/en/faq']]
 }
];
