// Client-side preflight for a single purchase order. The source rows are never sent anywhere.
export const orderSample = [
  'line,sku,quantity,unit,required_by',
  '01,FLAT-WH,24,PCS,2027-03-03',
  '02,BATH-NV,12,CTN,2027-03-03',
  '03,PILLOW-X,10,PCS,2027-03-03',
  '04,FLAT-WH,3,BOX,03/04/2027'
].join('\n');
export const masterSample = [
  'sku,pieces_per_carton',
  'FLAT-WH,6',
  'BATH-NV,8',
  'PILLOW-XL,10'
].join('\n');
export const correctedSample = orderSample
  .replace('PILLOW-X,','PILLOW-XL,')
  .replace('3,BOX,03/04/2027','3,CTN,2027-04-03');

// Fictional acceptance exercise. The two valid lines sharing an item are
// intentional. Identity is the PO line, not the product reference.
export const exercise = [
  'po_line,item_code,qty,uom,requested_date',
  'A01,FLAT-WH,4,CTN,2028-02-29',
  'A02,FLAT-WH,9,EA,2028-02-29',
  'A03,PILLOW-XL,08,CTN,2028-03-02',
  'A04,BATH-NV,3,CASE,2028-03-03',
  'A05,FLAT-WH,2,PCS,2028-03-05',
  'A05,PILLOW-XL,2,PCS,2028-03-05',
  'A07,BATH-nv,3,CTN,2028-03-08',
  'A08,FLAT-WH,0,PCS,2028-03-08',
  'A09,BATH-NV,1.5,CTN,2028-03-08',
  'A10,PILLOW-XL,8,EA,04/05/2028',
  'A11,FLAT-WH,4,PCS,2028-04-31',
  'A12,BATH-NV,3,CTN,2028-05-01'
].join('\n');

const aliases: Record<string, string> = {
  line:'line', po_line:'line', line_number:'line',
  sku:'sku', item_code:'sku', product_code:'sku',
  quantity:'quantity', qty:'quantity', order_quantity:'quantity',
  unit:'unit', uom:'unit', unit_of_measure:'unit',
  required_by:'date', requested_date:'date', delivery_date:'date',
  pieces_per_carton:'pack', units_per_carton:'pack'
};
const header = (s:string) => {
  const key = s.trim().toLowerCase().replace(/[\s-]+/g,'_');
  return Object.hasOwn(aliases,key) ? aliases[key] : '';
};
const cleanCode = (s:string) => /^[A-Za-z0-9][A-Za-z0-9._/-]{0,59}$/.test(s);
const count = (s:string) => /^\d{1,7}$/.test(s) && Number(s)>0;
function calendarDate(s:string) {
  if (!/^(?:19|20)\d\d-\d\d-\d\d$/.test(s)) return false;
  const iso=new Date(s+'T00:00:00Z');
  return Number.isFinite(iso.getTime()) && iso.toISOString().slice(0,10)===s;
}

// Accept standard quoted fields, escaped double quotes and spreadsheet tabs.
// These fields are single-line by design. Reject broken rows instead of guessing.
export function splitRecord(line:string, delimiter:string, location:string):string[] {
  const cells:string[]=[];
  let cell='', mode: 'bare'|'quoted'|'closed'='bare';
  const malformed=()=>new Error(location+' has a misplaced quotation mark. Keep one record per line.');
  for(let i=0;i<line.length;i++){
    const char=line[i];
    if(mode==='quoted'){
      if(char!=='"') cell+=char;
      else if(line[i+1]==='"'){cell+='"';i++;}
      else mode='closed';
    }else if(char===delimiter){
      cells.push(cell.trim());cell='';mode='bare';
    }else if(char==='"'){
      if(cell.trim()||mode==='closed')throw malformed();
      mode='quoted';cell='';
    }else if(mode==='closed'){
      if(char.trim())throw malformed();
    }else cell+=char;
  }
  if(mode==='quoted')throw malformed();
  cells.push(cell.trim());
  return cells;
}
function table(text:string, name:string, keys:string[], limit:number) {
  if(text.length>64000)throw Error(name+' is too long. Use up to 64,000 characters.');
  const lines=text.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
  const first=lines.findIndex(l=>l.trim());
  if(first<0)throw Error('Paste the '+name.toLowerCase()+' including its header.');
  const delim=lines[first].includes('\t')?'\t':',';
  const columns=splitRecord(lines[first],delim,name+' header').map(header);
  if(columns.length!==keys.length||!keys.every(k=>columns.includes(k))) {
    throw Error(name+' needs the exact columns shown in the template. Remove extra columns and keep one header row.');
  }
  const rows:Record<string,string>[]=[];
  for(let i=first+1;i<lines.length;i++){
    if(!lines[i].trim())continue;
    const here=name+' row '+(i+1);
    const cells=splitRecord(lines[i],delim,here);
    if(cells.length!==columns.length)throw Error(here+' needs '+columns.length+' cells. Check for a missing value or an extra separator.');
    if(cells.some(v=>v.length>80))throw Error(here+' has a cell longer than 80 characters.');
    if(rows.length>=limit)throw Error(name+' supports up to '+limit+' records.');
    rows.push(Object.fromEntries(columns.map((key,index)=>[key,cells[index]])));
  }
  if(!rows.length)throw Error(name+' needs at least one data row.');
  return rows;
}

export type Review = {
  line:string; sku:string; quantity:string; unit:string; date:string;
  pieces:number|null; issue:string; pack:number|null;
};
export function reviewOrder(order:string, catalog:string): Review[] {
  const source=table(order,'Order',['line','sku','quantity','unit','date'],250);
  const master=table(catalog,'Product list',['sku','pack'],500);
  const packs=new Map<string,number>();
  for(const [i,r] of master.entries()){
    if(!cleanCode(r.sku)||!count(r.pack))throw Error('Product list, item '+(i+1)+'. Use a valid item code and a positive whole pack size.');
    if(packs.has(r.sku))throw Error('Product list repeats '+r.sku+'. Keep one approved pack size per item.');
    packs.set(r.sku,Number(r.pack));
  }
  const seen=new Set<string>(),duplicates=new Set<string>();
  for(const row of source){
    if(seen.has(row.line))duplicates.add(row.line);
    seen.add(row.line);
  }
  return source.map(({line,sku,quantity,unit,date})=>{
    const issues:string[]=[];
    if(!cleanCode(line))issues.push('Check line ID');
    else if(duplicates.has(line))issues.push('Repeated line ID');
    const pack=packs.get(sku)??null;
    if(!cleanCode(sku)||!pack)issues.push('Confirm item code');
    if(!count(quantity))issues.push('Use a positive whole quantity');
    const cartons=/^(ctn|cartons?)$/i.test(unit);
    if(!cartons&&!/^(pc|pcs|piece|pieces|ea|each)$/i.test(unit))issues.push('Confirm unit');
    if(!calendarDate(date))issues.push('Use a valid YYYY-MM-DD date');
    const pieces=Number(quantity)*(cartons?(pack??0):1);
    return {line,sku,quantity,unit,date,pack:cartons?pack:null,
      pieces:issues.length?null:pieces,issue:issues.join(' · ')};
  });
}

// The largest valid line is below Number.MAX_SAFE_INTEGER, but 250 such
// lines can exceed it. A held line must never silently reduce a displayed total.
export function orderPieces(rows:Review[]):bigint {
  if (!rows.length) throw Error('Check the order first.');
  return rows.reduce((sum, row) => {
    if (row.issue || row.pieces===null || !Number.isSafeInteger(row.pieces) || row.pieces<=0) {
      throw Error('Resolve every flagged row before approval.');
    }
    return sum + BigInt(row.pieces);
  }, BigInt(0));
}

export function orderExport(rows:Review[], approved:boolean){
  if(!rows.length)throw Error('Check the order first.');
  if(approved)orderPieces(rows);
  return [
    ['line','sku','requested_quantity','unit','required_by','carton_size_used','pieces','check'],
    ...rows.map(r=>[r.line,r.sku,r.quantity,r.unit,r.date,r.pack??'',r.pieces??'',
      r.issue || (approved?'Reviewed':'No rule triggered')])
  ];
}
