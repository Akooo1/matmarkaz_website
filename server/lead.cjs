/* POST /api/lead — receives the sign-up form from the page and forwards it to the CRM
   (Akooo1/math_cntr_crm, POST /api/veb-sayt/lid/). The CRM token stays on the server.

   Environment (Railway → website service → Variables):
     WEBSITE_LEAD_TOKEN  same value as WEBSITE_LEAD_TOKEN on the CRM's `web` service
                         (in the same Railway project: ${{web.WEBSITE_LEAD_TOKEN}})
     CRM_LEAD_URL        optional, default https://crm.matematikamarkazi.uz/api/veb-sayt/lid/ */
'use strict';

const DEFAULT_CRM_URL = 'https://crm.matematikamarkazi.uz/api/veb-sayt/lid/';
const BRANCHES = ['dagbetskiy', 'pavarot', 'qorasuv'];

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 8192) throw new Error('too_large');
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null');
}

// Only the page itself may post here (blocks other sites from using the form endpoint).
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser clients; the CRM still validates everything
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}

function clean(p) {
  if (!p || typeof p !== 'object') return null;
  const s = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const out = {
    parent_name: s(p.parent_name, 150),
    phone: s(p.phone, 20),
    grade: Number(p.grade),
    branch: s(p.branch, 40),
    comment: s(p.comment, 1000),
    language: p.language === 'ru' ? 'ru' : 'uz',
    source: 'website'
  };
  if (out.parent_name.length < 2) return null;
  if (!/^\+998\d{9}$/.test(out.phone)) return null;
  if (![2, 3, 4].includes(out.grade)) return null;
  if (!BRANCHES.includes(out.branch)) return null;
  return out;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { ok: false }); }
  if (!sameOrigin(req)) return send(res, 403, { ok: false });
  const token = process.env.WEBSITE_LEAD_TOKEN;
  if (!token) { console.error('[lead] WEBSITE_LEAD_TOKEN is not set'); return send(res, 503, { ok: false }); }

  let payload;
  try { payload = clean(await readBody(req)); } catch (e) { payload = null; }
  if (!payload) return send(res, 400, { ok: false, error: 'invalid' });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(process.env.CRM_LEAD_URL || DEFAULT_CRM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    if (r.ok) return send(res, 200, { ok: true });
    const text = await r.text().catch(() => '');
    console.error('[lead] CRM answered', r.status, text.slice(0, 300));
    return send(res, r.status === 400 ? 400 : 502, { ok: false });
  } catch (e) {
    console.error('[lead] CRM unreachable:', e.message);
    return send(res, 502, { ok: false });
  } finally {
    clearTimeout(timer);
  }
};
