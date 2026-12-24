import {readFileSync} from 'node:fs';
import {ai,integrations,data} from './operations';
import {portal} from './storefront';
import {cloud} from './monitor';
import {mobile} from './apps';
import {buyers} from './research';
import {suppliers} from './workbook';
import {orders} from './board';
import {documents} from './trade';

// Embed only locally produced pictures. SVG image documents cannot load outside resources.
const photo=(name:string)=>'data:image/webp;base64,'+readFileSync(name).toString('base64');
export const render:Record<string,(next:boolean)=>string>={
  ai,integrations,data,cloud,buyers,suppliers,documents,
  web:b=>portal(b,photo('src/assets/screens/percale-bedroom.webp'),photo('src/assets/screens/fabric-thumb.webp')),
  mobile:b=>mobile(b,photo('src/assets/screens/carton-camera.webp')),
  orders:b=>orders(b,photo('src/assets/screens/parcel.webp'),photo('src/assets/screens/fabric-thumb.webp'),photo('src/assets/screens/board-background.webp'))
};
