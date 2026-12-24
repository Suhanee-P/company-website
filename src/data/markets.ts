export const countries: Record<string, string> = { EUN: 'European Union', DEU: 'Germany', NLD: 'Netherlands', DNK: 'Denmark', FIN: 'Finland', ITA: 'Italy', FRA: 'France', ESP: 'Spain', SWE: 'Sweden', BEL: 'Belgium', IRL: 'Ireland' };
export const products: Record<string, string> = {
 '630231': 'Cotton bed linen, excluding printed and knit varieties',
 '630260': 'Cotton terry toilet and kitchen linen',
 '630291': 'Other cotton toilet and kitchen linen',
 '741220': 'Copper alloy pipe and tube fittings',
 '841391': 'Parts for liquid pumps',
 '731815': 'Other iron or steel screws and bolts'
};
export const wits=(iso:string,code:string,year:string)=>'https://wits.worldbank.org/trade/comtrade/en/country/'+iso+'/year/'+year+'/tradeflow/Imports/partner/ALL/product/'+code;
// UN Comtrade via World Bank WITS. Values are reported imports in thousands of current US dollars.
// Reporter, reporting year, HS product, world, India. EU trade omits intra-EU flows.
const raw: [string,string,string,number,number][] = [
 ["EUN","2025","630231",1057447.7,76536.45],
 ["DNK","2025","630231",47847.08,8533.56],
 ["NLD","2025","630231",129103.84,5880.38],
 ["DEU","2025","630231",400884.83,23708.79],
 ["FRA","2025","630231",276560.57,12403.85],
 ["FIN","2025","630231",19869.45,1832.42],
 ["ITA","2025","630231",161290.28,6110.72],
 ["IRL","2025","630231",45390.5,1388.45],
 ["BEL","2025","630231",44868.91,716.46],
 ["ESP","2025","630231",124704.63,7810.79],
 ["SWE","2025","630231",72155.57,4700.77],
 ["EUN","2025","630260",1095401.72,169237.11],
 ["EUN","2025","630291",218050.34,71513.59],
 ["EUN","2025","841391",1929589.46,184086.46],
 ["EUN","2025","741220",789477.24,15866.88],
 ["EUN","2025","731815",2885570.12,195216.61],
 ["DEU","2025","630260",385344.39,47426.06],
 ["FRA","2025","630260",238192.24,44655.33],
 ["DNK","2025","630260",51024.64,15240],
 ["FIN","2025","630260",23344.08,3623.39],
 ["NLD","2025","630260",157097.2,19501.68],
 ["IRL","2025","630260",25796.36,3909.13],
 ["ITA","2025","630260",156108.13,3515.12],
 ["BEL","2025","630260",48053.15,274.43],
 ["SWE","2025","630260",56830.76,10541.05],
 ["ESP","2025","630260",175161.57,13277.36],
 ["DEU","2025","630291",66222.64,16506.12],
 ["FRA","2025","630291",48402.18,11901.48],
 ["DNK","2025","630291",7064.28,3047.35],
 ["FIN","2025","630291",3813.26,1517.51],
 ["NLD","2025","630291",33228.57,9243],
 ["IRL","2025","630291",7539.24,1216.45],
 ["ITA","2025","630291",32618.4,9103.4],
 ["BEL","2025","630291",10620.15,1284.45],
 ["SWE","2025","630291",7587.14,3854.56],
 ["ESP","2025","630291",31687.75,6135.59],
 ["EUN","2024","630231",873232.79,59767.01],
 ["DEU","2024","630231",303412.76,16393.35],
 ["FRA","2024","630231",267750.65,9423.57],
 ["DNK","2024","630231",40198.75,5117.7],
 ["NLD","2024","630231",109100.36,4539.9],
 ["IRL","2024","630231",41503.29,1654.76],
 ["ITA","2024","630231",129357.28,5094.31],
 ["BEL","2024","630231",47936.11,567.97],
 ["SWE","2024","630231",59410.63,3769.91],
 ["ESP","2024","630231",93188.48,4174.4],
 ["FIN","2024","630231",16388.39,1195.63],
];
export const imports=raw.map(([iso,year,code,world,india])=>({iso,year,code,world,india,name:countries[iso],share:100*india/world,url:wits(iso,code,year)}));
export const pct=(n:number)=>n.toFixed(1)+'%';
export const market=(iso:string,code='630231',year='2025')=>imports.find(d=>d.iso===iso&&d.code===code&&d.year===year)!;
