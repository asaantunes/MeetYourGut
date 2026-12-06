import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>readFileSync(path.join(root,f),'utf8');
const data=JSON.parse(read('legal-data.json'));
const i18n=JSON.parse(read('legal-i18n.json'));
const expected={montepio:['501163468','146009'],serena:['518004155','182579'],lacobrigense:['501135677','107916'],ferreira:['504206850','122723'],tavira:['515683965','161546'],loule:['508832888','115543'],vilamoura:['516503855','170095']};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll("'",'&#39;');
assert.equal(data.professional.registration,'40182');assert.equal(data.company.nipc,'515530875');
for(const f of data.facilities)assert.deepEqual([f.nipc,f.ers],expected[f.id],`Identity mismatch: ${f.id}`);
const clinicLinks=[...read('index.html').matchAll(/<a href="([^"]+)" target="_blank" rel="noreferrer">/g)].map(m=>m[1]);
assert.deepEqual(clinicLinks,data.facilities.map(f=>f.website),'Clinic destination/order mismatch');
for(const t of Object.values(i18n)){
 const html=read(t.route);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.equal((html.match(/class="legal-facility"/g)||[]).length,7);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'Duplicate DOM ids');
 for(const m of html.matchAll(/aria-labelledby="([^"]+)"/g))assert(ids.includes(m[1]),`Missing heading: ${m[1]}`);
 assert(html.includes(`lang="${t.lang}"`));
 assert(html.includes(`rel="canonical" href="https://www.meetyourgut.com/${t.route}"`));
 assert(html.includes('mailto:rita@meetyourgut.com'));
 assert(html.includes('40182'));assert(html.includes('515530875'));
 for(const f of data.facilities){
   const block=html.split(`id="${f.id}"`)[1].split('</article>')[0];
   for(const value of [f.entity,f.nipc,f.ers,f.address])assert(block.includes(esc(value)),`${t.lang}: ${f.id}: ${value}`);
   for(const l of f.licenses||[])assert(block.includes(esc(l.number)));
   assert(block.includes(esc(f.source)));assert(block.includes(esc(f.website)));
 }
 assert(!/href="(?:#|)"/.test(html));
 assert(html.includes('class="legal-link"'));
 assert.equal((html.match(/class="educational-disclaimer"/g)||[]).length,1,'Duplicate footer notice');
 assert.equal((html.match(/class="educational-information"/g)||[]).length,1,'Duplicate full notice');
 assert(html.includes(esc(t.educational.short)));
 assert(html.includes(esc(t.educational.full)));
 for(const alternate of Object.values(i18n))assert(html.includes(`hreflang="${alternate.lang}" href="https://www.meetyourgut.com/${alternate.route}"`));
}
assert(read('privacidade.html').includes('class="legal-link"'));
assert(read('index.html').includes('class="facilities-legal-link"'));
console.log('PASS: 3 static languages, 7 consistent facility identities, licences, source links, clinic destinations, canonical/hreflang, semantic headings and footer access.');
