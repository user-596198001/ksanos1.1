/* =====================================================================
   MAJIN page extras: the 3D model (WebGL, drawn only when it changes) and
   the step-by-step lamp logic. The model's plan shape is measured from the
   airframe sketch; heights are drawn by eye. It is not the original CAD.
   ===================================================================== */
(function () {
  'use strict';
  /* ---------------- logic ---------------- */
  var L = document.querySelector('[data-logic]');
  if (L) {
    var v = { c: 1, a: 1, b: 1, f: 0 }, q = function (s) { return L.querySelector(s); };
    var draw = function () {
      ['c', 'a', 'b', 'f'].forEach(function (k) { var b = q('[data-in="' + k + '"]'); b.setAttribute('aria-pressed', !!v[k]); b.querySelector('b').textContent = v[k]; });
      var nf = 1 - v.f, ok = v.a & v.b & nf, o = { blue: 1 - v.c, gl: v.c & v.a, gn: v.c, gr: v.c & v.b & nf, red: v.c & (1 - ok) };
      Object.keys(o).forEach(function (k) { q('[data-out="' + k + '"]').classList.toggle('on', !!o[k]); });
      q('[data-w1]').innerHTML = 'A · B · <span class="ov">F</span> = ' + v.a + ' · ' + v.b + ' · ' + nf + ' = <b>' + ok + '</b>'; q('[data-w2]').innerHTML = 'NOT of that = <b>' + (1 - ok) + '</b>'; q('[data-w3]').innerHTML = 'RED = C · ' + (1 - ok) + ' = ' + v.c + ' · ' + (1 - ok) + ' = <b>' + o.red + '</b>';
      q('[data-say]').textContent = !v.c ? 'Gear is commanded up. Blue is on and the switches do not matter.' : ok ? 'Down and locked: three greens, no red.' : 'Unsafe: ' + [!v.a ? 'the left leg has not reached its switch' : '', !v.b ? 'the right leg has not reached its switch' : '', v.f ? 'a fault is active, and it takes the right green away' : ''].filter(Boolean).join('; ') + '. Red flashes.';
      Array.prototype.forEach.call(L.querySelectorAll('[data-row]'), function (r) { var m = r.dataset.row; r.classList.toggle('on', ['c', 'a', 'b', 'f'].every(function (k, i) { return m[i] === 'X' || +m[i] === v[k]; })); });
    };
    L.addEventListener('click', function (e) { var b = e.target.closest('[data-in]'), r = e.target.closest('[data-row]'); if (b) v[b.dataset.in] = 1 - v[b.dataset.in]; else if (r) ['c', 'a', 'b', 'f'].forEach(function (k, i) { var m = r.dataset.row[i]; v[k] = m === 'X' ? 0 : +m; }); else return; draw(); }); draw();
  }

  /* ---------------- 3D ---------------- */
  var host = document.querySelector('[data-3d]'); if (!host) return; var cv = host.querySelector('canvas'), gl = null; try { gl = cv.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) {} if (!gl) { host.hidden = true; return; }
  /* half-width of the plan at each station, nose = 0, tail = 1, in fuselage lengths (from the sketch) */
  var PLAN = [[0, .004], [.114, .29], [.199, .45], [.271, .78], [.335, .98], [.345, 1], [.385, 1.07], [.648, 4.83], [.709, 4.71], [.801, 1.19], [.809, 1.02], [.926, 3.07], [.966, 2.95], [.99, .9], [1, .7]], UN = .0742;
  function pw(s) { for (var i = 1; i < PLAN.length; i++) if (s <= PLAN[i][0]) { var a = PLAN[i - 1], b = PLAN[i]; return (a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0])) * UN; } return .7 * UN; }
  function hump(x, c, w) { var d = (x - c) / w; return Math.exp(-d * d); }
  function topZ(s, t) { var b = .034 + .045 * Math.min(1, s * 2.6), n = Math.max(0, 1 - Math.pow(Math.abs(t) / b, 2.6)), body = .042 * Math.min(1, Math.pow(s * 3.2, .8)) * (1 - .45 * Math.max(0, s - .7) / .3); var can = s < .42 && s > .1 ? .034 * Math.pow(Math.max(0, 1 - Math.pow((s - .235) / .125, 2)), .7) * Math.sqrt(Math.max(0, 1 - Math.pow(t / .023, 2))) : 0; return .006 + body * Math.pow(n, .5) + can; }
  function botZ(s, t) { var b = .034 + .04 * Math.min(1, s * 2.6), n = Math.max(0, 1 - Math.pow(Math.abs(t) / b, 4)); return -.005 - .034 * Math.min(1, s * 4.2) * Math.pow(n, .5) * (1 - .5 * Math.max(0, s - .75) / .25); }
  var verts = [];   /* x y z  nx ny nz  colour  part */
  function tri(a, b, c, col, part, flip) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = Math.hypot(n[0], n[1], n[2]); if (m < 1e-9) return; if (flip) m = -m; [a, b, c].forEach(function (p) { verts.push(p[0], p[1], p[2], n[0] / m, n[1] / m, n[2] / m, col, part); }); }
  function quad(a, b, c, d, col, part) { tri(a, b, c, col, part); tri(a, c, d, col, part); }
  function skin(s0, s1, side, part) {
    var S = [], i, j, N = 16; PLAN.forEach(function (p) { if (p[0] > s0 && p[0] < s1) S.push(p[0]); }); for (i = 0; i <= 46; i++) S.push(s0 + (s1 - s0) * i / 46); S.sort(function (a, b) { return a - b; });
    var sides = side ? [side] : [1, -1]; sides.forEach(function (d) {
      var P = function (s, j, z) { var w = pw(s), k = j / N, t = Math.min(w, .09) * Math.pow(k, 1) ; if (w > .09) t = k < .6 ? .09 * k / .6 : .09 + (w - .09) * (k - .6) / .4; var zt = topZ(s, t), zb = botZ(s, t); if (j === N) { zt = zb = 0; } return [s - .5, t * d, z > 0 ? zt : zb]; };
      for (i = 1; i < S.length; i++) for (j = 0; j < N; j++) { var a = S[i - 1], b = S[i]; if (b - a < 1e-6) continue; var can = a > .11 && b < .36 && j < 4 && a > .125; var c1 = can && topZ((a + b) / 2, 0) - (.006 + .042 * Math.min(1, Math.pow((a + b) * 1.6, .8))) > .012 && Math.min(pw(a), .09) * (j / (N * .6)) < .02 ? 1 : 0; if (d > 0) { quad(P(a, j, 1), P(b, j, 1), P(b, j + 1, 1), P(a, j + 1, 1), c1, part); quad(P(a, j + 1, 0), P(b, j + 1, 0), P(b, j, 0), P(a, j, 0), 0, part); } else { quad(P(a, j + 1, 1), P(b, j + 1, 1), P(b, j, 1), P(a, j, 1), c1, part); quad(P(a, j, 0), P(b, j, 0), P(b, j + 1, 0), P(a, j + 1, 0), 0, part); } }
      [s0, s1].forEach(function (s, e) { for (j = 0; j < N; j++) { var A = P(s, j, 1), B = P(s, j + 1, 1), C = P(s, j + 1, 0), D = P(s, j, 0); if ((e === 1) === (d > 0)) quad(D, C, B, A, 2, part); else quad(A, B, C, D, 2, part); } });   /* cut faces */
      if (side) for (i = 1; i < S.length; i++) { var A = [S[i - 1] - .5, 0, topZ(S[i - 1], 0)], B = [S[i] - .5, 0, topZ(S[i], 0)], C = [S[i] - .5, 0, botZ(S[i], 0)], D = [S[i - 1] - .5, 0, botZ(S[i - 1], 0)]; if (d > 0) quad(D, C, B, A, 2, part); else quad(A, B, C, D, 2, part); }
    });
  }
  function box(x, y, z, sx, sy, sz, col, part) { var X = [x - sx, x + sx], Y = [y - sy, y + sy], Z = [z - sz, z + sz], p = function (i, j, k) { return [X[i], Y[j], Z[k]]; }; quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), col, part); quad(p(0, 1, 0), p(1, 1, 0), p(1, 0, 0), p(0, 0, 0), col, part); quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), col, part); quad(p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), col, part); quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1), col, part); quad(p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), col, part); }
  function wheel(x, y, z, r, w, part) { for (var i = 0; i < 20; i++) { var a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832, A = [x + Math.cos(a) * r, 0, z + Math.sin(a) * r], B = [x + Math.cos(b) * r, 0, z + Math.sin(b) * r], P = function (p, d) { return [p[0], y + d * w, p[2]]; }; quad(P(A, 1), P(B, 1), P(B, -1), P(A, -1), 3, part); tri([x, y - w, z], P(A, -1), P(B, -1), 3, part); tri([x, y + w, z], P(B, 1), P(A, 1), 3, part); } }
  skin(0, .345, 0, 0); skin(.345, 1, 1, 1); skin(.345, 1, -1, 2);
  [1, -1].forEach(function (d) {   /* canted fins */
    var part = d > 0 ? 1 : 2, a = [.715 - .5, .066 * d, .03], b = [.905 - .5, .066 * d, .02], c = [.94 - .5, .125 * d, .155], e = [.86 - .5, .125 * d, .155], o = .005 * d, sh = function (p) { return [p[0], p[1] + o, p[2]]; };
    [[a, b, c], [a, c, e]].forEach(function (t) { tri(t[0], t[1], t[2], 0, part, d > 0); tri(sh(t[0]), sh(t[1]), sh(t[2]), 0, part, d < 0); }); [[a, b], [b, c], [c, e], [e, a]].forEach(function (g) { quad(g[0], g[1], sh(g[1]), sh(g[0]), 0, part); });
    box(.50 - .5, .062 * d, -.022, .034, .017, .016, 4, part);                                              /* servo */
  });
  box(.24 - .5, 0, -.026, .034, .015, .014, 4, 0); for (var k = -1; k <= 1; k++) box(.352 - .5, k * .035, 0, .016, .005, .005, 2, 0);
  /* legs: parts 3 nose, 4 +y main, 5 -y main; drawn about their hinge */
  box(0, 0, -.055, .006, .006, .055, 2, 3); wheel(0, 0, -.112, .023, .009, 3); [4, 5].forEach(function (p) { box(0, 0, -.055, .007, .007, .055, 2, p); wheel(0, 0, -.112, .028, .011, p); });
  var HINGE = { 3: [.24 - .5, 0, -.03], 4: [0, .062, -.03], 5: [0, -.062, -.03] };

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('3d: ' + gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p,n;attribute vec2 k;uniform mat4 M;uniform mat3 N;uniform vec3 O[6];uniform float W;varying vec3 q;varying float c,h;void main(){int i=int(k.y+.5);vec3 v=p;vec3 m=n;if(i==3){float a=W*1.5;v=vec3(v.x*cos(a)-v.z*sin(a),v.y,v.x*sin(a)+v.z*cos(a));m=vec3(m.x*cos(a)-m.z*sin(a),m.y,m.x*sin(a)+m.z*cos(a));}if(i>3){float a=i==4?-W*1.5:W*1.5;v=vec3(v.x,v.y*cos(a)-v.z*sin(a),v.y*sin(a)+v.z*cos(a));m=vec3(m.x,m.y*cos(a)-m.z*sin(a),m.y*sin(a)+m.z*cos(a));}for(int j=0;j<6;j++)if(j==i)v+=O[j];q=N*m;c=k.x;h=v.z;gl_Position=M*vec4(v,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 q;varying float c,h;void main(){vec3 n=normalize(q);if(n.z<0.)n=-n;vec3 b=c<.5?vec3(.62,.65,.69):c<1.5?vec3(.80,.52,.24):c<2.5?vec3(.86,.87,.88):c<3.5?vec3(.13,.13,.15):vec3(.16,.42,.88);float l=max(dot(n,normalize(vec3(-.35,.75,.55))),0.),f=max(dot(n,normalize(vec3(.7,.1,.45))),0.);float r=pow(max(dot(reflect(vec3(0.,0.,-1.),n),normalize(vec3(-.35,.75,.55))),0.),22.);gl_FragColor=vec4(b*(.24+.72*l+.24*f)+r*(c>.5&&c<1.5?.6:.16),1.);}'));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { host.hidden = true; return; } gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW); [['p', 3, 0], ['n', 3, 12], ['k', 2, 24]].forEach(function (a) { var l = gl.getAttribLocation(pr, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 32, a[2]); });
  var U = { M: gl.getUniformLocation(pr, 'M'), N: gl.getUniformLocation(pr, 'N'), O: gl.getUniformLocation(pr, 'O[0]'), W: gl.getUniformLocation(pr, 'W') }, COUNT = verts.length / 8; verts = null; gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  var S = { yaw: -.62, pit: .5, zoom: 1, gear: 0, gearTo: 0, ex: 0, exTo: 0 }, raf = 0, last = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(t) {
    raf = 0; var dt = Math.min(.05, (t - (last || t)) / 1000); last = t; var go = 0; [['gear', 1.1], ['ex', 2]].forEach(function (a) { var d = S[a[0] + 'To'] - S[a[0]]; if (d) { S[a[0]] = still || Math.abs(d) < a[1] * dt ? S[a[0] + 'To'] : S[a[0]] + Math.sign(d) * a[1] * dt; go = 1; } });
    var r = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pit), sp = Math.sin(S.pit), R = [cy, sy, 0, -sy * sp, cy * sp, cp, sy * cp, -cy * cp, sp], e = S.ex * S.ex * (3 - 2 * S.ex), D = 3.2, f = 6.1 * S.zoom * Math.min(1, w / h / 1.5) / (1 + e * .16), as = h / w;
    /* rows of R are screen right, up and toward the viewer */
    gl.uniformMatrix3fv(U.N, false, new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]));
    var zz = -(6 + .1) / (6 - .1), zw = -2 * 6 * .1 / (6 - .1), col = function (i) { return [R[i] * f * as, R[3 + i] * f, R[6 + i] * zz, -R[6 + i]]; }, M = col(0).concat(col(1), col(2), [0, .12, -D * zz + zw, D]); gl.uniformMatrix4fv(U.M, false, new Float32Array(M));
    var X = [[-.12 * e, 0, 0], [.03 * e, .085 * e, 0], [.03 * e, -.085 * e, 0]], O = X.concat([3, 4, 5].map(function (p) { var H = HINGE[p], d = X[p - 3]; return [H[0] + d[0], H[1] + d[1], H[2] + d[2]]; })); gl.uniform3fv(U.O, new Float32Array([].concat.apply([], O))); gl.uniform1f(U.W, S.gear);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, COUNT); cv.dataset.drawn = (+cv.dataset.drawn || 0) + 1; if (go) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  var P = null; cv.addEventListener('pointerdown', function (e) { P = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', function (e) { if (!P) return; S.yaw += (e.clientX - P[0]) * .009; S.pit = Math.max(-1.5, Math.min(1.5, S.pit + (e.clientY - P[1]) * .009)); P = [e.clientX, e.clientY]; wake(); }); ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { P = null; }); });
  cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!k) return; e.preventDefault(); S.yaw += k[0]; S.pit = Math.max(-1.5, Math.min(1.5, S.pit + k[1])); wake(); });
  host.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { var V = { quarter: [-.62, .5], top: [0, 1.5], under: [-.62, -.55], front: [-1.5708, .06] }[b.dataset.v]; S.yaw = V[0]; S.pit = V[1]; S.zoom = b.dataset.v === 'front' ? 1.5 : 1; } else if ('g' in b.dataset) { S.gearTo = 1 - S.gearTo; b.setAttribute('aria-pressed', !!S.gearTo); b.textContent = S.gearTo ? 'Gear down' : 'Gear up'; } else if ('x' in b.dataset) { S.exTo = 1 - S.exTo; b.setAttribute('aria-pressed', !!S.exTo); b.textContent = S.exTo ? 'Join the pieces' : 'Take it apart'; } wake(); });
  addEventListener('resize', wake); if (window.IntersectionObserver) new IntersectionObserver(function (x) { if (x[0].isIntersecting) wake(); }, { rootMargin: '200px' }).observe(cv); else wake();
})();
