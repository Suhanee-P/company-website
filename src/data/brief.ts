export const categories:Record<string,{label:string,details:string,proof:string,questions:string[]}> = {
 '630231':{label:'Cotton bed linen',details:'Weave, thread count, finished sizes and tolerances',proof:'Wash shrinkage, seam strength and fibre evidence',questions:['Confirm sizes after washing and acceptable shrinkage.','Ask who approves the fabric swatch, finished piece and pack.','Check replenishment by size before reserving production.']},
 '630260':{label:'Terry towels',details:'Finished GSM, dimensions, pile, border and shade',proof:'Absorbency, wash loss and colourfastness',questions:['Agree on weight tolerance after conditioning.','Confirm laundering conditions and acceptable shade variation.','Clarify whether the order minimum applies per colour or set.']},
 '630291':{label:'Other kitchen or bath linen',details:'Construction, dimensions, fabric weight and finish',proof:'Absorbency, lint and colour transfer after washing',questions:['Check whether the buyer requires a set or single pieces.','Agree on labels, hanging loops and pack quantities.','Request the buyer’s wash test and approval process.']},
 'paper':{label:'Folded paper towels',details:'Fold type, open and folded sizes, plies, sheet weight and dispenser fit',proof:'Fit test, material declaration and evidence for any product claims',questions:['Which dispenser and sheet size should the pack fit?','Confirm packs per carton, cartons per pallet and loaded height.','Who buys the trial pallet and handles returns?']},
 'engineering':{label:'Engineering components',details:'Part revision, material grade, tolerances and finish',proof:'Material traceability and inspection records',questions:['Confirm revision control and who owns tooling.','Agree on first article inspection and critical dimensions.','Check batch traceability and change approval.']},
 'other':{label:'Other product',details:'Material, size, finish and intended use',proof:'Test methods and supporting documents',questions:['Ask which specifications are mandatory.','Agree on the sample approval sequence.','Confirm packaging and delivery expectations.']}
};
export const fields=[
 ['product','Product description'],['market','Target market'],['spec','Specification'],['quantity','Minimum or target order'],['lead','Lead time or required date'],['evidence','Available or required evidence'],['pack','Packaging and labelling']
] as const;
export type Brief=Record<typeof fields[number][0],string>;
export function makeBrief(category:string,source:boolean,data:Brief){
 const info=categories[category];
 const missing=fields.filter(([id])=>!data[id].trim()).map(([,label])=>label);
 const title=(source?'Supplier search in India':'European buyer search')+' — '+info.label;
 const text=[title,'',...fields.map(([key,label])=>label+' — '+(data[key].trim()||'To confirm')),'','Questions for the first conversation',...info.questions.map(q=>'• '+q)].join('\n');
 return {text,title,missing};
}
