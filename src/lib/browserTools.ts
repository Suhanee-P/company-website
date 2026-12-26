// WebMCP is an optional browser feature. These tools operate only on their
// arguments and built-in public data. They never read the page or its drafts.
export interface PublicTool {
  name: string;
  description: string;
  annotations: {readOnlyHint:true};
  inputSchema: Record<string,unknown>;
  outputSchema: Record<string,unknown>;
  execute: (input:unknown)=>Promise<Record<string,unknown>>;
}
interface Context {
  registerTool(tool:PublicTool, options:{signal:AbortSignal}): Promise<void>|void;
}
type ToolDoc={modelContext?:Context};

export function objectWith(value:unknown,keys:string[]):value is Record<string,unknown>{
  return !!value && typeof value==='object' && !Array.isArray(value)
    && Object.keys(value).length===keys.length && keys.every(k=>Object.hasOwn(value,k));
}

export function addPublicTool(tool:PublicTool, doc:ToolDoc=document as ToolDoc, win:Window=window){
  if(!win.isSecureContext||win.top!==win||typeof AbortController==='undefined')return;
  let context:Context|undefined;
  try{context=doc.modelContext}catch{return}
  if(typeof context?.registerTool!=='function')return;
  let active:AbortController|undefined;
  const start=()=>{
    if(active)return;
    const session=new AbortController();
    active=session;
    try{
      const result=context.registerTool(tool,{signal:session.signal});
      // A browser may deny the API, including on a page restored from history.
      // Leave the regular page controls alone.
      void Promise.resolve(result).catch(()=>session.abort());
    }catch{session.abort()}
  };
  win.addEventListener('pagehide',()=>{
    active?.abort();
    active=undefined;
  });
  win.addEventListener('pageshow',e=>{if(e.persisted)start()});
  start();
}
