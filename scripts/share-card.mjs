import sharp from 'sharp';
const input=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f8f7f2"/>
<g font-family="Arial" fill="#18221e">
<text x="64" y="97" font-size="38" font-weight="700" letter-spacing="-2">ARESYN<tspan fill="#c45019">.</tspan><tspan font-weight="400" font-size="32"> Trade</tspan></text>
<text x="64" y="234" font-size="66" letter-spacing="-3" font-weight="600">India–EU</text>
<text x="64" y="314" font-size="66" letter-spacing="-3" font-weight="600">buyer research</text>
<text x="65" y="397" font-family="Georgia" font-size="72" letter-spacing="-3" fill="#b43f0b" font-style="italic">and sourcing.</text>
<path d="M65 498H540" stroke="#a3ac9c"/>
<text x="65" y="558" font-size="26">aresyntechnologies.com</text></g></svg>`);
const img=await sharp('public/linen-samples.webp').resize(590,630).toBuffer();
await sharp(input).composite([{input:img,left:610,top:0}]).jpeg({quality:88}).toFile('public/trade-card.jpg');
