// Public worked examples only. Never build a preview from visitor input.
export const exampleLinks = {
 '/guides/inventory-stock-sync':'Of 120 pieces in stock, 24 are committed and 6 are on hold. The shop lists 96 for sale but only 90 can ship.',
 '/guides/physical-stock-count':'The team dispatched 12 pieces at 09:06. At the 09:10 count, the ERP still showed 120 and the shelf held 108. The ERP changed at 09:18.',
 '/tools/match-records':'The delivery proof example has two claims for stop D-704. Check P-907 and P-909 before accepting either record.',
 '/guides/website-enquiries-to-crm':'Two enquiries from one person. The CRM should keep F-31 and F-32 and ignore a repeat delivery of F-31.',
 '/tools/case-packs':'A 1,000-piece order fits ten cartons of 100. Changing to 96 per carton leaves a shortage of 40 pieces.',
 '/tools/trim-planner':'A 1,800 mm reel fits one 740 mm blank and two 505 mm blanks with 50 mm remaining across both edges.',
 '/tools/material-stock':'A missing 35 kg issue leaves 355 kg in the ERP, while the spreadsheet and physical count show 320 kg.',
 '/tools/field-notes':'At 00:13 in a text handover, the operator describes a blue dot on the back of the new sample card.',
 '/tools/order-reader':'The purchase order gives 6 March 2027 for delivery. An email says 4 March. Confirm the change with the buyer.'
} as const;
export type ExamplePath=keyof typeof exampleLinks;
export function examplePreview(path:string) {
 if(!Object.hasOwn(exampleLinks,path))return;
 return {ogImage:'/previews/examples/'+path.split('/').at(-1)+'.jpg',ogAlt:'Fictional example. '+exampleLinks[path as ExamplePath]};
}
