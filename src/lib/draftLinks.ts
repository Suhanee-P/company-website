import {channelDraft} from '../data/site.ts';

// An edited or cleared draft must never get a stale success message or selection.
export async function copyPreview(
 preview:Pick<HTMLElement,'textContent'>,
 feedback:Pick<HTMLElement,'textContent'>,success:string,
 fallback:()=>void,write=(message:string)=>navigator.clipboard.writeText(message)
){
 const current=preview.textContent;
 if(!current)return;
 try{
  await write(current);
  if(current===preview.textContent)feedback.textContent=success;
 }catch{
  if(current===preview.textContent)fallback();
 }
}

// Mount one set of channel controls per page. A long message is only passed
// to the clipboard on request. The plain recipient links contain no draft.
export function mountDraftLinks(root:Pick<Document,'getElementById'>=document,
  write=(message:string)=>navigator.clipboard.writeText(message)){
  const byId=<T extends HTMLElement=HTMLElement>(id:string)=>root.getElementById(id) as T;
  const email=byId<HTMLAnchorElement>('em'),chat=byId<HTMLAnchorElement>('wa');
  const copy=byId<HTMLButtonElement>('copy-full'),manual=byId<HTMLTextAreaElement>('copy-source');
  const label=byId('pick-message'),state=byId('copy-state');
  let text='',version=0;
  copy.addEventListener('click',async()=>{
    const current=version,content=text;
    if(!content)return;
    try{
      await write(content);
      if(current!==version)return;
      label.hidden=true;manual.value='';
      state.textContent='Full message copied. Paste it into your app.';
    }catch{
      if(current!==version)return;
      label.hidden=false;manual.value=content;manual.focus();manual.select();
      state.textContent='Select the text and use Copy on this device.';
    }
  });
  return (subject:string,body:string)=>{
    const {links,message}=channelDraft(subject,body);
    version++;text=links?'':message;
    state.textContent='';label.hidden=true;manual.value='';
    byId('prefill').hidden=!links;
    byId('copy-route').hidden=Boolean(links);
    if(links){email.href=links.mail;chat.href=links.chat;}
    else{email.removeAttribute('href');chat.removeAttribute('href');}
    return message;
  };
}
