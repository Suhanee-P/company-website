// Fictional, price-free inputs. This is a review after text recognition.
// A simulated receipt transcription supplies the evidence, never an actual photograph.
import {transaction} from './model.mjs';
const line=(code,units=1)=>({code,units});
const pair=()=>[line('NB-A5'),line('PN-07')];
const paper=(ticket,till,day,time,lines=pair())=>({shop:'S-14',ticket,till,day:'2026-05-'+day,time,lines});
const event=(s,id,channel,lines=s.lines)=>({shop:s.shop,ticket:s.ticket,till:s.till,day:s.day,event:'E-'+id,channel,lines});
const a=paper('0432','02','16','10:41');
const b=paper('0418','02','16','09:28');
const c=paper('0514','03','18','13:02',[line('NB-A5'),line('PN-??')]);
const d=paper('0432','03','16','11:20');
const e=paper('0418','02','21','09:50');
const f=paper('0420','01','19','17:18',[line('NB-A5',2),line('FL-12')]);
export const changedReading=event(a,'108','chat',[line('NB-A5'),line('PN-01')]);
export const clearerCopy={...c,lines:pair()};
export const firstKey=transaction(a),blurredKey=transaction(c);
export function example(){
 const retry=event(b,'102','web');
 return {sources:[a,b,c,d,e,f],events:[
   event(a,'101','web',[line('NB-A5'),line('PN-0?')]),
   retry, {...retry},event(b,'103','chat'),
   event(c,'104','web',pair()),event(c,'105','chat',[line('NB-A5'),line('PN-01')]),
   event(d,'106','web'),event(e,'107','web'),event(f,'109','chat')
 ],reviews:new Map(),log:[]};
}
