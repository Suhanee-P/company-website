import {comparePack,units,type Compared} from './casePacks.ts';
import {objectWith,type PublicTool} from './browserTools.ts';

const unitNames=Object.keys(units);
const quantities={
  target:{maximum:999999999,description:'Order quantity in the base unit.'},
  unitsPerPackA:{maximum:999999,description:'Base units in one pack of A.'},
  packsPerCartonA:{maximum:999999,description:'Packs in one carton of A.'},
  unitsPerPackB:{maximum:999999,description:'Base units in one pack of B.'},
  packsPerCartonB:{maximum:999999,description:'Packs in one carton of B.'}
} as const;
const names=Object.keys(quantities);
const integer={type:'string',pattern:'^[0-9]+$'};
const carton={
  type:'object',additionalProperties:false,required:['unitsPerCarton','cartons','total','extra'],
  properties:{unitsPerCarton:integer,cartons:integer,total:integer,extra:integer}
};
const report=(p:Compared['a'])=>({
  unitsPerCarton:String(p.factor),cartons:String(p.cartons),total:String(p.qty),extra:String(p.over)
});

export const compareCartons={
  name:'compare_case_packs',
  description:'Compare two carton configurations for the same product unit. Calculate whole cartons needed and the surplus or shortage when keeping the first carton count. Quantities only. Product fit and loading need separate checks.',
  annotations:{readOnlyHint:true},
  inputSchema:{
    type:'object',additionalProperties:false,required:['unit',...names],
    properties:{
      unit:{type:'string',enum:unitNames,description:'Same base unit for both configurations.'},
      ...Object.fromEntries(Object.entries(quantities).map(([k,v])=>[k,{type:'integer',minimum:1,...v}]))
    }
  },
  outputSchema:{
    type:'object',additionalProperties:false,
    properties:{
      unit:{type:'string',enum:unitNames},target:integer,a:carton,b:carton,
      differenceUsingACartonsForB:{type:'string',pattern:'^-?[0-9]+$',description:'Units relative to target using A’s carton count with B. Negative means short.'},
      error:{type:'string'}
    }
  },
  async execute(input:unknown){
    const error={error:'Use one supported unit and five positive whole numbers. Maximum order 999999999 and maximum pack or carton input 999999.'};
    if(!objectWith(input,['unit',...names])||typeof input.unit!=='string'||!unitNames.includes(input.unit))return error;
    for(const [key,rule] of Object.entries(quantities)){
      const value=input[key];
      if(typeof value!=='number'||!Number.isInteger(value)||value<1||value>rule.maximum)return error;
    }
    const result=comparePack({
      unit:input.unit,target:String(input.target),
      'a-inside':String(input.unitsPerPackA),'a-packs':String(input.packsPerCartonA),'a-perPallet':'',
      'b-inside':String(input.unitsPerPackB),'b-packs':String(input.packsPerCartonB),'b-perPallet':''
    });
    if(!result.ok)return error;
    // Large products can exceed Number.MAX_SAFE_INTEGER. JSON has no BigInt type.
    return {
      unit:result.unit,target:String(result.target),a:report(result.a),b:report(result.b),
      differenceUsingACartonsForB:String(result.gap)
    };
  }
} satisfies PublicTool;
