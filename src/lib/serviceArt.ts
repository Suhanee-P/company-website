// Original vector diagrams for the service library, guides and link cards.
// All text and IDs used in this renderer are local constants.
type Palette = [string,string,string,string,string,string];
type Scene = {alt:string; colors:Palette; body:()=>string};
const line=(d:string,fill='none',more='')=>`<path d="${d}" fill="${fill}" ${more}/>`;
const rect=(x:number,y:number,w:number,h:number,rad:number,fill:string,more='')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" ${more}/>`;
const ring=(x:number,y:number,r:number,fill='none',more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const oval=(x:number,y:number,w:number,h:number,fill='none',more='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" ${more}/>`;
const move=(x:number,y:number,body:string,transform='')=>`<g transform="translate(${x} ${y}) ${transform}">${body}</g>`;
const wave=(kind:string,body:string)=>`<g class="${kind}">${body}</g>`;
const chain=(n:number,part:(index:number)=>string)=>Array.from({length:n},(_,i)=>part(i)).join('');
const soft='url(#soft)', gem='url(#gem)', side='url(#side)', hot='url(#accent)', page='url(#paper)';
const keyline='stroke-width="3"', hair='stroke-width="2"', bare='stroke="none"';
const stitch=(d:string)=>line(d,'none','stroke-dasharray="4 11" stroke-width="3.2"');
const shade=(x:number,y:number,w:number,h=13)=>oval(x,y,w,h,'#132d32','opacity=".10" stroke="none"');
const check=(x:number,y:number,r:number,fill=hot)=>move(x,y,ring(0,0,30,fill)+line('M-14 0 -4 10 16-11','none','stroke-width="5"'),`scale(${r/30})`);
const lens=(x:number,y:number,r:number,inside:string)=>move(x,y,
 line('M32 32L52 52','none','stroke-width="14"')+
 line('M47 53Q44 47 53 43L89 76Q98 84 90 91Q84 97 77 91Z',hot)+
 ring(0,0,60,gem)+ring(0,0,48,page,keyline)+inside+
 line('M-37-11Q-30-33-10-37','none','stroke="#fff" stroke-width="6"'),`scale(${r/60})`);
const slip=(x:number,y:number,s:number,rot:number,ink:string)=>move(x,y,
 line('M0 9Q0 0 9 0H103L139 36V171Q139 180 130 180H9Q0 180 0 171Z',page)+
 line('M103 0V28Q103 36 111 36H139',soft)+
 rect(18,23,47,10,4,ink,bare)+
 line('M19 58H116M19 76H96M19 114H117M19 132H80','none','opacity=".72" stroke-width="3.6"')+
 rect(17,92,99,9,4,ink,bare)+line('M83 157H119','none',keyline),`rotate(${rot}) scale(${s})`);
const parcel=(x:number,y:number,k:number)=>move(x,y,
 line('M0 0 78-38 158-1 80 38Z',soft)+
 line('M0 0V78L80 117V38Z',gem)+line('M80 38 158-1V77L80 117Z',side)+
 line('M26-13 106 25V52L127 41V14L47-23Z',hot)+
 line('M17 30 57 49V78L17 59Z',page,hair)+
 line('M24 41V56M29 44V59M36 47V62M41 50V65M49 54V69','none',hair),`scale(${k})`);
const pin=(x:number,y:number,k:number,ink=hot)=>move(x,y,
 line('M0 0C-7-13-38-42-38-66A38 38 0 1 1 38-66C38-42 7-13 0 0Z',ink)+ring(0,-66,14,page),`scale(${k})`);
const disk=(x:number,y:number,k:number)=>move(x,y,
 chain(3,i=>move(0,-36*i,line('M-67 0V31C-67 59 67 59 67 31V0Z',i===1?soft:gem)+oval(0,0,67,20,i===2?page:soft)+
 ring(36,32,3.9,hot,hair)+ring(49,28,3.9,page,hair))),`scale(${k})`);
const clouds=()=>line('M-80 25C-146 22-138-68-82-70C-77-152 38-157 57-87C113-99 151-16 99 17Q87 25 72 25Z',page);
const twoLoops=(x:number,y:number)=>move(x,y,
 rect(-70,-31,104,62,31,soft)+rect(-53,-14,70,28,14,page)+
 rect(-10,-31,104,62,31,gem)+rect(7,-14,70,28,14,page)+
 line('M-25-31H3C19-31 34-18 34 0V5H17V0C17-8 11-14 3-14H-25',soft),
 'rotate(-35)');
const art:Record<string,Scene>={
 ai:{alt:'An envelope and an order pass under a lens for a human check.',colors:['#faedd9','#362d2a','#99c9b2','#559c83','#fb8653','#c5572d'],body:()=>
    shade(312,289,180,14)+stitch('M121 200Q77 78 248 73T517 129')+
    move(104,143,
      rect(0,0,202,124,13,gem)+line('M2 6 88 75Q100 84 115 75L200 6',soft)+line('M3 118 73 64M199 118 130 65'),'rotate(-9)')+
    slip(270,42,1.18,6,gem)+
    wave('inspect',lens(403,174,78,check(0,0,28,hot)))+
    ring(159,89,8,hot)+line('M496 72V101M481 87H511')},
 integrations:{alt:'An order follows one route from inventory to the ERP. A repeat takes a separate branch.',colors:['#deeee7','#153c36','#87cdb1','#45987a','#ffb96e','#e47941'],body:()=>
    shade(162,254,91)+shade(468,250,83)+
    line('M214 163H436','none','stroke-width="11"')+line('M215 163H426','none','stroke="#fef9de" stroke-width="5"')+
    line('M311 169V226Q311 251 336 251H377','none','stroke-width="4" stroke-dasharray="5 11"')+
    ring(375,251,19,page)+line('M366 251H384','none','stroke-width="5"')+
    disk(157,186,1.09)+parcel(393,127,.95)+
    move(313,163,rect(-41,-41,82,82,15,page),'rotate(45)')+
    wave('slide',line('M292 162H331M315 146L331 162 315 178','none','stroke-width="7"'))+
    wave('pop',check(519,93,30))},
 data:{alt:'Three columns rise from a grid. A marker links a change in the total back to its source.',colors:['#e8edf8','#182f51','#8abbdc','#4177ac','#ffb172','#dd6b45'],body:()=>{
    const bar=(x:number,y:number,h:number,front:string)=>move(x,y,
     line(`M0 0L36 17V${17-h}L0 ${-h}Z`,front)+line(`M36 17 69 0V${-h}L36 ${17-h}Z`,side)+line(`M0 ${-h} 34 ${-h-15} 69 ${-h} 36 ${17-h}Z`,page));
    return shade(325,273,195,15)+line('M87 221 346 122 551 198 289 300Z',soft)+
     line('M145 243 407 144M212 268 476 169M159 194 362 272M238 164 437 241M305 137 511 214','none','opacity=".35" stroke-width="2"')+
     bar(167,225,54,gem)+bar(267,237,109,page)+bar(374,209,137,hot)+
     wave('rise',line('M109 142 225 95 282 101 394 39H470','none','stroke-width="5"')+ring(225,95,8,hot)+ring(282,101,8,page)+ring(394,39,8,page)+ring(470,39,13,hot))+
     ring(464,224,15,hot)+stitch('M464 239V284H506');
 }},
 web:{alt:'A globe sits behind an open portal. A personal key controls access.',colors:['#f5e7de','#402c31','#e29a72','#bf6540','#83cec1','#44a694'],body:()=>
    shade(313,286,181)+move(216,142,ring(0,0,97,soft)+oval(0,0,51,97)+line('M-96 0H96M0-96V96M-84-49Q0-27 84-49M-84 49Q0 27 84 49','none',keyline),'rotate(-21)')+
    line('M268 265V135A83 83 0 0 1 434 135V265L416 275H248Z',side)+
    line('M248 275V145A84 84 0 0 1 416 145V275Z',page)+
    line('M279 275V145A53 53 0 0 1 385 145V275Z',gem)+
    line('M287 139 364 111V252L287 275Z',soft)+ring(347,189,5,hot)+
    wave('slide',move(435,188,line('M-15 16A40 40 0 1 1-15-16H91V13H70V31H46V16Z',hot)+ring(-53,0,12,page),'rotate(-26)'))},
 cloud:{alt:'A recovery arrow carries a backup from a cloud to a pair of servers.',colors:['#e9e6f6','#2e2c51','#b4a3e3','#7760b7','#87d9b9','#35a67e'],body:()=>
    shade(326,288,188)+stitch('M158 95V205H417M369 120H521V237H452')+
    move(311,169,clouds(),'scale(1.03)')+
    chain(2,i=>move(127,215-i*61,
      line('M0 11 40-12Q43-14 54-14H219Q230-14 230 0V32L194 55Z',side)+
      rect(0,2,195,55,9,gem)+rect(15,15,77,28,5,page,keyline)+
      line('M27 23V35M38 23V35M49 23V35M60 23V35M71 23V35','none',keyline)+
      ring(150,30,7,hot,keyline)+ring(174,30,7,page,keyline)))+
    wave('restore',move(433,197,
      ring(0,0,75,hot)+line('M-48 1A49 49 0 1 0-34-35L-45-24M-45-51V-24H-18','none','stroke-width="6"')+
      line('M0-26V0L20 12','none','stroke-width="6"')+ring(0,0,5,page)))+
    line('M159 62V88M146 75H172M491 79V97M482 88H500')},
 mobile:{alt:'A handheld barcode scanner captures a parcel label. A signal above it shows the scan syncing.',colors:['#e3f0ec','#173c39','#94d4c8','#318f85','#fca366','#e26c34'],body:()=>
    shade(321,283,191)+parcel(271,118,1.29)+
    move(205,148,
      line('M11 8H80L78 41 113 86Q121 101 108 111L89 125Q77 129 68 120L4 48Z',side)+
      line('M50 8H85V38L69 54 49 39Z',hot)+
      line('M-61-40Q-61-62-37-62H71Q86-62 92-43L99-3Q102 14 83 14H-44Q-61 14-61-4Z',gem)+
      rect(49,-62,48,76,11,page)+rect(62,-48,22,48,8,side)+
      line('M-42-40H8M-42-26H-12','none',keyline)+ring(29,-23,7,hot,keyline),
      'rotate(11)')+
    wave('scan',line('M279 142 344 187 336 212 279 154Z','#fa6f38','fill-opacity=".2" stroke="none"')+
      line('M281 148 348 205','none','stroke="#ce401c" stroke-width="5"'))+
    wave('pop',move(218,73,
      line('M-48-22Q0-66 48-22M-32-5Q0-34 32-5M-14 10Q0-3 14 10','none','stroke-width="7"')+ring(0,22,5,hot,keyline)))},
 buyers:{alt:'A folded map shows several possible locations. A lens picks out one candidate for review.',colors:['#f3ecd6','#383928','#b4cd83','#789853','#fb9a58','#d66339'],body:()=>
    shade(326,284,212)+
    line('M105 109 230 63 375 111 510 62 540 236 397 283 245 240 91 283Z',page)+
    line('M230 63 375 111 397 283 245 240Z',soft)+
    line('M107 134 158 115 210 173 175 205 106 192ZM286 96 290 150 348 177 363 120ZM407 113 472 90 490 145 434 166ZM195 216 231 186 233 229 179 248Z',gem,bare)+
    line('M166 87 303 223 382 172M107 238 225 150 358 195 520 117','none','opacity=".5" stroke-width="3"')+
    stitch('M159 169C213 106 239 244 302 176Q361 117 428 160')+
    pin(155,167,.9,gem)+pin(304,178,.67,gem)+
    wave('inspect',lens(421,144,84,pin(0,32,.68)))},
 suppliers:{alt:'A factory and a set of material swatches sit beside a checklist of supplier requirements.',colors:['#e4ede5','#213c33','#95c0b0','#538b78','#ffa26d','#e27141'],body:()=>
    shade(322,280,205)+
    line('M121 196 132 66H171L182 196Z',side)+line('M132 66 135 45H169L171 66Z',page)+
    line('M100 268V151L201 102V151L301 102V151L399 102V268Z',gem)+
    chain(4,i=>rect(122+i*64,174,41,32,2,page,keyline)+line('M'+(142+i*64)+' 174v31','none',hair))+
    rect(124,221,86,47,2,side)+line('M125 235H209M125 247H209','none',hair)+
    move(358,61,rect(0,0,146,194,13,side)+rect(10,12,126,171,7,page,keyline)+
      rect(39,-11,68,36,11,hot)+
      chain(3,i=>move(36,55+i*47,
        rect(-13,-13,26,26,5,soft,keyline)+line('M24 0H78','none',keyline)+
        (i<2?wave('pop',line('M-5 0 2 7 18-14')):''))),'rotate(7)')+
    move(341,270,chain(3,i=>move(0,0,rect(-23,-90,46,112,7,[page,gem,hot][i])+
      line('M-15-76H15M-15-68H15','none',hair),'rotate('+(-71+i*37)+')'))+ring(0,0,7,page))},
 orders:{alt:'A carton follows a route from its starting point to delivery and a sample approval check.',colors:['#deecf1','#223c4e','#8ac5d5','#448aa6','#ffb260','#dc7342'],body:()=>
    shade(332,277,215)+
    line('M99 236 339 153 544 211 323 292Z',page)+
    line('M141 222 353 285M201 201 422 262M294 266 505 200M207 241 424 177','none','opacity=".36" stroke-width="2"')+
    oval(156,227,34,11,gem,keyline)+pin(156,224,1.11,gem)+
    stitch('M163 98Q268-23 424 113M174 231Q288 271 468 214')+
    parcel(213,127,1.05)+
    oval(462,219,38,10,soft,keyline)+pin(462,216,1.35,hot)+
    wave('pop',check(462,127,33,page))},
 documents:{alt:'Linked documents connect an invoice and a packing list to the same production lot.',colors:['#f6e7e0','#453033','#eaa58b','#c46b53','#8ac9bd','#359687'],body:()=>
    shade(321,286,196)+
    move(131,84,rect(0,0,247,189,13,side)+line('M1 40V9Q1 0 12 0H84L110 27H233Q247 27 247 41V177Q247 189 233 189H13Q0 189 0 176Z',gem),'rotate(-6)')+
    slip(188,78,1.06,-14,hot)+slip(301,42,1.18,9,gem)+
    wave('slide',twoLoops(431,217))+
    line('M476 92 503 68M492 111H525M454 72V47','none',keyline)}
};

export const artKeys=Object.keys(art);
export const artAlt=(id:string)=>art[id].alt;
const gradient=(id:string,start:string,end:string)=>
  `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient>`;

// Embedded SVGs have their own timeline. Motion never loops and is optional.
const motion=`<style>
@media (prefers-reduced-motion:no-preference){
 .inspect,.slide,.pop,.restore,.scan,.rise{transform-box:fill-box;transform-origin:center;animation-duration:1.65s;animation-timing-function:cubic-bezier(.22,.79,.36,1)}
 .inspect{animation-name:inspect}.slide{animation-name:slide}.pop{animation-name:pop}.restore{animation-name:restore}.scan{animation-name:scan}.rise{animation-name:rise}
 @keyframes inspect{0%{transform:translate(-33px,4px)}55%{transform:translate(-3px,-14px)}}
 @keyframes slide{0%{transform:translateX(-20px)}53%{transform:translateX(5px)}}
 @keyframes pop{0%,20%{transform:scale(.72)}60%{transform:scale(1.08)}}
 @keyframes restore{0%{transform:rotate(-72deg)}}
 @keyframes scan{0%{transform:translateY(-8px);opacity:.3}50%{transform:translateY(8px)}}
 @keyframes rise{0%{transform:translateY(21px)}}
}
</style>`;

export function illustration(id:string,animated=true){
 const {colors:[background,ink,light,dark,warm,copper],alt,body}=art[id];
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" role="img" aria-labelledby="title">
 <title id="title">${alt}</title>
 <defs>${gradient('soft','#fffff5',light)}${gradient('gem',light,dark)}${gradient('side',dark,ink)}
 ${gradient('accent',warm,copper)}${gradient('paper','#fff','#fffaf1')}
 <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.15" fill="${ink}" opacity=".16"/></pattern>
 </defs>${animated?motion:''}
 ${rect(0,0,640,340,0,background)}${rect(0,0,640,340,0,'url(#grid)')}
 <g stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="4">${body()}</g>
 </svg>`;
}
