/* =====================================================================
   KSAN Garage: one screen, no page scroll. The room is drawn by
   garage-gl.js; this file owns the cars, the panel, the engine and photos.
   Data: garage-data.js (window.GARAGE). Kept in this browser:
     ksan.garage.saved  { id: amount logged }      (savings)
     ksan.garage.paint  { id: "#hex" }              (paint)
     ksan.garage.mood   0 studio, 1 dusk, 2 rain
     IndexedDB "ksan-garage" → photos you add on this page
   Photos added here stay on this device; photos listed in the data
   (photos: [...]) are visible to every visitor.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.querySelector('[data-gv]'), DATA = window.GARAGE;
  if (!root || !DATA || !DATA.length) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var store = window.KSANStore.io;
  function money(n) { return '$' + Math.round(+n || 0).toLocaleString('en-CA'); }
  var logged = store('ksan.garage.saved') || {}, paints = store('ksan.garage.paint') || {};
  function saved(c) { return (+c.saved || 0) + (+logged[c.id] || 0); }
  function progress(c) { return c.price ? Math.min(100, saved(c) / c.price * 100) : 0; }
  function paintOf(c) { return paints[c.id] || c.color || '#c8c3b8'; }
  function kind(c) { return c.category === 'owned' ? (c.status === 'down' ? 'down' : 'ok') : c.category; }
  var KIND = { ok: 'Running', down: 'Off the road', target: 'Not owned, next up', locked: 'Locked' };
  /* bought cars and the service log live in the same record the Garage log app uses: ksan.garage.cars[id] */
  var GX = store('ksan.garage') || {}; if (!GX.cars) GX.cars = {}; var SLOT = store('ksan.garage.slots') || {};
  function rec(id) { var r = GX.cars[id] || (GX.cars[id] = {}); ['services', 'plans', 'mods', 'parts', 'photos'].forEach(function (k) { if (!Array.isArray(r[k])) r[k] = []; }); if (!r.needsDone) r.needsDone = {}; return r; }
  DATA = DATA.map(function (c) { var r = GX.cars[c.id] || {}, o = Object.assign({}, c); if (!c.locked && r.category) o.category = r.category; if (r.status) o.status = r.status; if (o.category === 'owned' && !o.status) o.status = 'operational'; return o; });
  function open_(c) { return (c.unlocks || []).some(function (id) { return DATA.some(function (x) { return x.id === id && x.category === 'owned'; }); }); }
  function slots() { DATA.forEach(function (c) { if (!c.unlocks) return; var s = SLOT[c.id], o = open_(c); c.locked = !(o && s); c.ready = o && !s; c.category = o && s ? 'target' : 'locked'; if (o && s) Object.assign(c, { make: s.make, model: s.model, year: s.year, price: s.price, like: s.like, color: s.color, trim: '', note: s.note, specs: {} }); else Object.assign(c, { make: '', model: o ? 'Choose a car' : 'Locked', year: '', price: 0 }); }); }
  slots();
  function pic(c, w, lights) { return window.KSANCarArt(Object.assign({}, c, { color: paintOf(c) }), { w: w, lights: lights }); }
  function sketch(c, mini) { return window.KSANCarSketch(Object.assign({}, c, { color: paintOf(c) }), { mini: mini }); }

  /* ---------- photos: IndexedDB ---------- */
  var DB = null;
  function db() {
    if (DB) return DB;
    DB = new Promise(function (res) {
      if (!window.indexedDB) return res(null);
      var r = indexedDB.open('ksan-garage', 1);
      r.onupgradeneeded = function () { var s = r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); s.createIndex('car', 'car'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); };
    });
    return DB;
  }
  function tx(mode) { return db().then(function (d) { return d ? d.transaction('photos', mode).objectStore('photos') : null; }); }
  function listPhotos(car) { return tx('readonly').then(function (s) { return s ? new Promise(function (res) { var q = s.index('car').getAll(car); q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { res([]); }; }) : []; }); }
  function addPhoto(car, blob) { return tx('readwrite').then(function (s) { return s && new Promise(function (res) { var q = s.add({ car: car, blob: blob, t: Date.now() }); q.onsuccess = res; q.onerror = res; }); }); }
  function delPhoto(id) { return tx('readwrite').then(function (s) { return s && new Promise(function (res) { var q = s.delete(id); q.onsuccess = res; q.onerror = res; }); }); }
  /* photos are shrunk in a worker (photo-worker.js), or here if the browser has no OffscreenCanvas */
  var wk = null, jobs = {}, jid = 0;
  function here(file) {
    return createImageBitmap(file).then(function (bm) { var k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas'); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k); cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height); return new Promise(function (res) { cv.toBlob(function (b) { res(b || file); }, 'image/jpeg', .86); }); }).catch(function () { return file; });
  }
  function shrink(file) {
    if (!window.OffscreenCanvas || !window.Worker) return here(file);
    if (!wk) { try { wk = new Worker('photo-worker.js'); } catch (e) { return here(file); } wk.onmessage = function (e) { var f = jobs[e.data.id]; delete jobs[e.data.id]; if (f) f(e.data.blob); }; wk.onerror = function () { Object.keys(jobs).forEach(function (k) { jobs[k](null); }); jobs = {}; }; }
    return new Promise(function (res) { jobs[++jid] = function (b) { res(b || here(file)); }; wk.postMessage({ id: jid, file: file }); });
  }

  /* ---------- state ---------- */
  var filter = store('ksan.garage.filter') || 'all', cur = null, slides = [], slideAt = 0, urls = [], tab = 'service', thumbs = {}, byId = {}; DATA.forEach(function (c) { byId[c.id] = c; });
  function visible() { return DATA.filter(function (c) { return filter === 'all' || c.category === filter || (filter === 'target' && c.unlocks); }); }
  var cv = $('[data-gl]'), GL = null; try { GL = window.KSANShowroom && window.KSANShowroom(cv); } catch (e) {} root.dataset.gl = GL ? 'on' : 'off';

  /* ---------- figures: read from the listed specs, nothing invented ---------- */
  function top(s, re) { var m, best = 0; re.lastIndex = 0; while ((m = re.exec(String(s || '')))) best = Math.max(best, +m[1]); return best; }
  function hp(c) { var s = c.specs || {}; return top(s['Output'] || s['Stock output'], /(\d{2,4})\s*hp/g); }
  function plan(c) { return top((c.specs || {})['Planned output'], /(\d{2,4})\s*hp/g); }
  function lbft(c) { var s = c.specs || {}; return top(s['Output'] || s['Stock output'], /(\d{2,4})\s*lb-ft/g) || (c.build && c.build[0] ? top(c.build[0].output, /(\d{2,4})\s*lb-ft/g) : 0); }

  /* ---------- strip ---------- */
  function list() {
    $$('[data-f]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.f === filter); });
    $('[data-gv-list]').innerHTML = visible().map(function (c) { return '<button type="button" class="gx-item' + (cur === c ? ' on' : '') + '" data-car="' + esc(c.id) + '" aria-label="' + esc(c.year + ' ' + c.make + ' ' + c.model + ', ' + KIND[kind(c)]) + '"><span data-thumb="' + esc(c.id) + '" style="--paint:' + esc(paintOf(c)) + '">' + (thumbs[c.id] ? '<img alt="" src="' + esc(thumbs[c.id]) + '">' : sketch(c, true)) + '</span><b>' + (c.category === 'owned' ? '' : LOCK) + esc(c.model) + '</b></button>'; }).join('');
  }
  var LOCK = '<svg class="gx-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 7V5a3.500 3.500 0 0 1 7 0v2M3.500 7h9v6.500h-9z"/></svg>';
  $('[data-gv-list]').addEventListener('click', function (e) { var b = e.target.closest('[data-car]'); if (b) show(byId[b.dataset.car]); });
  $('.gx-filter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; store('ksan.garage.filter', filter); list(); var v = visible(); if (v.length && v.indexOf(cur) < 0) show(v[0]); });
  function loadThumbs() { DATA.forEach(function (c) { var put = function (u) { thumbs[c.id] = u; var t = $('[data-thumb="' + c.id + '"]'); if (t) t.innerHTML = '<img alt="" src="' + esc(u) + '">'; }; if (c.photos && c.photos[0]) return put(c.photos[0]); listPhotos(c.id).then(function (p) { if (p.length) put(URL.createObjectURL(p[p.length - 1].blob)); }); }); }

  /* ---------- the car on the floor ---------- */
  var dx = 0, anim = 0;
  function seat() {   /* tell the room where the wheels touch down and where the headlamp is */
    var s = $('.gx-car canvas'); if (!s || !GL) return; var r = s.getBoundingClientRect(), g = cv.getBoundingClientRect(), k = r.width / 600; if (!k) return;
    var L = window.KSANCarArt.lamp(cur); if (L) GL.lamp(r.left - g.left + L[0] * k, g.bottom - (r.top + L[1] * k)); GL.place(r.left - g.left, g.bottom - (r.top + 200 * k), r.width, 200 * k);
  }
  function lit() { return root.classList.contains('lit'); }
  function picture() {   /* draw the car, and hand the same picture to the floor as its reflection */
    var h = $('.gx-car'); if (!h) return; var W = Math.min(2000, Math.max(900, Math.round((h.clientWidth || 800) * Math.min(2, window.devicePixelRatio || 1) / 100) * 100)), a = pic(cur, W, lit() && !cur.locked), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); h.textContent = ''; h.appendChild(c);
    if (!GL) return; var f = document.createElement('canvas'); f.width = 1024; f.height = 341; f.getContext('2d').drawImage(a, 0, 0, a.width, a.width / 3, 0, 0, 1024, 341); GL.car(f); seat();
  }
  function roll(dir) {
    var el = $('.gx-car'); if (!el) return; cancelAnimationFrame(anim); if (still) { el.style.transform = ''; return seat(); }
    var t0 = performance.now(), w = root.clientWidth * .5 * dir;
    (function f(t) { var p = Math.min(1, (t - t0) / 720), e = 1 - Math.pow(1 - p, 4); dx = w * (1 - e); el.style.transform = p < 1 ? 'translate3d(' + dx.toFixed(1) + 'px,0,0)' : ''; el.style.opacity = Math.min(1, p * 3); seat(); if (p < 1) anim = requestAnimationFrame(f); })(t0);
  }
  addEventListener('resize', function () { requestAnimationFrame(seat); }); if (window.ResizeObserver) new ResizeObserver(seat).observe($('.gx-stage'));
  $('.gx-stage').addEventListener('pointermove', function (e) { if (GL && e.pointerType === 'mouse') GL.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });

  /* ---------- show a car ---------- */
  function show(c, dir) {
    if (!c) return; adding = ''; editing = null; var from = cur, swap = cur !== c; cur = c; engine.stop(); say('');
    $$('.gx-item').forEach(function (b) { b.classList.toggle('on', b.dataset.car === c.id); }); var on = $('.gx-item.on'); if (on) { var bx = on.parentNode; bx.scrollLeft = Math.max(0, on.offsetLeft - bx.offsetLeft - bx.clientWidth / 2 + on.offsetWidth / 2); }
    $('[data-name]').textContent = (c.make + ' ' + c.model).trim(); $('.gx-ctl').classList.toggle('off', !!c.locked); if (GL) GL.lights(lit() && !c.locked); $('[data-trim]').textContent = [c.year].concat(String(c.trim || '').split(' · ')).filter(Boolean).join(', '); var st = $('[data-state]'); st.textContent = (c.ready ? 'Open: pick your next car' : c.locked ? 'Opens when you own the C300, 320i or A3' : KIND[kind(c)]) + (kind(c) === 'down' && c.location && c.location !== 'Not set' ? ', at ' + c.location : ''); st.dataset.k = kind(c);
    try { history.replaceState(null, '', '#' + c.id); } catch (e) {}
    var T = tabsOf(c); if (!T.some(function (t) { return t[0] === tab; })) tab = T[0][0]; $('[data-tabs]').innerHTML = T.map(function (t) { return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('');
    slideAt = 0; media(c, swap ? dir || (from && DATA.indexOf(c) < DATA.indexOf(from) ? -1 : 1) : 0); pane();
  }
  function tabsOf(c) { if (c.locked) return [['slot', c.ready ? 'Choose' : 'Locked']]; return [c.category === 'owned' ? ['service', 'Service'] : null, ['specs', 'Specs'], c.about ? ['about', 'About'] : null, c.build ? ['build', 'Upgrades'] : null, ['compare', 'Compare'], c.category !== 'owned' ? ['savings', 'Savings'] : null, ['paint', 'Paint'], ['photos', 'Photos']].filter(Boolean); }
  $('[data-tabs]').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) pick(b.dataset.t); });
  function pick(t) { tab = t; $$('[data-t]').forEach(function (x) { x.setAttribute('aria-selected', x.dataset.t === t); }); pane(); }
  function step(n) { var v = visible(), i = v.indexOf(cur); show(v[(i + n + v.length) % v.length], n); }
  $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.step); }); });

  /* the drawing first, then every photo */
  function media(c, dir) {
    var old = urls; urls = []; var pub = (c.photos || []).map(function (src) { return { src: src }; });
    function put(mine) {
      slides = [{ drawing: true }].concat(pub, mine.map(function (p) { var u = URL.createObjectURL(p.blob); urls.push(u); return { src: u }; }));
      $('[data-slides]').innerHTML = slides.map(function (s, i) { return s.drawing ? '<figure class="gx-slide draw"><div class="gx-car k-' + kind(c) + '"></div></figure>' : '<figure class="gx-slide"><img alt="' + esc(c.make + ' ' + c.model) + ' photo ' + i + '" src="' + esc(s.src) + '" decoding="async"></figure>'; }).join('');
      $('[data-pics]').hidden = slides.length < 2; go(Math.min(slideAt, slides.length - 1)); old.forEach(function (u) { URL.revokeObjectURL(u); }); old = [];
    }
    put([]); picture(); if (dir) roll(dir); else seat();
    return listPhotos(c.id).then(function (mine) { if (cur === c && mine.length) { put(mine); picture(); seat(); } });
  }
  function go(i) { slideAt = (i + slides.length) % slides.length; $$('.gx-slide').forEach(function (f, j) { f.classList.toggle('on', j === slideAt); }); $('[data-dots]').textContent = (slideAt + 1) + ' / ' + slides.length; }
  $$('[data-sl]').forEach(function (b) { b.addEventListener('click', function () { go(slideAt + +b.dataset.sl); }); });
  (function (el) { var x0 = null; el.addEventListener('pointerdown', function (e) { x0 = e.clientX; }, { passive: true }); el.addEventListener('pointerup', function (e) { if (x0 == null || e.target.closest('button')) { x0 = null; return; } var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }, { passive: true }); })($('[data-media]'));
  function upload(c, files) {
    files = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); }).slice(0, 12); if (!files.length) return; say('Saving ' + files.length + (files.length === 1 ? ' photo…' : ' photos…'));
    Promise.all(files.map(shrink)).then(function (B) { return B.reduce(function (p, b) { return p.then(function () { return addPhoto(c.id, b); }); }, Promise.resolve()); }).then(function () { say('Saved on this device.'); loadThumbs(); if (cur === c) { media(c, 0); pane(); } });
  }

  /* ---------- panel ---------- */
  function dl(o) { return '<dl class="gx-dl">' + o.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function big(c) { var p = hp(c), q = plan(c), t = lbft(c); return p ? '<div class="gx-big"><p><b>' + p + '</b> hp' + (q > p ? '<small>' + q + ' planned</small>' : '') + '</p>' + (t ? '<p><b>' + t + '</b> lb-ft</p>' : '') + '</div>' : ''; }
  function pane() {
    var c = cur, p = $('[data-pane]'), h = '';
    if (tab === 'service') h = service(c);
    else if (tab === 'slot') h = slot(c);
    else if (tab === 'specs') {
      var S = c.specs || {}, R = Object.keys(S).map(function (k) { return [k, esc(S[k])]; }); if (c.interior) R.push(['Interior', esc(c.interior)]);
      if (c.category !== 'owned') R.push(['Budget', c.price ? money(c.price) : 'not set'], ['Timeline', esc(c.timeline || 'open')]);
      h = big(c) + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + dl(R) + ((c.mods || []).length ? '<h3>Work done</h3><ul class="gx-ul">' + c.mods.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '');
    } else if (tab === 'about') h = '<div class="gx-about"><p>' + esc(c.about).replace(/\n\n/g, '</p><p>') + '</p></div>';
    else if (tab === 'build') {
      var N = function (s) { return top(String(s.output), /(\d{2,4})\s*hp/g); }, mx = Math.max.apply(null, c.build.map(N));
      h = '<ol class="gx-build">' + c.build.map(function (s) { return '<li' + (c.sitsAt && c.sitsAt.stage === s.stage ? ' class="sit"' : '') + '><div><b>' + esc(s.stage) + '</b><span>' + esc(String(s.output).replace(' · ', ', ')) + '</span></div><i style="--p:' + (mx ? N(s) / mx : 0).toFixed(3) + '"></i><p>' + s.parts.map(esc).join('. ') + '.</p></li>'; }).join('') + '</ol>' + (c.buildNote ? '<p class="fine">' + esc(c.buildNote) + '</p>' : '');
    } else if (tab === 'compare') {
      var o = byId[pane.vs] && pane.vs !== c.id ? byId[pane.vs] : c.id !== 'camry' && byId.camry || DATA.filter(function (x) { return x !== c; })[0], row = function (n, a, b, u) { var m = Math.max(a, b) || 1; return '<div class="gx-vs"><h3>' + n + '</h3>' + [[c, a], [o, b]].map(function (x, i) { return '<p' + (i ? ' class="o"' : '') + '><span>' + esc(x[0].model) + '</span><i style="--p:' + (x[1] / m).toFixed(3) + '"></i><b>' + (x[1] ? (u === '$' ? money(x[1]) : x[1] + u) : 'not listed') + '</b></p>'; }).join('') + '</div>'; };
      h = '<label class="gx-sel">Against <select data-vs>' + DATA.filter(function (x) { return x !== c && !x.locked; }).map(function (x) { return '<option value="' + esc(x.id) + '"' + (x === o ? ' selected' : '') + '>' + esc(x.make + ' ' + x.model) + '</option>'; }).join('') + '</select></label>' + row('Power', hp(c), hp(o), ' hp') + row('Torque', lbft(c), lbft(o), ' lb-ft') + (hp(c) && hp(o) ? '<p class="gx-line">The ' + esc(c.model) + ' has ' + (hp(c) === hp(o) ? 'the same power as the ' + esc(o.model) : Math.abs(hp(c) - hp(o)) + ' hp ' + (hp(c) > hp(o) ? 'more' : 'less') + ' than the ' + esc(o.model)) + '.</p>' : '') + dl(['Engine', 'Gearbox', 'Drive'].filter(function (k) { return (c.specs || {})[k] && (o.specs || {})[k]; }).map(function (k) { return [k, esc(c.specs[k]) + '<br><small>' + esc(o.specs[k]) + '</small>']; }));
    } else if (tab === 'savings') {
      h = '<div class="gx-big"><p><b>' + money(saved(c)) + '</b>' + (c.price ? ' of ' + money(c.price) : '') + '</p></div><i class="gx-prog" style="--p:' + (progress(c) / 100).toFixed(3) + '"></i><p>' + (c.price ? money(Math.max(0, c.price - saved(c))) + ' to go.' : 'No budget is set for this one in garage-data.js.') + '</p><form class="gx-log" data-log><input name="amt" type="number" min="1" max="1000000" step="1" inputmode="numeric" placeholder="Amount" aria-label="Amount saved, CAD" required><button class="btn primary">Add</button><button type="button" class="btn" data-reset>Clear</button></form><p class="fine">Kept in this browser only.</p><button type="button" class="btn" data-bought>I bought it</button>';
    } else if (tab === 'photos') h = '<label class="btn primary gx-up">Add photos<input type="file" accept="image/*" multiple data-upload class="sr-only"></label><p class="fine">Photos added here stay on this device. To show one to everyone, list it under photos in garage-data.js.</p><div class="gx-grid" data-pgrid></div>';
    else if (tab === 'paint') { var SW = ['#c8c3b8', '#e9e9e6', '#111214', '#2b3440', '#8a8f96', '#c9ccd1', '#2f6fed', '#14325c', '#8a1c22', '#d7261e', '#1f5b3a', '#f2b705', '#ff5a1f', '#5b2a86']; h = '<div class="gx-sw" role="group" aria-label="Paint">' + SW.map(function (s) { return '<button type="button" style="--c:' + s + '" data-sw="' + s + '" aria-label="Paint ' + s + '" aria-pressed="' + (paintOf(c).toLowerCase() === s) + '"></button>'; }).join('') + '</div><div class="gx-log"><input type="color" value="' + esc(paintOf(c)) + '" data-swc aria-label="Custom colour"><button type="button" class="btn" data-sw="">Factory colour</button></div>'; }
    p.innerHTML = h; p.scrollTop = 0; wire(c, p);
  }
  /* ---------- service log: what was done, when, at what distance, and with what ---------- */
  var KINDS = [['Oil & filter', 'Oil type, e.g. 5W-30', 8000, 6], ['Front brakes', 'Pads or rotors, brand', 0, 0], ['Rear brakes', 'Pads or rotors, brand', 0, 0], ['Brake fluid', 'DOT 3 or DOT 4', 0, 24], ['Tires', 'Brand, size, season', 0, 0], ['Battery', 'Group size, brand', 0, 0], ['Coolant', 'Type', 0, 60], ['Transmission fluid', 'Type', 60000, 0], ['Spark plugs', 'Part number', 100000, 0], ['Engine air filter', 'Part number', 24000, 24], ['Cabin air filter', 'Part number', 24000, 12], ['Alternator', 'Brand, part number', 0, 0], ['Other', 'What was used', 0, 0]], TOP = ['Oil & filter', 'Front brakes', 'Rear brakes', 'Tires'], editing = null, adding = '';
  function km(n) { return (+n || 0).toLocaleString('en-CA') + ' km'; }
  function odo(r) { return r.services.reduce(function (m, s) { return Math.max(m, +s.odo || 0); }, +r.odometer || 0); }
  function since(d) { var n = Math.round((Date.now() - new Date(d + 'T12:00')) / 864e5); return n < 1 ? 'today' : n < 60 ? n + (n === 1 ? ' day ago' : ' days ago') : Math.round(n / 30.4) + ' months ago'; }
  function dayOf(d) { var x = new Date(d + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function service(c) {
    var r = rec(c.id), L = r.services.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (+b.odo || 0) - (+a.odo || 0); }), now = odo(r), last = function (k) { return L.filter(function (s) { return s.item === k; })[0]; };
    if (adding || editing) {
      var e = editing || { item: adding, date: today(), odo: '', product: '', parts: '', notes: '' }, K = KINDS.filter(function (k) { return k[0] === e.item; })[0] || KINDS[12];
      return '<form class="gx-sf" data-sf><h3>' + (editing ? 'Edit entry' : 'Log work') + '</h3><label>Work<select name="item">' + KINDS.map(function (k) { return '<option' + (k[0] === e.item ? ' selected' : '') + '>' + esc(k[0]) + '</option>'; }).join('') + (editing && !KINDS.some(function (k) { return k[0] === e.item; }) ? '<option selected>' + esc(e.item) + '</option>' : '') + '</select></label><div><label>Date<input type="date" name="date" required max="' + today() + '" value="' + esc(e.date) + '"></label><label>Odometer, km<input type="number" name="odo" min="0" max="2000000" inputmode="numeric" value="' + esc(e.odo || '') + '"></label></div><label>What was used<input name="product" maxlength="80" placeholder="' + esc(K[1]) + '" value="' + esc(e.product || '') + '"></label><label>Cost, CAD<input type="number" name="parts" min="0" max="100000" step="0.01" inputmode="decimal" value="' + esc(e.parts || '') + '"></label><label>Notes<textarea name="notes" maxlength="400" rows="3">' + esc(e.notes || '') + '</textarea></label><div class="gx-log"><button class="btn primary">Save</button><button type="button" class="btn" data-sx>Cancel</button></div></form>';
    }
    return '<form class="gx-odo" data-of><label>Odometer now<input name="odo" type="number" min="0" max="2000000" inputmode="numeric" placeholder="km" value="' + (now || '') + '"></label><button class="btn">Set</button></form>' +
      '<div class="gx-last">' + TOP.map(function (k) { var s = last(k), K = KINDS.filter(function (x) { return x[0] === k; })[0], left = s && +s.odo && now ? now - s.odo : null, due = s && ((K[2] && left !== null && left >= K[2]) || (K[3] && (Date.now() - new Date(s.date + 'T12:00')) / 2.63e9 >= K[3])); return '<button type="button" data-sa="' + esc(k) + '"' + (due ? ' class="due"' : '') + '><b>' + esc(k) + '</b>' + (s ? '<span>' + esc(s.product || 'done') + '</span><small>' + dayOf(s.date) + (left !== null ? ', ' + km(left) + ' ago' : ', ' + since(s.date)) + (due ? '. Likely due' : '') + '</small>' : '<span class="no">Not logged</span><small>Press to add</small>') + '</button>'; }).join('') + '</div>' +
      '<div class="gx-sh"><h3>History</h3><button type="button" class="btn small primary" data-sa="Other">Log work</button>' + (L.length ? '<button type="button" class="btn small" data-scsv>CSV</button>' : '') + '</div>' + (L.length ? '<ol class="gx-hist">' + L.map(function (s) { var cost = (+s.parts || 0) + (+s.labour || 0); return '<li><div><b>' + esc(s.item) + '</b><time>' + dayOf(s.date) + '</time></div><p>' + [s.product ? esc(s.product) : '', +s.odo ? km(s.odo) : '', cost ? '$' + cost.toFixed(2) : ''].filter(Boolean).join(', ') + '</p>' + (s.notes ? '<p class="fine">' + esc(s.notes) + '</p>' : '') + '<button type="button" data-se="' + esc(s.id) + '">Edit</button><button type="button" data-sd="' + esc(s.id) + '">Delete</button></li>'; }).join('') + '</ol>' : '<p class="fine">Nothing logged yet. Entries stay in this browser and show in Garage log too.</p>');
  }
  function saveGX() { var f = store('ksan.garage'); if (f && f.custom) GX.custom = f.custom; store('ksan.garage', GX); }
  function wireService(c, p) {
    var r = rec(c.id), f = $('[data-sf]', p), o = $('[data-of]', p);
    if (o) o.addEventListener('submit', function (e) { e.preventDefault(); var v = Math.round(+o.odo.value) || 0, m = r.services.reduce(function (a, s) { return Math.max(a, +s.odo || 0); }, 0); if (v && v < m) { say('The log already has ' + km(m) + '.'); return; } r.odometer = v; saveGX(); say('Odometer saved.'); pane(); });
    $$('[data-sa]', p).forEach(function (b) { b.addEventListener('click', function () { adding = b.dataset.sa; editing = null; pane(); $('[data-sf]').product.focus(); }); });
    $$('[data-se]', p).forEach(function (b) { b.addEventListener('click', function () { editing = r.services.filter(function (s) { return s.id === b.dataset.se; })[0]; pane(); }); });
    $$('[data-sd]', p).forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Delete this entry?')) return; r.services = r.services.filter(function (s) { return s.id !== b.dataset.sd; }); saveGX(); pane(); }); });
    var x = $('[data-scsv]', p); if (x) x.addEventListener('click', function () { var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['Date', 'Work', 'Used', 'Odometer km', 'Cost CAD', 'Notes']].concat(r.services.map(function (s) { return [s.date, s.item, s.product, s.odo, (+s.parts || 0) + (+s.labour || 0), s.notes]; })).map(function (l) { return l.map(q).join(','); }).join('\r\n')], { type: 'text/csv' })); a.download = 'service-' + c.id + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); });
    if (!f) return; $('[data-sx]', f).addEventListener('click', function () { adding = ''; editing = null; pane(); });
    f.item.addEventListener('change', function () { var K = KINDS.filter(function (k) { return k[0] === f.item.value; })[0]; if (K) f.product.placeholder = K[1]; });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var t = function (v, n) { return String(v || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n); }, s = { date: f.date.value, item: t(f.item.value, 80), odo: Math.round(+f.odo.value) || '', product: t(f.product.value, 80), parts: Math.round((+f.parts.value || 0) * 100) / 100, notes: t(f.notes.value, 400) }; if (!s.date) return;
      if (editing) Object.assign(editing, s); else r.services.unshift(Object.assign({ id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), labour: 0, plan: '' }, s));
      if (+s.odo > (+r.odometer || 0)) r.odometer = +s.odo; r.plans.forEach(function (q) { if (q.item === s.item) { q.lastKm = +s.odo || q.lastKm || 0; q.lastDate = s.date; } }); adding = ''; editing = null; saveGX(); say('Saved.'); pane();
    });
  }
  /* ---------- the two covered cars ---------- */
  function slot(c) {
    if (!c.ready) return '<p>Two bays are held for what comes after your next car.</p><ul class="gx-ul">' + (c.unlocks || []).map(function (id) { return byId[id] ? '<li>' + esc(byId[id].make + ' ' + byId[id].model) + ', not owned yet</li>' : ''; }).join('') + '</ul><p>Buy any one of these and both covers come off. Then you choose what goes here.</p>';
    return '<form class="gx-sf" data-slf><h3>What goes here?</h3><label>Make<input name="make" maxlength="30" required></label><label>Model<input name="model" maxlength="40" required></label><div><label>Year<input name="year" maxlength="9"></label><label>Budget, CAD<input name="price" type="number" min="0" max="5000000"></label></div><label>Closest shape<select name="like"><option value="c300">Long-hood sedan</option><option value="320i">Sport sedan</option><option value="a3">Compact sedan</option><option value="civic">Low-roof sedan</option></select></label><label>Why this one<textarea name="note" maxlength="400" rows="2"></textarea></label><div class="gx-log"><button class="btn primary">Take the cover off</button></div></form>';
  }
  function wire(c, p) {
    if (tab === 'service') return wireService(c, p);
    var sl = $('[data-slf]', p); if (sl) sl.addEventListener('submit', function (e) { e.preventDefault(); SLOT[c.id] = { make: sl.make.value.trim().slice(0, 30), model: sl.model.value.trim().slice(0, 40), year: sl.year.value.trim().slice(0, 9), price: Math.max(0, +sl.price.value || 0), like: sl.like.value, note: sl.note.value.trim().slice(0, 400), color: '#8a8f96' }; store('ksan.garage.slots', SLOT); slots(); list(); show(c); });
    var bt = $('[data-bought]', p); if (bt) bt.addEventListener('click', function () { if (!confirm('Mark the ' + c.make + ' ' + c.model + ' as owned? It moves to your cars and unlocks the two covered bays.')) return; var r = rec(c.id); r.category = 'owned'; r.status = 'operational'; saveGX(); c.category = 'owned'; c.status = 'operational'; slots(); list(); tab = 'service'; show(c); say('Congratulations. Two more bays are open.'); });
    var f = $('[data-log]', p), v = $('[data-vs]', p), u = $('[data-upload]', p), cc = $('[data-swc]', p), g = $('[data-pgrid]', p);
    if (f) { f.addEventListener('submit', function (e) { e.preventDefault(); var n = Math.round(+f.amt.value); if (!(n >= 1 && n <= 1e6)) return; logged[c.id] = (+logged[c.id] || 0) + n; store('ksan.garage.saved', logged); pane(); }); $('[data-reset]', p).addEventListener('click', function () { if (!confirm('Clear the savings logged in this browser for this car?')) return; delete logged[c.id]; store('ksan.garage.saved', logged); pane(); }); }
    if (v) v.addEventListener('change', function () { pane.vs = v.value; pane(); $('[data-vs]').focus(); });
    if (u) u.addEventListener('change', function () { upload(c, u.files); });
    if (g) listPhotos(c.id).then(function (ph) { if (!g.isConnected) return; g.innerHTML = ph.map(function (x) { var s = URL.createObjectURL(x.blob); urls.push(s); return '<figure><img alt="" src="' + s + '"><button type="button" data-del="' + x.id + '" aria-label="Delete photo">×</button></figure>'; }).join(''); $$('[data-del]', g).forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Delete this photo from this browser?')) return; delPhoto(+b.dataset.del).then(function () { delete thumbs[c.id]; list(); loadThumbs(); media(c, 0); pane(); }); }); }); });
    $$('[data-sw]', p).forEach(function (b) { b.addEventListener('click', function () { setPaint(c, b.dataset.sw); }); }); if (cc) cc.addEventListener('input', function () { setPaint(c, cc.value); });
  }
  function setPaint(c, v) {
    if (v) paints[c.id] = v; else delete paints[c.id]; store('ksan.garage.paint', paints); picture(); if (slideAt) go(0);
    var t = $('[data-thumb="' + c.id + '"]'); if (t) { t.style.setProperty('--paint', paintOf(c)); if (!thumbs[c.id]) t.innerHTML = sketch(c, true); } $$('[data-sw]').forEach(function (b) { b.setAttribute('aria-pressed', !!b.dataset.sw && paintOf(c).toLowerCase() === b.dataset.sw); });
  }

  /* ---------- engine: a synthesized note at the right firing frequency, and a rev counter ---------- */
  function say(t) { $('[data-say]').textContent = t; }
  var engine = (function () {
    var tc = $('[data-tach]'), x = tc.getContext('2d'), B = $('[data-start]'), R = $('[data-rev]'), rpm = 0, on = 0, gas = 0, raf = 0, last = 0, ac = null, N = null;
    function cyl(c) { return /6/.test((/(?:i|inline-|flat-|V)\s?(\d)/i.exec((c.specs || {}).Engine || '') || [])[1] || '') ? 6 : 4; }
    function face() {
      var css = getComputedStyle(root), W = 264, c = W / 2, a0 = Math.PI * .75, a1 = Math.PI * 2.25, at = function (r) { return a0 + (a1 - a0) * r / 8000; }; x.clearRect(0, 0, W, W); x.lineCap = 'butt';
      x.beginPath(); x.arc(c, c, 118, 0, 7); x.fillStyle = 'rgba(8,8,10,.72)'; x.fill();
      x.lineWidth = 9; x.strokeStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(c, c, 106, a0, a1); x.stroke(); x.strokeStyle = '#ff6a26'; x.beginPath(); x.arc(c, c, 106, a0, at(Math.min(8000, rpm))); x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '500 19px ' + (css.getPropertyValue('--sans') || 'sans-serif'); for (var i = 0; i <= 8; i++) { var a = at(i * 1000); x.fillText(i, c + Math.cos(a) * 83, c + Math.sin(a) * 83); }
      var q = at(Math.min(8000, rpm)); x.strokeStyle = '#ff6a26'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(c + Math.cos(q) * 30, c + Math.sin(q) * 30); x.lineTo(c + Math.cos(q) * 68, c + Math.sin(q) * 68); x.stroke();
      x.fillStyle = '#fff'; x.font = '600 30px ' + (css.getPropertyValue('--sans') || 'sans-serif'); x.fillText(Math.round(rpm / 50) * 50, c, c + 52); x.font = '400 17px ' + (css.getPropertyValue('--sans') || 'sans-serif'); x.fillStyle = 'rgba(255,255,255,.65)'; x.fillText('rpm', c, c + 78);
    }
    function audio() {
      if (N) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { return; }
      var g = ac.createGain(), lp = ac.createBiquadFilter(), sh = ac.createWaveShaper(), cu = new Float32Array(257), nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0), ns = ac.createBufferSource(), ng = ac.createGain(), o = [[1, .5, 'sawtooth'], [.5, .42, 'triangle'], [2, .16, 'square'], [.25, .22, 'sine']].map(function (p) { var s = ac.createOscillator(), v = ac.createGain(); s.type = p[2]; v.gain.value = p[1]; s.connect(v).connect(sh); s.start(); return [s, p[0]]; });
      for (var i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 2.2); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; sh.curve = cu; ns.buffer = nb; ns.loop = true; ng.gain.value = .04; ns.connect(ng).connect(lp); ns.start(); lp.type = 'lowpass'; g.gain.value = 0; sh.connect(lp).connect(g).connect(ac.destination); N = { g: g, lp: lp, o: o, ns: ns };
    }
    function quiet() { if (!N) return; var n = N; N = null; n.g.gain.setTargetAtTime(0, ac.currentTime, .06); setTimeout(function () { n.o.forEach(function (s) { s[0].stop(); }); n.ns.stop(); n.g.disconnect(); }, 500); }
    function tick(t) {
      raf = 0; var dt = Math.min(.05, (t - (last || t)) / 1000); last = t; var goal = on === 2 ? (gas ? 7200 : 820 + Math.sin(t / 90) * 14) : on === 1 ? 240 + Math.sin(t / 55) * 60 : 0; rpm += (goal - rpm) * Math.min(1, dt * (goal > rpm ? 3.1 : 2.3)); if (gas && rpm > 6900) rpm = 6500; if (!on && rpm < 8) rpm = 0; face();
      if (N) { var f = Math.max(8, rpm / 60 * cyl(cur) / 2), T = ac.currentTime; N.o.forEach(function (s) { s[0].frequency.setTargetAtTime(f * s[1], T, .02); }); N.lp.frequency.setTargetAtTime(260 + rpm * .32 + (gas ? 700 : 0), T, .04); N.g.gain.setTargetAtTime(on ? .07 + rpm / 7200 * .06 : 0, T, .05); }
      if (on || rpm) raf = requestAnimationFrame(tick); else last = 0;
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function stop() { on = gas = 0; clearTimeout(stop.t); quiet(); B.setAttribute('aria-pressed', 'false'); B.textContent = 'Start'; R.disabled = true; root.classList.remove('live'); if (rpm) run(); }
    B.addEventListener('click', function () {
      if (cur.locked) return;
      if (on) { stop(); say(''); return; } on = 1; audio(); B.setAttribute('aria-pressed', 'true'); B.textContent = 'Stop'; run();
      stop.t = setTimeout(function () { if (kind(cur) === 'down') { stop(); say(cur.note || 'Off the road.'); return; } on = 2; R.disabled = false; root.classList.add('live'); rpm = 1700; say('Hold Rev, or hold the space bar.'); }, 850);
    });
    ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel'].forEach(function (n, i) { R.addEventListener(n, function () { gas = on === 2 && !i ? 1 : 0; }); }); R.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') gas = 1; }); R.addEventListener('keyup', function () { gas = 0; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); }); face(); return { stop: stop, gas: function (v) { if (on === 2) gas = v; return on === 2; }, rpm: function () { return rpm; } };
  })();

  /* ---------- lights and room ---------- */
  function lamps(on) { $('[data-lamp]').setAttribute('aria-pressed', on); root.classList.toggle('lit', on); if (GL) GL.lights(on && !(cur && cur.locked)); if (cur) picture(); }
  $('[data-lamp]').addEventListener('click', function () { lamps(!root.classList.contains('lit')); });
  function mood(m) { m = m === 1 || m === 2 ? m : 0; store('ksan.garage.mood', m); $$('[data-mood]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.mood === m); }); root.dataset.room = m; if (GL) GL.mood(m); }
  $$('[data-mood]').forEach(function (b) { b.addEventListener('click', function () { mood(+b.dataset.mood); }); }); if (!GL) $('.gx-moods').hidden = true;

  /* ---------- keys: left/right car, Q/E group, 1-7 panel, L lights, space revs ---------- */
  document.addEventListener('keydown', function (e) {
    if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase(), F = ['all', 'owned', 'target'], t = tabsOf(cur);
    if (k === 'arrowright') { e.preventDefault(); step(1); } else if (k === 'arrowleft') { e.preventDefault(); step(-1); }
    else if (k === 'q' || k === 'e') $('[data-f="' + F[(F.indexOf(filter) + (k === 'e' ? 1 : 2)) % 3] + '"]').click();
    else if (/^[1-7]$/.test(k) && t[k - 1]) pick(t[k - 1][0]); else if (k === 'l') $('[data-lamp]').click(); else if (k === ' ' && e.target.tagName !== 'BUTTON' && engine.gas(1)) e.preventDefault();
  });
  document.addEventListener('keyup', function (e) { if (e.key === ' ') engine.gas(0); });

  if (!/^(all|owned|target)$/.test(filter)) filter = 'all'; mood(+store('ksan.garage.mood') || 0); var start = byId[location.hash.slice(1)]; if (start && visible().indexOf(start) < 0) filter = 'all'; cur = start || visible()[0] || DATA[0]; list(); start = cur; cur = null; show(start); loadThumbs();
  addEventListener('hashchange', function () { var c = byId[location.hash.slice(1)]; if (c && c !== cur) { filter = 'all'; list(); show(c); } });
})();
