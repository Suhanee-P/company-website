import {maxReader} from './order-reader.ts';

export type Part={str:string;transform:number[];width:number};
// Reconstruct horizontal rows from PDF text fragments. No OCR or image rendering.
// Use page coordinates, since the order of drawing commands can differ from what
// the reader sees. Never silently return a partial result from an empty page.
export function pageLines(parts:Part[]){
 const pieces=parts.filter(p=>p.str.trim());
 if(!pieces.length)throw Error('A page has no selectable text. Paste the order instead. Scans need a separate reading step.');
 if(pieces.length>2800||pieces.some(p=>!Number.isFinite(p.width)||p.transform.length!==6||p.transform.some(n=>!Number.isFinite(n))||
    Math.abs(p.transform[1])>.01||Math.abs(p.transform[2])>.01||p.transform[0]<=0||p.transform[3]<=0))
  throw Error('Use a simple horizontal layout or paste the text.');
 const rows:Part[][]=[];
 for(const p of pieces.sort((a,b)=>b.transform[5]-a.transform[5])){
   const last=rows.at(-1);
   if(!last||Math.abs(last[0].transform[5]-p.transform[5])>2)rows.push([p]);
   else last.push(p);
 }
 return rows.map(row=>{
   const parts=row.sort((a,b)=>a.transform[4]-b.transform[4]);
   let out='',edge=0;
   for(const p of parts){
    const x=p.transform[4],gap=x-edge;
    if(out&&gap>.8&&!out.endsWith(' ')&&!p.str.startsWith(' '))out+=gap>15?'    ':' ';
    out+=p.str;edge=x+p.width;
   }
   return out.trim();
 }).join('\n');
}
export function checkPdfName(name:string,size:number){
 if(!/\.pdf$/i.test(name)||!size||size>maxReader.pdf)throw Error('Choose a PDF between 1 byte and 2 MB, or paste the order text.');
}
export async function readPdf(bytes:Uint8Array,lib:typeof import('pdfjs-dist'),signal?:AbortSignal){
 if(bytes.length>maxReader.pdf||String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Choose a valid PDF of up to 2 MB.');
 if(signal?.aborted)throw Error('Reading stopped.');
 const task=lib.getDocument({data:bytes,useWorkerFetch:false,useWasm:false,isOffscreenCanvasSupported:false,
   disableFontFace:true,enableXfa:false,stopAtErrors:true,maxImageSize:0,useSystemFonts:false,
   isImageDecoderSupported:false,verbosity:0});
 const stop=()=>{void task.destroy().catch(()=>{})};
 signal?.addEventListener('abort',stop,{once:true});
 try{
   const doc=await task.promise;
   if(doc.numPages>maxReader.pages)throw Error('Use at most three pages for a single item.');
   const pages:string[]=[];let count=0;
   for(let n=1;n<=doc.numPages;n++){
     const page=await doc.getPage(n);
     if(page.rotate!==0)throw Error('Use an upright PDF or paste the text.');
     const chunks=page.streamTextContent().getReader();
     const parts:Part[]=[];
     try{
      while(true){
       const {value,done}=await chunks.read();if(done)break;
       for(const p of value.items as Part[]){
        if(typeof p.str!=='string')continue;
        count+=p.str.length;
        if(count>maxReader.order||parts.length>=4000)throw Error('Use a shorter order, up to 16,000 characters.');
        parts.push(p);
       }
      }
     }finally{
       await chunks.cancel().catch(()=>{});page.cleanup();
     }
     pages.push(pageLines(parts));
   }
   const output=pages.join('\n\n');
   if(output.length>maxReader.order)throw Error('Use a shorter order, up to 16,000 characters.');
   return output;
 }catch(e){
   if(signal?.aborted)throw Error('Reading stopped. Paste the order text or try a simpler PDF.');
   if(e instanceof Error&&/^(Use |A page has no selectable text)/.test(e.message))throw e;
   throw Error('This PDF could not be read. Paste text from an unlocked document with selectable text.');
 }finally{
   signal?.removeEventListener('abort',stop);
   if(!task.destroyed)await task.destroy().catch(()=>{});
 }
}
