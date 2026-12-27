import {callZones, dateInZone, india, proposeTime, timeChoice} from './call';

// Mount only after the contact draft is ready to receive proposed times.
export function mountCallOptions(){
  const area=document.querySelector<HTMLElement>('#call-options')!;
  const chooser=area.querySelector<HTMLElement>('#call-picker')!;
  const manual=area.querySelector<HTMLElement>('#call-manual')!;
  const note=area.querySelector<HTMLElement>('#proposal-pending')!;
  const zone=document.querySelector<HTMLSelectElement>('#proposal-zone')!;
  const day=document.querySelector<HTMLInputElement>('#proposal-date')!;
  const time=document.querySelector<HTMLInputElement>('#proposal-time')!;
  const converted=document.querySelector<HTMLElement>('#converted')!;
  const clockLabel=document.querySelector<HTMLElement>('#clock-label')!;
  const add=document.querySelector<HTMLButtonElement>('#proposal-add')!;
  const text=document.querySelector<HTMLInputElement>('#times')!;
  const list=document.querySelector<HTMLElement>('#included')!;
  const saved=new Map<number,string>();
  if(typeof Intl==='undefined'||!Intl.DateTimeFormat?.prototype.formatToParts)return;
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(local){
   const device=local==='Asia/Calcutta'?india:local;
   if(!callZones.some(z=>z[0]===device)){
     zone.add(new Option(device.replaceAll('_',' ')+' (device)',device));
   }
   zone.value=device;
  }
  function check(){
    day.min=dateInZone(Date.now(),zone.value);
    const t=proposeTime(day.value,time.value,zone.value);
    const choice=timeChoice(t,saved);
    clockLabel.textContent=t.ok?'In India':'Call time';
    converted.textContent=t.ok?t.inIndia:t.reason;
    note.textContent=choice.note;
    note.hidden=!choice.note;
    add.disabled=!choice.canAdd;
    add.textContent=choice.label;
    return t;
  }
  function sync(){
    list.replaceChildren();
    if(saved.size){
      const heading=document.createElement('strong');
      heading.textContent='In your message';
      list.append(heading);
    }
    let n=0;
    for(const [at,label] of saved){
      const row=document.createElement('div');
      const item=document.createElement('span');
      const remove=document.createElement('button');
      item.textContent=(++n)+'. '+label;
      remove.textContent='Remove';
      remove.type='button';
      remove.setAttribute('aria-label','Remove time '+n);
      remove.addEventListener('click',()=>{
        const picked=proposeTime(day.value,time.value,zone.value);
        if(picked.ok&&picked.at===at)day.value='';
        saved.delete(at);sync();
        if(!area.querySelector('details')!.open)area.querySelector('summary')!.focus();
        else day.focus();
      });
      row.append(item,remove); list.append(row);
    }
    text.value=Array.from(saved.values(),(value,i)=>(i+1)+'. '+value).join('\n');
    text.dispatchEvent(new Event('input',{bubbles:true}));
    check();
  }
  area.addEventListener('input',check);
  add.addEventListener('click',()=>{
    const t=check();
    if(!t.ok||saved.size===2||saved.has(t.at))return;
    saved.set(t.at,t.message);sync();
    list.focus();
  });
  function refresh(){
    for(const at of saved.keys())if(at<=Date.now())saved.delete(at);
    sync();
  }
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()});
  check();
  manual.hidden=true;
  chooser.hidden=false;
  function showCall(){
   if(location.hash!=='#call-options')return;
   area.querySelector('details')!.open=true;
   area.querySelector('summary')!.focus({preventScroll:true});
   area.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',showCall);
  // Reusing the same fragment doesn't fire hashchange if the visitor folded the panel.
  document.querySelectorAll<HTMLAnchorElement>('a[href="#call-options"]').forEach(link=>{
    link.addEventListener('click',event=>{
      if(location.hash!=='#call-options'||event.defaultPrevented||event.metaKey||event.ctrlKey||
         event.altKey||event.shiftKey||event.button!==0)return;
      event.preventDefault();
      showCall();
    });
  });
  showCall();
}
