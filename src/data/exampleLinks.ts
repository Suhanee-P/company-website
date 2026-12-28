// Public worked examples only. Never build a preview from visitor input.
export const exampleLinks = {
 '/guides/inventory-stock-sync':'Of 120 pieces in stock, 24 are committed and 6 are on hold. The shop lists 96 for sale but only 90 can ship.',
 '/guides/physical-stock-count':'The team dispatched 12 pieces at 09:06. At the 09:10 count, the ERP still showed 120 and the shelf held 108. The ERP changed at 09:18.',
 '/guides/website-enquiries-to-crm':'Two enquiries from one person. The CRM should keep F-31 and F-32 and ignore a repeat delivery of F-31.',
} as const;
export type ExamplePath=keyof typeof exampleLinks;
export function examplePreview(path:string) {
 if(!Object.hasOwn(exampleLinks,path))return;
 return {ogImage:'/previews/examples/'+path.split('/').at(-1)+'.jpg',ogAlt:'Fictional example. '+exampleLinks[path as ExamplePath]};
}
