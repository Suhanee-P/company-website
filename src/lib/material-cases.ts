import {asCsv} from './files.ts';
import {columns,materialExamples,type MaterialInput} from './materials.ts';
import {stockCase,type MaterialSample} from '../data/stockCases.ts';

export type MaterialMode=MaterialSample|'own';
export function originalStockCase(mode:MaterialMode,input:MaterialInput){
  const sample=stockCase(mode);
  if(!sample)return false;
  const source=materialExamples[sample.id];
  return source.opening===input.opening&&source.count===input.count&&source.sheet===input.sheet&&source.erp===input.erp;
}

// These are the four original fixtures, never a copy of the editable drafts.
// CSV text fields keep the usual formula protection. Only the known numeric
// columns of the ledger fixture may contain signed numbers.
export function stockFile(mode:MaterialMode,side:'sheet'|'erp'){
  const sample=stockCase(mode);
  if(mode==='own'&&side==='sheet'){
    return {name:'aresyn-blank-movements.csv',content:asCsv([columns.split(',')])};
  }
  if(!sample||(side!=='sheet'&&side!=='erp'))return null;
  const ledger=sample.id==='ledger'&&side==='erp';
  const rows=materialExamples[sample.id][side].split('\n').map((line,i)=>
    line.split(',').map((value,j)=>ledger&&i>0&&j>=2&&j<=4?Number(value):value)
  );
  return {name:'aresyn-'+sample.fragment.slice(1)+'-'+side+'.csv',content:asCsv(rows)};
}
