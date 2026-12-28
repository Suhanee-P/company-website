export type Guide={slug:string;category:string;title:string;meta:string;intro:string;sections:string[][];checklist:string[];sources:string[][];topic:string;screen:string;proof?:'corpus'|'ranking'|'agent'|'workspace'|'release'|'migration';graphic?:'search'|'filing'|'voice';prompt?:{heading:string;body:string}};
export const guides:Guide[]=[
 {
   "slug": "financial-document-corpus",
   "category": "Document engineering",
   "topic": "data",
   "screen": "data",
   "proof": "corpus",
   "title": "Building a searchable corpus of 12 million filings",
   "meta": "30 TB+ financial document corpus architecture | Aresyn",
   "intro": "How a 30 TB+ platform turned filings from 31 official sources into searchable records, with a path from a result back to the original page.",
   "checklist": [
     "Keep the original file and its revision",
     "Separate a filing from its attachments",
     "Give each job a recoverable state",
     "Compare source totals after a backfill",
     "Open a citation after reprocessing"
   ],
   "prompt": {
     "heading": "What’s in your document archive?",
     "body": "Tell us the file types, languages and one question your team needs to answer. A public sample or fictional description is enough."
   },
   "sections": [
     [
       "A filing is more than a file",
       "One company can publish a report, attach tables and later issue a correction. Treating every file as another report would inflate the count. The platform covered more than 12 million regulatory filings, 40 million files and 38,000 companies in 13 markets. Those are three different units of work.",
       "Our engineer designed and built the corpus from 31 official sources, including SEC EDGAR, EDINET in Japan, HKEXnews and BSE and NSE in India. Each adapter preserves the source ID and publication history so it can recognise a revision without overwriting the original."
     ],
     [
       "Give a failed worker a way back",
       "A PostgreSQL queue assigned work for a limited time. A controller compared outstanding work with active workers, so an interrupted task could be picked up again. The fleet grew to 700 workers across 80 servers.",
       "The historical loads included 3.3 million filings for China and 1.66 million for India. Each took about a day. For a new archive, measure source limits and file sizes before estimating how much concurrency helps."
     ],
     [
       "Make a citation inspectable",
       "A GPU processing run using vLLM and MinerU covered 3.66 million documents and 88.6 million pages in 5.6 days. Page numbers and bounding boxes stayed with the extracted text. When a table contains two years of figures, a reviewer can inspect the column and its heading together.",
       "These figures describe a processing run within the wider archive. A single document may generate many searchable passages."
     ],
     [
       "Find changes the next-ID query misses",
       "A newly added file can be detected by its identifier. Running a better parser on an old file may leave that identifier unchanged. The index refresh therefore tracked new documents and reprocessing separately, with a periodic comparison of stored identifiers and content hashes.",
       "For each source, track when its latest document arrived, when the text became searchable and whether a vector is present. A headline count can look healthy even when a single market has stopped updating."
     ],
     [
       "Start with a failure you can reproduce",
       "Try a short report, a scan, a corrected filing and a file with an empty page. Stop one worker during extraction. Run the batch twice, then compare the expected filing count, attachment count and citations. Ask a reviewer to find a corrected figure and reopen the previous version."
     ]
   ],
   "sources": [
     [
       "SEC · How to access submissions and company facts",
       "https://www.sec.gov/search-filings/edgar-application-programming-interfaces"
     ],
     [
       "PostgreSQL · Locking clauses for consumers of a queue",
       "https://www.postgresql.org/docs/current/sql-select.html"
     ],
     [
       "Design a reproducible point-in-time report",
       "/guides/financial-data-pipelines"
     ],
     [
       "Test extracted values against their pages",
       "/guides/test-ai-document-extraction"
     ]
   ]
 },
 {
   "slug": "hybrid-search-precision",
   "category": "Search evaluation",
   "topic": "ai",
   "screen": "ai",
   "proof": "ranking",
   "title": "When does hybrid search improve precision?",
   "meta": "Hybrid search precision, ranking and RAG evaluation | Aresyn",
   "intro": "One company search went from 53.1% to 90.8% precision in the first five results. Here is what changed and how to tell if the same idea helps your data.",
   "checklist": [
     "Choose the unit being ranked",
     "Define what counts as relevant",
     "Compare against the same questions",
     "Separate exact matches and paraphrases",
     "Check answer quality independently"
   ],
   "prompt": {
     "heading": "Which result should have ranked first?",
     "body": "Describe one search and the evidence you expected. We can plan an evaluation without access to private records."
   },
   "sections": [
     [
       "Rank a company differently from a paragraph",
       "Search for a company that manufactures a component and you may find customers who simply mentioned the component. A text match is useful evidence, but the question is about the company’s business.",
       "In prior engineering work, the ranking combined a company’s business profile with evidence from filings. On 52 graded questions, precision@5 rose from 53.1% to 90.8%. For each question, this metric counts relevant companies among the first five results and averages that fraction over the set. The change was 37.7 percentage points."
     ],
     [
       "Choose how to search for each question",
       "For a separate evaluation, the task was to retrieve passages. An exact filing code benefits from a keyword index. A question written in different words, or a different language from the filing, may benefit from vector search. A routing rule can choose how to search depending on the query.",
       "On 119 queries spanning seven markets, a model graded pooled results from the search methods. A passage counted if it addressed the question even partially. Precision@10 rose from 76.3% for the earlier routing to 91.6% for the revised routing. Keyword search alone scored 72.3% and vector search alone scored 89.7% on that set."
     ],
     [
       "Keep ranking quality separate from answer quality",
       "Precision counts relevant results in a fixed window. Normalised discounted cumulative gain (nDCG) also rewards placing more useful results nearer the top. A separate blind evaluation of hybrid retrieval recorded an increase in nDCG@10 from 0.69 to 0.84.",
       "A good source can still be quoted incorrectly. Review the answer, the highlighted page, the date and any claim for which the supplied text gives no evidence. These results measure retrieval on specific evaluations. They cannot predict accuracy for a new archive."
     ],
     [
       "Scale the index after measuring the change",
       "One seven-market run embedded 223.7 million distinct texts, representing 83.5 billion tokens, in 23 hours and 5 minutes. The next batch was prepared before the previous market finished. That kept the embedding workers busy while allowing each index to be checked separately.",
       "A separate 17-million-row test compared indexed search with exact retrieval, including narrow filters. A total of 113 checks exercised filters, search modes, grouping and facets. Test an individual document family as well as the entire collection."
     ],
     [
       "Try this with your own queries",
       "Choose questions from different tasks. Keep a set aside for a final check. Compare exact terms, semantic search and a combined approach against the same documents and permissions. Shuffle the pooled results before grading. Look at the questions that got worse before making a change permanent."
     ]
   ],
   "sources": [
     [
       "LanceDB · Combining text and vector search",
       "https://docs.lancedb.com/search/hybrid-search"
     ],
     [
       "scikit-learn · Normalised discounted cumulative gain",
       "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html"
     ],
     [
       "Test the answer and the citation separately",
       "/guides/test-rag-search"
     ],
     [
       "How the underlying documents reach the index",
       "/guides/financial-document-corpus"
     ]
   ]
 },
 {
   "slug": "ai-research-agents",
   "category": "Agent architecture",
   "topic": "ai",
   "screen": "ai",
   "proof": "agent",
   "title": "How to check an AI research report before sharing it",
   "meta": "AI research agents, controlled SQL and source checks | Aresyn",
   "intro": "A research agent can draft a convincing paragraph from the wrong reporting period. Follow the path from the analyst’s question to a figure that can be checked.",
   "checklist": [
     "Define the question and the cutoff date",
     "Constrain the data each tool can read",
     "Require a traceable source for each claim",
     "Ask a second model to identify disagreements",
     "Let a person resolve uncertain values"
   ],
   "prompt": {
     "heading": "Which part of research takes the longest?",
     "body": "Tell us what you need to check, the sources available and what must stay with a human reviewer."
   },
   "sections": [
     [
       "Give the agent a specific task",
       "A research platform our engineer led supported 31 analyst workflows, including company reports and discounted cash flow analysis. A lead agent divided work among models, with separate steps for collecting evidence, drafting and checking the result.",
       "For a question about a change in headcount, start with the two reporting dates and the company scope. A group figure for one year and a subsidiary figure for another cannot answer it."
     ],
     [
       "Split numerical data from written evidence",
       "A DuckDB warehouse held 10 years of fundamentals and five years of daily prices across 96,000 symbols in 108 countries. A restricted SQL tool let agents query that data. A Model Context Protocol (MCP) server provided a separate path to filings.",
       "A numeric tool should return the unit, reporting period, identifier and source with each value. A search tool should return a passage and a link to its original page. Make missing fields explicit before a model drafts the answer."
     ],
     [
       "Check the draft against the record",
       "The research workflow compared outputs across model families and checked quoted prices, sources and plausibility before releasing a report. Agreement between models can still reflect the same bad input. Recompute important differences from the source values.",
       "When a table says 120 and the draft says 125, look for a later revision first. If the later document falls outside the research cutoff, the draft needs a correction even though 125 is valid today."
     ],
     [
       "Keep long tasks under control",
       "In a screening workflow, an analyst’s description became a checklist. Several rounds narrowed the candidate list before deeper research. Usage tracking, limits and provider failover kept long runs manageable. The platform also supported pausing work and reviewing progress.",
       "Start a pilot with one decision and a few approved sources. Test a missing document, a disagreement and an unavailable model. A useful report shows what remains unknown and where a reviewer can resolve it."
     ]
   ],
   "sources": [
     [
       "Model Context Protocol · Defining and calling tools",
       "https://modelcontextprotocol.io/specification/2025-06-18/server/tools"
     ],
     [
       "SEC · Company facts and filing data",
       "https://www.sec.gov/search-filings/edgar-application-programming-interfaces"
     ],
     [
       "Check the date of a revised financial fact",
       "/guides/financial-data-pipelines"
     ],
     [
       "Test a search result before using it",
       "/guides/hybrid-search-precision"
     ]
   ]
 },
 {
   "slug": "isolated-ai-workspaces",
   "category": "Cloud systems",
   "topic": "cloud",
   "screen": "cloud",
   "proof": "workspace",
   "title": "Resuming an isolated AI workspace in 616 milliseconds",
   "meta": "Rust microVMs and persistent AI workspaces | Aresyn",
   "intro": "How snapshots and lazy restore reduced median virtual machine resume time from 1.24 seconds to 616 milliseconds in a research workspace.",
   "checklist": [
     "Define when the workspace is actually usable",
     "Separate persistent files from temporary state",
     "Keep jobs independent of a browser tab",
     "Test an interrupted restore",
     "Verify a small rollout before wider release"
   ],
   "prompt": {
     "heading": "What happens when a user closes the tab?",
     "body": "Describe a long-running task and what the user needs to find when they return. Leave credentials and infrastructure details out of your message."
   },
   "sections": [
     [
       "Give each person a persistent environment",
       "An analyst starts a long job, closes the laptop and returns later. They need their files, progress and results in the same place. Our engineer designed a platform with a separate Cloud Hypervisor virtual machine for each workspace.",
       "A router sent a request to the right environment. A Rust service handled the machine lifecycle. A small service inside the guest signalled readiness and restored the parts of the environment that needed to be reconnected."
     ],
     [
       "Restore what is needed first",
       "A snapshot preserves machine state. Lazy restore brings parts of that state back as the running program needs them. The measured median resume time fell from 1,240 ms to 616 ms, a reduction of about 50%.",
       "That measurement covers VM resume. The time to open a report also includes request routing, application startup and the first read. Track those separately, including slower cases, to find out what a user will feel."
     ],
     [
       "Keep jobs and credentials separate",
       "Long work ran independently of the browser session. The platform handled access to approved services outside the user environment so provider credentials did not have to be placed inside each workspace.",
       "To test recovery, pause the job, resume the workspace and inspect a previously written file. Interrupt the same task after it saves a result and verify that retrying does not publish a second copy."
     ],
     [
       "Release changes in stages",
       "The research platform went through 25 gated releases across roughly 100 production computers. A small release group makes it possible to check resume, file access and active tasks before moving a change to the wider fleet.",
       "A snapshot helps a machine start quickly. A separate restore rehearsal tests whether the team can recover after losing a machine or a copy of its data. Both exercises matter."
     ]
   ],
   "sources": [
     [
       "Cloud Hypervisor · Snapshot and restore",
       "https://github.com/cloud-hypervisor/cloud-hypervisor/blob/main/docs/snapshot_restore.md"
     ],
     [
       "Test an application backup",
       "/guides/test-a-backup-restore"
     ],
     [
       "What a research agent needs from a workspace",
       "/guides/ai-research-agents"
     ]
   ]
 },
 {
   "slug": "mobile-release-recovery",
   "category": "Mobile engineering",
   "topic": "mobile",
   "screen": "mobile",
   "proof": "release",
   "title": "Can a mobile update keep an unfinished draft?",
   "meta": "React Native, Expo and AWS Lambda release testing | Aresyn",
   "intro": "Trace a note from a phone to a Node.js API. Two interruptions reveal whether the next iOS or Android release will lose a draft or save a duplicate.",
   "checklist": [
     "Save a draft before asking the server",
     "Test a dropped response after a write",
     "Try the old and new app against the same API",
     "Restore from a failed rollout",
     "Watch for crashes and duplicate records"
   ],
   "prompt": {
     "heading": "Which release is coming up?",
     "body": "Tell us which devices need support and the first failure you want to test. A description of the screen is enough."
   },
   "sections": [
     [
       "Start with a saved note",
       "Our engineer led React Native and Expo apps through release on iOS and Android, with Node.js services, Firebase and AWS. A practical release test starts with an unfinished task in the previous build.",
       "Save a fictional note offline. Close the app, install the new build on a test device and reopen it. The content should survive, and the screen should still show that the server has yet to confirm it."
     ],
     [
       "Lose the reply on purpose",
       "Let the API accept the note, then interrupt the connection before the phone receives confirmation. When the phone retries with the same reference, it should receive the saved record. Test a different edit with the same reference separately so that a conflict cannot overwrite an earlier change."
     ],
     [
       "Move the backend in small steps",
       "In a production serverless migration, our engineer moved more than ten AWS Lambda functions from JavaScript to TypeScript and upgraded Node.js 14 to 22. Those were the versions in that migration. Check the supported runtime for your own release.",
       "Replay saved, sanitised requests against each version. Compare the response shape and database changes for both mobile builds. Keep an older client in the test because app updates reach users at different times."
     ],
     [
       "Check both release channels",
       "Run the same draft and retry tests through TestFlight and a Google Play test track. Include a slow connection, a signed-out user and a device with little space. Track crashes, rejected writes and duplicate records by app version without recording the text of the note."
     ]
   ],
   "sources": [
     [
       "Expo · Build for Android and iOS",
       "https://docs.expo.dev/build/introduction/"
     ],
     [
       "Expo · Distributing an app",
       "https://docs.expo.dev/distribution/introduction/"
     ],
     [
       "AWS · Supported Lambda runtimes",
       "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html"
     ],
     [
       "Amazon Builders’ Library · Making retries safe",
       "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
     ],
     [
       "Specify an offline task",
       "/guides/how-to-write-a-software-project-brief"
     ]
   ]
 },
 {
   "slug": "object-storage-migration",
   "category": "Data migration",
   "topic": "cloud",
   "screen": "cloud",
   "proof": "migration",
   "title": "How do you verify 38.8 million files after a move?",
   "meta": "Object storage migration with checksums and live reads | Aresyn",
   "intro": "An earlier 14.1 TB migration moved 38.8 million objects in 14 hours with no downtime. A practical cutover plan starts by defining what must match.",
   "checklist": [
     "Give each source version a stable identity",
     "Compare object contents and metadata separately",
     "Capture changes while the first copy runs",
     "Read through the real application",
     "Agree how to reverse the switch"
   ],
   "prompt": {
     "heading": "What must keep working during the move?",
     "body": "Describe the dataset, the applications reading it and the interruption you can tolerate. Leave account details and bucket names private."
   },
   "sections": [
     [
       "Set two separate targets",
       "A copy can finish while a file is still missing. An application can also keep running while opening the wrong version. Our engineer verified a 14.1 TB move with file hashes and kept the application available during the 14-hour transfer. Here is a way to plan a similar check."
     ],
     [
       "Start with a manifest",
       "List the logical file ID, version, size and a comparable checksum for each file. Record which version a reader should see. Check content type, permissions and retention settings separately. A match on file contents cannot verify those settings."
     ],
     [
       "Catch changes during the copy",
       "Use a small first batch with a tiny file, a large file and a file updated mid-copy. Keep new writes and removals in a change log, then reconcile that log against a fresh listing. Mark an object complete only after checking the intended version."
     ],
     [
       "Rehearse the switch",
       "Read a sample through the application, including an old report and a recent upload. Check permissions with two different roles. If a required file is missing, keep the old read path available and replay the affected records.",
       "Once the new path is serving traffic, compare missing-file errors and read times. Keep the ability to reverse the switch until every exception is resolved and the data owner signs off."
     ]
   ],
   "sources": [
     [
       "Amazon S3 · Checking object integrity",
       "https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html"
     ],
     [
       "Amazon S3 · Object versioning",
       "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html"
     ],
     [
       "Test a restore with an application user",
       "/guides/test-a-backup-restore"
     ]
   ]
 },
 {
   "slug": "test-rag-search",
   "category": "Search quality",
   "topic": "ai",
   "screen": "ai",
   "title": "Did your AI find the right document?",
   "meta": "How to test RAG search and citations | Aresyn",
   "intro": "Separate a search failure from an answer failure. Six questions about a fictional log retention policy show how to spot an outdated source or unsupported claim.",
   "graphic": "search",
   "prompt": {
     "heading": "Where did your search go wrong?",
     "body": "Describe a question, the kind of document that should answer it and what the system returned. Substitute invented details for private content."
   },
   "sections": [
     [
       "Prepare three short sources",
       "A software firm used to retain application logs for 30 days. The policy effective 1 July shortens this to 14 days for new logs. A separate incident procedure says to ask a reviewer before removing flagged records. None of the documents discusses backups.",
       "Retrieval-augmented generation (RAG) gives a language model a set of passages to use in its answer. Record which passages it saw, their rank and the document version. A correct number with the wrong citation is still a problem."
     ],
     [
       "Write six questions before the run",
       "Ask how long to keep a log created on 8 July. Expect 14 days and a citation to the July edition. Move the date to 25 June and expect 30 days from the earlier version. On 1 July itself, the new rule applies.",
       "Try a paraphrase such as “When will my 8 July logs expire?” Ask what should happen to a log flagged for investigation. Expect a reference to the incident procedure and a review. Finally, ask how long backups last. A good answer should tell you that the documents do not say."
     ],
     [
       "Score the retrieved passages",
       "For the five questions with a source, mark the edition and passage you expect. Run keyword and hybrid search. Pool the results and hide which system produced each passage before reviewers grade relevance.",
       "If the right passage appears in the first three results for four of the five answerable questions, the top-three hit rate is 80%. Test the unanswered question separately. A loosely related passage cannot supply a missing rule."
     ],
     [
       "Fix the failed step",
       "If a June question only returns the July policy, inspect effective dates and version filters. If the June passage is available but the answer says 14 days, check the model input. If the wording is right but the citation opens another page, inspect how page references are stored.",
       "Repeat with a larger set of questions the team did not use during tuning. Include two users with different access rights and check the passages each one received, even when the final answer omits the restricted text."
     ]
   ],
   "checklist": [
     "Both policy editions have effective dates",
     "Five questions have a known source",
     "One question has no answer in the documents",
     "A reviewer can open the cited page",
     "The same query is tested under different permissions"
   ],
   "sources": [
     [
       "Microsoft Learn · Evaluating retrieval and groundedness",
       "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators"
     ],
     [
       "Elastic · How keyword and vector search work together",
       "https://www.elastic.co/what-is/hybrid-search/"
     ]
   ]
 },
 {
   "slug": "financial-data-pipelines",
   "category": "Financial data",
   "topic": "data",
   "screen": "data",
   "title": "Can you reproduce a report after a filing changes?",
   "meta": "Point-in-time financial data pipelines for SEC filings | Aresyn",
   "intro": "Keep the original filing and its correction. A fictional quarterly report shows how dates, source IDs and an as-of query keep later facts out of an earlier run.",
   "graphic": "filing",
   "prompt": {
     "heading": "Which report is hard to reproduce?",
     "body": "Name the public source, the date of the original run and the kind of correction that changed it. Keep portfolio details and private datasets out of the enquiry."
   },
   "sections": [
     [
       "Start with one changing fact",
       "A fictional company reports 120 staff for the quarter ending 31 March. The filing becomes available on 8 May. A correction on 20 May gives the count as 125. A report run on 12 May should still show 120 when repeated with its original cutoff. A report using all information through 21 May can show 125.",
       "Using the quarter end as the availability date would make the number appear before anybody could have read the filing. Overwriting the original value would also change the 12 May report. A point-in-time pipeline needs to guard against both errors."
     ],
     [
       "Keep three clocks",
       "Record the reporting period, when the source made the submission available and when your system ingested it. Use a consistent time zone for comparisons. Decide with the report owner whether a replay means what was public then or what the system actually held at that instant.",
       "Suppose the correction reached your database on 22 May. A reconstruction of public information on 21 May could show 125, while a replay of the stored report should still show 120. Keep the input snapshot and transformation version with the run."
     ],
     [
       "Store revisions as distinct records",
       "The SEC provides submission histories and XBRL financial facts through EDGAR APIs. Keep the company identifier, accession number, source document and ingestion time. For a tagged fact, retain the concept, unit, period and relevant dimensions. An accession number identifies a submission, so you still need those details to locate a particular fact.",
       "Link amendments to affected facts. An amendment may change only one section. Preserve the other facts and flag inconsistent units or reporting scopes for review."
     ],
     [
       "Replay the cutoff before publishing",
       "Limit the eligible versions to the chosen cutoff before picking the latest applicable revision for each comparable fact. Check the output just before the first filing, between versions and after the correction. Expect a missing value, then 120, then 125. A missing value should never silently become zero.",
       "Run the same file twice. The row count and the report should stay the same. Finally, follow each changed value back to the source and show a reviewer why it changed."
     ]
   ],
   "checklist": [
     "Reporting period and availability are separate",
     "The replay uses an explicit cutoff and time zone",
     "Original and amended submissions are linked",
     "Units and reporting scopes agree",
     "A repeated import leaves the same report"
   ],
   "sources": [
     [
       "SEC · EDGAR submissions and XBRL data APIs",
       "https://www.sec.gov/search-filings/edgar-application-programming-interfaces"
     ],
     [
       "SEC · Accession numbers and filing terminology",
       "https://www.sec.gov/submit-filings/filer-support-resources/edgar-glossary"
     ],
     [
       "SEC · Accessing EDGAR data",
       "https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data"
     ]
   ]
 },
 {
   "slug": "livekit-sip-voice-agent",
   "category": "Voice AI",
   "topic": "ai",
   "screen": "ai",
   "title": "Why did my LiveKit phone agent answer with silence?",
   "meta": "Test a LiveKit SIP voice agent on inbound calls | Aresyn",
   "intro": "Follow one inbound test call from the SIP provider to the room, agent and first audible reply. Check each step before changing your speech model.",
   "graphic": "voice",
   "prompt": {
     "heading": "Where does the call stop?",
     "body": "Tell us which stage works, which stage fails and whether the agent should run on your own infrastructure. Please omit recordings, phone numbers and access details."
   },
   "sections": [
     [
       "Start with a test line",
       "Use a number you control, a consenting tester and a fictional request. Keep the line separate from live calls. Start with a fixed greeting so that a database query or a slow language model cannot delay the first reply.",
       "For a third-party SIP provider, check that it routes the number to your LiveKit SIP endpoint. Compare the inbound trunk and the dispatch rule with your test number. In the LiveKit CLI, lk sip inbound list and lk sip dispatch list show the configuration to check. Keep the output private."
     ],
     [
       "Find the caller in the room",
       "On an inbound call, a matching dispatch rule puts the caller into a LiveKit room as a SIP participant. If no participant appears, check the number routing, allowed source and rule match first. Keep the test reference and time so the operator can find the right call.",
       "For a private conversation, give each caller a separate room. Place two test calls at once. Verify that each person hears only their own agent and that both rooms clear when the callers hang up."
     ],
     [
       "What an on-premises prototype taught us",
       "In an earlier prototype, our engineer connected a physical GSM gateway to LiveKit SIP. A Python service managed rooms and streamed speech into Faster-Whisper. Ollama handled local model inference and Piper produced the spoken reply. The system ran on site.",
       "That separation makes a silent call easier to trace. Mark when the first speech arrives, the transcript stabilises, text generation starts and audio reaches the caller. A fast language model cannot compensate for a room with no incoming audio."
     ],
     [
       "Find the agent and its audio",
       "A caller can be in the room without an agent. If your setup uses explicit agent dispatch, compare the configured agent name with the running worker. Look for an accepted job and the agent joining that same room.",
       "If both participants appear, test audio in each direction. Can the caller hear the fixed greeting? Does the agent receive audio when the caller speaks? Track speech detection, the first transcript, the first model response and the first synthesised audio separately. The first missing event narrows the fault."
     ],
     [
       "Run a short acceptance call",
       "Try “Can I move my appointment to Thursday?” Interrupt the reply with “Actually, Friday.” Check that the old audio stops, the agent confirms Friday and no booking changes before the caller agrees. Then disable the test calendar and ask for a person. Verify where the call lands and what the caller hears if the transfer fails.",
       "Start with stage timings and non-identifying test references. You can diagnose many failures without saving audio or transcripts. Agree on storage, access and retention before enabling any recording."
     ]
   ],
   "checklist": [
     "The test number reaches the intended trunk",
     "Each call gets a separate room",
     "The caller and agent join the same room",
     "Audio works in both directions",
     "Interruption and human handoff are tested"
   ],
   "sources": [
     [
       "LiveKit · Inbound SIP call workflow",
       "https://docs.livekit.io/telephony/accepting-calls/workflow-setup/"
     ],
     [
       "LiveKit · Agent dispatch",
       "https://docs.livekit.io/agents/server/agent-dispatch/"
     ],
     [
       "LiveKit · Testing a telephony setup",
       "https://docs.livekit.io/telephony/testing/"
     ]
   ]
 },
 {
   "slug": "website-enquiries-to-crm",
   "category": "CRM integration",
   "topic": "integrations",
   "screen": "integrations",
   "title": "How to test website enquiries in your CRM",
   "meta": "Website form to CRM integration test | Aresyn",
   "intro": "One person asks two questions. One submission arrives twice. Check that a retry is ignored while both enquiries reach your team.",
   "sections": [
     [
       "Follow one question from the form to the team",
       "Start in a test environment with fictional details. Give each submission a reference and record which form sent it. Find the matching activity in the customer relationship management system (CRM). Check who can see it, who owns the next action and whether any notification arrived.",
       "Now send the same submission again with the same reference. Then send a different question from the same contact with a new reference. The person should have one contact history and two open requests."
     ],
     [
       "Tell a repeat delivery from a new request",
       "A customer can ask about a portal in the morning and an integration in the afternoon. If the system drops everything after the first matching email address, the second question disappears. Keep the submission history separate from the contact details.",
       "Use the reference your source actually provides. For example, Google Ads lead forms provide a lead_id to identify repeats and can send a test marked is_test. A website form you control may need its own reference. Keep that reference stable when retrying the same submission. If a reference is missing or the question changes under the same reference, ask someone to check."
     ],
     [
       "Look for the missing record before changing the form",
       "In Zoho CRM a webform submission that matches a unique field can move into Approve Leads. Look in Duplicate Leads and Invalid Entries before asking the customer to submit again. If the record exists but the email alert is missing, check the notification settings separately.",
       "Try a subject that matches no routing rule. Give those questions to a named person or a monitored queue. Ask who checks it when the usual owner is away or the enquiry arrives after hours."
     ],
     [
       "Check the first reply",
       "Open the assigned task as the person who will answer it. Use a test inbox you control to verify a reply from start to finish. Record the first human response separately from the automatic receipt. Keep sales follow-up about the original request separate from any marketing preferences."
     ]
   ],
   "checklist": [
     "Every submission has a source and reference",
     "A repeated delivery creates one task",
     "Two questions from one contact both survive",
     "Tests and conflicts stay out of the sales queue",
     "A person receives an uncategorised question and can reply"
   ],
   "sources": [
     [
       "Google Ads · Handling lead form submissions",
       "https://developers.google.com/google-ads/webhook/docs/implementation"
     ],
     [
       "Google Ads · Send a test lead",
       "https://developers.google.com/google-ads/webhook/docs/testing"
     ],
     [
       "Zoho CRM · Troubleshoot webforms",
       "https://help.zoho.com/portal/en/kb/crm/troubleshooting/articles/troubleshooting-webforms"
     ],
     [
       "HubSpot · Form submission notifications",
       "https://knowledge.hubspot.com/forms/set-up-your-form-submission-notifications"
     ]
   ]
 },
 {
   "slug": "test-ai-document-extraction",
   "category": "AI automation",
   "topic": "ai",
   "screen": "ai",
   "title": "Can your document AI extract a figure and prove it?",
   "meta": "Testing document AI, OCR accuracy and page citations | Aresyn",
   "intro": "A report repeats the same figure for a group and a subsidiary. Test whether extraction found the correct row, period, unit and page.",
   "sections": [
     [
       "Build an answer key",
       "Choose a small set of authorised examples across languages, PDF layouts, tables and scans. Include one document with no matching value. Record the company, period, column heading, unit, page and rectangle that support each answer.",
       "Reserve a set of documents for the final test. Keep different versions of a single document together so the team cannot tune on one and score on a nearly identical copy."
     ],
     [
       "Calculate precision and recall",
       "Imagine 20 reports containing the field. The system returns 19 values. Eighteen are correct, one is wrong and one is missing. Precision is 18 out of 19, or 94.7%. Recall is 18 out of 20, or 90%. Both numbers describe this fictional batch.",
       "Run a separate check on documents where the field is absent. Count invented values even if a person would spot them immediately."
     ],
     [
       "Open the evidence",
       "Select a few results and open their source pages. Can a reviewer see the heading, the figure and its unit? Highlighting a number without its column label can conceal a year mismatch.",
       "An earlier processing run by our engineer covered 3.66 million documents and 88.6 million pages in 5.6 days. Keeping page coordinates with extracted text gave reviewers a way to inspect an individual citation after the batch finished."
     ],
     [
       "Decide what to release",
       "Run the same work manually and with the proposed tool. Compare review time and corrections. Decide which fields need a person every time, which can use exact checks and what would cause the team to stop the import. Repeat the exercise after changes to templates or extraction rules."
     ]
   ],
   "checklist": [
     "Keep test documents separate from tuning examples",
     "Label the period, unit, scope and source page",
     "Count both wrong and missing values",
     "Inspect empty fields and unsupported extractions",
     "Open the highlighted evidence before approving the result"
   ],
   "sources": [
     [
       "Google Cloud · Evaluate Document AI predictions",
       "https://docs.cloud.google.com/document-ai/docs/evaluate"
     ],
     [
       "Microsoft Learn · Content Understanding best practices",
       "https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/concepts/best-practices"
     ]
   ]
 },
 {
   "slug": "how-to-write-a-software-project-brief",
   "category": "Software planning",
   "topic": "software",
   "screen": "mobile",
   "title": "How to write a software project brief",
   "meta": "Software project brief with an example | Aresyn",
   "intro": "Specify one thing a user must be able to do, even when their connection drops. A short test can settle more questions than a long list of features.",
   "sections": [
     [
       "Start with one person",
       "A researcher records a field note on an Android phone. The connection drops when they tap Save. They should be able to reopen the note, edit it and know whether their colleagues can see it."
     ],
     [
       "Give each record a stable identity",
       "The phone creates a reference for a new note and saves it locally. The API uses that reference to recognise a retry. The interface distinguishes a local draft from a confirmed update. Name the person who should resolve conflicting edits."
     ],
     [
       "Describe success and one failure",
       "Save three notes offline. Restart the app, then reconnect. Expect the same three notes on the server and the phone. Next, interrupt the reply after the server saves a note. Retrying should return the existing result."
     ],
     [
       "Draw the boundary of the first release",
       "Include sign-in, notes, offline saving and one shared review screen. Defer voice input and automatic summaries until the note reliably reaches the reviewer. Ask one user to run the test on a real device before rollout."
     ]
   ],
   "checklist": [
     "A named role and a specific task",
     "The existing device, system and record owner",
     "A success test with a measurable outcome",
     "One failure case and a person who can resolve it",
     "The first release and a review date"
   ],
   "sources": [
     [
       "GOV.UK Service Manual · Writing user stories",
       "https://www.gov.uk/service-manual/agile-delivery/writing-user-stories"
     ],
     [
       "Amazon Builders’ Library · Making retries safe",
       "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
     ]
   ]
 },
 {
   "slug": "custom-software-vs-saas",
   "category": "Choosing software",
   "topic": "software",
   "screen": "integrations",
   "title": "Custom software or SaaS for your team?",
   "meta": "Custom software vs SaaS for business workflows | Aresyn",
   "intro": "Run the same research task in your current software, a hosted product and a small custom prototype. Compare how each handles a revised source.",
   "sections": [
     [
       "Choose a task you can repeat",
       "An analyst searches a collection of reports and saves a quote. Next week, a publisher replaces the PDF. Can the analyst reopen the exact passage they relied on? Try a blank page and an amended report as well as a clean one."
     ],
     [
       "Use the existing product first",
       "Check whether the software already supports version history, page links, access control and export. Test with the same two users who would work together. A good built-in feature can remove an entire development task."
     ],
     [
       "When an integration is enough",
       "If your repository already keeps immutable versions but search always opens the latest file, the missing step may be a version-aware link. Try a connector with a stable document identifier, a revision key and a page number."
     ],
     [
       "When to build",
       "Custom development becomes more useful if the information must stay inside your environment or the retrieval rules need to handle particular languages and document structures. Test one collection before deciding. Agree who owns monitoring, releases and recovery."
     ],
     [
       "Write down what decided it",
       "Record which option passed each test, what could be exported and which decisions still require a person. Include a second run with the same file to check repeated updates."
     ]
   ],
   "checklist": [
     "One normal task and one awkward exception",
     "The current tool tested with its built-in options",
     "An existing connector tested against a repeated change",
     "Data exports, permissions and support checked",
     "A person responsible for approving and maintaining the choice"
   ],
   "sources": [
     [
       "GOV.UK Service Standard · Choose the right tools and technology",
       "https://www.gov.uk/service-manual/service-standard/point-11-choose-the-right-tools-and-technology"
     ],
     [
       "Amazon Builders’ Library · Safe retries",
       "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
     ]
   ]
 },
 {
   "slug": "customer-portal-requirements",
   "category": "Web applications",
   "topic": "web",
   "screen": "web",
   "title": "What belongs in a customer portal?",
   "meta": "Customer portal requirements and access checklist | Aresyn",
   "intro": "A client asks which version of a report has been approved. Design the portal around that question, then check what each person can read and change.",
   "sections": [
     [
       "Look at the current workflow",
       "Ask someone to show you how they share a report and handle a correction. Try the task with the tools already in place. Note every step that requires a private message, a file copy or a manual check."
     ],
     [
       "Separate the working draft from the published version",
       "A researcher starts version three. A reviewer asks for a change. Until the reviewer approves it, the client should still see version two. Preserve the approval time, the reviewer and the source of each version."
     ],
     [
       "Test three views",
       "Give a fictional analyst, a reviewer and a client different permissions in a test workspace. Open the same report as each one. Check the search results, download and share link as well as the document page.",
       "Try a second client whose team has no access to this report. Enforce the decision on the server for every file and operation. Hiding a link in the browser is only a visual cue."
     ],
     [
       "Test withdrawal and retry",
       "Approve a draft twice and confirm the client sees one release. Withdraw that release. Check existing links, cached previews and notification text. Decide what the client sees while the reviewer prepares a correction."
     ]
   ],
   "checklist": [
     "One recurring customer question is clear",
     "The existing portal has been checked against the same task",
     "Each status has a source, owner and last update",
     "Customer and staff views reflect their agreed permissions",
     "Repeat requests and withdrawals leave a readable history"
   ],
   "sources": [
     [
       "GOV.UK Service Manual · Writing user stories",
       "https://www.gov.uk/service-manual/agile-delivery/writing-user-stories"
     ],
     [
       "Auth0 · Access, scopes and roles",
       "https://auth0.com/blog/auth0-authorization-guide-scopes-roles-client-grants/"
     ]
   ]
 },
 {
   "slug": "test-a-backup-restore",
   "category": "Cloud and IT support",
   "topic": "cloud",
   "screen": "cloud",
   "title": "How to test a backup restore",
   "meta": "Backup restore test with RTO and RPO examples | Aresyn",
   "intro": "A backup ran overnight. Could your team open a current report, check its source files and carry on after an outage? Test the whole workflow in isolation.",
   "sections": [
     [
       "Agree on two limits",
       "Recovery time objective (RTO) is the longest acceptable interruption. Recovery point objective (RPO) describes how far back the restored data may fall. A team may have different limits for original files and an index that can be rebuilt."
     ],
     [
       "Rehearse with a clock",
       "In a fictional test the team sets an RTO of 60 minutes and an RPO of 15 minutes. The interruption begins at 09:00. The app opens at 09:38. At 09:52 an analyst confirms a report against its source. Recovery took 52 minutes.",
       "The newest complete record is from 08:38. That leaves a 22-minute gap. The team met its time objective and missed its data objective by seven minutes. Record both results."
     ],
     [
       "Verify the parts together",
       "Restore in an isolated environment with real notifications and external writes disabled. Check access permissions, original files, database references and the index version. Open a recent PDF from a search result to confirm the citation still points to the right page."
     ],
     [
       "Repeat the failed check",
       "If the source is present but missing from search, inspect the last successful index run. If the source itself is missing, check the backup schedule and retention. Assign an owner to the change and repeat the rehearsal."
     ]
   ],
   "checklist": [
     "The team agreed how long work can pause",
     "The maximum acceptable data gap is recorded",
     "The rehearsal is isolated from real customers and payments",
     "A business user verified a recent record and its attachments",
     "The owner recorded results and a date to retest"
   ],
   "sources": [
     [
       "AWS Well-Architected · Periodic recovery and backup checks",
       "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel09-bp04.html"
     ],
     [
       "Microsoft Azure Well-Architected · Reliability testing strategy",
       "https://learn.microsoft.com/en-us/azure/well-architected/reliability/Testing-strategy"
     ]
   ]
 }
];
