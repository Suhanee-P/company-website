import {review} from './model.mjs';
import {products,revised,sample} from './sample.mjs';

const get=id=>document.getElementById(id);
const put=(id,value)=>{get(id).textContent=value};
const text=(tag,value)=>{
  const child=document.createElement(tag);
  child.textContent=value;
  return child;
};
const before=review(sample());
let selected='01';
let corrections=[];
let report=before;
const list=document.querySelector('.switch');
const controls=products.map(p=>{
  const button=document.createElement('button');
  button.type='button';
  button.append(text('strong',p.title),text('span',''));
  button.addEventListener('click',()=>{
    selected=p.code;
    render();
    put('outcome',p.title+'. '+get('explain').textContent);
  });
  list.append(button);
  return button;
});
const statuses={ok:'Matches',different:'Wrong target',missing:'ID missing'};
const locate=(report,code)=>report.rows.find(row=>row.from==='light-'+code);
const held=row=>row.checks.some(c=>c.status!=='ok');

function draw(id,label,product){
  const image=get(id);
  image.setAttribute('aria-label',product.colour+' '+product.title.toLowerCase());
  image.dataset.art=product.art;
  image.querySelector('use').setAttribute('href','#'+product.art);
  put(label,product.title);
}
function detail(check){
  const block=document.createElement('div');
  block.toggleAttribute('data-check',check.status!=='ok');
  block.append(
    text('strong',check.field==='photo'?'Picture':'Care guide'),
    text('code',check.sourcePath+' = '+check.sourceId),
    text('span','Expected ID  ·  '+check.expected),
    text('code',check.targetPath+' = '+check.observed)
  );
  return block;
}
function render(){
  const fixture=revised(corrections);
  report=review(fixture);
  const left=report.held;
  put('count',left?left+' '+(left===1?'link':'links')+' to review':'All six links match');
  put('progress',(report.checked-left)+' of '+report.checked+' match');
  get('meter').replaceChildren(...Array.from({length:report.checked},(_,index)=>{
    const bar=document.createElement('i');
    if(index>=report.checked-left)bar.className='flag';
    return bar;
  }));
  products.forEach((p,i)=>{
    const row=locate(report,p.code);
    const flag=held(row);
    const button=controls[i];
    button.setAttribute('aria-pressed',String(selected===p.code));
    const badge=button.lastElementChild;
    badge.textContent=flag?'Review':corrections.includes(p.code)?'Rechecked':'Matches';
    badge.toggleAttribute('data-check',flag);
  });
  const product=products.find(p=>p.code===selected);
  const row=locate(report,selected);
  const [photo,care]=row.checks;
  const trial=corrections.includes(selected);
  draw('original','expected',product);
  draw('moved','observed',products.find(p=>'image-'+p.code===photo.observed));
  const guideName=id=>fixture.destination.find(row=>row._id===id&&row._type==='guide')?.title;
  put('expected-guide',guideName(care.expected));
  put('observed-guide',guideName(care.observed)||'Guide missing');
  get('observed-guide').toggleAttribute('data-check',care.status!=='ok');
  put('record','Product '+selected+'  /  '+(trial?'Second export':'First export'));
  put('chosen',product.title);
  const photoChanged=photo.status==='different';
  const guideAbsent=care.status==='missing';
  const message=photoChanged?
    'The desk light page shows a pendant. The image exists, so a check for broken links alone would miss the mix-up.':
    guideAbsent?'The pendant has the right picture. Its care guide still points to an old ID that is missing from the new catalogue.':
    trial?'Both links now match the approved IDs. An editor can check the page before publication.':
    'Both links match. The desk and wall lights share a care guide by design. Each still has its own picture.';
  put('explain',message);
  for(const check of row.checks){
    put(check.field,statuses[check.status]||'Review');
    get(check.field).toggleAttribute('data-check',check.status!=='ok');
  }
  const button=get('retry');
  button.hidden=!held(locate(before,selected));
  button.textContent=trial?'Restore first export':photoChanged?'Try the corrected picture':'Try the corrected guide';
  get('comparison').replaceChildren(...row.checks.map(detail));
  put('tip',left?'Try a second export for one item at a time. No website is changed.':
    'All six references match in this sample. An editor still needs to review the content.');
}
get('retry').addEventListener('click',()=>{
  corrections=corrections.includes(selected)?corrections.filter(c=>c!==selected):[...corrections,selected];
  render();
  put('outcome',get('chosen').textContent+'. '+get('explain').textContent);
});
get('reset').addEventListener('click',()=>{
  selected='01';
  corrections=[];
  document.querySelector('details').open=false;
  render();
  controls[0].focus();
  put('outcome','First export restored. Two links to review.');
});
get('save').addEventListener('click',()=>{
  const findings={example:'Fictional catalogue, single locale. No changes made to any website.',
    scope:'Two references for each of three lights. ID comparisons only.',
    productsUsingSecondExport:[...corrections].sort(),first:before,current:report};
  const url=URL.createObjectURL(new Blob([JSON.stringify(findings,null,2)+'\n'],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='Aresyn-catalogue-check.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
});
render();
get('demo').hidden=false;
