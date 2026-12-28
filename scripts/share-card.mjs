import sharp from 'sharp';
import fs from 'node:fs';
const html=fs.readFileSync('dist/index.html','utf8');
const symbols=[...html.matchAll(/data-symbol="(\w+)">([\s\S]*?)<\/svg>/g)].slice(0,6);
if(symbols.length!==6)throw Error('Build the homepage first.');
const labels=['AI','APIs','Data','Web','Cloud','Mobile'];
const keys=labels.map((name,i)=>`<g transform="translate(${i%3*130+31},${Math.floor(i/3)*113+210+(i===0?5:0)})">
 <rect y="4" width="119" height="101" rx="15" fill="#041b11"/>
 <rect width="119" height="${i===0?97:103}" rx="14" fill="${i===0?'#ac4116':'#a1a393'}"/>
 <rect x="2" y="2" width="115" height="91" rx="13" stroke-width="2.5" stroke="${i===0?'#ffb080':'#fffcf0'}" fill="${i===0?'url(#orange)':'url(#ivory)'}"/>
 <g transform="translate(43,14)" stroke="#19251d" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${symbols[i][2]}</g>
 <text fill="#19251d" x="59" y="74" text-anchor="middle" font-weight="600" font-size="19">${name}</text></g>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="field" cx="32%" cy="10%" r="105%"><stop stop-color="#f1f4e7"/><stop offset="1" stop-color="#bdcabb"/></radialGradient>
<linearGradient id="case" x2="0.9" y2="1"><stop stop-color="#50755e"/><stop offset="1" stop-color="#163e30"/></linearGradient>
<linearGradient id="ivory" x2="0.8" y2="1"><stop stop-color="#fffef6"/><stop offset="1" stop-color="#e6e5d6"/></linearGradient>
<linearGradient id="orange" x2="1" y2="1"><stop stop-color="#ffb27f"/><stop offset="1" stop-color="#f77839"/></linearGradient>
<filter id="shadow" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="13"/></filter>
<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#345945" opacity=".13"/></pattern>
</defs>
<rect width="1200" height="630" fill="#f8f7f2"/>
<g font-family="Arial" fill="#18221e">
<text x="62" y="94" font-size="38" font-weight="700" letter-spacing="-2">ARESYN<tspan fill="#c45019">.</tspan><tspan font-weight="400" font-size="28" letter-spacing="-.9"> Technologies</tspan></text>
<text x="60" y="273" font-size="76" letter-spacing="-4" font-weight="600">Software &amp; IT</text>
<text x="62" y="358" font-family="Georgia" font-size="78" letter-spacing="-3" fill="#ad400e" font-style="italic">built in-house.</text>
<text x="64" y="437" font-size="28" letter-spacing="-.7">Built in India for teams worldwide</text>
<path d="M65 502H535" stroke="#a3ac9c"/>
<text x="65" y="560" font-size="25">aresyntechnologies.com</text>
<rect x="599" width="601" height="630" fill="url(#field)"/><rect x="599" width="601" height="630" fill="url(#dots)"/>
<g transform="translate(676,72) rotate(-4 221 235)">
<rect x="6" y="30" width="446" height="466" rx="34" fill="#0c241b" opacity=".52" filter="url(#shadow)"/>
<rect y="14" width="442" height="462" rx="35" fill="#103125"/>
<rect width="442" height="462" rx="33" fill="url(#case)" stroke="#3f614f" stroke-width="3"/>
<text x="33" y="38" fill="#ebf6e2" font-size="12" letter-spacing="2">CHOOSE A SERVICE</text>
<path d="M334 31H410" stroke-dasharray="3 5" stroke="#0f3023" stroke-width="14"/>
<rect x="25" y="57" width="392" height="129" rx="12" fill="#12281f" stroke="#839485"/>
<text x="48" y="111" fill="#effce0" font-weight="600" font-size="26" letter-spacing="-.6">AI automation</text>
<text x="48" y="150" fill="#d9e4d5" font-size="18">Turn emails into reviewable tasks</text>
<path d="m368 109 21-21m-21 0h21v21" stroke="#ffa878" stroke-width="2" fill="none"/>
<rect x="23" y="202" width="396" height="234" rx="20" fill="#0b2119"/>
${keys}</g></g></svg>`;
await sharp(Buffer.from(svg),{density:144}).resize(1200,630).jpeg({quality:90,mozjpeg:true}).toFile('public/aresyn-card.jpg');
