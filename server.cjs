#!/usr/bin/env node
/* matematikamarkazi.uz — production server for Railway (no dependencies).
   Serves dist/ (built by `node build.cjs --strict`) and forwards POST /api/lead to the CRM.

   Environment: PORT (set by Railway), WEBSITE_LEAD_TOKEN, CRM_LEAD_URL (optional),
   CANONICAL_HOST (optional, default matematikamarkazi.uz). */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const lead = require('./server/lead.cjs');

const DIST = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 8080;
const CANONICAL = process.env.CANONICAL_HOST || 'matematikamarkazi.uz';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};
const COMPRESS = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt']);
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), accelerometer=(self), gyroscope=(self), magnetometer=(self)',
  'Strict-Transport-Security': 'max-age=31536000'
};

function cacheFor(rel) {
  if (rel === '/index.html') return 'public, max-age=0, must-revalidate';
  if (/^\/assets\/app\.[0-9a-f]+\.js$/.test(rel) || rel.startsWith('/vendor/') || rel.startsWith('/fonts/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (rel.startsWith('/assets/photos/')) return 'public, max-age=2592000';
  return 'public, max-age=86400';
}

/* Load every built file into memory once, with gzip and brotli copies of text files.
   The whole site is a few MB, so this keeps responses fast and avoids per-request disk reads. */
const files = new Map();
(function load(dir) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) { load(full); continue; }
    const rel = '/' + path.relative(DIST, full).split(path.sep).join('/');
    const ext = path.extname(name).toLowerCase();
    const body = fs.readFileSync(full);
    const entry = { body, type: TYPES[ext] || 'application/octet-stream', cache: cacheFor(rel) };
    if (COMPRESS.has(ext) && body.length > 1024) {
      entry.br = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
      entry.gz = zlib.gzipSync(body, { level: 9 });
    }
    files.set(rel, entry);
  }
})(DIST);
if (!files.has('/index.html')) { console.error('dist/index.html missing — run `node build.cjs --strict` first'); process.exit(1); }

function sendFile(req, res, entry, status) {
  const headers = { ...SECURITY, 'Content-Type': entry.type, 'Cache-Control': entry.cache, Vary: 'Accept-Encoding' };
  const accept = String(req.headers['accept-encoding'] || '');
  let body = entry.body;
  if (entry.br && /\bbr\b/.test(accept)) { body = entry.br; headers['Content-Encoding'] = 'br'; }
  else if (entry.gz && /\bgzip\b/.test(accept)) { body = entry.gz; headers['Content-Encoding'] = 'gzip'; }
  headers['Content-Length'] = body.length;
  res.writeHead(status || 200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

const server = http.createServer((req, res) => {
  const host = String(req.headers.host || '').toLowerCase();
  let url;
  try { url = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); return res.end(); }
  const p = url.pathname;

  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }

  // www.matematikamarkazi.uz → matematikamarkazi.uz
  if (host === 'www.' + CANONICAL) {
    res.writeHead(301, { Location: 'https://' + CANONICAL + req.url });
    return res.end();
  }

  if (p === '/api/lead') {
    return Promise.resolve(lead(req, res)).catch((e) => {
      console.error('[lead] unexpected error', e);
      if (!res.headersSent) { res.writeHead(500); res.end(); }
    });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  let rel;
  try { rel = decodeURIComponent(p); } catch (e) { rel = '/'; }
  if (rel.endsWith('/')) rel += 'index.html';
  const entry = files.get(rel) || files.get(rel + '.html');
  if (entry) return sendFile(req, res, entry);

  // One-page site: unknown page paths go home; unknown files are 404.
  if (!path.extname(rel)) { res.writeHead(302, { Location: '/' }); return res.end(); }
  res.writeHead(404, { ...SECURITY, 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.keepAliveTimeout = 65000;
server.listen(PORT, '0.0.0.0', () => console.log(`matematikamarkazi.uz serving ${files.size} files on :${PORT}`));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
