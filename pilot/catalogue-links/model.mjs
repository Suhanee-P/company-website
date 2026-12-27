// A comparison of one published-language extract on each side.
// The supplied mapping is authoritative only after checking both indexes.
const fields=[
  {name:'photo',path:'hero.asset',kind:'Asset',fromType:'photo',toType:'sanity.imageAsset'},
  {name:'care',path:'instructions',kind:'Entry',fromType:'guide',toType:'guide'}
];

const text=v=>typeof v==='string' && v.length>0 && v.trim()===v;
const type=row=>row?.sys?.type==='Asset'?'photo':
  row?.sys?.type==='Entry'?row.sys.contentType?.sys?.id:null;

function index(rows,id,label){
  const out=new Map();
  for(const row of rows){
    const key=id(row);
    if(!text(key)||out.has(key))throw Error('Missing or ambiguous '+label+' ID.');
    out.set(key,row);
  }
  return out;
}
function crosswalk(mapping,source,destination){
  const mapped=new Map(),taken=new Set();
  for(const pair of mapping){
    if(!Array.isArray(pair)||pair.length!==2)throw Error('Expected two IDs per mapping.');
    const [a,b]=pair;
    if(!text(a)||!text(b)||!source.has(a)||mapped.has(a)||taken.has(b))
      throw Error('Missing or ambiguous ID mapping.');
    mapped.set(a,b);
    taken.add(b);
  }
  // This small example expects equal, unique inventories. Describing one
  // unknown or omitted document as a successful migration would be unsafe.
  if(mapped.size!==source.size||destination.size!==source.size||[...taken].some(k=>!destination.has(k)))
    throw Error('Reconcile the record inventory before checking individual links.');
  return mapped;
}

export function review({source,destination,mapping,locale}){
  if(!text(locale)||!Array.isArray(source)||!source.length||!Array.isArray(destination)||!Array.isArray(mapping))
    throw Error('Select one locale, two inventories and an ID mapping.');
  const before=index(source,r=>r?.sys?.id,'source');
  const after=index(destination,r=>r?._id,'destination');
  const map=crosswalk(mapping,before,after);
  const entries=source.filter(row=>type(row)==='product');
  if(!entries.length||entries.length!==destination.filter(r=>r._type==='product').length)
    throw Error('Reconcile the product count first.');
  const rows=entries.map(row=>{
    const from=row.sys.id;
    const target=after.get(map.get(from));
    if(target._type!=='product'||target.language!==locale)throw Error('Check product mapping and language for '+from+'.');
    const checks=fields.map(field=>{
      const asset=field.kind==='Asset';
      const oldLink=row.fields?.[field.name]?.[locale]?.sys;
      const sourceId=oldLink?.id;
      const expected=map.get(sourceId);
      const newLink=asset?target.hero?.asset:target.instructions;
      const observed=newLink?._ref;
      const linked=after.get(observed);
      const status=()=>{
        if(oldLink?.type!=='Link'||oldLink.linkType!==field.kind||!text(sourceId)||type(before.get(sourceId))!==field.fromType)
          return 'source';
        const intended=after.get(expected);
        if(intended?._type!==field.toType||(!asset&&intended.language!==locale))return 'mapping';
        if(!text(observed))return 'empty';
        if(newLink._type!=='reference'||(asset&&target.hero?._type!=='image'))return 'structure';
        if(!linked)return 'missing';
        if(linked._type!==field.toType)return 'type';
        if(!asset&&linked.language!==locale)return 'language';
        if(observed!==expected)return 'different';
        if(newLink._weak===true)return 'weak';
        return 'ok';
      };
      return {
        field:field.name,sourcePath:'fields.'+field.name+'.'+locale+'.sys.id',
        targetPath:field.path+'._ref',sourceId:sourceId??null,expected:expected??null,
        observed:observed??null,status:status()
      };
    });
    return {from,to:target._id,checks};
  });
  const checks=rows.flatMap(r=>r.checks);
  const held=checks.filter(r=>r.status!=='ok').length;
  return {
    locale,sourceRecords:before.size,targetRecords:after.size,products:rows.length,
    checked:checks.length,held,affectedProducts:rows.filter(r=>r.checks.some(c=>c.status!=='ok')).length,rows
  };
}
