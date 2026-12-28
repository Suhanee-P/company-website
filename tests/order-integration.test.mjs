import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { messages } from '../pilot/order-integration/orderReplay.ts';
import { openStores } from '../pilot/order-integration/stores.mjs';

const order = (id,revision,pieces) => ({id,snapshot:{order:'SO-1042',revision,pieces}});
const first = messages.update;
function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(),'order-review-'));
  const stores = new Set();
  function open() {
    const db = openStores(directory);
    stores.add(db);
    return db;
  }
  function edit(name,sql) {
    const db = new DatabaseSync(join(directory,name+'.sqlite'));
    try { db.exec(sql); } finally { db.close(); }
  }
  function close(db) { db.close(); stores.delete(db); }
  t.after(()=>{
    for (const db of stores) db.close();
    rmSync(directory,{recursive:true,force:true});
  });
  return {store:open(),open,close,edit};
}
function ready(db,event=first) {
  assert.equal(db.receive(event),'review');
  assert.equal(db.approve(event,'receiver-2'),true);
}

test('a terminated delivery process leaves the original receipt available to its replacement',()=>{
  const output = execFileSync(process.execPath,['pilot/order-integration/demo.mjs'],
    {timeout:20000,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  assert.match(output,/Two attempts\. One write\. Final quantity 112\. Original receipt recovered\./);
});

test('approval belongs to the whole snapshot and can only be given once', t=>{
  const {store} = fixture(t);
  assert.equal(store.receive(first),'review');
  assert.equal(store.receive(order('alt',2,112)),'repeat');
  assert.equal(store.deliver(first.id),'skipped');
  assert.equal(store.approve(first,''),false);
  assert.equal(store.approve(order('alt',2,112),'lead'),false);
  assert.equal(store.approve(order(first.id,2,113),'lead'),false);
  assert.equal(store.approve(first,'lead'),true);
  assert.equal(store.approve(first,'someone-else'),false);
  assert.equal(store.deliver(first.id),'written');
  assert.equal(store.read(first.id).reviewer,'lead');
  assert.equal(store.deliver(first.id),'skipped');
  assert.equal(store.read(first.id).attempts,1);
  assert.equal(store.receipts().length,1);
});

test('order, message identifiers and quantities are checked before queuing', t=>{
  const {store} = fixture(t);
  for (const v of [null,{},42,[],{...first,unwanted:'hidden'},order('x',2,0),order('bad id',2,112),
    order('x',2,'112'),order('x',1.5,122),order('x',2,Number.MAX_SAFE_INTEGER+1),order('x',NaN,100)]) {
    assert.equal(store.receive(v),'invalid');
    assert.equal(store.approve(v,'lead'),false);
  }
  assert.equal(store.receive({id:'x',snapshot:{...first.snapshot,order:'SO-1043'}}),'wrongOrder');
  assert.equal(store.history().length,0);
  assert.equal(store.warehouse().pieces,96);
});

test('a competing quantity stops an approved change until a person reconciles it',t=>{
  const {store,open,close} = fixture(t);
  ready(store);
  assert.equal(store.receive(messages.conflict),'conflict');
  close(store);
  const resumed = open();
  assert.equal(resumed.read(first.id).state,'held');
  assert.equal(resumed.deliver(first.id),'skipped');
  assert.equal(resumed.receive(first),'held');
  assert.equal(resumed.approve(first,'lead'),false);
  assert.equal(resumed.receipts().length,0);
});

test('a repeated delivery under a second identifier cannot reuse it for a different version',t=>{
  const {store} = fixture(t);
  ready(store);
  assert.equal(store.receive(order('copy',2,112)),'repeat');
  assert.equal(store.receive(order('copy',3,135)),'conflict');
  assert.equal(store.read(first.id).state,'held');
  assert.equal(store.deliver(first.id),'skipped');
});

test('late or missing revisions require consecutive resubmission and independent approval',t=>{
  const {store} = fixture(t);
  ready(store);
  assert.equal(store.deliver(first.id),'written');
  assert.equal(store.receive(messages.earlier),'older');
  assert.equal(store.receive(messages.later),'gap');
  assert.equal(store.receive(messages.conflict),'conflict');
  assert.equal(store.receive(order(first.id,3,105)),'conflict');
  assert.equal(store.deliver(messages.later.id),'skipped');
  const next = order('S-220',3,123);
  ready(store,next);
  assert.equal(store.deliver(next.id),'written');
  ready(store,messages.later);
  assert.equal(store.deliver(messages.later.id),'written');
  assert.deepEqual(store.confirmed(),messages.later.snapshot);
  assert.equal(store.warehouse().pieces,126);
  assert.equal(store.receipts().length,3);
});

test('a warehouse rollback leaves no quantity change or receipt and a retry can succeed',t=>{
  const {store,edit} = fixture(t);
  edit('warehouse',"CREATE TRIGGER blocked BEFORE INSERT ON receipts BEGIN SELECT RAISE(ABORT,'receipt unavailable'); END;");
  ready(store);
  assert.throws(()=>store.deliver(first.id),/receipt unavailable/);
  assert.equal(store.warehouse().pieces,96);
  assert.equal(store.receipts().length,0);
  assert.equal(store.read(first.id).state,'sending');
  edit('warehouse','DROP TRIGGER blocked');
  assert.equal(store.deliver(first.id),'written');
  assert.equal(store.receipts().length,1);
});

test('a failed approval cannot leave a sendable row',t=>{
  const {store,edit} = fixture(t);
  assert.equal(store.receive(first),'review');
  edit('review',"CREATE TRIGGER blocked BEFORE INSERT ON log WHEN NEW.outcome='approved' BEGIN SELECT RAISE(ABORT,'no audit log'); END;");
  assert.throws(()=>store.approve(first,'reviewer'),/no audit log/);
  assert.equal(store.read(first.id).reviewer,null);
  assert.equal(store.read(first.id).state,'review');
  assert.equal(store.deliver(first.id),'skipped');
  assert.equal(store.receipts().length,0);
});

for (const [sql,reason] of [['shipped=1','already shipped'],['pieces=100','destination changed'],['revision=3','destination changed']]) {
  test('a warehouse change before delivery holds the request when '+sql,t=>{
    const {store,edit} = fixture(t);
    ready(store);
    edit('warehouse','UPDATE orders SET '+sql);
    const before = store.warehouse();
    assert.equal(store.deliver(first.id),'held');
    assert.equal(store.read(first.id).reason,reason);
    assert.equal(store.deliver(first.id),'skipped');
    assert.deepEqual(store.warehouse(),before);
    assert.equal(store.receipts().length,0);
  });
}

test('a lost reply followed by shipment still returns the original receipt',t=>{
  const {store,edit,close,open} = fixture(t);
  ready(store);
  assert.throws(()=>store.deliver(first.id, packet=>{
    assert.equal(store.apply(packet).kind,'written');
    throw Error('response interrupted');
  }),/interrupted/);
  close(store);
  edit('warehouse','UPDATE orders SET shipped=1');
  const fresh = open();
  assert.equal(fresh.deliver(first.id),'replayed');
  assert.equal(fresh.warehouse().shipped,true);
  assert.equal(fresh.receipts().length,1);
  assert.equal(fresh.read(first.id).receipt,1);
});

test('overlapping attempts can only commit one write and acknowledge one receipt',t=>{
  const {store,open} = fixture(t);
  const other = open();
  ready(store);
  assert.equal(store.deliver(first.id,packet=>{
    assert.equal(other.deliver(first.id),'written');
    const reply = store.apply(packet);
    assert.equal(reply.kind,'replayed');
    return reply;
  }),'done');
  assert.equal(other.read(first.id).attempts,2);
  assert.equal(other.read(first.id).state,'done');
  assert.equal(store.receipts().length,1);
  assert.equal(store.history().filter(entry=>entry.outcome==='written').length,1);
});

test('a reused key with another payload cannot get the old warehouse receipt',t=>{
  const {store} = fixture(t);
  const previous = store.confirmed();
  ready(store);
  store.deliver(first.id);
  assert.deepEqual(store.apply({previous,event:order(first.id,2,118)}),
    {kind:'held',reason:'event id reused'});
  assert.equal(store.warehouse().pieces,112);
  assert.equal(store.receipts().length,1);
});

test('an unrelated receipt requires reconciliation before reporting completion',t=>{
  const {store} = fixture(t);
  ready(store);
  assert.equal(store.deliver(first.id,packet=>{
    const response = store.apply(packet);
    return {...response,event:order('different',2,112)};
  }),'held');
  assert.equal(store.read(first.id).reason,'receipt mismatch');
  assert.equal(store.confirmed().pieces,96);
  assert.equal(store.warehouse().pieces,112);
  assert.equal(store.deliver(first.id),'skipped');
});

test('a conflict while awaiting the reply stays visible even after the remote commit',t=>{
  const {store,open} = fixture(t);
  const other = open();
  ready(store);
  const result = store.deliver(first.id,packet=>{
    const reply = store.apply(packet);
    assert.equal(other.receive(messages.conflict),'conflict');
    return reply;
  });
  assert.equal(result,'held');
  assert.equal(store.read(first.id).state,'held');
  assert.equal(store.deliver(first.id),'skipped');
  assert.equal(store.receipts().length,1);
});
