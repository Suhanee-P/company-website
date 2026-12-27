import {advisor,cbi,een,fair} from './profiles';
import {wits} from './markets';

export type Guide={slug:string;category:string;title:string;meta:string;intro:string;sections:string[][];checklist:string[];sources:string[][];next:string[];topic:string;screen?:string};
export const guides:Guide[]=[
 {
 slug:'inventory-stock-sync',category:'Inventory management',topic:'integrations',screen:'integrations',
 title:'Why does my shop show more stock than my warehouse can sell?',
 meta:'Inventory sync check for online stores and ERPs | Aresyn',
 intro:'How can an online shop stop overselling? Compare warehouse stock with the pieces you can ship. Here the shop offers 96, but only 90 are available.',
 sections:[
 ['Compare the same item at the same time','An Indian supplier keeps blue towels at two warehouses. Only the Anand warehouse fulfils orders from this store. The warehouse has 120 pieces on hand. Take a snapshot of one item at that site. Use pieces on both sides, even if the supplier ships by the carton.','Of the 120 pieces on hand, 24 are committed to existing orders and another six have damaged labels. That leaves 90 available. A delivery of 36 is still in transit. The six-piece gap suggests a hold worth tracing. The arithmetic alone cannot tell us who made a mistake.'],
 ['Check what each system subtracts','Shopify separates available, committed and unavailable quantities within on-hand stock. Incoming goods sit outside that total. Zoho ERP’s inventory report uses the selected tracking method to calculate what is available. Check your own settings before matching fields across the two systems.','If your ERP already exports the quantity available for sale, subtracting reservations again can hide good stock. For this check, start from physical stock and count each reserved or unavailable piece just once. Backorders, bundles and stock shared across stores need separate rules.'],
 ['When is a lower shop count correct?','Suppose 90 pieces are available, but this marketplace has an allocation of 30 left. A listing of 30 is correct under that rule. Try a limit of 30, then set the example shop to 30. Receive the 36 pieces. The warehouse now has 126 available, while this shop still has a target of 30.','Use the lower of the available stock and the remaining allowance. Enter zero if the allocation is used up. Leave the limit blank if this shop can list all available pieces. Count the allowance separately from holds.','Check the dates and the rule that takes over after a sale. EasyEcom, for example, can resume an earlier percentage allocation. This exercise covers a fixed number of pieces for a single shop. It does not model percentage rules or reserve stock for other shops.'],
 ['Follow one change through the connection','With the shop and warehouse both at 90 available, reserve two pieces in a test order. Both should show 88. Deliver the same order event again. The count should stay at 88. Cancel before dispatch and release the two pieces once. Both should return to 90.','Now receive the 36 pieces into inspection. While all 36 are on hold, availability stays at 90. Release them after inspection and check for 126. The example above combines receiving and release into one step.'],
 ['Agree when a person should step in','Record the warehouse code, product variant, units, time zone and last processed change. If the difference survives the agreed update interval, ask the stock owner to check the movement history before changing a total. For an initial integration review, we can compare two fictional exports without access to the live store.']
 ],
 checklist:['The variant, warehouse, unit and snapshot time match','On-hand and available quantities have separate definitions','Orders and other holds do not overlap','The shop allocation and its end date have been checked','Unreceived and uninspected stock stays out of availability','A duplicate, cancellation and delivery have been checked','A named person can resolve a persistent difference'],
 sources:[['Shopify · Inventory states','https://help.shopify.com/en/manual/inventory-and-locations/fundamentals/inventory-states'],['Zoho ERP · Inventory reports and committed stock','https://www.zoho.com/en-in/erp/help/analytic-reports/inventory-reports.html'],['EasyEcom · Dedicated marketplace inventory','https://support.easyecom.io/portal/en/kb/articles/add-dedicated-inventory-for-different-marketplaces']],
 next:['Describe a stock integration','/tools/software-brief?topic=integrations']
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
 next:['Plan an inventory report','/tools/software-brief?topic=data']
 },
 {
 slug:'website-enquiries-to-crm',category:'CRM integration',topic:'integrations',screen:'integrations',
 title:'How to test website enquiries in your CRM',
 meta:'Website form to CRM integration test | Aresyn',
 intro:'One person asks two questions. One submission arrives twice. Try five sample form deliveries and see which enquiries reach your team.',
 sections:[
 ['Follow one question from the form to the team','Start in a test environment with fictional details. Give each submission a reference and record which form sent it. Find the matching activity in the customer relationship management system (CRM). Check who can see it, who owns the next action and whether any notification arrived.','Now send the same submission again with the same reference. Then send a different question from the same contact with a new reference. The person should have one contact history and two open requests. Try changing the two rules below.'],
 ['Tell a repeat delivery from a new request','A customer can ask about a portal in the morning and an integration in the afternoon. If the system drops everything after the first matching email address, the second question disappears. Keep the submission history separate from the contact details.','Use the reference your source actually provides. For example, Google Ads lead forms provide a lead_id to identify repeats and can send a test marked is_test. A website form you control may need its own reference. Keep that reference stable when retrying the same submission. If a reference is missing or the question changes under the same reference, ask someone to check.'],
 ['Look for the missing record before changing the form','In Zoho CRM a webform submission that matches a unique field can move into Approve Leads. Look in Duplicate Leads and Invalid Entries before asking the customer to submit again. If the record exists but the email alert is missing, check the notification settings separately.','Try a subject that matches no routing rule. Give those questions to a named person or a monitored queue. Ask who checks it when the usual owner is away or the enquiry arrives after hours.'],
 ['Check the first reply','Open the assigned task as the person who will answer it. Use a test inbox you control to verify a reply from start to finish. Record the first human response separately from the automatic receipt. Keep sales follow-up about the original request separate from any marketing preferences.']
 ],
 checklist:['Every submission has a source and reference','A repeated delivery creates one task','Two questions from one contact both survive','Tests and conflicts stay out of the sales queue','A person receives an uncategorised question and can reply'],
 sources:[['Google Ads · Handling lead form submissions','https://developers.google.com/google-ads/webhook/docs/implementation'],['Google Ads · Send a test lead','https://developers.google.com/google-ads/webhook/docs/testing'],['Zoho CRM · Troubleshoot webforms','https://help.zoho.com/portal/en/kb/crm/troubleshooting/articles/troubleshooting-webforms'],['HubSpot · Form submission notifications','https://knowledge.hubspot.com/forms/set-up-your-form-submission-notifications']],
 next:['Describe your form and CRM','/tools/software-brief?topic=integrations']
 },
 {
 slug:'test-ai-document-extraction',category:'AI automation',topic:'ai',screen:'ai',
 title:'How to test AI document extraction',
 meta:'Test AI document extraction on real tasks | Aresyn',
 intro:'An order says 6 March. The covering email asks for 4 March. A useful test checks whether the software reads both dates and asks the right person to decide.',
 sections:[
 ['Write the answer key first','Choose a small set of authorised, redacted orders covering the layouts, languages and scans your team receives. Keep some documents aside until the final check. Ask two people to mark the correct values independently and resolve disagreements.','Decide what a delivery date means. In this example the order date stays at 6 March, the request for 4 March goes into a separate field and dispatch waits for a decision. Record the source page or email for each answer.'],
 ['Measure a single field at a time','Imagine 20 orders with a known delivery date. The reader returns 19 dates. Eighteen match the answer key, one is wrong and one order has no answer. Of its 19 predictions, 18 are correct. That gives 94.7% precision. Of the 20 dates it needed to find, 18 are correct. That gives 90% recall.','The wrong prediction counts twice in different ways. It adds a wrong value and leaves a correct value missing. Count the unanswered order as another miss. Try the numbers below. These figures are fictional.'],
 ['Ask what could pass unnoticed','Separate incorrect answers that reached the next system from cases a reviewer caught. Check quantities, item codes and dates independently. A good order number cannot compensate for an incorrect carton count.','Test a missing attachment, a repeated line and two dates with conflicting labels. When a field is uncertain, the reviewer should see the relevant part of the source and be able to leave the work on hold.'],
 ['Decide what to release','Run the same work manually and with the proposed tool. Compare review time and corrections. Decide which fields need a person every time, which can use exact checks and what would cause the team to stop the import. Repeat the exercise after changes to templates or extraction rules.']
 ],
 checklist:['A reviewer has agreed on the meaning of each field','A separate set of examples is ready for the final test','Correct, incorrect and missing values are counted per field','Conflicts stop the update until someone decides','The team can compare review time with today’s process'],
 sources:[['Google Cloud · Evaluate Document AI predictions','https://docs.cloud.google.com/document-ai/docs/evaluate'],['Microsoft Learn · Content Understanding best practices','https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/concepts/best-practices']],
 next:['Describe a document workflow','/tools/software-brief?topic=ai']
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
 next:['Write your brief','/tools/software-brief?topic=mobile']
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
 next:['Set out a test for your systems','/tools/software-brief?topic=integrations']
 },
{
 slug: "check-erp-import-files",
 category: "ERP data migration",
 topic: "data",
 screen: "data",
 title: "How to check a spreadsheet before an ERP import",
 meta: "ERP data import checklist for Excel and CSV files | Aresyn",
 intro: "Two suppliers both use item 0041. One means twill, the other linen. Match five fictional receipts and see which lines should stay out of the import.",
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
   "Download a template from your own version and label the batch as new records or changes. A file from the example needs mapping to your ERP before use."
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
 next: [
  "Review the five receipts",
  "/tools/match-records"
 ]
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
 next: [
  "Describe a portal",
  "/tools/software-brief?topic=web"
 ]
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
 next: [
  "Plan a recovery check",
  "/tools/software-brief?topic=cloud"
 ]
},
 {
 slug:'brass-sleeves-capacity',category:'Manufacturing',topic:'buyers',
 title:'Can your line supply 10 million brass sleeves a year?',
 meta:'Brass clamping sleeves for Germany | Capacity check | Aresyn',
 intro:'An Indian factory can turn enough parts and still miss a delivery. Try the numbers for a German enquiry and see which step limits production.',
 sections:[
 ['Read the request before planning a run','An Indo-German Chamber of Commerce listing describes precision brass clamping sleeves for electrical connections. The German company is looking for an Indian manufacturer. Ten million pieces a year is an indicative quantity. It gives the factory a starting point for a capacity check.','We reviewed the listing on 26 December 2026. Confirm the current status with the chamber. Aresyn has no role in selecting suppliers or placing orders.'],
 ['Check the material and process together','The request specifies CuZn42 with lead at or below 0.1%. Ask which material record confirms the grade and the lead content of the actual lot. A catalogue that says “lead-free brass” leaves that question open.','Confirm turning and internal threading, then identify who handles nickel electroplating. The listing allows a qualified plating partner. Ask both teams what volume they can reserve for this part.'],
 ['Find the step that sets the pace','Imagine machining can release 950,000 acceptable pieces a month and plating can handle 800,000. Even if the final inspection team can check 920,000, only 9.6 million can pass through in twelve months. The gap is 400,000 pieces.','The calculator uses the lowest monthly limit multiplied by the number of shipping months. Dividing the target by the number of months and rounding up gives the busiest month under an even split. If deliveries vary, check each release separately.'],
 ['Prepare a public company profile','The chamber lists ISO 9001 as a minimum. Check the entity, factory site, certificate scope and validity. Describe relevant electrical components, output and export experience with examples the factory is allowed to disclose.','The form we reviewed asked for a publicly viewable company presentation or portfolio up to 10 MB. Use a separate file approved for publication. Check the link while signed out. Leave customer drawings and internal production records out.'],
 ['Keep the application with the manufacturer','Check the current notice for precision brass clamping sleeves under Inquiries from Germany. Use the supplier form linked there if it is still accepting expressions of interest. The chamber considers submissions through that form only. It does not promise an introduction or an order.']
 ],
 checklist:['Grade and lead ceiling checked against a material record','Turning, internal threads and nickel plating covered','Net monthly capacity confirmed at every stage','Site and scope checked on the current ISO 9001 certificate','Public portfolio reviewed and link tested while signed out','Current chamber notice and submission route confirmed'],
 sources:[['Indo-German Chamber of Commerce · Inquiries from Germany','https://indien.ahk.de/en/career-business-opportunities/business-opportunities/inquiries-from-germany']],
 next:['Review a different buyer request','/research/distribution-requests']
 },
 {
 slug:'heimtextil-frankfurt-follow-up',category:'Trade fairs',topic:'buyers',
 title:'A sample follow-up plan for Heimtextil Frankfurt 2027',
 meta:'Heimtextil 2027 follow-up checklist for Indian mills | Aresyn',
 intro:'Heimtextil runs from 12 to 15 January 2027 in Frankfurt. Give each serious conversation a named owner, a buyer-approved next step and a date before anyone leaves the stand.',
 sections:[
 ['Before the fair, choose a range','Start with one collection the mill can actually repeat. Prepare a short product sheet covering construction, sizes, tolerance after washing, order minimum by colour and realistic dispatch timing. Give each sample a reference that also appears in the sheet.','Check the exhibitor directory for relevant ranges and channels. A company showing bedding may be selling to the same customer you want. Check whether it buys finished goods, distributes a range or operates its own production before proposing a meeting.'],
 ['At the stand, ask one more question','A buyer asks for a white sheet. Is it for a hotel laundry trial or a retail presentation? The first request calls for wash data and dimensions after laundering. The second may need packaging, label languages and a specific shelf date. Write down which one it is.','Confirm what the buyer wants you to send, how to reach them and who will evaluate it. A scanned badge alone tells you none of that.'],
 ['Separate the next actions','If the buyer needs a specification, send the agreed item reference and the outstanding question. If a physical trial is requested, confirm the address, quantity, courier arrangement, acceptance test and expected decision date first. If there is no next step, leave the record on hold.'],
 ['A follow-up after an agreed meeting','“Thank you for discussing the 240 × 280 cm white percale at our stand. You mentioned a wash trial before the spring range review. Should we measure the finished size after your laundry cycle, and who should receive the test sheet?”','Use this only when it reflects the actual conversation. A reply that rules out the sample is useful too. Record the reason and close the task.']
 ],
 checklist:['Product code and requested change','Permission and preferred channel for the agreed follow-up','Sample recipient and test method','Owner, dispatch window and review date'],
 sources:[['Heimtextil Frankfurt visitor FAQ',fair],['CBI guide to European bed textile channels',cbi]],next:['Open the sample tracker','/tools/tracker']
 },
 {
 slug:'european-bed-linen-buyers',category:'Buyer research',topic:'buyers',
 title:'How to find European bed linen buyers for an Indian mill',
 meta:'Find EU bed linen buyers for Indian mills | Aresyn Trade',
 intro:'Start with a product and a buying channel. A retailer selling beautiful bedding and a wholesaler willing to evaluate an additional mill are different research findings.',
 sections:[
 ['Define the product before comparing markets','For this example, use plain woven cotton sheets and pillowcases. WITS group 630231 excludes printed, knitted and crocheted bed linen. Jersey fitted sheets or printed sets need a separate check. A trade code helps size a category. It cannot tell you which company needs your construction.'],
 ['Compare a large market with a smaller one','In 2025, India supplied about 4.6% of Dutch imports and 17.8% of Danish imports for this category by value. The Netherlands imported more across all origins. Denmark reported a larger value from India. That makes a focused Danish agency worth checking alongside a Dutch wholesaler.','The country totals include trade between EU members. Warehousing and onward distribution can make a reporting country look different from the final consumer market. Check where a distributor actually sells.'],
 ['Read the buyer’s own material','Look for a particular sheet, hospitality range or private-label process. Then look for evidence against the fit. An Egyptian production commitment, a limited territory or a focus on printed sets can all change the recommendation. Keep a source and review date beside each note.'],
 ['Distinguish evidence from permission','A catalogue shows range fit. A published request shows a stated need under specific conditions. A conversation may confirm whether the buyer is reviewing your range. Only an agreed sample request should move the opportunity to dispatch.','Try asking, “Which size or replenishment gap would make an additional mill useful?” A precise answer is a better guide to the next step than the number of names on a list.']
 ],
 checklist:['Record one source and one reason to decline for every account','Remove duplicate groups and existing distributors','Separate buyers, agents, brands and suppliers','Check for an invited channel before making contact'],
 sources:[['WITS 2025 · Denmark · HS 630231',wits('DNK','630231','2025')],['WITS 2025 · Netherlands · HS 630231',wits('NLD','630231','2025')],['CBI market entry channels',cbi]],next:['Review five companies','/research']
 },
 {
 slug:'india-eu-origin-records',category:'Document preparation',topic:'documents',
 title:'Which origin records should a cotton mill prepare for India–EU trade?',
 meta:'India–EU origin records checklist for a cotton mill | Aresyn',
 intro:'The EU and India signed the trade agreement on 16 December 2026. A signature alone does not establish which duty applies to a shipment. Start by organising the facts your customs adviser will need.',
 sections:[
 ['Keep the shipment date separate from the signature','Ask the importer’s customs adviser to check the current tariff for the exact goods, origin and import date. Identify any treatment that is already available and the evidence it requires. Verify the application date and any staging separately before relying on a new preference.','When the status is unclear, leave the preference unconfirmed. Do not make a customer promise based on an announcement or a sector headline.'],
 ['Map the physical work for one lot','For a woven cotton sheet, build a sequence from yarn to weaving, finishing, cutting, stitching and packing. Record which company performed each step, where it was done and which lot went in and came out. Identify purchased fabric and outsourced processes explicitly.','For example, a sewing record and a finished invoice may agree on the quantity but say nothing about the weaving site. Flag that as an unanswered question for the mill. The specific rule must be checked against the exact classification.'],
 ['Prepare an evidence index','Use one row per link. Include the product reference, input lot, process, facility, output lot, document reference, record holder and missing information. Keep original documents in a controlled location. Share the index first.'],
 ['Ask the professional to decide','The broker or adviser should verify classification, the applicable regime and product rule, any permitted exceptions, proof format, responsible party and retention requirements. The exporter and importer retain their respective responsibilities. This is a preparation checklist and provides no determination of origin.']
 ],
 checklist:['Specification, composition and proposed code for review','Bill of materials and input references','Weaving, finishing, subcontractor and cutting records','Shipment references and discrepancies','Written review of the rule and date before making a claim'],
 sources:[['European Commission · EU–India agreements','https://policy.trade.ec.europa.eu/eu-trade-relationships-country-and-region/countries-and-regions/india/eu-india-agreements_en'],['European Commission · quick guide to rules of origin','https://trade.ec.europa.eu/access-to-markets/en/content/quick-guide-rules-origin'],['European Commission · TARIC','https://taxation-customs.ec.europa.eu/online-services/online-services-and-databases-customs/eu-customs-tariff-taric_en'],['Government of India · agreement FAQ','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2350894&lang=1&reg=1']],next:['Review the document service','/services/export-document-readiness']
 },
 {
 slug:'finland-textiles-distribution',category:'Published opportunity',topic:'buyers',
 title:'Would a Finnish distributor consider your home textile collection?',
 meta:'Finland home textile distribution enquiry | Aresyn Trade',
 intro:'Enterprise Europe Network profile BRFI20261125023 describes a Finnish distributor looking at home products including bed and table linen. The key question for a mill is whether it can offer a collection suitable for distribution.',
 sections:[
 ['Read the distribution model first','The public request describes a company buying and distributing products through its own channels. It mentions exclusivity. A manufacturer with a coherent range can explain what is available for Finland. A mill producing only to an existing customer’s design should check whether it has anything it can offer independently.'],
 ['Show a small range the mill controls','Select two or three related items and include a catalogue reference, available sizes, composition, package, order minimum and repeat lead time. Identify who controls the designs. Keep any customer artwork and confidential records out of a first enquiry.'],
 ['Clarify what still needs agreement','Ask whether private label is eligible, which channel the products would serve, who approves packaging and what type of territorial arrangement is expected. Avoid offering exclusivity before the products, territory, term and commercial obligations have been reviewed.'],
 ['Use the network’s route','Check the current profile and ask the local Enterprise Europe Network contact point about the expression-of-interest process. Include the reference number. The manufacturer should apply itself or authorise a representative. An introduction and an order are separate decisions.']
 ],
 checklist:['Check that the request is open and India is eligible','Confirm rights to offer the collection in Finland','Identify sample owner and technical evidence','Record the network’s response before submitting details'],
 sources:[['Finnish distributor · Enterprise Europe Network request',een],['Enterprise Europe Network · India advisers',advisor]],next:['Build a collection brief','/tools/brief']
 },
 {
 slug:'india-supplier-rfq',category:'India sourcing',topic:'suppliers',
 title:'How to compare Indian textile suppliers for a European order',
 meta:'An India textile sourcing checklist for EU buyers | Aresyn',
 intro:'Two quotations for “white cotton towels” can describe very different goods. Send each mill the same short specification and ask it to mark every departure from it.',
 sections:[
 ['Describe how the item will be used','A hotel towel is washed repeatedly in a commercial laundry. A retail gift set may depend on shade consistency and presentation. For a hotel enquiry, write down the buyer’s wash method, finished dimensions, weight per square metre, tolerance, border and absorbency test. Confirm the unit of measurement.'],
 ['Separate manufacturing from coordination','Ask which facility weaves, dyes, stitches and packs the product. Record the name on any test report and verify that its scope matches the item, facility and relevant dates. A trading company may be useful, but the buyer still needs to know where the critical steps happen.'],
 ['Compare the same delivery assumptions','Record minimum production per colour, pieces per carton, dispatch point, agreed delivery term and named place, transit assumptions, repeat schedule and sample lead time. Record blanks as unanswered. Combining a per-colour minimum from one mill with a total minimum from another can make the wrong supplier look easier to use.'],
 ['Give one person authority to approve the sample','Keep a dated reference piece, notes on agreed deviations and the measurement procedure. Decide when an independent inspection or laboratory test is needed and who commissions it. A satisfactory sample cannot prove future batch consistency.']
 ],
 checklist:['Common specification and response deadline','Facility and subcontracting map','Evidence matched to the proposed item','Approved specimen, tolerance and recheck process'],
 sources:[['CBI · importers, wholesalers and agents',cbi],['QIMA · independent product inspections','https://www.qima.com/consumer-products/product-inspections']],next:['Prepare a supplier brief','/tools/brief?goal=suppliers']
 },
 {
 slug:'when-to-automate-order-entry',category:'Operations software',topic:'orders',screen:'orders',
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
 sources:[['Orderlion · existing order management features','https://www.orderlion.com/en/faq'],['Aresyn · compare revised purchase orders','/tools/order-changes']],next:['Discuss a software pilot','/services/trade-workflow-software']
 }
];
