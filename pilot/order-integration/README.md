# A lost order confirmation

An operator approves 112 pieces for order SO-1042. The warehouse saves the change, but the sender stops before it receives the confirmation. What happens on the next attempt?

This is a runnable example from Aresyn Technologies. A child process really exits after the warehouse commit. Two local SQLite files hold fictional records. No credentials, network, hosted service or package installation are required. For a visual introduction, [try the four order changes in the browser](https://aresyntechnologies.com/services/erp-api-integration#replay).

## Run from the repository root

Use Node.js 24.14.0. Its built-in [SQLite module](https://nodejs.org/download/release/v24.14.0/docs/api/sqlite.html) can print an experimental feature warning.

```sh
node pilot/order-integration/demo.mjs
node --test tests/order-integration.test.mjs
```

The command creates a fresh temporary directory and cleans up its own test files on completion. It takes no customer data. A successful run exits with status zero after checking these values.

| Step | Last count confirmed to sender | Warehouse pieces | Attempts | Committed changes |
|---|---:|---:|---:|---:|
| Start at revision 1 | 96 | 96 | 0 | 0 |
| Approve revision 2 | 96 | 96 | 0 | 0 |
| Delivery process stops after saving | 96 | 112 | 1 | 1 |
| Reopen both files and retry S-204 | 112 | 112 | 2 | 1 |
| Try a repeated, conflicting, old or skipped update | 112 | 112 | 2 | 1 |

## Why it works

```mermaid
sequenceDiagram
    participant R as Review queue
    participant D as Delivery process
    participant W as Warehouse
    R->>R: Save approval and ready state together
    R->>D: Record attempt 1 for S-204
    D->>W: Set revision 2 to 112 pieces
    W->>W: Commit change and receipt together
    Note over D: Process exits before acknowledgement
    R->>D: Reopen queue and retry S-204
    D->>W: Send the same change
    W-->>D: Return the original receipt
    D-->>R: Check the receipt and confirm 112
```

1. **Identify the update.** A shop supplies a stable message ID and the absolute number of pieces for a single order revision. The [same rules as the browser example](../../pilot/order-integration/orderReplay.ts) flag older revisions, gaps and contradictory quantities. A missing revision requires backfill and resubmission.
2. **Approve the exact row.** The reviewer confirms message ID, order, revision and quantity. The review database commits the decision and the pending delivery together. This is a small example of a [transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).
3. **Apply only once.** The warehouse checks its own stored receipts first. A matching ID and payload recover the original receipt. A new operation needs an unshipped order and the expected previous quantity and revision. The order edit and receipt use one [SQLite transaction](https://www.sqlite.org/lang_transaction.html). Failure to save a receipt rolls back the edit.
4. **Reconcile uncertainty.** The sender checks the returned event before it records completion. An inconsistent receipt or change during delivery leaves the record on hold. A hold can occur after a real write. Inspect both sides before deciding how to recover.

The [tests](../../tests/order-integration.test.mjs) cover an interrupted process, two overlapping attempts, stale approvals, receipt failure, unexpected data, shipment and conflicts. [The implementation](./stores.mjs) keeps the two databases separate. There is no shared transaction between them.

## Questions before using a real API

- Can the destination look up a submission by a stable identifier, and how long does it retain the result?
- Can the destination reject a change when the quantity, revision or shipment status has changed?
- How do we distinguish an edit, a duplicate and a new order? Does the source send totals or increments?
- Who checks an uncertain outcome, and how will they inspect both records?

The example models one order, a trusted local caller and a synchronous receiving function. It has no real ERP adapter, identity verification, unattended retry service or interface for resolving holds. Approval labels are fictional. If a real destination lacks a reliable receipt or state check, pause an uncertain write for reconciliation. A second write could otherwise duplicate the first.
