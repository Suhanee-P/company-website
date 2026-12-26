import { build } from 'esbuild';
import { readFile,writeFile } from 'node:fs/promises';
import { fileURLToPath,pathToFileURL } from 'node:url';

export async function renderApp(){
 const here=name=>new URL(name,import.meta.url);
 const [html,css,js]=await Promise.all([
  readFile(here('app.html'),'utf8'),
  readFile(here('app.css'),'utf8'),
  build({entryPoints:[fileURLToPath(here('view.mjs'))],bundle:true,format:'iife',minify:true,write:false,target:'es2020',charset:'utf8'})
 ]);
 const script=js.outputFiles[0].text.replace(/<\/script/ig,'<\\/script');
 return html.replace('/*APP_STYLES*/',()=>css).replace('/*APP_JS*/',()=>script);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const file=process.argv[2];
 if(process.argv.length!==3||!file?.endsWith('.html'))throw Error('Provide an output .html path.');
 await writeFile(file,await renderApp(),{mode:0o600});
}
