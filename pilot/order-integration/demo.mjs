import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { messages } from '../../src/lib/orderReplay.ts';
import { openStores } from './stores.mjs';

const event = messages.update;
const lostReply = 76;

// Only the short-lived child started below takes this path.
if (process.argv[2] === '--interrupt-demo' && /^aresyn-test-[a-zA-Z0-9]{6}$/.test(basename(process.cwd()))) {
  const worker = openStores(process.cwd());
  worker.deliver(event.id, packet => {
    assert.equal(worker.apply(packet).kind,'written');
    process.exit(lostReply);
  });
  throw new Error('Expected the child to stop before acknowledging the write');
}

function run(directory) {
  const steps = [];
  let store = openStores(directory);
  const observe = step => {
    const row = store.read(event.id);
    steps.push({
      step, sender:store.confirmed().pieces, warehouse:store.warehouse().pieces,
      attempts:row?.attempts ?? 0, writes:store.receipts().length, state:row?.state ?? 'new'
    });
  };
  try {
    observe('Original order');
    assert.equal(store.receive(event),'review');
    assert.equal(store.approve(event,'reviewer-1'),true);
    observe('Approved once');
    store.close();
    store = null;
    const child = spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--interrupt-demo'],
      {cwd:directory,timeout:10000,encoding:'utf8'});
    if (child.error) throw child.error;
    assert.equal(child.status,lostReply,child.stderr);
    store = openStores(directory);
    observe('Stopped after warehouse commit');
    assert.equal(store.confirmed().pieces,96);
    assert.equal(store.warehouse().pieces,112);
    assert.equal(store.read(event.id).state,'sending');
    assert.equal(store.deliver(event.id),'replayed');
    observe('Retried with the same ID');
    assert.equal(store.receive(event),'repeat');
    assert.equal(store.receive(messages.conflict),'conflict');
    assert.equal(store.receive(messages.earlier),'older');
    assert.equal(store.receive(messages.later),'gap');
    observe('Rejected conflicting and out-of-order changes');
    assert.deepEqual(store.confirmed(),event.snapshot);
    assert.equal(store.warehouse().pieces,112);
    assert.equal(store.receipts().length,1);
    assert.equal(store.read(event.id).receipt,store.receipts()[0].number);
    assert.equal(store.read(event.id).attempts,2);
    console.log('Aresyn Technologies · Fictional order SO-1042 · Message S-204');
    console.table(steps);
    console.log('Two attempts. One write. Final quantity 112. Original receipt recovered.');
  } finally {
    store?.close();
  }
}

const directory = mkdtempSync(join(tmpdir(),'aresyn-test-'));
try { run(directory); }
finally { rmSync(directory,{recursive:true,force:true}); }
