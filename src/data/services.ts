export const services = [
  {
    slug:'eu-buyer-research', short:'European buyer research', audience:'Indian manufacturers', title:'Find European buyers for one product line',
    meta:'EU buyer research for Indian manufacturers | Aresyn',
    intro:'Give us one export-ready product and the countries you want to reach. We’ll check who sells that product, how they buy and what to ask before sending a sample.',
    summary:'Compare importers, wholesalers and sourcing agents against your product, minimum order and lead time.',
    bring:'A product sheet, order minimum by size or finish, lead time, target countries and any existing distributors to exclude. A range is enough for a first conversation.',
    steps:[
      ['Agree on the product','For a white hotel sheet, we’d pin down weave, wash performance, finished size and packaging. A retailer selling printed duvet covers may be in the wrong category.'],
      ['Check each account','We look for a current catalogue, a procurement route or a published request. We record the source and date, screen duplicates and flag any conflicts with your distributors.'],
      ['Plan the approach','We distinguish an open request from a possible fit. For the strongest candidates, you get a specific question to ask, who should ask it and what evidence to have ready.']
    ],
    output:'A typical brief covers one product family and two markets. We aim for ten distinct accounts and three approach plans. If the evidence runs thin, we report the gap and agree whether to widen the search.',
    limit:'A product listing alone does not confirm buying interest. You decide which introductions to pursue. We contact companies on your behalf only with your authorisation and an appropriate route.',
    example:['Review the cotton bedding sample','/research'],topic:'buyers'
  },
  {
    slug:'india-sourcing',short:'Indian supplier research',audience:'European importers', title:'Compare Indian suppliers against one specification',
    meta:'India sourcing research for European importers | Aresyn',
    intro:'We turn a product specification into a shortlist of Indian suppliers, with the same questions put to each candidate so you can compare their answers.',
    summary:'Identify manufacturers in India, separate stated capabilities from evidence and compare sample requirements.',
    bring:'Product construction or material grade, drawings without confidential identifiers if relevant, order range, test expectations, delivery country and any territory constraints.',
    steps:[
      ['Define the acceptance test','For a towel, specify finished weight, size after washing and colourfastness. For a machined part, specify alloy, revision, tolerance and inspection method.'],
      ['Identify who makes what','We look for relevant production processes and evidence of similar products. We flag where a company appears to trade or subcontract rather than produce in-house.'],
      ['Compare like for like','We record production scope, minimum batches, documentation, sample approval steps and lead times. We keep unanswered questions open instead of filling gaps with guesses.']
    ],
    output:'A supplier comparison, a common request for quotation, a list of missing evidence and a sample acceptance checklist. For site visits or testing, the buyer can commission an independent inspection firm.',
    limit:'You contract directly with the supplier. We disclose relevant conflicts before work starts. Research cannot certify a factory, a shipment or product compliance.',
    example:['Build a supplier brief','/tools/brief?goal=suppliers'],topic:'suppliers'
  },
  {
    slug:'trade-workflow-software',short:'Export sales software',audience:'Sales and operations teams',title:'Track enquiries from first contact to sample approval',
    meta:'Export sales and order workflow software | Aresyn',
    intro:'A fair generates conversations, sample requests and promises to follow up. We build the handoff between the person who met the buyer and the team who needs to act.',
    summary:'Connect enquiries, samples and order checks to the tools your team already uses.',
    bring:'A description of the step that takes too long, the fields your team needs and the system they use today. Please keep customer records out of the first message.',
    steps:[
      ['Observe a real workflow','We map what comes in, what a person must decide and where mistakes occur. We check whether your existing CRM or ERP already covers the need.'],
      ['Test a narrow pilot','For order entry, we can start with two approved redacted layouts. Compare item codes, quantities, units and requested dates with an agreed reference set.'],
      ['Review exceptions','A named operator checks ambiguous rows and approves exports. We measure correction time and missed errors before discussing a connection to live systems.']
    ],
    output:'A working pilot, an exception list and a handover showing what the team can safely rely on. A production rollout is a separate decision.',
    limit:'Pilots run on approved sample data. We keep live orders, customer promises and outgoing messages under human control.',
    example:['Try the sample tracker','/tools/tracker'],topic:'software'
  },
  {
    slug:'export-document-readiness',short:'Export document review',audience:'Exporters and brokers',title:'Organise export evidence for your customs adviser',
    meta:'Export document readiness for India–EU shipments | Aresyn',
    intro:'We organise the records behind one product so your broker can see what is available, where documents disagree and who can close each gap.',
    summary:'Check product records for missing or inconsistent details before a broker reviews them.',
    bring:'A description of the product, destination, processes and which records exist. Please wait for an agreed transfer method before sharing sensitive material.',
    steps:[
      ['Map the supply chain','List the inputs and manufacturing steps by site. For bedding, separate fibre, yarn, weaving, finishing, cutting and sewing.'],
      ['Link evidence to records','Match product references, dates, quantities and batch identifiers across the bill of materials, production logs and supplier evidence. Flag broken links.'],
      ['Prepare a broker handoff','Separate missing records from questions about classification, applicable dates and origin rules. Assign each question to the person who can answer it.']
    ],
    output:'An evidence index, discrepancies grouped by product or lot, a list of missing records and specific questions for the exporter and customs professional.',
    limit:'Aresyn does not file declarations, issue certificates or determine duty or preferential origin. A qualified adviser and the parties to the shipment make those decisions.',
    example:['Read the origin checklist','/guides/india-eu-origin-records'],topic:'documents'
  }
];
