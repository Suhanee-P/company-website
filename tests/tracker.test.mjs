import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 combine,currentRows,examples,fields,filterRows,format,limit,localDay,maxBytes,pack,phaseOf,phases,
 statusOf,stages,unpack
} from '../src/lib/tracker.ts';
const now=new Date(2026,11,31,23,30),today=localDay(now),sample=examples(now);
const row=sample[0];
test('stages partition the log and calendar dates do not shift at a year boundary',()=>{
 assert.equal(today,'2026-12-31');assert.equal(sample[2].due,'2027-01-01');
 assert.equal(new Set(stages).size,7);
 for(const s of stages)assert.equal(phases.filter(p=>p.stages.includes(s)).length,1);
 assert.deepEqual(sample.map(r=>statusOf(r,today)),['Overdue','Due today','Upcoming','Upcoming','Closed']);
 assert.equal(filterRows(sample,'due','',today).length,2);
 assert.equal(filterRows(sample,'open','',today).length,4);
 assert.equal(filterRows(sample,'all','',today).at(-1).stage,'Closed');
 assert.equal(filterRows(sample,'sample','TOWEL',today).length,1);
 assert.equal(filterRows(sample,'closed',' printed ',today).length,1);
 for(const p of phases) assert.deepEqual(filterRows(sample,p.key,'',today),sample.filter(r=>phaseOf(r.stage)===p.key));
});
test('sample log round trips old storage, cleans backups and rejects unsupported data',()=>{
 const old=[{id:'8d42cf73-a202-4e4a-9dc5-860cd946db91',account:'Old log',item:'FS',stage:'Sample sent',action:'Check delivery',owner:'Sales',due:'2028-02-29'}];
 assert.deepEqual(currentRows(old),old);
 assert.deepEqual(unpack(pack([...sample,...old])),[...sample,...old]);
 assert.deepEqual(unpack(pack([{...row,unrecognised:'skip'}])),[row]);
 for(const bad of [null,'',false,{},[],{format,entries:[null]},{format,entries:[row,row]},{format,entries:Array(limit+1).fill(row)}])
  assert.throws(()=>unpack(JSON.stringify(bad)));
 for(const bad of [{due:'2026-02-29'},{due:'2026-02-30'},{stage:'Approved'},{account:'x'.repeat(71)},{id:'<tag>'},{action:'\0x'}])
  assert.throws(()=>currentRows([{...row,...bad}]));
 for(const f of [...fields,'id']) assert.throws(()=>currentRows([{...row,[f]:'  '}]));
 assert.throws(()=>unpack(' '.repeat(maxBytes+1)));
 assert.throws(()=>unpack('{garbage'));
});
test('merge never replaces current versions or duplicates identical content under another id',()=>{
 const saved=sample.slice(0,2);
 const conflict={...row,owner:'Changed'};
 const imported=[conflict,sample[1],{...sample[1],id:'diff'},...sample.slice(2)];
 const before=JSON.stringify(saved);
 const result=combine(saved,unpack(pack(imported)));
 assert.equal(result.duplicates,2);assert.deepEqual(result.conflicts,[conflict]);
 assert.deepEqual(result.additions,sample.slice(2));
 assert.equal(JSON.stringify(saved),before);
 assert.equal(combine([...saved,...result.additions],sample).additions.length,0);
 assert.equal(combine([],sample).additions.length,sample.length);
 assert.throws(()=>combine(Array.from({length:limit},(_,i)=>({...row,id:'a'+i})),[sample[1]]));
});
