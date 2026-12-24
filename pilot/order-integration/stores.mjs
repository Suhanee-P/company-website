// Fictional example. One shop, one order and two independent SQLite commits.
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { decide, newOrder } from '../../src/lib/orderReplay.ts';

const initial = newOrder().saved;
const positive = value => Number.isSafeInteger(value) && value > 0;
const cleanId = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/u.test(value);
const exactKeys = (data, keys) => data !== null && typeof data === 'object' &&
  !Array.isArray(data) && Object.keys(data).sort().join(' ') === keys;
const valid = event => exactKeys(event, 'id snapshot') && cleanId(event.id) &&
  exactKeys(event.snapshot, 'order pieces revision') && cleanId(event.snapshot.order) &&
  positive(event.snapshot.revision) && positive(event.snapshot.pieces);
const equal = (a,b) => a.order === b.order && a.revision === b.revision && a.pieces === b.pieces;
const same = (a,b) => a.id === b.id && equal(a.snapshot,b.snapshot);
const asEvent = row => ({
  id: row.id, snapshot: { order: initial.order, revision: row.revision, pieces: row.pieces }
});

function write(db, operation) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = operation();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK');
    throw error;
  }
}

export function openStores(directory) {
  const source = new DatabaseSync(join(directory,'review.sqlite'), { timeout: 3000 });
  let target;
  try {
    target = new DatabaseSync(join(directory,'warehouse.sqlite'), { timeout: 3000 });
    source.exec(`
      CREATE TABLE IF NOT EXISTS changes (
        id TEXT PRIMARY KEY, revision INTEGER UNIQUE NOT NULL, pieces INTEGER NOT NULL,
        state TEXT CHECK(state IN ('review','ready','sending','held','done')) NOT NULL,
        reviewer TEXT, attempts INTEGER NOT NULL DEFAULT 0, receipt INTEGER UNIQUE, reason TEXT
      ) STRICT;
      CREATE UNIQUE INDEX IF NOT EXISTS one_active ON changes ((1)) WHERE state <> 'done';
      CREATE TABLE IF NOT EXISTS observations (
        id TEXT PRIMARY KEY, revision INTEGER NOT NULL, pieces INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS log (
        seq INTEGER PRIMARY KEY, id TEXT NOT NULL, outcome TEXT NOT NULL
      ) STRICT;
    `);
    target.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        ref TEXT PRIMARY KEY, revision INTEGER NOT NULL, pieces INTEGER NOT NULL,
        shipped INTEGER NOT NULL DEFAULT 0 CHECK(shipped IN (0,1))
      ) STRICT;
      CREATE TABLE IF NOT EXISTS receipts (
        number INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, revision INTEGER NOT NULL UNIQUE,
        pieces INTEGER NOT NULL
      ) STRICT;
    `);
    target.prepare('INSERT OR IGNORE INTO orders(ref,revision,pieces) VALUES(?,?,?)')
      .run(initial.order,initial.revision,initial.pieces);
  } catch (error) {
    source.close();
    target?.close();
    throw error;
  }

  const read = id => source.prepare('SELECT * FROM changes WHERE id=?').get(id);
  const active = () => source.prepare("SELECT * FROM changes WHERE state <> 'done'").get();
  const confirmed = () => {
    const latest = source.prepare("SELECT * FROM changes WHERE state='done' ORDER BY revision DESC LIMIT 1").get();
    return latest ? asEvent(latest).snapshot : {...initial};
  };
  const record = (id,outcome) => {
    source.prepare('INSERT INTO log(id,outcome) VALUES(?,?)').run(id,outcome);
    return outcome;
  };
  const hold = (id,reason) => {
    source.prepare("UPDATE changes SET state='held', reason=? WHERE id=? AND state <> 'done'").run(reason,id);
    return record(id,'held');
  };
  const warehouse = () => {
    const row = target.prepare('SELECT ref AS "order", revision, pieces, shipped FROM orders WHERE ref=?').get(initial.order);
    return {...row, shipped:Boolean(row.shipped)};
  };

  function receive(event) {
    if (!valid(event)) return 'invalid';
    if (event.snapshot.order !== initial.order) return 'wrongOrder';
    return write(source, () => {
      const {id, snapshot} = event;
      const current = active();
      const model = newOrder();
      model.saved = confirmed();
      model.pending = current ? asEvent(current) : null;
      const prior = source.prepare('SELECT * FROM observations WHERE id=?').get(id);
      if (prior) model.seen.set(id,asEvent(prior));
      const {decision} = decide(model,event);
      if (current?.state === 'held') return record(id,'held');
      if (decision === 'conflict' && current &&
          (current.id === id || current.revision === snapshot.revision || prior?.revision === current.revision)) {
        hold(current.id,'conflicting input');
      }
      if (decision === 'review') {
        source.prepare("INSERT INTO changes(id,revision,pieces,state) VALUES(?,?,?,'review')")
          .run(id,snapshot.revision,snapshot.pieces);
      }
      // Gaps are explicitly rejected. The sender must backfill and resubmit them.
      if (decision === 'review' || decision === 'repeat') {
        source.prepare('INSERT OR IGNORE INTO observations VALUES(?,?,?)').run(id,snapshot.revision,snapshot.pieces);
      }
      return record(id,decision);
    });
  }

  function approve(event,reviewer) {
    if (!valid(event) || !cleanId(reviewer)) return false;
    return write(source, () => {
      const row = read(event.id);
      if (row?.state !== 'review' || !same(asEvent(row),event)) return false;
      // Reviewer and retryable work become durable in the same transaction.
      source.prepare("UPDATE changes SET reviewer=?, state='ready' WHERE id=?").run(reviewer,event.id);
      record(event.id,'approved');
      return true;
    });
  }

  // Mock receiving API. It owns its transaction and the durable event receipt.
  function apply({event,previous}) {
    if (!valid(event) || event.snapshot.order !== initial.order) return {kind:'held',reason:'unexpected order'};
    return write(target, () => {
      const existing = target.prepare('SELECT * FROM receipts WHERE id=?').get(event.id);
      if (existing) {
        if (!same(event,asEvent(existing))) return {kind:'held',reason:'event id reused'};
        return {kind:'replayed',number:existing.number,event:asEvent(existing)};
      }
      const now = warehouse();
      if (now.shipped) return {kind:'held',reason:'already shipped'};
      if (!previous || !equal(now,previous) || event.snapshot.revision !== now.revision + 1)
        return {kind:'held',reason:'destination changed'};
      const {order,revision,pieces} = event.snapshot;
      const changed = target.prepare('UPDATE orders SET revision=?, pieces=? WHERE ref=? AND revision=? AND shipped=0')
        .run(revision,pieces,order,now.revision);
      if (changed.changes !== 1) throw new Error('Expected exactly one open order');
      const result = target.prepare('INSERT INTO receipts(id,revision,pieces) VALUES(?,?,?)').run(event.id,revision,pieces);
      return {kind:'written',number:result.lastInsertRowid,event};
    });
  }

  function deliver(id,callback=apply) {
    if (!cleanId(id)) return 'invalid';
    const packet = write(source, () => {
      const row = read(id);
      if (!row || !['ready','sending'].includes(row.state)) return null;
      source.prepare("UPDATE changes SET state='sending', attempts=attempts+1 WHERE id=?").run(id);
      record(id,'attempt');
      return {event:asEvent(row),previous:confirmed()};
    });
    if (!packet) return 'skipped';
    // No source lock during the call. A timeout or crash here leaves a retryable row.
    const reply = callback(packet);
    return write(source, () => {
      const row = read(id);
      if (row.state !== 'sending') return row.state;
      if (reply?.kind === 'held') return hold(id,reply.reason);
      if (!['written','replayed'].includes(reply?.kind) || !positive(reply.number) ||
          !valid(reply.event) || !same(reply.event,asEvent(row))) return hold(id,'receipt mismatch');
      source.prepare("UPDATE changes SET state='done', receipt=? WHERE id=?").run(reply.number,id);
      return record(id,reply.kind);
    });
  }

  return {
    receive,approve,deliver,apply,read,confirmed,warehouse,
    receipts:()=>target.prepare('SELECT * FROM receipts ORDER BY number').all(),
    history:()=>source.prepare('SELECT * FROM log ORDER BY seq').all(),
    close(){source.close();target.close();}
  };
}
