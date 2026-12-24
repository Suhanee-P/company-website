/** A measurement comparison for one flat sheet. Lengths use hundredths of a cm internally. */
export const fields = ['target','tolerance','before','after'] as const;
export type Axis = Record<(typeof fields)[number], string>;
export type Basis = 'unknown' | 'before' | 'after';
export type Sample = {
  width: Axis;
  length: Axis;
  basis: Basis;
  usable: string;
  allowance: string;
  reference: string;
  cycle: string;
};

export const example: Sample = {
  width: {target:'240', tolerance:'2', before:'246', after:'238.62'},
  length: {target:'250', tolerance:'2', before:'255', after:'249.9'},
  basis:'unknown', usable:'251', allowance:'4',
  reference:'Example A', cycle:'Illustration only · three wash and dry cycles'
};

export function cm(raw:string, allowZero=false): number | null {
  const normal = raw.trim().replace(',', '.');
  if (!/^(?:\d{1,4}(?:\.\d{0,2})?|\.\d{1,2})$/.test(normal)) return null;
  const units = Math.round(Number(normal)*100);
  return units>0 || allowZero ? units : null;
}
export function dimension(a:Axis) {
  const before=cm(a.before), after=cm(a.after), target=cm(a.target), tolerance=cm(a.tolerance,true);
  if (before===null || after===null || target===null || tolerance===null || tolerance>=target) return null;
  const low=target-tolerance, high=target+tolerance;
  const distance=(value:number)=>value<low?value-low:value>high?value-high:0;
  return {
    before, after, target, tolerance, low, high, delta:after-before,
    percent:100*(after-before)/before,
    offsets:{before:distance(before), after:distance(after)}
  };
}
export type Measurement = NonNullable<ReturnType<typeof dimension>>;
export const unit = (value:number) => String(value/100);
export const percent = (value:number) => {
  if (value===0) return '0%';
  if (Math.abs(value)<0.005) return value>0?'gain under 0.005%':'loss under 0.005%';
  return (value>0?'+':'')+Number(value.toFixed(2))+'%';
};
export function status(offset:number) {
  if (!offset) return 'Within range';
  return unit(Math.abs(offset))+' cm '+(offset>0?'above':'below')+' range';
}
export function evaluate(sample:Sample) {
  const width=dimension(sample.width), length=dimension(sample.length);
  if (!width || !length) return null;
  const basis=sample.basis;
  const fits=(b:'before'|'after')=>width.offsets[b]===0 && length.offsets[b]===0;
  const permission=basis==='unknown'?'Confirm when to measure':fits(basis)?'Both dimensions are in range':'Recheck the dimensions';
  const usable=cm(sample.usable), allowance=cm(sample.allowance,true);
  const layout = (b:'before'|'after')=>{
    if(usable===null || allowance===null) return null;
    // When the target is after laundering, infer the pre-wash width using the observed ratio.
    // Round up only at the end so a fractional shortfall cannot appear to fit.
    const required=(b==='before'?width.target:Math.ceil(width.target*width.before/width.after))+allowance;
    return {required, balance:usable-required};
  };
  return {width,length,basis,permission,usable,allowance,
    layouts:{before:layout('before'),after:layout('after')},fits:{before:fits('before'),after:fits('after')}};
}
export type Comparison = NonNullable<ReturnType<typeof evaluate>>;
export function approvalQuestion(result:Comparison) {
  const {width,length,basis}=result;
  const dims=unit(width.target)+' × '+unit(length.target)+' cm';
  const tol=width.tolerance===length.tolerance?'±'+unit(width.tolerance)+' cm on both dimensions':
    '±'+unit(width.tolerance)+' cm on width and ±'+unit(length.tolerance)+' cm on length';
  return [
    basis==='unknown'?'Should the '+dims+' flat sheet be measured before or after washing and drying?':
      'Can you confirm the '+dims+' flat sheet should be measured '+basis+' washing and drying?',
    'Is '+tol+' acceptable?',
    'Must the panel be made in one piece? Please confirm the wash and drying method, cycle count and sample approval process.'
  ].join(' ');
}
export function sheetRows(sample:Sample, result:Comparison):(string|number)[][] {
  const rows:(string|number)[][]=[
    ['Sample reference','Wash and dry details','Target stage','Size comparison only','Notes'],
    [sample.reference,sample.cycle||'Confirm test cycle',result.basis,result.permission,'One specimen. No approval or laboratory certificate.'],
    [],
    ['Axis','Target cm','Tolerance ± cm','Before cm','After cm','Change cm','Change percent','Before vs range','After vs range']
  ];
  for(const axis of ['width','length'] as const){
    const m=result[axis];
    rows.push([axis,m.target/100,m.tolerance/100,m.before/100,m.after/100,m.delta/100,
      Number(m.percent.toFixed(6)),status(m.offsets.before),status(m.offsets.after)]);
  }
  const {usable,allowance,layouts}=result;
  if(usable!==null && allowance!==null){
    rows.push([],['Stage for target','Usable cm','Side allowances total cm','Estimated panel cm','Surplus or shortage cm']);
    for(const phase of ['before','after'] as const){
      const panel=layouts[phase]!;
      rows.push([phase,usable/100,allowance/100,panel.required/100,panel.balance/100]);
    }
    rows.push(['Planning only. Aims for nominal width. Assumes constant shrinkage and width across the roll.']);
  }else rows.push([],['Panel estimate omitted. Confirm usable width and total side allowances.']);
  rows.push([],['Question for the buyer'],[approvalQuestion(result)]);
  return rows;
}
