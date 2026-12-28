// Public worked examples only. Never build a preview from visitor input.
export const exampleLinks = {
 '/guides/test-rag-search':'An 8 July purchase has a 14-day return window. The 30-day rule comes from an archived policy.',
 '/guides/financial-data-pipelines':'The count on 12 May was 120. A correction published on 20 May brought the count to 125.',
 '/guides/livekit-sip-voice-agent':'A call connects but the caller hears silence. Check the caller, the room and the audio reply.',
 '/guides/inventory-stock-sync':'Of 120 pieces in stock, 24 are committed and 6 are on hold. The shop lists 96 for sale but only 90 can ship.',
 '/guides/physical-stock-count':'The team dispatched 12 pieces at 09:06. At the 09:10 count, the ERP still showed 120 and the shelf held 108. The ERP changed at 09:18.',
 '/guides/website-enquiries-to-crm':'Two enquiries from one person. The CRM should keep F-31 and F-32 and ignore a repeat delivery of F-31.',
} as const;
export type ExamplePath=keyof typeof exampleLinks;
export function examplePreview(path:string) {
 if(!Object.hasOwn(exampleLinks,path))return;
 return {ogImage:'/previews/examples/'+path.split('/').at(-1)+'.jpg',ogAlt:'Fictional example. '+exampleLinks[path as ExamplePath]};
}
