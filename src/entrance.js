/* KSAN sign-in: two prompts over one line of light. Typing plucks the line, a wrong password jars it,
   and the right one opens it. It is a real vibrating string (a wave equation) and it stops drawing once it settles.
   The check itself is in script.js. */
(function () {
  'use strict';
  var f = document.querySelector('[data-signin]'); if (!f) return;
  if (matchMedia('(pointer: fine)').matches) f.username.focus();
  f.username.addEventListener('keydown', function (e) { if (e.key === 'Enter' && f.username.value && !f.password.value) { e.preventDefault(); f.password.focus(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { f.reset(); f.username.focus(); } });
  var cv = document.querySelector('[data-line]'), cx = cv && cv.getContext('2d'); if (!cx) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 360, y = new Float32Array(N), v = new Float32Array(N), raf = 0, bad = 0, glow = 0, W = 0, H = 0, r = 1, side = 1;
  function fit() { r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; draw(); }
  function pluck(at, a, w) { if (still) return; for (var i = 1; i < N - 1; i++) { var d = (i / N - at) * N / w; y[i] += a * Math.exp(-d * d); } glow = Math.min(1, glow + .35); go(); }
  function draw() {
    cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, W, H); var m = H / 2, c = bad > .02 ? 'rgba(255,' + Math.round(255 - 185 * bad) + ',' + Math.round(255 - 205 * bad) + ',' : 'rgba(255,255,255,', g = cx.createLinearGradient(0, 0, W, 0); [[0, 0], [.18, .5], [.5, 1], [.82, .5], [1, 0]].forEach(function (s) { g.addColorStop(s[0], c + s[1] * (.5 + .5 * Math.max(glow, bad)) + ')'); });
    cx.strokeStyle = g; cx.lineJoin = 'round'; [[7, .10], [1.25, 1]].forEach(function (l) { cx.globalAlpha = l[1] * (l[0] > 2 ? Math.max(glow, bad) : 1); cx.lineWidth = l[0]; cx.beginPath(); for (var i = 0; i < N; i++) { var x = i / (N - 1) * W; if (i) cx.lineTo(x, m + y[i]); else cx.moveTo(x, m + y[i]); } cx.stroke(); }); cx.globalAlpha = 1;
  }
  function step() { raf = 0; for (var k = 0; k < 5; k++) { for (var i = 1; i < N - 1; i++) v[i] = (v[i] + (y[i - 1] + y[i + 1] - 2 * y[i]) * .42) * .9935; for (i = 1; i < N - 1; i++) y[i] += v[i]; } glow *= .965; bad *= .955; var e = 0; for (i = 0; i < N; i++) e = Math.max(e, Math.abs(y[i]) + Math.abs(v[i]) * 3); if (e < .08 && glow < .01 && bad < .01) { y.fill(0); v.fill(0); glow = bad = 0; draw(); return; } draw(); go(); }
  function go() { if (!raf) raf = requestAnimationFrame(step); }
  f.addEventListener('input', function () { side = -side; pluck(.5 + side * (.02 + Math.random() * .1), side * 11, 5); });
  f.addEventListener('ksan:denied', function () { bad = 1; if (still) { draw(); bad = 0; return; } for (var i = 1; i < N - 1; i++) y[i] += (Math.random() - .5) * 46 * Math.exp(-Math.pow((i / N - .5) * 4.2, 2)); go(); });
  f.addEventListener('ksan:granted', function () { try { sessionStorage.setItem('ksan.opened', '1'); } catch (e) {} document.body.classList.add('granted'); glow = 1; pluck(.5, 24, 14); });
  addEventListener('resize', fit); fit(); if (!still) setTimeout(function () { pluck(.5, 9, 22); }, 260);
})();
