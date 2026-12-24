import {test} from 'node:test';
import assert from 'node:assert/strict';
import {example,cm,dimension,evaluate,approvalQuestion,sheetRows,percent,status} from '../src/lib/sheet.ts';
import {asCsv} from '../src/lib/files.ts';

test('sheet measurements use inclusive limits, before and after are independent',()=>{
 const r=evaluate(example);
 assert.equal(r.width.percent,-3);
 assert.equal(r.length.percent,-2);
 assert.deepEqual(r.fits,{before:false,after:true});
 assert.equal(r.width.offsets.before,400);
 assert.equal(r.length.offsets.before,300);
 assert.match(r.permission,/Confirm when/);
 assert.match(approvalQuestion(r),/before or after/);
 const before=evaluate({...example,basis:'before'}), after=evaluate({...example,basis:'after'});
 assert.match(before.permission,/Recheck/);
 assert.match(after.permission,/in range/);
 const a={target:'100.23',tolerance:'0.10',before:'100.13',after:'100.33'};
 assert.deepEqual(dimension(a).offsets,{before:0,after:0});
 assert.equal(dimension({...a,before:'100.12'}).offsets.before,-1);
 assert.equal(status(-1),'0.01 cm below range');
 assert.match(percent(0.002),/gain/);
});
test('width estimate uses the retention ratio, with total side allowances added once',()=>{
 const r=evaluate(example);
 assert.deepEqual(r.layouts.before,{required:24400,balance:700});
 assert.deepEqual(r.layouts.after,{required:25143,balance:-43});
 const growth={target:'120',tolerance:'0',before:'100',after:'120'};
 assert.deepEqual(evaluate({...example,width:growth,usable:'100',allowance:'0'}).layouts.after,{required:10000,balance:0});
 assert.equal(evaluate({...example,allowance:''}).layouts.after,null);
 assert.equal(evaluate({...example,usable:'0'}).layouts.before,null);
 assert.equal(evaluate({...example,width:{...growth,target:'9999.99',before:'9999.99',after:'0.01'},allowance:'0'}).layouts.after.required,999999**2);
});
test('sheet dimensions reject missing, non-decimal, excessively precise and invalid values',()=>{
 for(const bad of ['', ' ', '-1','1e-2','NaN','1.2.3','1..2','1.334','+42','10000','0','Infinity','0.00'])assert.equal(cm(bad),null);
 assert.equal(cm(',02'),2);
 assert.equal(cm('0',true),0);
 assert.equal(cm(' 102,76 '),10276);
 assert.equal(dimension({...example.width,tolerance:'240'}),null);
 assert.equal(evaluate({...example,length:{...example.length,after:'0'}}),null);
});
test('records export units, orientation, formula-safe notes and open questions',()=>{
 const input={...example,reference:'=HYPERLINK("x")',cycle:'',usable:''};
 const csv=asCsv(sheetRows(input,evaluate(input)));
 assert.ok(csv.includes("'=HYPERLINK"));
 assert.ok(csv.includes('Confirm test cycle'));
 assert.ok(csv.includes('estimate omitted'));
 assert.ok(csv.includes('240 × 250 cm'));
 assert.ok(csv.includes('"-3"'));
});
