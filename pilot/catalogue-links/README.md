# Check links after moving a catalogue

Open one fictional catalogue and compare its original product pages with two sample exports. An editor expects a desk light on the first page, but a valid link shows the pendant picture. On the second page a weak reference points to a guide absent from the export. The third page intentionally shares a care guide with the first. Both exports have eight records.

## Run locally

From the repository root after installing the project dependencies, run

```sh
node --test tests/catalogue-links.test.mjs
node pilot/catalogue-links/build.mjs Catalogue-links.html
```

Open the generated file locally. Select a product, inspect **See the field mapping** and try one corrected link. Switch products to keep the current selection of corrections. **Save sample JSON** saves the first result and the current comparison on the device. **Start over** restores the first export. The page has no customer data, external scripts, upload controls or CMS connection. The plain email link includes no records.

## Comparison

The sample imitates a small extract and shows the comparison step. It uses [Contentful entry and asset links](https://www.contentful.com/developers/docs/concepts/links/) and Sanity’s [image](https://www.sanity.io/docs/studio/image-type) and [reference](https://www.sanity.io/docs/studio/reference-type) fields as examples. IDs and content models are invented. The sample is independent of both services.

| Reference | Original path | New path |
| --- | --- | --- |
| Picture | `fields.photo.en-GB.sys.id` | `hero.asset._ref` |
| Care guide | `fields.care.en-GB.sys.id` | `instructions._ref` |

1. Reconcile the two inventories and require one approved target ID per original record. Stop if an ID repeats, a mapping is ambiguous or a record is missing from the mapping.
2. Read one product at a time in a specified language. Resolve the original linked ID through the mapping. Compare its expected target, type and relevant language with the new field and check whether the target is present in the export.
3. Leave mismatches and weak references for human review. A weak reference can be intentional. A missing record here only means it was absent from the extract. A correct ID alone says nothing about the image bytes or the content of the page.

This small example assumes one language, one-to-one record mapping and two single-value fields per product. It cannot prove the mapping itself is right. It omits drafts, access permissions, rich text, redirects, fallback languages, arrays, one-to-many splitting, publication state and file validation. The corrected examples are separate invented records. No page is modified in either system.
