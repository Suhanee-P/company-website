# Work order handover

A shift lead sees 120 pieces made and 90 packed. Are the remaining 30 ready for packing? This standalone example shows how accepted quantities, holds and target times change the answer.

## Build and run

From the repository root with the project dependencies installed, choose a directory outside the site for the generated file. The build overwrites the designated file. Open the resulting HTML file in a current browser with JavaScript enabled. It has no external requests or storage and is separate from the website build.

```sh
node pilot/job-progress/build.mjs ../Work-order-handover.html
node --test tests/job-progress.test.mjs
```

1. Open WO-204 at 14:00. The 120 pieces consist of 90 packed, 18 cleared and 12 on hold. Inspection was due at 13:00.
2. Try packing all 30. The review refuses the entry. Use the 18 available instead. Packing now shows 108.
3. Open the next movement. In the example only, assume approval, clear the hold and pack the final 12. Inspection still finished an hour late.
4. Go back to 12:00. Later entries are excluded from the review and handover. The movements CSV retains all entries and original order.

## Own lists

Use anonymised test data for a single local day. Paste a header and simple comma- or tab-separated values. Each job starts at zero. No quoting, formulas, grouping marks or multiline fields. Import codes into spreadsheets as text. Time and quantity values are normalised. Job and reference codes are case sensitive.

- Plan up to 30 unique jobs and enter the target time for finishing the full quantity at each stage.
- Record up to 500 movements. The plan and movements have a separate 65,000 character limit each. Each movement uses a reference unique within that job. The same reference with the same time, operation and quantity counts once. A conflicting copy stops the review.
- MAKE moves unfinished pieces to inspection. PASS clears inspected pieces for packing. HOLD moves inspected pieces to a separate queue. RELEASE records an existing quality decision and moves those held pieces into the cleared queue. PACK can consume cleared quantities only.
- Movements are checked for the complete day in time order with input order resolving ties. Manual edits append at or after the last entry for the selected job. Edit the pasted lists to correct earlier entries. The handover text includes all orders at the review time. Print shows totals and the selected order.
- No automatic save. Export before reloading. Clear lists removes local entries and drafts from the page. Manage downloaded files separately.

This is fictional, single-user software for exploring a workflow. It provides no access control, approval authority, durable audit record, per-piece tracking or ERP integration. Excludes rework, scrap, cancellations, overnight work, capacity planning, scheduling and dispatch.
