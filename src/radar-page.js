/* =====================================================================
   ESP32 sweeping radar, virtual copy. The servo, sensor, zone and buzzer
   logic is ported from RADAR_wifi.ino: 1 degree every 20 ms, a ping every
   60 ms, the middle of the last three readings, 2 cm of hysteresis, and
   lock-on inside 10 cm. The dashboard in the frame is the firmware's own page.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.querySelector('[data-rd]'); if (!root) return;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MINA = 15, MAXA = 165, STEP = 20, PING = 60, NONE = 999, ZN = ['CLEAR', 'SLOW', 'FAST', 'STEADY'], ZC = ['#3ddc84', '#ffd23f', '#ff8c2b', '#ff4d4d'];
  var R = { a: MINA, dir: 1, z: 0, d: NONE, h: [NONE, NONE, NONE], i: 0, map: [], pings: 0, echoes: 0, sweeps: 0, det: 0, zt: [0, 0, 0, 0], since: 0, step: 0, ping: 0, phase: 0, on: false, t: 0 }; for (var q = 0; q < 181; q++) R.map[q] = -1;
  /* things on the bench: x to the right, y ahead of the sensor, radius, all in cm */
  var OBJ = [{ n: 'Mug', x: -24, y: 26, r: 4.5, c: '#5f8fd8' }, { n: 'Box', x: 30, y: 52, r: 7, c: '#c99a5b', sq: 1 }, { n: 'Hand', x: 6, y: 74, r: 5, c: '#d9a07e' }];
  function echo(a) {   /* nearest edge inside the sensor's cone, about 15 degrees wide */
    var best = NONE, t = a * Math.PI / 180, dx = Math.cos(t), dy = Math.sin(t); OBJ.forEach(function (o) { var d = Math.hypot(o.x, o.y), al = o.x * dx + o.y * dy; if (al <= 0 || d < .1) return; var off = Math.acos(Math.min(1, al / d)), half = 7.5 * Math.PI / 180 + Math.asin(Math.min(1, o.r / Math.max(d, o.r + .01))); if (off < half) best = Math.min(best, d - o.r); }); return best < 2 || best > 200 ? NONE : best;
  }
  function classify(d, now) { var n = 10 + (now >= 3 ? 2 : 0), m = 20 + (now >= 2 ? 2 : 0), f = 40 + (now >= 1 ? 2 : 0); return d <= n ? 3 : d <= m ? 2 : d <= f ? 1 : 0; }
  function sensor(t) {
    var cm = echo(R.a); if (cm < NONE) cm = Math.round((cm + (Math.random() - .5) * .5) * 10) / 10; R.pings++; if (cm < NONE) R.echoes++; R.map[R.a] = cm < NONE ? cm : -1; R.h[R.i] = cm; R.i = (R.i + 1) % 3; R.d = R.h.slice().sort(function (a, b) { return a - b; })[1];
    var z = classify(R.d, R.z); if (z !== R.z) { R.zt[R.z] += t - R.since; R.since = t; if (!R.z) R.det++; R.z = z; R.phase = t; R.on = z > 0; } log(R.a + ',' + (R.d < NONE ? R.d.toFixed(1) : '-1') + ',' + ZN[R.z]);
  }
  function tick(t) {
    R.t = t; if (t - R.ping >= PING) { R.ping = t; sensor(t); }
    if (t - R.step >= STEP) { R.step = t; if (R.z !== 3) { R.a += R.dir; if (R.a >= MAXA || R.a <= MINA) { R.dir = -R.dir; R.sweeps++; } } }
    if (!R.z) R.on = false; else if (R.z === 3) R.on = true; else { var g = R.z === 2 ? 60 : 250, e = t - R.phase; if (R.on && e >= 60) { R.on = false; R.phase = t; } else if (!R.on && e >= g) { R.on = true; R.phase = t; } }
  }
  window.__radarData = function () { var c = -1, ca = 0, a; for (a = MINA; a <= MAXA; a++) if (R.map[a] > 0 && (c < 0 || R.map[a] < c)) { c = R.map[a]; ca = a; } return { a: R.a, dir: R.dir, d: R.d < NONE ? R.d : -1, z: R.z, lock: R.z === 3, cl: c, ca: ca, det: R.det, sw: Math.floor(R.sweeps / 2), pg: R.pings, ec: R.echoes, up: R.t, zt: R.zt.map(function (v, i) { return v + (i === R.z ? R.t - R.since : 0); }), min: MINA, map: R.map.slice(MINA, MAXA + 1).map(function (v) { return v | 0; }) }; };
  window.__radar = { state: R, objects: OBJ, classify: classify };

  /* ---------- the bench, from above ---------- */
  var cv = $('[data-bench]'), g = cv.getContext('2d'), W = 0, H = 0, K = 1, seen = true, drag = null, hot = 0;
  function size() { var r = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); K = Math.min((H - 74) / 96, W / 208); }
  function P(x, y) { return [W / 2 + x * K, H - 58 - y * K]; }
  function draw() {
    if (!W) return; g.clearRect(0, 0, W, H); var o = P(0, 0), i, a; g.lineWidth = 1; g.font = '12.5px Geist, system-ui, sans-serif';
    [[40, 'rgba(255,210,63,.10)'], [20, 'rgba(255,140,43,.13)'], [10, 'rgba(255,77,77,.18)']].forEach(function (z) { g.fillStyle = z[1]; g.beginPath(); g.moveTo(o[0], o[1]); g.arc(o[0], o[1], z[0] * K, -MAXA * Math.PI / 180, -MINA * Math.PI / 180); g.fill(); });
    [10, 20, 40, 60, 80].forEach(function (r) { g.strokeStyle = r <= 40 ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.11)'; g.beginPath(); g.arc(o[0], o[1], r * K, Math.PI, 0); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; if (r > 10) g.fillText(r + (r === 80 ? ' cm' : ''), o[0] + r * K + 4, o[1] + 15); });
    /* the cone */
    a = -R.a * Math.PI / 180; var gr = g.createRadialGradient(o[0], o[1], 0, o[0], o[1], 90 * K); gr.addColorStop(0, ZC[R.z] + 'aa'); gr.addColorStop(1, ZC[R.z] + '00'); g.fillStyle = gr; g.beginPath(); g.moveTo(o[0], o[1]); g.arc(o[0], o[1], 90 * K, a - .131, a + .131); g.fill();
    /* sound going out and back, one ring per ping */
    var ph = (R.t - R.ping) / PING, reach = Math.min(90, R.d < NONE ? R.d : 90); g.strokeStyle = 'rgba(255,255,255,' + (.55 * (1 - ph)) + ')'; g.beginPath(); g.arc(o[0], o[1], Math.max(1, reach * ph * K), a - .131, a + .131); g.stroke();
    for (i = MINA; i <= MAXA; i++) { var d = R.map[i]; if (d < 0 || d > 92) continue; var t = i * Math.PI / 180, p = P(d * Math.cos(t), d * Math.sin(t)); g.fillStyle = ZC[d <= 10 ? 3 : d <= 20 ? 2 : d <= 40 ? 1 : 0]; g.beginPath(); g.arc(p[0], p[1], 2.4, 0, 7); g.fill(); }
    OBJ.forEach(function (b, n) { var p = P(b.x, b.y), r = b.r * K; g.save(); g.shadowColor = '#000'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = b.c; g.beginPath(); if (b.sq) g.roundRect(p[0] - r, p[1] - r, r * 2, r * 2, 5); else g.arc(p[0], p[1], r, 0, 7); g.fill(); g.restore(); if (!b.sq) { g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.arc(p[0], p[1], r * .66, 0, 7); g.fill(); } if (n === hot && document.activeElement === cv) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], r + 6, 0, 7); g.stroke(); g.lineWidth = 1; } g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(b.n + ', ' + Math.max(0, Math.hypot(b.x, b.y) - b.r).toFixed(0) + ' cm', p[0], p[1] - r - 8); g.textAlign = 'left'; });
    /* servo and sensor */
    g.fillStyle = '#2f6fd6'; g.beginPath(); g.roundRect(o[0] - 17, o[1] - 4, 34, 40, 4); g.fill(); g.save(); g.translate(o[0], o[1]); g.rotate(a + Math.PI / 2); g.fillStyle = '#1e5aa8'; g.beginPath(); g.roundRect(-30, -8, 60, 12, 3); g.fill(); g.fillStyle = '#cfd4d8'; g.beginPath(); g.roundRect(-25, -18, 19, 12, 2); g.roundRect(6, -18, 19, 12, 2); g.fill(); g.restore();
  }
  function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left - W / 2) / K, (H - 58 - (e.clientY - r.top)) / K]; }
  function put(o, x, y) { var d = Math.hypot(x, y), m = o.r + 2.4; if (d < m) { x = x / (d || 1) * m; y = (y || 1) / (d || 1) * m; } o.x = Math.max(-92, Math.min(92, x)); o.y = Math.max(1, Math.min(86, y)); }
  cv.addEventListener('pointerdown', function (e) { var p = at(e), b = 99; OBJ.forEach(function (o, i) { var d = Math.hypot(o.x - p[0], o.y - p[1]) - o.r; if (d < 5 && d < b) { b = d; drag = o; hot = i; } }); if (drag) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
  cv.addEventListener('pointermove', function (e) { var p = at(e); if (drag) put(drag, p[0], p[1]); else cv.style.cursor = OBJ.some(function (o) { return Math.hypot(o.x - p[0], o.y - p[1]) < o.r + 4; }) ? 'grab' : 'default'; });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
  cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key], o = OBJ[hot]; if (k) { put(o, o.x + k[0], o.y + k[1]); e.preventDefault(); } else if (e.key === ' ' || e.key === 'Enter') { hot = (hot + 1) % OBJ.length; e.preventDefault(); } });

  var ser = $('[data-serial]'), L = ['angle_deg,distance_cm,zone'], due = 0; function log(s) { L.push(s); if (L.length > 200) L.shift(); due = 1; }
  var zEl = $('[data-zone]'), was = -1, snd = null, muted = true, t0 = performance.now(), last = 0;
  function frame(t) {
    requestAnimationFrame(frame); var now = t - t0; if (now - last > 400) last = now - 20; while (last + 5 <= now) { last += 5; tick(last); } tone(); if (!seen || document.hidden) return; draw();
    if (was !== R.z) { was = R.z; zEl.textContent = ['Clear', 'Slow beep', 'Fast beep', 'Steady tone'][was]; zEl.style.color = ZC[was]; }
    $('[data-buzz]').classList.toggle('on', R.on); if (due && ser) { due = 0; ser.textContent = L.slice(-40).join('\n'); ser.scrollTop = ser.scrollHeight; }
  }
  var AC = null; function tone() { if (!snd) return; snd.gain.setTargetAtTime(R.on && !muted && seen ? .035 : 0, AC.currentTime, .002); }
  $('[data-mute]').addEventListener('click', function () { muted = !muted; this.setAttribute('aria-pressed', !muted); this.textContent = muted ? 'Sound off' : 'Sound on'; if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(); o.type = 'square'; o.frequency.value = 2500; snd = AC.createGain(); snd.gain.value = 0; o.connect(snd).connect(AC.destination); o.start(); } catch (e) {} });
  $$('[data-put]').forEach(function (b) { b.addEventListener('click', function () { var d = +b.dataset.put, o = OBJ[2]; put(o, 0, d + o.r); }); });
  size(); addEventListener('resize', size); if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv); requestAnimationFrame(frame);

  /* ---------- the dashboard page out of the firmware ---------- */
  var dash = $('[data-dash]'); fetch('radar/dashboard.html').then(function (r) { return r.text(); }).then(function (h) { dash.srcdoc = h.replace('<head>', '<head><script src="radar/dash-shim.js"><\/script>'); }).catch(function () { dash.outerHTML = '<p class="mj-fine">The dashboard loads when this page is served from the site.</p>'; });

  /* ---------- logic ---------- */
  var sl = $('[data-cm]'), OV = function (s) { return '<span class="ov">' + s + '</span>'; };
  function logic() {
    var d = +sl.value, F = +(d <= 40), M = +(d <= 20), N = +(d <= 10), o = [1 - F, F & (1 - M), M & (1 - N), N]; $('[data-cmv]').textContent = d + ' cm'; [['f', F], ['m', M], ['n', N]].forEach(function (x) { var b = $('[data-v="' + x[0] + '"]'); b.textContent = x[1]; b.parentNode.classList.toggle('on', !!x[1]); });
    $('[data-eq]').innerHTML = [['SILENT', OV('F'), (1 - F)], ['SLOW', 'F · ' + OV('M'), F + ' · ' + (1 - M)], ['FAST', 'M · ' + OV('N'), M + ' · ' + (1 - N)], ['STEADY', 'N', N]].map(function (e, i) { return '<li' + (o[i] ? ' class="on"' : '') + '><b>' + e[0] + '</b> = ' + e[1] + ' = ' + e[2] + (String(e[2]).length > 1 ? ' = ' + o[i] : '') + '</li>'; }).join('');
    $$('[data-row]').forEach(function (r) { r.classList.toggle('on', r.dataset.row === '' + F + M + N); });
  } sl.addEventListener('input', logic); $$('[data-row]').forEach(function (r) { r.addEventListener('click', function () { sl.value = { '000': 60, '100': 30, '110': 15, '111': 5 }[r.dataset.row]; logic(); }); }); logic();

  /* ---------- firmware ---------- */
  var FILES = [['RADAR_wifi.ino', 'final version, with the dashboard'], ['RADAR_passive.ino', 'first version that beeped']], tabs = $('[data-ftabs]'), code = $('[data-code]');
  function show(i) { $$('[data-f]').forEach(function (b) { b.setAttribute('aria-selected', +b.dataset.f === i); }); var f = FILES[i]; fetch('radar/' + f[0]).then(function (r) { return r.text(); }).then(function (s) { $('[data-fmeta]').innerHTML = '<b>' + f[0] + '</b>, ' + s.trimEnd().split('\n').length + ' lines, ' + f[1] + '. <a href="radar/' + f[0] + '" download>Download</a>'; code.innerHTML = esc(s.trimEnd()).split('\n').map(function (l) { var c = l.indexOf('//'); if (/https?:$/.test(l.slice(0, c))) c = -1; var b = c > -1 ? l.slice(0, c) : l; return '<span>' + b.replace(/(&quot;.*?&quot;)/g, '<u>$1</u>').replace(/\b(void|int|bool|uint32_t|float|char|const|long|unsigned|enum|return|if|else|for|true|false)\b/g, '<b>$1</b>') + (c > -1 ? '<i>' + l.slice(c) + '</i>' : '') + '</span>'; }).join(''); }).catch(function () { code.textContent = 'Could not load the file.'; }); }
  tabs.innerHTML = FILES.map(function (f, i) { return '<button type="button" role="tab" data-f="' + i + '">' + f[0].replace('.ino', '') + '</button>'; }).join(''); $$('[data-f]').forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.f); }); }); show(0);
})();
