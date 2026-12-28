// Public worked examples only. Never build a preview from visitor input.
export const exampleLinks = {
 '/guides/test-rag-search':'A log saved on 8 July lasts 14 days. The 30-day rule belongs to the earlier policy.',
 '/guides/financial-data-pipelines':'The count on 12 May was 120. A correction published on 20 May brought the count to 125.',
 '/guides/livekit-sip-voice-agent':'A call connects but the caller hears silence. Check the caller, the room and the audio reply.',
 '/guides/website-enquiries-to-crm':'Two enquiries from one person. The CRM should keep F-31 and F-32 and ignore a repeat delivery of F-31.',
} as const;
export type ExamplePath=keyof typeof exampleLinks;
export function examplePreview(path:string) {
 if(!Object.hasOwn(exampleLinks,path))return;
 return {ogImage:'/previews/examples/'+path.split('/').at(-1)+'.jpg',ogAlt:'Fictional example. '+exampleLinks[path as ExamplePath]};
}
