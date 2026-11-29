/* =====================================================================
   MATEMATIKA MARKAZI — page script.
   Bundled after data.js (ENDPOINT_URL & content), i18n.js and render.js.
   ===================================================================== */

/* ---------- Sending: the only place leads leave the page ---------- */
function submitLead(payload) {
  if (!ENDPOINT_URL) {
    console.log('[submitLead] ENDPOINT_URL is empty — not sent:', payload);
    return Promise.resolve({ ok: true, dryRun: true });
  }
  var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
  return fetch(ENDPOINT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    signal: ctrl ? ctrl.signal : undefined
  }).then(function (r) {
    if (timer) clearTimeout(timer);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  }, function (err) {
    if (timer) clearTimeout(timer);
    throw err;
  });
}

(function () {
  'use strict';
  var THREE_SRC = '/vendor/three-r149.min.js';
  var root = document.documentElement;
  var reduced = root.classList.contains('rm');
  var hasIO = 'IntersectionObserver' in window;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function get(obj, path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj); }
  function fmtG(s, g) { return String(s).split('{g}').join(g); }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt || false); }

  var state = { lang: 'uz', year: RESULTS.years[0], ms: -1, status: 'idle', attempted: false, touched: {}, sentBranch: '' };

  var el = {
    hdr: $('#hdr'), hero: $('#hero'), stage: $('#stage'), copy: $('#hero-copy'), ctas: $('#hero-ctas'),
    rail: $('#rail-fill'), hint: $('#hint'), canvas: $('#gl'), bar: $('#bar'), signup: $('#signup'),
    card: $('#ms-card'), sheet: $('#sheet'), resBody: $('#res-body'),
    form: $('#lead-form'), ok: $('#lead-ok'), name: $('#f-name'), phone: $('#f-phone'), comment: $('#f-comment')
  };

  /* ---------- observers ---------- */
  var rio = hasIO ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;
  function observeReveal(scope) { if (rio) $$('[data-reveal]:not(.in)', scope).forEach(function (n) { rio.observe(n); }); }

  var counted = {};
  var cio = hasIO ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { cio.unobserve(en.target); counted[state.year] = true; countUp(en.target); } });
  }, { threshold: 0.3 }) : null;

  function countUp(scope) {
    var nums = $$('[data-count]', scope);
    var goal = nums.map(function (n) { return Number(n.getAttribute('data-count')) || 0; });
    var t0 = performance.now(), dur = 1100;
    function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      nums.forEach(function (n, i) { n.textContent = String(Math.round(goal[i] * e)); });
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- results ---------- */
  function renderRes(mode) {
    el.resBody.innerHTML = renderResults(state.year, I18N[state.lang], RESULTS);
    $$('[data-year]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-year') === state.year)); });
    $$('[data-reveal]', el.resBody).forEach(function (n) { if (mode !== 'init') n.classList.add('in'); });
    observeReveal(el.resBody);
    var stats = $('.stats', el.resBody);
    if (!stats || reduced) return;
    if (mode === 'year') { countUp(stats); counted[state.year] = true; return; }
    if (!counted[state.year] && cio) {
      $$('[data-count]', stats).forEach(function (n) { n.textContent = '0'; });
      cio.observe(stats);
    }
  }
  $$('[data-year]').forEach(function (b) {
    on(b, 'click', function () { var y = b.getAttribute('data-year'); if (y === state.year) return; state.year = y; renderRes('year'); });
  });

  /* ---------- milestone card ---------- */
  function renderCard() {
    if (state.ms < 0) { el.card.hidden = true; return; }
    var m = MILESTONES[state.ms], d = I18N[state.lang].ms[m.id];
    $('#ms-card-step').textContent = (state.ms + 1) + ' / ' + MILESTONES.length;
    $('#ms-card-title').textContent = d.title;
    $('#ms-card-text').textContent = d.text;
    el.card.hidden = false;
  }
  function openMs(i) { state.ms = i; renderCard(); }
  function closeMs() { state.ms = -1; renderCard(); }
  $$('[data-ms]').forEach(function (b) { on(b, 'click', function () { openMs(Number(b.getAttribute('data-ms'))); }); });
  on($('#ms-close'), 'click', closeMs);
  on($('#ms-card-cta'), 'click', function () {
    var m = MILESTONES[state.ms];
    if (m && m.grade) pickGrade(m.grade);
    closeMs();
  });

  /* ---------- call sheet ---------- */
  var lastFocus = null;
  function onSheetKey(e) { if (e.key === 'Escape') closeSheet(); }
  function openSheet() {
    lastFocus = document.activeElement;
    el.sheet.hidden = false;
    $('#sheet-close').focus({ preventScroll: true });
    document.addEventListener('keydown', onSheetKey);
  }
  function closeSheet() {
    el.sheet.hidden = true;
    document.removeEventListener('keydown', onSheetKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-open-call]').forEach(function (b) { on(b, 'click', openSheet); });
  on($('#sheet-close'), 'click', closeSheet);
  on(el.sheet, 'click', function (e) { if (e.target === el.sheet) closeSheet(); });

  /* ---------- form ---------- */
  function phoneDigits(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.indexOf('998') === 0) d = d.slice(3);
    return d.slice(0, 9);
  }
  function formatPhone(v) {
    var d = phoneDigits(v);
    var parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    return '+998 ' + parts.join(' ');
  }
  function onPhoneInput() {
    var f = el.phone, raw = f.value;
    var pos = f.selectionStart == null ? raw.length : f.selectionStart;
    var rawDigits = raw.replace(/\D/g, '');
    var before = raw.slice(0, pos).replace(/\D/g, '').length - (rawDigits.indexOf('998') === 0 ? 3 : 0);
    var v = formatPhone(raw);
    if (v !== raw) f.value = v;
    var caret = 5, seen = 0;
    if (before > 0) {
      for (var i = 5; i < v.length; i++) { if (/\d/.test(v[i])) { seen++; if (seen === before) { caret = i + 1; break; } } }
      if (seen < before) caret = v.length;
    }
    if (document.activeElement === f) { try { f.setSelectionRange(caret, caret); } catch (e) {} }
    renderForm();
  }
  function values() {
    var g = $('input[name="grade"]:checked', el.form), b = $('input[name="branch"]:checked', el.form);
    return { name: el.name.value.trim(), digits: phoneDigits(el.phone.value), grade: g ? g.value : '', branch: b ? b.value : '', comment: el.comment.value.trim() };
  }
  function errors(v) { return { name: v.name.length < 2, phone: v.digits.length !== 9, grade: !v.grade, branch: !v.branch }; }
  function renderForm() {
    var v = values(), e = errors(v), t = state.touched, a = state.attempted;
    var showName = e.name && (a || t.name), showPhone = e.phone && (a || t.phone);
    $('#f-name-err').hidden = !showName; el.name.setAttribute('aria-invalid', String(!!showName));
    $('#f-phone-err').hidden = !showPhone; el.phone.setAttribute('aria-invalid', String(!!showPhone));
    $('#f-grade-err').hidden = !(e.grade && a); $('#f-grade-err').parentNode.classList.toggle('is-bad', !!(e.grade && a));
    $('#f-branch-err').hidden = !(e.branch && a); $('#f-branch-err').parentNode.classList.toggle('is-bad', !!(e.branch && a));
    $('#f-send-err').hidden = state.status !== 'error';
    var btn = $('#f-submit'), dict = I18N[state.lang].form;
    btn.disabled = state.status === 'sending';
    var lbl = $('#f-submit-label');
    lbl.textContent = state.status === 'sending' ? dict.sending : dict.submit;
  }
  function renderOk() {
    var b = BRANCHES.filter(function (x) { return x.id === state.sentBranch; })[0];
    if (!b) return;
    $('#ok-call').setAttribute('href', 'tel:' + b.phone);
    $('#ok-phone').textContent = b.phoneDisplay;
    $('#ok-branch').textContent = I18N[state.lang].branches.items[b.id].name;
  }
  function pickGrade(g) {
    var r = $('#f-grade-' + g);
    if (r) { r.checked = true; renderForm(); }
  }
  function submit(ev) {
    if (ev) ev.preventDefault();
    if (state.status === 'sending') return;
    var v = values(), e = errors(v);
    state.attempted = true;
    if (state.status === 'error') state.status = 'idle';
    renderForm();
    var bad = ['name', 'phone', 'grade', 'branch'].filter(function (k) { return e[k]; })[0];
    if (bad) {
      var target = { name: el.name, phone: el.phone, grade: $('input[name="grade"]', el.form), branch: $('input[name="branch"]', el.form) }[bad];
      if (target) target.focus();
      return;
    }
    var hp = $('input[name="website"]', el.form);
    var payload = {
      parent_name: v.name,
      phone: '+998' + v.digits,
      grade: Number(v.grade),
      branch: v.branch,
      comment: v.comment,
      language: state.lang,
      source: 'website'
    };
    state.status = 'sending';
    renderForm();
    var send = hp && hp.value ? Promise.resolve({ ok: true, spam: true }) : submitLead(payload);
    send.then(function () {
      state.status = 'done';
      state.sentBranch = v.branch;
      renderOk();
      el.form.hidden = true;
      el.ok.hidden = false;
      var card = el.ok.parentNode, r = card.getBoundingClientRect();
      if (r.top < 60 || r.top > window.innerHeight * 0.6) card.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    }).catch(function (err) {
      console.warn('[submitLead] failed', err);
      state.status = 'error';
      renderForm();
    });
  }
  on(el.form, 'submit', submit);
  on(el.phone, 'input', onPhoneInput);
  on(el.phone, 'focus', function () { if (!el.phone.value) el.phone.value = '+998 '; });
  on(el.name, 'input', renderForm);
  on(el.name, 'blur', function () { state.touched.name = true; renderForm(); });
  on(el.phone, 'blur', function () { state.touched.phone = true; renderForm(); });
  $$('input[type="radio"]', el.form).forEach(function (r) { on(r, 'change', renderForm); });
  $$('[data-pick-grade]').forEach(function (a) { on(a, 'click', function () { pickGrade(a.getAttribute('data-pick-grade')); }); });
  on($('#ok-again'), 'click', function () {
    el.form.reset();
    el.phone.value = '+998 ';
    state.status = 'idle'; state.attempted = false; state.touched = {};
    el.ok.hidden = true; el.form.hidden = false;
    renderForm();
    el.name.focus();
  });

  /* ---------- language ---------- */
  function applyLang(lang) {
    var d = I18N[lang];
    $$('[data-i18n]').forEach(function (n) {
      var s = get(d, n.getAttribute('data-i18n'));
      if (typeof s !== 'string') return;
      var g = n.getAttribute('data-g');
      n.textContent = g ? fmtG(s, g) : s;
    });
    $$('[data-i18n-attr]').forEach(function (n) {
      n.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf('='), s = get(d, pair.slice(i + 1));
        if (typeof s === 'string') n.setAttribute(pair.slice(0, i), s);
      });
    });
    document.title = d.meta.title;
    var md = $('meta[name="description"]');
    if (md) md.setAttribute('content', d.meta.description);
    root.setAttribute('lang', lang);
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    renderRes('lang');
    renderCard();
    renderForm();
    renderOk();
  }
  function switchLang(lang) {
    if (lang === state.lang || !I18N[lang]) return;
    var anchor = null;
    $$('[data-anchor]').forEach(function (n) { var top = n.getBoundingClientRect().top; if (top <= 80) anchor = { n: n, top: top }; });
    state.lang = lang;
    applyLang(lang);
    try { localStorage.setItem('mm-lang', lang); } catch (e) {}
    if (anchor) {
      var dy = anchor.n.getBoundingClientRect().top - anchor.top;
      if (Math.abs(dy) > 1) { try { window.scrollBy({ top: dy, behavior: 'instant' }); } catch (e) { window.scrollBy(0, dy); } }
    }
    measure();
    if (g) cacheAvoid();
  }
  $$('[data-lang]').forEach(function (b) { on(b, 'click', function () { switchLang(b.getAttribute('data-lang')); }); });

  /* ---------- scroll: header, sticky bar, hero copy, progress ---------- */
  var pT = 0, formVis = false, scrollQueued = false;
  function isPinned() { return root.classList.contains('gl') && window.innerHeight <= 1300; }
  function measure() {
    var r = el.hero.getBoundingClientRect();
    var total = r.height - el.stage.offsetHeight;
    var p = total > 4 ? clamp(-r.top / total, 0, 1) : 0;
    pT = p;
    var fade = isPinned() && el.stage.clientWidth < 1024;
    var op = fade ? 1 - smooth(0.16, 0.34, p) : 1;
    el.copy.style.opacity = op < 1 ? op.toFixed(3) : '';
    el.copy.style.transform = op < 1 && !reduced ? 'translate3d(0,' + ((op - 1) * 24).toFixed(1) + 'px,0)' : '';
    el.copy.style.visibility = op < 0.02 ? 'hidden' : '';
    if (el.rail) el.rail.style.transform = 'scaleY(' + p.toFixed(3) + ')';
    if (el.hint) el.hint.style.opacity = String(1 - smooth(0.02, 0.12, p));
    el.hdr.classList.toggle('is-solid', r.top < -20);
    var ctaGone;
    if (fade) ctaGone = p > 0.3 || r.bottom < 0;
    else { var c = el.ctas.getBoundingClientRect(); ctaGone = c.bottom < 64; }
    el.bar.classList.toggle('is-on', ctaGone && !formVis && el.sheet.hidden);
  }
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () { scrollQueued = false; measure(); });
  }
  on(window, 'scroll', onScroll, { passive: true });
  on(window, 'resize', function () { measure(); resize3d(); });
  if (hasIO) {
    new IntersectionObserver(function (ents) { ents.forEach(function (en) { formVis = en.isIntersecting; }); measure(); }, { threshold: 0.12 }).observe(el.signup);
  }

  /* =================================================================
     3D hero — "Maktabga yo'l". Loaded after the page is usable.
     ================================================================= */
  var g = null, running = false, heroVis = true, raf = 0, lastT = 0, firstFrame = false, pr = 1;
  var pS = 0, yaw = 0, yawT = 0, pitch = 0, pitchT = 0, px = 0, pxT = 0, py = 0, pyT = 0, dist = 10.5, sw = 1, sh = 1;
  var fN = 0, fT = 0, drag = null, gyroAsked = false, beta0 = null, frameCfg = { phi: 0.35, aim: 0.8 };
  var labels = $$('.ms-3d');

  function goStatic() {
    setRun(false);
    if (g) { try { g.r.dispose(); } catch (e) {} g = null; }
    root.classList.remove('gl');
    el.hero.classList.remove('is-3d');
    measure();
  }
  function setRun(want) {
    var go = !!want && !!g && !document.hidden && heroVis;
    if (go === running) return;
    running = go;
    if (go) { lastT = 0; raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
  }
  on(document, 'visibilitychange', function () { setRun(true); });
  if (hasIO) new IntersectionObserver(function (ents) { ents.forEach(function (en) { heroVis = en.isIntersecting; }); setRun(true); }, { threshold: 0 }).observe(el.stage);

  function loadThree() {
    if (!root.classList.contains('gl')) return;
    var s = document.createElement('script');
    s.src = THREE_SRC; s.async = true;
    s.onload = function () { try { initThree(); } catch (e) { console.warn(e); goStatic(); } };
    s.onerror = goStatic;
    document.head.appendChild(s);
    // On a very slow connection keep the static scene; only un-pin if the visitor hasn't started scrolling.
    setTimeout(function () { if (!g && window.scrollY < 10) goStatic(); }, 20000);
  }

  function buildLogoTiles(T, hit) {
    var D = 0.22, U = 1 / 50;
    var white = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    function rect(cx, cy, w, h) {
      var s = new T.Shape(), x0 = (cx - w / 2) * U, x1 = (cx + w / 2) * U, y0 = -(cy + h / 2) * U, y1 = -(cy - h / 2) * U;
      s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.lineTo(x0, y0);
      return s;
    }
    function circ(cx, cy, r) { var s = new T.Shape(); s.absarc(cx * U, -cy * U, r * U, 0, Math.PI * 2, false); return s; }
    function poly(pts, ox, oy) {
      var s = new T.Shape();
      pts.forEach(function (p, i) { var x = (p[0] - ox) * U, y = -(p[1] - oy) * U; if (i) s.lineTo(x, y); else s.moveTo(x, y); });
      return s;
    }
    function base(kind, color) {
      var mat = new T.MeshLambertMaterial({ color: color }), geo;
      if (kind === 'disc') { geo = new T.CylinderGeometry(0.5, 0.5, D, 40); geo.rotateX(Math.PI / 2); }
      else {
        var r = 11 * U, h = 0.5, s = new T.Shape();
        if (kind === 'right') { s.moveTo(-h, -h); s.lineTo(h - r, -h); s.absarc(h - r, -h + r, r, -Math.PI / 2, 0, false); s.lineTo(h, h - r); s.absarc(h - r, h - r, r, 0, Math.PI / 2, false); s.lineTo(-h, h); s.lineTo(-h, -h); }
        else { s.moveTo(h, -h); s.lineTo(h, h); s.lineTo(-h + r, h); s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-h, -h + r); s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false); s.lineTo(h, -h); }
        geo = new T.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 8 });
        geo.translate(0, 0, -D / 2);
      }
      var m = new T.Mesh(geo, mat); m.userData.ms = 4; hit.push(m); return m;
    }
    function tile(kind, color, shapes, hx, hy) {
      var grp = new T.Group();
      grp.add(base(kind, color));
      shapes.forEach(function (s) { var m = new T.Mesh(new T.ShapeGeometry(s), white); m.position.z = D / 2 + 0.004; grp.add(m); });
      grp.userData = { hx: hx, hy: hy };
      return grp;
    }
    var X = [[64.9, 16.5], [71.3, 16.5], [73.8, 21], [76.3, 16.5], [82.2, 16.5], [77.6, 24.5], [83.6, 33.6], [77.4, 33.6], [73.7, 27.2], [69.6, 33.6], [63.4, 33.6], [69.9, 24.5]];
    return [
      tile('disc', 0x19199a, [rect(-0.25, 0.05, 17.3, 3.9), circ(-0.25, -6.95, 2.95), circ(-0.25, 7.05, 2.95)], -0.5, 0.5), // ÷
      tile('right', 0x4968d7, [poly(X, 75, 25)], 0.5, 0.5),                                                              // ×
      tile('left', 0x4968d7, [rect(-0.25, -0.25, 17.3, 3.9)], -0.5, -0.5),                                                // −
      tile('disc', 0x19199a, [rect(-0.1, 0.25, 16.8, 3.9), rect(-0.1, 0.2, 3.9, 17)], 0.5, -0.5)                          // +
    ];
  }

  function initThree() {
    var T = window.THREE;
    if (!T || !el.canvas) { goStatic(); return; }
    var r;
    try {
      r = new T.WebGLRenderer({ canvas: el.canvas, antialias: (window.devicePixelRatio || 1) < 1.5, alpha: true, powerPreference: 'low-power' });
    } catch (e) { goStatic(); return; }
    on(el.canvas, 'webglcontextlost', function (e) { e.preventDefault(); goStatic(); });
    pr = Math.min(window.devicePixelRatio || 1, 2);
    r.setPixelRatio(pr);
    r.setClearColor(0xffffff, 0);

    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(38, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xffffff, 0xa9bcf2, 0.95));
    var sun = new T.DirectionalLight(0xffffff, 0.55);
    sun.position.set(6, 14, 9);
    scene.add(sun);

    function L(c) { return new T.MeshLambertMaterial({ color: c }); }
    var mTop = L(0xf8faff), mRoyal = L(0x4968d7), mSide = L(0x3550c6), mNavy = L(0x19199a), mTint = L(0x9cb4f7), mWhite = L(0xffffff), mPale = L(0xe3e9fb);
    var boxM = [mRoyal, mRoyal, mTop, mNavy, mSide, mSide];
    var R = 3.4, SY = 1.6, A = 1.2;
    function at(s) { return new T.Vector3(Math.sin(s * A) * R, s * SY, Math.cos(s * A) * R); }
    var hit = [], anchors = [];

    var badgeGeo = new T.CylinderGeometry(0.34, 0.34, 0.08, 6);
    for (var i = 0; i < 5; i++) {
      var big = i === 4, w = big ? 2.8 : 1.9, h = big ? 0.42 : 0.34;
      var m = new T.Mesh(new T.BoxGeometry(w, h, w), boxM);
      var p = at(i);
      m.position.copy(p); m.rotation.y = i * A; m.userData.ms = i;
      scene.add(m); hit.push(m);
      if (!big) {
        var b = new T.Mesh(badgeGeo, mTint);
        b.position.set(p.x, p.y + h / 2 + 0.04, p.z); b.rotation.y = i * A;
        scene.add(b);
      }
      var out = big ? 1.2 : 0.6;
      anchors.push(new T.Vector3(p.x + Math.sin(i * A) * out, p.y - h / 2, p.z + Math.cos(i * A) * out));
    }
    var stepGeo = new T.BoxGeometry(0.62, 0.18, 0.95);
    for (var j = 0; j < 4; j++) {
      for (var k = 1; k <= 2; k++) {
        var s = j + k / 3, q = at(s);
        q.y = s * SY - 0.08;
        var st = new T.Mesh(stepGeo, boxM);
        st.position.copy(q); st.rotation.y = s * A;
        scene.add(st);
      }
    }

    // the school on top
    var top = at(4), ty = top.y + 0.21;
    var body = new T.Mesh(new T.BoxGeometry(1.35, 0.9, 1.35), [mWhite, mWhite, mRoyal, mWhite, mPale, mPale]);
    body.position.set(top.x, ty + 0.45, top.z); body.rotation.y = 4 * A; body.userData.ms = 4;
    scene.add(body); hit.push(body);
    var roof = new T.Mesh(new T.ConeGeometry(1.08, 0.62, 4), mNavy);
    roof.position.set(top.x, ty + 0.9 + 0.31, top.z); roof.rotation.y = 4 * A + Math.PI / 4;
    scene.add(roof);
    var door = new T.Mesh(new T.BoxGeometry(0.3, 0.46, 0.05), mNavy);
    door.position.set(0, -0.22, 0.68); body.add(door);
    var winGeo = new T.BoxGeometry(0.24, 0.22, 0.05);
    [-0.42, 0.42].forEach(function (x) { var wv = new T.Mesh(winGeo, mTint); wv.position.set(x, 0.12, 0.68); body.add(wv); });

    // the 4 logo tiles, assembling as the visitor reaches the top
    var logo = new T.Group(), logoY = ty + 2.9;
    logo.position.set(top.x, logoY, top.z);
    scene.add(logo);
    var tiles = buildLogoTiles(T, hit);
    var scatter = [[-1.9, 1.1, 0.7, 0.7, -0.5, 0.4], [1.8, 1.6, -0.6, -0.4, 0.8, -0.3], [-1.5, -1.2, -0.5, 0.5, 0.6, 0.9], [1.7, -1.0, 0.6, -0.8, -0.4, -0.6]];
    tiles.forEach(function (t, n) { t.userData.sc = scatter[n]; logo.add(t); });

    // light confetti
    var fGeo = [new T.OctahedronGeometry(0.2), new T.TetrahedronGeometry(0.24), new T.IcosahedronGeometry(0.18, 0)];
    var fMat = [mTint, mWhite, mRoyal];
    var seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var floaters = [];
    for (var f = 0; f < 12; f++) {
      var fm = new T.Mesh(fGeo[f % 3], fMat[f % 3]);
      var a = rnd() * Math.PI * 2, rad = 5 + rnd() * 2.2;
      fm.position.set(Math.sin(a) * rad, -1.2 + rnd() * 9.5, Math.cos(a) * rad);
      fm.userData = { y0: fm.position.y, ph: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 };
      scene.add(fm); floaters.push(fm);
    }

    g = { T: T, r: r, scene: scene, cam: cam, R: R, SY: SY, A: A, hit: hit, anchors: anchors, logo: logo, logoY: logoY, tiles: tiles, floaters: floaters, ray: new T.Raycaster(), v: new T.Vector3(), ndc: new T.Vector2(), look: new T.Vector3() };
    resize3d();
    measure();
    pS = pT;
    setRun(true);
  }

  function resize3d() {
    if (!g) return;
    var w = el.stage.clientWidth || 1, h = el.stage.clientHeight || 1;
    sw = w; sh = h;
    g.r.setSize(w, h, false);
    g.cam.aspect = w / h;
    if (w >= 1024) { g.cam.setViewOffset(w, h, -w * 0.2, 0, w, h); frameCfg = { phi: 0.35, aim: 0.8 }; }
    else if (w >= 768) { g.cam.setViewOffset(w, h, 0, -h * 0.06, w, h); frameCfg = { phi: 0.25, aim: 0.92 }; }
    else { g.cam.setViewOffset(w, h, 0, -h * 0.03, w, h); frameCfg = { phi: 0.12, aim: 1 }; }
    g.cam.updateProjectionMatrix();
    dist = w < 768 ? 17 : (w < 1024 ? 16 : 14);
    cacheAvoid();
  }

  function frame(now) {
    if (!running || !g) return;
    raf = requestAnimationFrame(frame);
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;

    // keep mid-range phones at 30+ fps: drop to 1x pixels if frames run slow
    fN++; fT += dt;
    if (fN >= 90) {
      if (fT / fN > 0.036 && pr > 1) { pr = 1; g.r.setPixelRatio(1); resize3d(); }
      fN = 0; fT = 0;
    }

    var k = 1 - Math.exp(-dt * 5);
    pS += (pT - pS) * k;
    yaw += (yawT - yaw) * k; pitch += (pitchT - pitch) * k;
    px += (pxT - px) * k; py += (pyT - py) * k;

    var s = pS * 4, th = s * g.A, y = s * g.SY;
    var lift = smooth(3.1, 4, s);
    var phi = th + frameCfg.phi + yaw + px * 0.12;
    var D = dist - lift * 3;
    var aim = frameCfg.aim + (1 - frameCfg.aim) * lift;
    g.cam.position.set(Math.sin(phi) * D, y + 3.2 + lift * 0.6 + pitch + py * 0.45, Math.cos(phi) * D);
    g.look.set(Math.sin(th) * g.R * aim, y + 1.1 + lift * 1.8, Math.cos(th) * g.R * aim);
    g.cam.lookAt(g.look);

    var t = now / 1000, asm = smooth(0.5, 0.92, pS), inv = 1 - asm;
    g.logo.rotation.y = phi;
    g.logo.position.y = g.logoY + Math.sin(t * 0.8) * 0.06;
    for (var i = 0; i < g.tiles.length; i++) {
      var m = g.tiles[i], u = m.userData, sc = u.sc;
      var fl = Math.sin(t * 1.1 + i * 1.7) * 0.08 * (0.35 + inv);
      m.position.set(u.hx + sc[0] * inv, u.hy + sc[1] * inv + fl, sc[2] * inv);
      m.rotation.set(sc[3] * inv, sc[4] * inv, sc[5] * inv);
    }
    for (var j = 0; j < g.floaters.length; j++) {
      var fm = g.floaters[j], fu = fm.userData;
      fm.rotation.x += dt * fu.sp; fm.rotation.y += dt * fu.sp * 0.7;
      fm.position.y = fu.y0 + Math.sin(t * 0.6 + fu.ph) * 0.25;
    }
    g.r.render(g.scene, g.cam);
    placeLabels(s);
    if (!firstFrame) { firstFrame = true; el.hero.classList.add('is-3d'); }
  }

  var avoid = { right: 0, topBottom: 0, ctaTop: 1e9 };
  function cacheAvoid() {
    var sr = el.stage.getBoundingClientRect(), wide = sw >= 1024;
    var ht = $('.hero-top').getBoundingClientRect(), ct = el.ctas.getBoundingClientRect();
    avoid.right = wide ? ht.right - sr.left + 24 : 0;
    avoid.topBottom = wide ? 0 : ht.bottom - sr.top + 8;
    avoid.ctaTop = wide ? 1e9 : ct.top - sr.top - 8;
  }
  function placeLabels(s) {
    var act = Math.min(4, Math.round(s));
    var copyOn = !el.copy.style.opacity || Number(el.copy.style.opacity) > 0.4;
    for (var i = 0; i < labels.length; i++) {
      var n = labels[i];
      g.v.copy(g.anchors[i]).project(g.cam);
      var x = (g.v.x * 0.5 + 0.5) * sw, y = (-g.v.y * 0.5 + 0.5) * sh;
      var op = clamp(1.9 - Math.abs(i - s), 0, 1);
      if (g.v.z > 1 || x < 20 || x > sw - 20 || y < 70 || y > sh - 30) op = 0;
      var half = (n.offsetWidth || 120) / 2;
      if (avoid.right && x - half < avoid.right) op = 0;
      if (copyOn && (y < avoid.topBottom || y + 48 > avoid.ctaTop)) op = 0;
      n.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,10px)';
      n.style.opacity = op.toFixed(2);
      var live = op > 0.35;
      n.style.pointerEvents = live ? 'auto' : 'none';
      if (n.tabIndex !== (live ? 0 : -1)) n.tabIndex = live ? 0 : -1;
      var a = i === act ? '1' : '0';
      if (n.getAttribute('data-active') !== a) n.setAttribute('data-active', a);
    }
  }

  /* pointer: mouse tilt, drag to rotate, tap a step */
  function pointerDown(e) {
    if (!g || (e.target.closest && e.target.closest('button, a, input, .ms-card'))) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), yaw: yawT, pitch: pitchT, id: e.pointerId, type: e.pointerType, moved: 0 };
    if (e.pointerType === 'mouse' && el.canvas.setPointerCapture) { try { el.canvas.setPointerCapture(e.pointerId); } catch (err) {} }
  }
  function pointerMove(e) {
    if (e.pointerType === 'mouse' && !reduced) {
      var rc = el.stage.getBoundingClientRect();
      pxT = clamp(((e.clientX - rc.left) / rc.width - 0.5) * 2, -1, 1);
      pyT = clamp(((e.clientY - rc.top) / rc.height - 0.5) * 2, -1, 1);
    }
    if (!drag || drag.id !== e.pointerId) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
    yawT = clamp(drag.yaw - dx * 0.006, -0.8, 0.8);
    if (drag.type === 'mouse') pitchT = clamp(drag.pitch + dy * 0.01, -1.2, 1.5);
  }
  function pointerUp(e) {
    if (e.pointerType === 'touch') askGyro(); // pointerup counts as a user gesture on iOS
    var d = drag; drag = null;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved < 8 && performance.now() - d.t < 600) tap(e.clientX, e.clientY);
  }
  function tap(cx, cy) {
    if (!g) return;
    var rc = el.canvas.getBoundingClientRect();
    g.ndc.set(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1);
    g.ray.setFromCamera(g.ndc, g.cam);
    var hits = g.ray.intersectObjects(g.hit, false);
    if (hits.length && hits[0].object.userData.ms != null) openMs(hits[0].object.userData.ms);
  }
  function askGyro() {
    if (gyroAsked || !g) return;
    gyroAsked = true;
    var DO = window.DeviceOrientationEvent;
    if (!DO) return;
    function listen() {
      window.addEventListener('deviceorientation', function (ev) {
        if (ev.gamma == null || ev.beta == null) return;
        if (beta0 == null) beta0 = ev.beta;
        pxT = clamp(ev.gamma / 25, -1, 1);
        pyT = clamp((ev.beta - beta0) / 25, -1, 1);
      });
    }
    if (typeof DO.requestPermission === 'function') {
      try { DO.requestPermission().then(function (res) { if (res === 'granted') listen(); }).catch(function () {}); } catch (err) {}
    } else listen();
  }
  on(el.stage, 'pointerdown', pointerDown);
  on(el.stage, 'pointermove', pointerMove);
  on(el.stage, 'pointerup', pointerUp);
  on(el.stage, 'pointercancel', function () { drag = null; });
  on(el.stage, 'pointerleave', function (e) { if (e.pointerType === 'mouse') { pxT = 0; pyT = 0; } });

  /* ---------- start ---------- */
  var initial = 'uz';
  try {
    var qs = new URLSearchParams(location.search).get('lang');
    initial = I18N[qs] ? qs : (localStorage.getItem('mm-lang') || 'uz');
  } catch (e) {}
  if (rio) root.classList.add('rv');
  if (initial !== 'uz' && I18N[initial]) { state.lang = initial; applyLang(initial); }
  else { renderRes('init'); renderForm(); }
  observeReveal(document);
  measure();

  function whenIdle(fn) { if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 200); }
  if (document.readyState === 'complete') whenIdle(loadThree);
  else on(window, 'load', function () { whenIdle(loadThree); });
})();
