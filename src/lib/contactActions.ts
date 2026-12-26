// Keep the choices and topics closed on both sides. No arbitrary strings,
// contact URLs or input fields can become part of an application message.
export const choices=['email','whatsapp','copy_address','save_contact','online_form'] as const;
export const topics=['home','software','trade','contact','stock','count','crm','matching','brief','packs','trim','materials',
 'resources','product','hi','gu','ai','integrations','web','mobile','data','cloud','orders',
 'buyers','suppliers','documents'] as const;
export function contactAction(step:unknown,topic:unknown){
 const action=choices.find(k=>k===step);
 const place=topics.find(k=>k===topic);
 if(action==='online_form'&&place!=='contact'&&place!=='gu'&&place!=='hi')return null;
 return action&&place?{step:action,topic:place}:null;
}

export function contactCounter(topic:string,send:typeof fetch){
 const seen=new Set<string>();
 return (step:string,trusted:boolean,visible:boolean,privacy:boolean)=>{
  const action=contactAction(step,topic);
  if(!action||!trusted||!visible||privacy||seen.has(action.step))return;
  seen.add(action.step);
  // No retries. A rejected measurement must never interfere with a link.
  try{
   void send('/talk/choice/'+action.step+'/'+action.topic,{
    method:'POST',mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',
    redirect:'error',keepalive:true,cache:'no-store'
   }).catch(()=>{});
  }catch{}
 };
}
