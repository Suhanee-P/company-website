// Invented fixtures. Each file is a selected slice of a catalogue for one locale.
export const locale='en-GB';
export const products=[
  {code:'01', title:'Desk light', colour:'Terracotta', art:'desk', guide:'surface'},
  {code:'02', title:'Pendant light', colour:'Pine', art:'pendant', guide:'ceiling'},
  {code:'03', title:'Wall light', colour:'Cobalt', art:'wall', guide:'surface'}
];

function link(linkType,id){
  return {[locale]:{sys:{type:'Link',linkType,id}}};
}
function ref(id){
  return {_type:'reference',_ref:id};
}
function original(id,type,label,fields={}){
  return {
    sys:{id,type:type==='photo'?'Asset':'Entry',...(type==='photo'?{}:{contentType:{sys:{id:type}}})},
    fields:{title:{[locale]:label},...fields}
  };
}
export function sample(){
  const source=[],destination=[],mapping=[];
  for(const p of products){
    const {code,title,guide}=p;
    source.push(original('light-'+code,'product',title,{
      photo:link('Asset','art-'+code),care:link('Entry','notes-'+guide)
    }),original('art-'+code,'photo',title+' illustration'));
    destination.push(
      {_id:'product-'+code,_type:'product',language:locale,title,
       hero:{_type:'image',asset:ref('image-'+(code==='01'?'02':code))},
       instructions:code==='02'?{...ref('guide-old'),_weak:true}:ref('guide-'+guide)},
      {_id:'image-'+code,_type:'sanity.imageAsset',label:title+' illustration'}
    );
    mapping.push(['light-'+code,'product-'+code],['art-'+code,'image-'+code]);
  }
  for(const [type,title] of [['surface','Surface finishes'],['ceiling','Pendant care']]){
    source.push(original('notes-'+type,'guide',title));
    destination.push({_id:'guide-'+type,_type:'guide',language:locale,title});
    mapping.push(['notes-'+type,'guide-'+type]);
  }
  return {source,destination,mapping,locale};
}

// Replay an editor's second sample export. Never write into the first one.
export function revised(codes){
  const data=sample();
  for(const p of products){
    if(!codes.includes(p.code))continue;
    const row=data.destination.find(item=>item._id==='product-'+p.code);
    row.hero.asset=ref('image-'+p.code);
    row.instructions=ref('guide-'+p.guide);
  }
  return data;
}
