export function download(filename:string,content:string,mime='text/plain'){
  const url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
  const a=document.createElement('a');
  a.download=filename;a.href=url;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function asCsv(rows:(string|number)[][]){
 return '\uFEFF'+rows.map(fields=>fields.map(v=>{
   const safe=typeof v==='string'&&/^[\s\u0000-\u001F]*[=@+\-]/.test(v)?"'"+v:String(v);
   return '"'+safe.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n');
}
