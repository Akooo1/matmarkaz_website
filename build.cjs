#!/usr/bin/env node
/* Build: src/ + public/ -> dist/
   node build.cjs            dev build (placeholders allowed)
   node build.cjs --strict   production build: fails if any placeholder is left */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const PUB = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'dist');
const STRICT = process.argv.includes('--strict');

const data = require('./src/data.js');
const { I18N } = require('./src/i18n.js');
const { escHtml, renderResults } = require('./src/render.js');
const uz = I18N.uz;

const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const fmtG = (s, g) => String(s).split('{g}').join(g);

/* ---------- placeholder check ---------- */
const problems = [];
function scan(obj, where) {
  for (const [k, v] of Object.entries(obj)) {
    const p = where ? where + '.' + k : k;
    if (typeof v === 'string' && /\[[A-Z][A-Z_ ]*\d*\]/.test(v)) problems.push(`i18n ${p} = "${v}"`);
    else if (v && typeof v === 'object') scan(v, p);
  }
}
scan(I18N, '');
for (const [id, url] of Object.entries(data.MAP_URLS)) if (!/^https:\/\//.test(url)) problems.push(`MAP_URLS.${id} is not set`);
if (!data.ENDPOINT_URL) problems.push('ENDPOINT_URL is empty (form would not send leads)');
for (const lang of Object.keys(I18N)) {
  (function walk(a, b, p) {
    for (const k of Object.keys(a)) {
      if (!(k in b)) problems.push(`i18n.${lang} is missing ${p}${k}`);
      else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) walk(a[k], b[k], p + k + '.');
    }
  })(I18N.uz, I18N[lang], '');
}
if (problems.length) {
  const msg = 'Placeholders / missing content:\n  - ' + problems.join('\n  - ');
  if (STRICT) { console.error('\n✖ Production build stopped.\n' + msg + '\n'); process.exit(1); }
  console.warn('\n⚠ ' + msg + '\n');
}

/* ---------- icons & logo ---------- */
const S = (d, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ICONS = {
  phone: S('<path d="M6.5 3.5h3l1.5 4.5-2 1.2a11.5 11.5 0 0 0 5.8 5.8l1.2-2 4.5 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>'),
  tg: S('<path d="M21 4 3 11.2l6.2 2.3L11.5 20l3.3-4 4.9 3.7z"/><path d="M9.2 13.5 21 4"/>'),
  ig: S('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>'),
  pin: S('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  close: S('<path d="M6 6l12 12M18 6 6 18"/>'),
  check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  alert: S('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>'),
  mega: S('<path d="M4 10v4h3l8 4.5v-13L7 10H4z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>'),
  mouse: S('<rect x="7" y="3" width="10" height="17" rx="5"/><path d="M12 7v3"/>')
};
const markFile = fs.readFileSync(path.join(PUB, 'assets/mark.svg'), 'utf8').trim();
const markInner = markFile.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const SVGS = {
  mark: `<svg viewBox="0 0 100 100" aria-hidden="true">${markInner}</svg>`,
  markInner
};

/* ---------- repeated blocks ---------- */
const lists = {
  milestones: { v: 'm', items: data.MILESTONES.map((m, i) => ({ i, n: i + 1, id: m.id, sx: m.sx, sy: m.sy, cls: m.id === 'school' ? ' ms-long' : '' })) },
  years: { v: 'y', items: data.RESULTS.years.map((y, i) => ({ _: y, pressed: String(i === 0) })) },
  grades: { v: 'g', items: data.GRADES.map((g) => ({ _: g, cls: g === '3' ? ' gt-royal' : '' })) },
  branches: { v: 'b', items: data.BRANCHES.map((b, i) => Object.assign({ i }, b)) },
  photos: {
    v: 'p',
    items: data.PHOTOS.map((p, i) => {
      const alt = escHtml(uz.photos.alts[i] || '');
      const set = (ext) => p.widths.map((w) => `${p.base}-${w}.${ext} ${w}w`).join(', ');
      const sizes = '(min-width: 1240px) 590px, (min-width: 768px) 46vw, 86vw';
      const picture = `<picture><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">` +
        `<img src="${p.base}-${p.widths[0]}.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="${p.w}" height="${p.h}" style="object-position:${p.pos}" alt="${alt}" loading="lazy" decoding="async" data-i18n-attr="alt=photos.alts.${i}"></picture>`;
      return { i, picture };
    })
  }
};

let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
html = html.replace(/<!--each:(\w+)-->([\s\S]*?)<!--\/each-->/g, (_, name, tpl) => {
  const L = lists[name];
  if (!L) throw new Error('Unknown list: ' + name);
  const re = new RegExp('\\{\\{' + L.v + '(?:\\.(\\w+))?\\}\\}', 'g');
  return L.items.map((it) => tpl.replace(re, (m, f) => {
    const val = f ? it[f] : (it._ !== undefined ? it._ : '');
    if (val === undefined) throw new Error(`Missing ${L.v}.${f} in ${name}`);
    return f === 'picture' ? val : escHtml(val);
  })).join('');
});

/* ---------- JS bundle ---------- */
const strip = (s) => s.replace(/^if \(typeof module !== 'undefined'\)[^\n]*\n?/gm, '');
const bundle = ['data.js', 'i18n.js', 'render.js', 'app.js']
  .map((f) => `/* ${f} */\n` + strip(fs.readFileSync(path.join(SRC, f), 'utf8')))
  .join('\n');
try { new Function(bundle); } catch (e) { console.error('✖ JS bundle has a syntax error: ' + e.message); process.exit(1); }
const hash = crypto.createHash('sha256').update(bundle).digest('hex').slice(0, 10);
const appName = `assets/app.${hash}.js`;

/* ---------- JSON-LD ---------- */
const jsonld = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Matematika Markazi',
  url: 'https://matematikamarkazi.uz/',
  logo: 'https://matematikamarkazi.uz/assets/logo.png',
  image: 'https://matematikamarkazi.uz/assets/og-image.jpg',
  description: uz.meta.description,
  sameAs: [data.LINKS.telegram, data.LINKS.instagram],
  address: { '@type': 'PostalAddress', addressLocality: 'Samarqand', addressCountry: 'UZ' },
  telephone: data.BRANCHES.map((b) => b.phone)
}).replace(/</g, '\\u003c');

/* ---------- tokens ---------- */
const r2025 = data.RESULTS['2025'];
html = html
  .replace(/\{\{t:([\w.]+)\}\}/g, (m, p) => { const v = get(uz, p); if (typeof v !== 'string') throw new Error('No uz text for ' + p); return escHtml(v); })
  .replace(/\{\{tg:([\w.]+):(\w+)\}\}/g, (m, p, g) => escHtml(fmtG(get(uz, p), g)))
  .replace(/\{\{i:(\w+)\}\}/g, (m, n) => { if (!ICONS[n]) throw new Error('No icon ' + n); return ICONS[n]; })
  .replace(/\{\{svg:(\w+)\}\}/g, (m, n) => SVGS[n])
  .replace(/\{\{n:(\w+)\}\}/g, (m, k) => escHtml(r2025.counters.find((c) => c.key === k).value))
  .replace(/\{\{link:(\w+)\}\}/g, (m, k) => escHtml(data.LINKS[k]))
  .replace('{{results}}', renderResults(data.RESULTS.years[0], uz, data.RESULTS))
  .replace('{{jsonld}}', jsonld)
  .replace('{{year}}', String(new Date().getFullYear()))
  .replace('{{asset:app.js}}', appName);

const css = fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s*\n\s*/g, '')
  .replace(/\s{2,}/g, ' ');
html = html.replace('/*INLINE_CSS*/', css);

const left = html.match(/\{\{[^}]*\}\}/g);
if (left) throw new Error('Unresolved tokens: ' + [...new Set(left)].join(', '));

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(PUB, OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, appName), bundle);

const kb = (f) => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1) + ' KB';
console.log(`✔ Built dist/ (${STRICT ? 'production' : 'dev'}) — index.html ${kb('index.html')}, ${appName} ${kb(appName)}`);
