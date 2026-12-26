# Receipt review

One fictional campaign requires a grid notebook and a blue gel pen on the same purchase, dated 14–20 May 2026 in the store's calendar. A reviewer sees a sample store copy beside the text reported by a web page or chat. This example starts after text recognition. It contains invented readings, no real purchases, award mechanism or external API.

## Run locally

From the repository root, after installing the project's dependencies, run

```sh
node --test tests/receipt-review.test.mjs
node pilot/receipt-review/build.mjs Receipt-review.html
```

Open the resulting HTML file in a browser. It contains the styles, script and fixtures. A restrictive content policy prevents network requests. The email address is a fixed mail link and contains no example data. The report only downloads after selecting **Save sample report**. Closing the tab resets the in-memory decisions. Keep the generated demonstration outside the deployed directory.

## Try four situations

1. There are nine messages but only six till transactions. Two meet the offer. At till 02 on ticket 0432, compare the unclear web reading with the paper code. Use the printed codes. The record count becomes three.
2. Replay the same update. It leaves the count at three. Simulate a conflict. Chat reports another item, so the count drops to two. The old review cannot approve the changed evidence.
3. Select ticket 0514. An unclear source blocks approval. The clearer copy enables a check, with a human decision still required. Undo the review to keep it open.
4. Preview the example JSON. The records array has at most one entry per ready purchase. The withheld array shows holds and exclusions. Actions show session decisions. Neither array triggers any campaign processing.

## Boundaries

The key combines the fictional campaign, store code, till, local date and ticket number. An event ID identifies a submission. Multiple submissions may describe one purchase. An unchanged event is a retry. Using the same event ID with changed content invalidates the batch. A different event for an already reviewed purchase requires another check. A text match alone can never establish that a real purchase happened.

The example assumes a fixed offer, a synthetic item dictionary, trusted sample transcriptions and a small in-memory queue, without production authentication, persistence or concurrency. Before a real integration, agree on the source of truth, transaction identifiers, acceptable evidence, correction handling, retention, access roles, the final approval step and which system owns the outcome. Never load customer records into this example.
