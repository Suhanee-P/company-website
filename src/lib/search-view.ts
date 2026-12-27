import {searchDestinations} from './siteSearch';
import {searchLink} from '../data/searchLanguages';
export function startSearch(){
 const open=document.querySelector<HTMLButtonElement>('.find-page')!;
 const dialog=document.querySelector<HTMLDialogElement>('#directory')!;
 if(typeof dialog.showModal!=='function')return;
 const field=dialog.querySelector<HTMLInputElement>('#site-query')!;
 const list=dialog.querySelector<HTMLElement>('#search-links')!;
 const state=dialog.querySelector<HTMLElement>('#search-state')!;
 const close=dialog.querySelector<HTMLButtonElement>('.close')!;
 const lang=document.documentElement.lang;
 const language=lang==='hi'||lang==='gu'?lang:'en';
 const render=()=>{
  const rows=searchDestinations(field.value);
  const label=!field.value.trim()?state.dataset.start:rows.length?state.dataset.match+' · '+rows.length:state.dataset.empty;
  state.textContent=label!;
  list.replaceChildren();
  for(const [name,url] of rows){
    const a=document.createElement('a');
    const target=searchLink(name,url,language);
    a.href=target.href;
    a.hreflang=target.hreflang;
    a.append(target.name);
    const type=document.createElement('small');
    type.textContent=target.type;
    const arrow=document.createElement('span');
    arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
    a.append(type,arrow);list.append(a);
  }
  list.scrollTop=0;
 };
 open.hidden=false;
 open.addEventListener('click',()=>{
  field.value='';render();dialog.showModal();field.focus();
 });
 field.addEventListener('input',render);
 dialog.addEventListener('keydown',e=>{
   if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
   if(e.key==='Escape'){e.preventDefault();dialog.close();return}
   const links=[...list.querySelectorAll('a')];
   if(e.target===field&&e.key==='Enter'){
     e.preventDefault();
     if(field.value.trim())links[0]?.click();
     return;
   }
   const i=links.indexOf(e.target as HTMLAnchorElement);
   if(e.target!==field&&i===-1)return;
   if(e.key==='ArrowDown'&&i+1<links.length){e.preventDefault();links[i+1].focus()}
   if(e.key==='ArrowUp'&&i>=0){e.preventDefault();(i?links[i-1]:field).focus()}
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{
   if(e.target===dialog||e.target instanceof Element&&e.target.closest('a'))dialog.close();
 });
 dialog.addEventListener('close',()=>{field.value='';list.replaceChildren();state.textContent=''});
}
