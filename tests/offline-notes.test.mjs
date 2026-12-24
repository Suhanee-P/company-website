import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import {Script} from 'node:vm';

const archive='downloads/aresyn-field-notes.zip';
const zip=readFileSync('dist/'+archive);
const parts=unzipSync(zip);
const html=strFromU8(parts['Field-notes.html']);
test('the optional offline package has just the editor and guide',()=>{
 assert.deepEqual(Object.keys(parts).sort(),['Field-notes.html','Readme.txt']);
 assert.ok(zip.length<235000,'the example photo is only needed once');
 const readme=strFromU8(parts['Readme.txt']);
 for(const word of ['English','Deutsch','Field-notes.html','Aresyn Technologies'])assert.ok(readme.includes(word),word);
 const site=readFileSync('dist/tools/field-notes.html','utf8');
 assert.match(site,/href="\/downloads\/aresyn-field-notes\.zip" download/);
 assert.ok(readFileSync('dist/_headers','utf8').includes('/'+archive));
 assert.doesNotMatch(readme+html,/₹|€|@gmail\.com|\/Users\/|user\.txt|\bpricing\b|\bpriceRange\b/);
});
test('the self-contained editor uses the reviewed script and no external resource',()=>{
 assert.ok(html.includes("default-src 'none'")&&html.includes("connect-src 'none'")&&html.includes('media-src blob:'));
 const scripts=[...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
 assert.equal(scripts.length,1);
 const js=scripts[0][1];
 assert.ok(html.includes("script-src 'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 assert.doesNotThrow(()=>new Script(js));
 assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML|getUserMedia|speechSynthesis|SpeechRecognition|MediaRecorder/);
 assert.doesNotMatch(html,/(?:href|src)="(?!#fn-export"|data:image\/webp;)|<iframe|<script [^>]+>|autoplay|<audio |<video[^>]+src=|\bcapture=/);
 assert.equal((html.match(/data:image\/webp/g)||[]).length,1);
 assert.match(html,/id="field-notes" data-offline/);
 assert.ok(html.includes('id="fn-consent"')&&html.includes('id="fn-count"'));
 assert.match(html,/id="fn-hotkeys" hidden/);
 assert.doesNotMatch(html,/^.*id="fn-enable"[^>]*checked/m);
});
