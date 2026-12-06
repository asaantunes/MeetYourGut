// Regenerate the three static legal pages from one factual source. No dependencies.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(path.join(root, file), 'utf8');
const data = JSON.parse(read('legal-data.json'));
const copy = JSON.parse(read('legal-i18n.json'));
writeFileSync(path.join(root, 'educational-content.js'), `// Generated from legal-i18n.json by scripts/build-legal.mjs.\nconst educationalContent = ${JSON.stringify(Object.fromEntries(Object.entries(copy).map(([lang,t])=>[lang,t.educational])),null,2)};\n`);
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base = 'https://www.meetyourgut.com/';
const homepage = read('index.html');
const footerTemplate = homepage.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
const link = (url, label) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
const field = (label, value) => `<div><dt>${escape(label)}</dt><dd>${value}</dd></div>`;
for (const [language, t] of Object.entries(copy)) {
  const home = language === 'pt' ? './' : `./?lang=${language}`;
  const issuer = data.professional.issuer + ({pt:'',en:' (Portuguese Medical Association)',fr:' (Ordre des médecins du Portugal)'}[language]);
  const footer = footerTemplate.replace('href="#inicio"', `href="${home}"`)
    .replace('Contacto:', t.footerContact).replace('Subscrever newsletter ↗', t.newsletter)
    .replace('Privacidade e cookies', t.privacy)
    .replace(/(<p class="educational-disclaimer">)[\s\S]*?(<\/p>)/, `$1${escape(t.educational.short)}$2`)
    .replace(/class="legal-link" href="[^"]+">[^<]+/, `class="legal-link" href="${t.route}">${t.title}`);
  const facilities = data.facilities.map(f => {
    const licences = f.licenses ? `<ul class="licence-list">${f.licenses.map(l => `<li>${escape(l.number)}${l.date ? ` — ${escape(l.date)}` : ''}${l.issuer ? ` — ${escape(l.issuer)}` : ''}${l.endorsements ? `; ${escape(t.endorsements)} ${l.endorsements.map(escape).join(' / ')}` : ''}<span class="licence-type">${escape(t.types)}: ${escape(t.typesText[l.type])}</span></li>`).join('')}</ul>` : escape(t.notApplicable);
    return `<article class="legal-facility" id="${f.id}" aria-labelledby="title-${f.id}"><h3 id="title-${f.id}">${escape(f.name)}</h3><dl>${field(t.entity, escape(f.entity))}${field(t.nipc, escape(f.nipc))}${field(t.ers, escape(f.ers))}${field(t.address, escape(f.address))}${field(f.licenses ? t.license : t.licensing, licences)}</dl><p class="legal-sources">${link(f.source,t.source)} ${link(f.website, f.websiteKind === 'map' ? t.map : t.website)}</p></article>`;
  }).join('\n');
  const alternate = Object.values(copy).map(v => `<link rel="alternate" hreflang="${v.lang}" href="${base}${v.route}" />`).join('\n');
  const html = `<!doctype html>
<html lang="${t.lang}"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(t.title)} | Meet Your Gut</title><meta name="description" content="${escape(t.description)}" />
<link rel="canonical" href="${base}${t.route}" />
${alternate}
<link rel="alternate" hreflang="x-default" href="${base}${copy.pt.route}" />
<link rel="icon" type="image/png" href="assets/favicon-v2.png" />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&amp;family=Outfit:wght@400;500;600&amp;display=swap" rel="stylesheet" />
<link rel="stylesheet" href="styles.css" /><link rel="stylesheet" href="renewal.css" /><link rel="stylesheet" href="legal.css" />
</head><body class="legal-page">
<a class="skip-link" href="#legal-main">${escape(t.title)}</a>
<header class="legal-header"><a class="brand brand-logo" href="${home}"><img src="assets/meetyourgut-v2.png" alt="Meet Your Gut" /></a><a href="${home}">${escape(t.home)}</a>
<nav aria-label="${escape(t.language)}" class="legal-language-nav">${Object.entries(copy).map(([key,v])=>`<a href="${v.route}" lang="${v.lang}" hreflang="${v.lang}"${key===language?' aria-current="page"':''}>${key.toUpperCase()}</a>`).join(' ')}</nav></header>
<main class="legal-main" id="legal-main"><p class="eyebrow">MEET YOUR GUT</p><h1>${escape(t.title)}</h1>
<section aria-labelledby="professional-title"><h2 id="professional-title">${escape(t.professional)}</h2><dl>${field(t.professionalName,escape(data.professional.name))}${field(t.specialtyLabel,escape(t.specialty))}${field(t.registration,escape(data.professional.registration))}${field(t.issuer,escape(issuer))}</dl></section>
<section aria-labelledby="company-title"><h2 id="company-title">${escape(t.company)}</h2><dl>${field(t.companyName,escape(data.company.name))}${field(t.nipc,escape(data.company.nipc))}${field(t.contact,`<a href="mailto:${data.email}">${data.email}</a>`)}</dl><p class="legal-billing">${escape(t.billing)}</p></section>
<section aria-labelledby="practice-title" id="estabelecimentos"><h2 id="practice-title">${escape(t.practice)}</h2>${facilities}</section>
<section class="educational-information" aria-labelledby="educational-title"><h2 id="educational-title">${escape(t.educational.title)}</h2><p>${escape(t.educational.full)}</p></section></main>
${footer}
<script src="educational-content.js"></script><script src="legal-navigation.js"></script><script src="icons.js"></script>
</body></html>\n`;
  writeFileSync(path.join(root,t.route),html);
}
console.log('Generated 3 legal pages from legal-data.json and legal-i18n.json');
