// This model is a single fictional store and one order. Quantities are absolute piece counts.
// A source revision describes an approved snapshot. The receiving system owns the release.
export type OrderSnapshot={order:string;revision:number;pieces:number};
export type Event={id:string;snapshot:OrderSnapshot};
export type Decision='review'|'accepted'|'repeat'|'older'|'conflict'|'gap'|'wrongOrder'|'invalid'|'waiting';
export type Report={decision:Decision;detail:string};
export type Model={saved:OrderSnapshot;pending:Event|null;seen:Map<string,Event>;writes:number;received:number;report:Report};
const describe=(decision:Decision,detail:string):Report=>({decision,detail});
const begin={order:'SO-1042',revision:1,pieces:96};
const snapshot=(revision:number,pieces:number):OrderSnapshot=>({...begin,revision,pieces});
export const messages={
 update:{id:'S-204',snapshot:snapshot(2,112)},
 earlier:{id:'S-191',snapshot:snapshot(1,96)},
 conflict:{id:'S-205',snapshot:snapshot(2,120)},
 later:{id:'S-224',snapshot:snapshot(4,126)}
} satisfies Record<string,Event>;
export const newOrder=():Model=>({
 saved:{...begin},pending:null,seen:new Map(),writes:0,received:0,
 report:describe('waiting','The shop has approved a change from 96 to 112 pieces. The ERP still holds 96.')
});
export function decide(model:Model,event:Event):Report{
 const source=event.snapshot,stored=model.saved;
 if(!event.id.trim()||![source.pieces,source.revision].every(n=>Number.isSafeInteger(n)&&n>0))
  return describe('invalid','An update needs a message ID, a revision and a positive whole number of pieces.');
 if(source.order!==stored.order)return describe('wrongOrder','The order number is different. Check the source record.');
 const known=model.pending?.id===event.id?model.pending:model.seen.get(event.id);
 if(known&&(known.snapshot.revision!==source.revision||known.snapshot.pieces!==source.pieces))
  return describe('conflict','The message ID was reused with different details. Ask the shop to confirm the current order.');
 if(source.revision<stored.revision)return describe('older','An earlier revision arrived late. It cannot overwrite the newer order.');
 const same=source.revision===stored.revision?stored:model.pending?.snapshot.revision===source.revision?model.pending.snapshot:null;
 if(same&&same.pieces!==source.pieces)
  return describe('conflict','The same revision has two quantities. Hold the new message and confirm the correct quantity with the shop.');
 if(same)return describe('repeat',same===model.pending?.snapshot?'The same update is already waiting for review. It needs only one decision.':'This order and revision already match. The ERP stays at '+stored.pieces+' pieces.');
 if(source.revision>stored.revision+1)return describe('gap','A revision is missing. Check the order history before applying a later update.');
 return describe('review','Check the change from '+stored.pieces+' to '+source.pieces+' pieces. Approval replaces the quantity on this order.');
}
export function receive(model:Model,event:Event):Model{
 const report=decide(model,event);
 // A contradictory version clears the draft. This example restarts from the verified source.
 const pending=report.decision==='review'?{id:event.id,snapshot:{...event.snapshot}}:report.decision==='conflict'?null:model.pending;
 return {...model,pending,received:model.received+1,report};
}
export function approve(model:Model):Model{
 if(!model.pending)return model;
 const accepted=model.pending;
 const check=decide({...model,pending:null},accepted);
 if(check.decision!=='review')return {...model,pending:null,report:check};
 return {...model,pending:null,saved:{...accepted.snapshot},writes:model.writes+1,
  seen:new Map(model.seen).set(accepted.id,accepted),
  report:describe('accepted','The ERP now shows '+accepted.snapshot.pieces+' pieces on the original order. Try sending the same change again.')};
}
export type Tryout='repeat'|'earlier'|'conflict'|'later';
export function runTryout(action:Tryout){
 const start=newOrder(),queued=receive(start,messages.update),saved=approve(queued);
 const incoming=messages[action==='repeat'?'update':action];
 const final=receive(saved,incoming);
 return {start,queued,saved,incoming,final};
}
export function testNote(action:Tryout){
 const {start,queued,saved,incoming,final}=runTryout(action);
 const line=(row:OrderSnapshot)=>row.order+' · revision '+row.revision+' · '+row.pieces+' pieces';
 return [
  'Aresyn Technologies · Fictional integration test',
  'The source sends total pieces. This example requires consecutive revisions.',
  'Start with '+line(start.saved)+'.',
  'Review '+line(queued.pending!.snapshot)+' and approve it once.',
  'Confirm the same order shows '+saved.saved.pieces+' pieces.',
  'Now deliver '+incoming.id+' for '+line(incoming.snapshot)+'.',
  'Expected result — '+final.report.detail,
  'Verify '+final.writes+' ERP write in total and a final quantity of '+final.saved.pieces+' pieces.',
  'Agree how the real systems identify changes, backfill missing records and resolve exceptions.',
  'https://aresyntechnologies.com/services/erp-api-integration#replay',''
 ].join('\n');
}
