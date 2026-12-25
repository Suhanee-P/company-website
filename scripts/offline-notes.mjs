// Produce a self-contained copy of the same bilingual editor for local file:// use.
// No site navigation, analytics, remote fonts, private inputs, recogniser or speech model.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {zipSync,strToU8} from 'fflate';
import {build} from 'esbuild';

const read=name=>readFileSync(name,'utf8');
const source=read('dist/tools/field-notes.html');
const start=source.indexOf('<div class="wrap fn" id="field-notes"');
const end=source.indexOf('<aside class="fn-offline">',start);
if(start<0||end<start)throw Error('Missing field-notes offline boundary');
const image=readFileSync('dist/field-note.webp').toString('base64');
let body=source.slice(start,end)
 .replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript>Enable JavaScript to review notes. Bitte aktivieren Sie JavaScript.</noscript>')
 .replace('id="field-notes"','id="field-notes" data-offline')
 .replace('data-word="badge"','data-word="offlineTag"')
 .replaceAll('src="/field-note.webp"','src="data:image/webp;base64,'+image+'"');
if(!body.includes('id="fn-dialog"')||!body.includes('id="fn-help"')||!body.includes('data-offline'))throw Error('Incomplete editor');
// The interactive workspace closes before the static usage notes.
body+='</div>';
const css=read('src/styles/global.css')+'\n'+read('src/styles/field-notes.css')+`
 .edition{display:flex;gap:8px 20px;justify-content:space-between;flex-wrap:wrap;align-items:center;padding:19px 0;border-bottom:1px solid var(--line)}
 .edition strong{letter-spacing:-.035em;font-size:1.15rem}.edition span{letter-spacing:.08em;color:var(--green);font-weight:650;font-size:.8rem}
 body{padding-bottom:42px}
`;
const js=(await build({stdin:{contents:"import {startFieldNotes} from './src/lib/fieldEditor.ts';startFieldNotes()",resolveDir:process.cwd()},
 platform:'browser',bundle:true,format:'iife',minify:true,target:'es2022',write:false,legalComments:'none'})).outputFiles[0].text.trim();
if(/<\/script|https?:\/\/|\bfetch\(|getUserMedia|XMLHttpRequest|sendBeacon|indexedDB|\.localStorage|WebSocket/.test(js)||
   /url\(/.test(css)||/(?:src|href)="(?!data:image\/webp;|#fn-export")/.test(body))throw Error('Offline editor gained an external dependency.');
const hash=createHash('sha256').update(js).digest('base64');
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; media-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Field notes · Übergabenotizen · Aresyn Technologies</title>
<style>${css}</style></head>
<body><header class="wrap edition"><strong>Aresyn Technologies</strong><span>OFFLINE · 1.0</span></header>
<main>${body}</main><script>${js}</script></body></html>`;
const note=`Aresyn Technologies  /  Field notes  /  Offline 1.0

English

Extract the ZIP first. Open Field-notes.html in a current desktop browser.
The photo and example are fictional. No installation or internet is needed.
Choose Use my notes. Open a TXT, SRT or VTT file or enter text.
You can choose an authorised recording for playback. The editor never records.
It does not transcribe speech. Prepare any automatic captions separately.
If you enable keyboard controls, J goes back five seconds, K plays or pauses,
and L moves forward five seconds. They are inactive when entering text.

Check the timing and wording of each selected note before you save.
The review checkbox records your decision in this session only.
Keep the source file, recording and downloads private. Clear your notes
on a shared device. Nothing is saved automatically. There are no automatic
updates. Never rely on these notes as approved machine or safety instructions.

Deutsch

Entpacken Sie die ZIP-Datei. Öffnen Sie Field-notes.html in einem aktuellen
Desktopbrowser und wählen Sie Deutsch. Das Bild und das Beispiel sind fiktiv.
Sie benötigen weder eine Installation noch eine Internetverbindung.
Unter „Eigene Notizen“ können Sie Text eingeben oder TXT, SRT oder VTT öffnen.
Für die Wiedergabe können Sie eine freigegebene Aufnahme auswählen.
Der Editor nimmt nichts auf. Erstellen Sie automatische Untertitel separat.
Bei aktivierter Tastatursteuerung springen Sie mit J fünf Sekunden zurück,
mit L fünf Sekunden vor. K startet oder pausiert die Wiedergabe.
Bei der Texteingabe sind diese Tasten inaktiv.

Prüfen Sie Text und Zeiten vor dem Speichern. Die Bestätigung gilt nur für
diese Auswahl. Bewahren Sie Ihre Dateien geschützt auf. Löschen Sie Ihre
Notizen auf gemeinsam genutzten Geräten. Es gibt keine automatische
Speicherung und keine automatischen Updates. Die Notizen ersetzen keine
freigegebenen Sicherheits- oder Maschinenanweisungen.

Aresyn Technologies · Anand, India · hardik@aresyntechnologies.com
`;
const zip=zipSync({'Field-notes.html':strToU8(html),'Readme.txt':strToU8(note)},
 {level:9,mtime:new Date(2026,11,24,12,0,0)});
mkdirSync('dist/downloads',{recursive:true});
writeFileSync('dist/downloads/aresyn-field-notes.zip',zip);
console.log('Offline Field notes / '+zip.length+' bytes');
