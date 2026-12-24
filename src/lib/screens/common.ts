// Native vector UI for the ten service explanations. No customer records or live connections.
export const ink='#192928', muted='#596969', line='#dee5e3', green='#116e54', mint='#ddf5ea';
export const white='#ffffff';
export const escapeText=(s:string|number)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export const text=(x:number,y:number,label:string|number,size=17,weight=400,color=ink,align='start',spacing=0)=>
 `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${align}" letter-spacing="${spacing}">${escapeText(label)}</text>`;
export const heading=(x:number,y:number,label:string,size=28,c=ink)=>text(x,y,label,size,700,c,'start',-.72);
export const rect=(x:number,y:number,w:number,h:number,c=white,r=0,s='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
export const card=(x:number,y:number,w:number,h:number,r=13,c=white,s=line)=>rect(x,y,w,h,c,r,s,1.35);
export const circ=(x:number,y:number,r:number,c:string)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const path=(d:string,c=ink,w=1.6,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
export const rule=(x:number,y:number,w:number,c=line)=>path(`M${x} ${y}h${w}`,c,1.25);
export const at=(x:number,y:number,svg:string,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
export const mark=(x:number,y:number,c=green)=>circ(x,y,10,c)+path(`M${x-4.5} ${y}l3 3 6-6`,white,2.3);
export const photo=(id:string,url:string,x:number,y:number,w:number,h:number,r=9)=>`<clipPath id="${id}">${rect(x,y,w,h,white,r)}</clipPath><image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
const icons:Record<string,string>={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 box:'M2 7 12 2l10 5v10l-10 5-10-5z M2 7l10 5 10-5M12 12v10M7 4.5l10 5V13',
 list:'M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10',
 document:'M5 2h9l5 5v15H5z M14 2v6h5M9 12h6M9 16h5',
 charts:'M3 20V12h4v8zM10 20V4h4v16zM17 20V8h4v12z',
 arrow:'M4 12h16M14 6l6 6-6 6',
 sync:'M3 8h16l-4-4M21 16H5l4 4',
 time:'M12 2a10 10 0 1 1-.1 0H12M12 6v6l4 2',
 alert:'M12 3 1.5 21h21L12 3ZM12 10v4m0 3v.4',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',
 server:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.5M6 17.5h.5',
 magnify:'M16.6 16.6 22 22M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
 scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 8v8m3-8v8m3-8v8m4-8v8',
 left:'M20 12H4l7-7m-7 7 7 7',down:'M6 9l6 6 6-6',
 people:'M8 3a4 4 0 1 0 .1 0H8M1 21v-3c0-6 14-6 14 0v3M16 4q6 3 0 7M18 15q5 0 5 6',
 flag:'M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0',
 inbox:'M2 12 5 4h14l3 8v7H2zM2 12h6l2 3h4l2-3h6',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8z',
 cloud:'M7 18H6a5 5 0 1 1 0-10 6.3 6.3 0 0 1 12 1 4.5 4.5 0 0 1 0 9h-1M12 21V11m-3 3 3-3 3 3',
 shop:'M4 11v10h16V11M2 9l2-6h16l2 6q-2 5-5 0-2 5-5 0-2 5-5 0-3 5-5 0M9 21v-6h6v6',
 bars:'M4 20v-3m5 3v-7m5 7V9m5 11V5',
 folder:'M2 5h7l2 3h11v12H2z',
 check:'M4 12l5 5L20 6',
 track:'M3 5h11v12H3zM14 9h5l3 4v4h-8M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
};
export const icon=(key:string,x:number,y:number,c=muted,size=22)=>at(x,y,path(icons[key]||icons.grid,c,1.8),size/24);
export const avatar=(x:number,y:number,initials:string,c=mint,fg=green,r=17)=>circ(x,y,r,c)+text(x,y+5,initials,13.5,700,fg,'middle');
export function documentSvg(title:string,desc:string,body:string){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="600" viewBox="0 0 840 600" font-family="Arial, Helvetica, sans-serif" role="img" aria-labelledby="title desc"><title id="title">${escapeText(title)} · sample screen</title><desc id="desc">${escapeText(desc)} Fictional data.</desc>${body}</svg>`;
}
