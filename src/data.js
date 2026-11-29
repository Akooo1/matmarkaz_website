/* =====================================================================
   MATEMATIKA MARKAZI — site data. Edit this file to fill in content.
   Text that differs by language lives in src/i18n.js.
   ===================================================================== */

// Sign-up form endpoint. Leave '' to only log the payload (dev mode).
// '/api/lead' is proxied to the CRM by vercel.json (no CORS needed).
const ENDPOINT_URL = '';

const LINKS = {
  telegram: 'https://t.me/MatematikaMarkaziSamarqand',
  instagram: 'https://www.instagram.com/matematikamarkazisam'
};

// Replace each '#MAP_URL_…' with a real Yandex / Google Maps link.
const MAP_URLS = {
  dagbetskiy: '#MAP_URL_DAGBETSKIY',
  pavarot: '#MAP_URL_PAVAROT',
  qorasuv: '#MAP_URL_QORASUV'
};

const BRANCHES = [
  { id: 'dagbetskiy', phone: '+998976114443', phoneDisplay: '+998 97 611 44 43', tg: 'shakhzod_math', map: MAP_URLS.dagbetskiy },
  { id: 'pavarot', phone: '+998935426352', phoneDisplay: '+998 93 542 63 52', tg: 'math_javohir', map: MAP_URLS.pavarot },
  { id: 'qorasuv', phone: '+998994455867', phoneDisplay: '+998 99 445 58 67', tg: 'becmirza', map: MAP_URLS.qorasuv }
];

// All results. To publish 2026, replace null with the same shape as 2025
// (labels for each key are in i18n.js → results.items).
const RESULTS = {
  years: ['2025', '2026'],
  '2025': {
    counters: [
      { key: 'pm', value: 60 },
      { key: 'alx', value: 13 },
      { key: 'ixt', value: 67 },
      { key: 'lang', value: 2 }
    ],
    highlight: { key: 'alxTop', value: '100%' }
  },
  '2026': null
};

// The 4 photos (public/assets/photos/<base>-<width>.webp|jpg).
// Captions and alt texts are in i18n.js → photos.
const PHOTOS = [
  { base: '/assets/photos/1', widths: [640, 1280], w: 1280, h: 960, pos: '50% 62%' },
  { base: '/assets/photos/2', widths: [640, 960], w: 960, h: 720, pos: '50% 50%' },
  { base: '/assets/photos/3', widths: [640, 1280], w: 1280, h: 960, pos: '50% 58%' },
  { base: '/assets/photos/4', widths: [640, 720], w: 720, h: 540, pos: '50% 50%' }
];

const GRADES = ['2', '3', '4'];

// Milestones of the hero path. sx/sy = label position on the static image (%).
const MILESTONES = [
  { id: 'g2', grade: '2', sx: 27.8, sy: 81.3 },
  { id: 'g3', grade: '3', sx: 70.8, sy: 67.3 },
  { id: 'g4', grade: '4', sx: 29.2, sy: 52.5 },
  { id: 'stage1', grade: '', sx: 70.8, sy: 37.7 },
  { id: 'school', grade: '', sx: 49.4, sy: 16.2 }
];

if (typeof module !== 'undefined') module.exports = { ENDPOINT_URL, LINKS, MAP_URLS, BRANCHES, RESULTS, PHOTOS, GRADES, MILESTONES };
