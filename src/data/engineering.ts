// Earlier engineering work by a member of the team. Each measurement stays with its original task.
export const studies = {
 corpus:{
  label:'Financial document corpus',metric:'30 TB+',scale:'12M+ filings across 13 markets',
  title:'From document to searchable passage',
  steps:[['31 sources','Collect revisions'],['40M+ files','Keep originals'],['Page + box','Locate evidence']],
  detail:'A filing can include several files. Each extracted passage keeps a link back to its source page.',
  color:'#17543d',surface:'#e8f2e9',slug:'financial-document-corpus'
 },
 ranking:{
  label:'Company search',metric:'90.8%',scale:'Precision@5 on 52 graded questions',
  title:'How many of the first five results were relevant?',
  comparison:[['Earlier ranking','53.1%',53.1],['With filing evidence','90.8%',90.8]],
  detail:'Both rankings used the same 52 company questions. The bars show average precision@5 on a 0–100% scale.',
  color:'#184d83',surface:'#e8f1fc',slug:'hybrid-search-precision'
 },
 agent:{
  label:'Research agents',metric:'31',scale:'Analyst workflows with source checks',
  title:'Two ways to check one claim',
  steps:[['Question','Set a cutoff'],['SQL + filings','Check evidence'],['Review','Resolve conflicts']],
  detail:'The numerical query returns a figure and period. The passage search returns the surrounding explanation.',
  color:'#773f24',surface:'#fff1df',slug:'ai-research-agents'
 },
 workspace:{
  label:'Isolated workspaces',metric:'616 ms',scale:'Median VM resume time, down from 1.24 s',
  title:'Time to resume a virtual machine',
  comparison:[['Before','1,240 ms',100],['With lazy restore','616 ms',616/1240*100]],
  detail:'The shorter bar represents a faster median VM resume. Time spent opening the application is a separate measurement.',
  color:'#584483',surface:'#f1edf9',slug:'isolated-ai-workspaces'
 },
 release:{
  label:'Mobile releases',metric:'iOS + Android',scale:'React Native and Expo, backed by Node.js',
  title:'What happens when the connection drops?',
  steps:[['Save','Local draft'],['Reconnect','Same reference'],['Confirm','One saved note']],
  detail:'Example release test. If the first reply never arrives, the phone retries with the same reference.',
  color:'#215769',surface:'#e0f1f2',slug:'mobile-release-recovery'
 },
 migration:{
  label:'Object storage',metric:'14.1 TB',scale:'38.8M objects moved in 14 hours',
  title:'How to check a live migration',
  steps:[['List','File + version'],['Compare','Size + checksum'],['Reopen','Read through app']],
  detail:'Suggested checks for a move. The earlier migration finished without downtime. Timing depends on the files and systems involved.',
  color:'#394f2d',surface:'#edf2e2',slug:'object-storage-migration'
 }
} as const;
export type Study=keyof typeof studies;
export const studyIds=Object.keys(studies) as Study[];
