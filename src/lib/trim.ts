// A small, exact 1-D cutting stock model with fixed-size repeat blocks.
// Distances in mm. Do all area arithmetic in integer mm² until presentation.
export const jobNames = ['A','B','C'] as const;
export const exampleTrim = {
  reel:'1800', edge:'15', cutoff:'1000', lanes:'4', mix:'2', block:'100',
  widthA:'740', qtyA:'1800', widthB:'505', qtyB:'2400', widthC:'430', qtyC:'1800'
};
export type TrimFields = typeof exampleTrim;
export const emptyTrim:TrimFields = {
  reel:'', edge:'', cutoff:'', lanes:'4', mix:'2', block:'1',
  widthA:'', qtyA:'', widthB:'', qtyB:'', widthC:'', qtyC:''
};
export interface TrimJob { name:typeof jobNames[number]; width:number; qty:number; }
interface Specs {reel:number;edge:number;cutoff:number;lanes:number;mix:number;block:number;jobs:TrimJob[]}
interface Layout {counts:number[]; used:number; repeats:number}
interface Plan {patterns:Layout[]; repeats:number; gross:number; trim:number}
export interface TrimResult {specs:Specs; usable:number; net:number; separate:Plan; together:Plan; difference:number}
type Failure = {error:string;field:keyof TrimFields};
const whole=(v:string)=>typeof v==='string'&&/^\d{1,6}$/.test(v.trim())?Number(v):-1;
export function solveTrim(v:TrimFields):TrimResult|Failure {
  const reel=whole(v.reel),edge=whole(v.edge),cutoff=whole(v.cutoff),lanes=whole(v.lanes),mix=whole(v.mix),block=whole(v.block);
  if(reel<1||reel>10000)return {field:'reel',error:'Enter the full reel width from 1 to 10,000 mm.'};
  const usable=reel-2*edge;
  if(edge<0||usable<=0)return {field:'edge',error:'Allow for each edge in whole mm. The two edges must leave some room for blanks.'};
  if(cutoff<1||cutoff>10000)return {field:'cutoff',error:'Enter a common cut length from 1 to 10,000 mm.'};
  if(lanes<1||lanes>6)return {field:'lanes',error:'Select a maximum of 1 to 6 lanes.'};
  if(mix<1||mix>3)return {field:'mix',error:'Select 1 to 3 jobs per layout.'};
  if(block<1||block>1000)return {field:'block',error:'Enter 1 to 1,000 repeats per block.'};
  const jobs:TrimJob[]=[];
  for(const name of jobNames){
    const w='width'+name as keyof TrimFields,q='qty'+name as keyof TrimFields;
    if(name==='C'&&v[w]===''&&v[q]==='') continue;
    const width=whole(v[w]),qty=whole(v[q]);
    if(width<1||width>usable)return {field:w,error:'Job '+name+' needs a width from 1 to '+usable+' mm after leaving room at both edges.'};
    if(qty<1||qty>60000)return {field:q,error:'Enter 1 to 60,000 whole blanks for job '+name+'.'};
    if(qty%block!==0)return {field:'block',error:'Job '+name+' has '+qty+' blanks. Choose a block size that divides all quantities exactly.'};
    if(qty/block>60)return {field:'block',error:'Job '+name+' needs more than 60 blocks on one lane. Increase the block size to a divisor of every quantity or split the order.'};
    jobs.push({name,width,qty});
  }
  const specs={reel,edge,cutoff,lanes,mix,block,jobs};
  const net=jobs.reduce((sum,j)=>sum+j.width*j.qty,0)*cutoff;
  const finish=(patterns:Layout[]):Plan=>{
    const repeats=patterns.reduce((sum,p)=>sum+p.repeats,0);
    const gross=repeats*reel*cutoff;
    return {patterns,repeats,gross,trim:gross-net};
  };
  // Separate-job benchmark uses full layouts first and a shorter last layout.
  const solo:Layout[]=[];
  for(const j of jobs){
    const fit=Math.min(lanes,Math.floor(usable/j.width)), units=j.qty/block;
    const add=(n:number,b:number)=>{
      if(n&&b)solo.push({counts:jobs.map(t=>t===j?n:0),used:n*j.width,repeats:b*block});
    };
    add(fit,Math.floor(units/fit));
    add(units%fit,1);
  }
  const separate=finish(solo);
  const together=mix===1||lanes===1?separate:finish(combine(specs,usable));
  return {specs,usable,net,separate,together,difference:separate.gross-together.gross};
}

function combine({jobs,lanes,mix,block}:Specs,usable:number):Layout[]{
  const [na,nb,nc=0]=jobs.map(j=>j.qty/block);
  const stepB=na+1,stepC=stepB*(nb+1),size=stepC*(nc+1);
  const options:{a:number;b:number;c:number;used:number;delta:number;cost:number}[]=[];
  // At most 83 nonempty vectors. Never rotate, overrun or introduce a new job.
  for(let a=0;a<=Math.min(na,lanes);a++){
    for(let b=0;b<=Math.min(nb,lanes-a);b++){
      for(let c=0;c<=Math.min(nc,lanes-a-b);c++){
        const kinds=Number(a>0)+Number(b>0)+Number(c>0);
        if(!kinds||kinds>mix)continue;
        const used=a*jobs[0].width+b*jobs[1].width+c*(jobs[2]?.width??0);
        if(used<=usable)options.push({a,b,c,used,delta:a+b*stepB+c*stepC,cost:256+Number(kinds>1)});
      }
    }
  }
  // The primary objective is fewest blocks, then fewest mixed blocks.
  // At most 3 × 60 blocks can be needed, so the lower 8 bits suffice for ties.
  // All subproblems are feasible via the one-lane patterns.
  options.sort((x,y)=>y.used-x.used||y.a-x.a||y.b-x.b);
  const best=new Uint16Array(size), choice=new Uint8Array(size);
  // Positive steps allow each pattern to be reused. Visit only states that
  // can contain this pattern and scan contiguous rows for slow devices.
  best.fill(65535,1);
  for(let t=0;t<options.length;t++){
    const p=options[t];
    for(let k=p.c;k<=nc;k++)for(let j=p.b;j<=nb;j++){
      const start=k*stepC+j*stepB;
      for(let h=start+p.a;h<=start+na;h++){
        const value=best[h-p.delta]+p.cost;
        if(value<best[h]){best[h]=value;choice[h]=t}
      }
    }
  }
  const copies=new Uint16Array(options.length);
  for(let h=size-1;h>0;){
    const t=choice[h];
    copies[t]++;
    h-=options[t].delta;
  }
  return options.flatMap((p,t)=>copies[t]?[{counts:[p.a,p.b,p.c].slice(0,jobs.length),used:p.used,repeats:copies[t]*block}]:[]);
}

const format=(max:number)=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:max});
const areaFormat=format(6),countFormat=format(0);
export const area=(n:number)=>areaFormat.format(n/1000000)+' m²';
export const number=(n:number)=>countFormat.format(n);
export const share=(p:Plan)=>p.trim===0?'0%':p.trim*2000<p.gross?'<0.1%':p.trim*2000>p.gross*1999?'>99.9%':(100*p.trim/p.gross).toFixed(1)+'%';
export const patternName=(p:Layout,s:Specs)=>p.counts.map((n,i)=>n?n+' × '+s.jobs[i].name+' ('+s.jobs[i].width+' mm)':'').filter(Boolean).join(' + ');
export const trimCaution='Review board grade, flute direction, knife spacing, scores, trim limits, stacking and changeover losses with your planner. This comparison cannot control a machine.';
export function trimText(r:TrimResult,source:string){
  const {specs:s}=r;
  const detail=(p:Plan)=>[
    number(p.repeats)+' repeats · '+area(p.gross)+' gross · '+area(p.trim)+' unused ('+share(p)+')',
    ...p.patterns.map(layout=>number(layout.repeats)+' repeats of '+patternName(layout,s)+' · '+(s.reel-layout.used)+' mm unused across the reel')
  ];
  return [
    'Aresyn Technologies · Corrugated board trim comparison', source,'',
    'Reel '+s.reel+' mm · minimum per edge '+s.edge+' mm · common cut length '+s.cutoff+' mm',
    s.lanes+' lanes maximum · '+s.mix+' jobs maximum per layout · '+s.block+' repeats per block',
    ...s.jobs.map(job=>job.name+' · '+job.width+' mm × '+s.cutoff+' mm · '+number(job.qty)+' blanks'),
    'Required board area '+area(r.net),'','Separate jobs',...detail(r.separate),'',
    'Best fit under the selected limits',...detail(r.together),'',
    'Difference in gross board area '+area(r.difference),
    'Unused area includes both edges and all unfilled width. Same grade, flute and length. No gap between adjacent blanks, rotation or excess blanks.',
    'Fewest repeat blocks, then fewest mixed blocks. Setup counts and production costs are outside this model.',
    trimCaution, 'https://aresyntechnologies.com/tools/trim-planner'
  ].join('\n');
}
