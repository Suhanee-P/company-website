import { build } from 'esbuild';
import { readFile,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';

export async function renderOffline(entry){
 const src=name=>new URL(name,entry);
 const [html,css,bundle]=await Promise.all([
  readFile(src('app.html'),'utf8'),readFile(src('app.css'),'utf8'),
  build({entryPoints:[fileURLToPath(src('view.mjs'))],bundle:true,format:'iife',minify:true,write:false,target:'es2021',charset:'utf8',legalComments:'none'})
 ]);
 const code=bundle.outputFiles[0].text.replace(/<\/script/ig,'<\\/script');
 const digest=createHash('sha256').update(code).digest('base64');
 const policy="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-"+digest+"'; base-uri 'none'; form-action 'none'; connect-src 'none'";
 return html.replace('LOCAL_POLICY',()=>policy).replace('/*STYLES*/',()=>css).replace('/*SCRIPT*/',()=>code);
}
export async function writeIfRequested(entry){
 if(!process.argv[1]||pathToFileURL(process.argv[1]).href!==entry)return;
 const target=process.argv[2];
 if(!target?.endsWith('.html')||process.argv.length!==3||target.endsWith('app.html'))throw Error('Choose a separate HTML file.');
 await writeFile(target,await renderOffline(entry),{mode:0o600});
}
