/* =====================================================================
   KSAN cars. Side views rendered from measurements, not photos.
   Each car is its outline, window line, crease lines, lamps and wheels in
   millimetres. For every pixel of the body the renderer works out which way
   the panel faces and what it would reflect in a studio (floor, wall, one
   long light), which is what makes painted metal look like metal.
   No badges, logos or grille emblems are drawn.
   KSANCarArt(car, { w, paint, lights })  -> canvas, 600:220, ground at 200/220
   KSANCarSketch(car, { mini })           -> <img> string of the same picture
   ===================================================================== */
(function () {
  'use strict';
  var S = .112, GY = 200;
  /* x from the front bumper, z above the ground, mm. A third value of 1 is a sharp corner. */
  var CARS = {
    camry: { L: 4785, ax: [965, 3635], R: 313, rim: 188, ra: 366, wheel: 'cap', trim: 'black', paint: '#b9b09c', soft: 1,
      top: [[95, 235], [35, 262], [12, 350], [0, 470], [6, 560], [38, 632], [92, 684, 1], [400, 752], [800, 818], [1150, 872], [1345, 905, 1], [1950, 1290], [2140, 1378], [2400, 1415], [2750, 1414], [3010, 1390], [3260, 1312], [3600, 1130], [3775, 1046, 1], [4000, 1034], [4400, 1020], [4640, 1006], [4694, 980, 1], [4728, 880], [4762, 760], [4785, 640], [4782, 500], [4760, 350], [4715, 262], [4650, 235]],
      dlo: [[1555, 930, 1], [1700, 1040], [2035, 1292], [2205, 1345], [2450, 1364], [2750, 1361], [2985, 1333], [3205, 1236], [3400, 1085], [3462, 1010, 1], [3420, 972, 1], [2500, 945]],
      pillar: [2475], divide: 3130, doors: [1560, 2475, 3290], belt: [[60, 660], [500, 760], [1300, 868], [1600, 915], [3400, 955], [3900, 985], [4700, 950]],
      crease: [[[[450, 742], [1600, 800], [3000, 822], [4640, 820]], .55, 60]], mould: [1330, 3270, 560, 612], handles: [[2290, 800], [3110, 812]], sill: 285,
      head: [[40, 608, 1], [220, 612], [470, 640], [600, 672, 1], [612, 738, 1], [430, 742], [240, 724], [92, 688, 1]], amber: [470, 610], tail: [[4390, 925, 1], [4600, 932], [4708, 910, 1], [4748, 770, 1], [4560, 768], [4390, 790, 1]], bumpF: 596, bumpR: 690, mirror: [1640, 925] },
    civic: { L: 4489, ax: [905, 3605], R: 317, rim: 205, ra: 366, wheel: 'cap2', trim: 'black', paint: '#7f858c', soft: 1,
      top: [[110, 215], [45, 240], [14, 330], [0, 450], [8, 575], [52, 668], [140, 726], [400, 792], [700, 858], [950, 926], [1075, 968, 1], [1500, 1176], [1850, 1342], [2150, 1418], [2450, 1435], [2750, 1421], [3050, 1371], [3350, 1280], [3690, 1158], [3860, 1118, 1], [4100, 1112], [4320, 1106], [4396, 1088, 1], [4438, 990], [4474, 850], [4489, 720], [4484, 560], [4462, 370], [4430, 250], [4380, 225]],
      dlo: [[1650, 992, 1], [1662, 1190], [1910, 1318], [2180, 1378], [2480, 1389], [2780, 1371], [3050, 1318], [3310, 1214], [3432, 1128, 1], [3388, 1058, 1], [2500, 1016]], dlo2: [[1262, 984, 1], [1420, 1072], [1604, 1160, 1], [1604, 992, 1]],
      pillar: [2500], divide: 3190, doors: [1420, 2500, 3290], belt: [[60, 690], [500, 800], [1000, 925], [1300, 962], [2500, 1000], [3400, 1040], [3900, 1068], [4420, 1050]],
      crease: [[[[760, 842], [1800, 902], [3000, 938], [4180, 958]], .75, 46], [[[1350, 400], [2200, 392], [3180, 420]], .5, 50]], handles: [[2290, 860], [3120, 888]], sill: 262,
      head: [[52, 652, 1], [200, 664], [430, 712], [640, 792], [728, 868, 1], [560, 846], [300, 786], [96, 716, 1]], tail: [[4168, 996, 1], [4330, 1012], [4428, 1000, 1], [4470, 850, 1], [4390, 838], [4270, 884], [4190, 942, 1]], bumpF: 560, bumpR: 650, mirror: [1640, 1000] },
    '328i': { L: 4531, ax: [765, 3525], R: 318, rim: 224, ra: 366, wheel: 'star', trim: 'black', paint: '#27303b',
      top: [[120, 208], [50, 232], [16, 320], [0, 455], [6, 585], [40, 676], [112, 732, 1], [350, 796], [750, 862], [1150, 918], [1425, 960, 1], [2070, 1342], [2300, 1405], [2560, 1421], [2850, 1410], [3120, 1366], [3400, 1276], [3690, 1136], [3862, 1082, 1], [4150, 1072], [4410, 1064], [4486, 1048, 1], [4506, 960], [4523, 840], [4531, 720], [4524, 560], [4498, 370], [4466, 245], [4410, 215]],
      dlo: [[1640, 962, 1], [1760, 1052], [2180, 1322], [2360, 1360], [2600, 1370], [2840, 1356], [3080, 1311], [3290, 1222], [3412, 1132], [3392, 1066, 1], [3305, 992, 1], [2500, 975]],
      pillar: [2560], divide: 0, doors: [1580, 2560, 3240], belt: [[60, 690], [500, 780], [1100, 890], [1600, 942], [3300, 978], [3850, 1040], [4480, 1010]],
      crease: [[[[600, 822], [1600, 858], [2600, 882], [3500, 900], [4320, 905]], 1.05, 34], [[[1230, 372], [2200, 384], [3080, 440]], .6, 40]], handles: [[2350, 860], [3130, 876]], sill: 250,
      head: [[46, 640, 1], [200, 660], [430, 716], [552, 772, 1], [540, 804, 1], [380, 796], [120, 736, 1]], tail: [[4212, 948, 1], [4400, 968], [4496, 958, 1], [4520, 836, 1], [4440, 822], [4392, 866, 1], [4236, 896, 1]], bumpF: 548, bumpR: 640, mirror: [1700, 972], kink: 1 },
    '320i': { L: 4624, ax: [775, 3585], R: 326, rim: 243, ra: 376, wheel: 'twin5', trim: 'gloss', paint: '#eef0f1',
      top: [[130, 190], [50, 214], [12, 310], [0, 455], [10, 590], [44, 684], [98, 744, 1], [320, 812], [720, 880], [1150, 934], [1440, 974, 1], [2130, 1362], [2360, 1417], [2610, 1429], [2880, 1419], [3160, 1376], [3460, 1284], [3760, 1156], [3960, 1102, 1], [4230, 1094], [4500, 1088], [4576, 1072, 1], [4600, 990], [4617, 870], [4624, 740], [4614, 590], [4588, 390], [4552, 245], [4490, 205]],
      dlo: [[1662, 974, 1], [1790, 1066], [2230, 1340], [2420, 1376], [2640, 1386], [2880, 1372], [3130, 1326], [3370, 1232], [3510, 1140], [3486, 1070, 1], [3392, 1010, 1], [2560, 990]],
      pillar: [2620], divide: 0, doors: [1600, 2620, 3300], belt: [[60, 700], [560, 800], [1150, 910], [1660, 958], [3400, 996], [3950, 1060], [4570, 1036]],
      crease: [[[[620, 836], [1600, 874], [2600, 900], [3500, 922], [4290, 932]], 1.1, 30], [[[1240, 330], [2200, 356], [3000, 436], [3170, 500]], .85, 34]], handles: [[2410, 868], [3200, 888]], sill: 226,
      head: [[46, 652, 1], [210, 672], [430, 724], [590, 790, 1], [560, 822, 1], [380, 806], [108, 746, 1]], drl: 1, tail: [[4264, 974, 1], [4470, 998], [4588, 984, 1], [4612, 858, 1], [4530, 846], [4480, 894, 1], [4290, 926, 1]], tailbar: 1, bumpF: 560, bumpR: 640, mirror: [1720, 984], kink: 1, sport: 1 },
    c300: { L: 4686, ax: [800, 3640], R: 331, rim: 246, ra: 380, wheel: 'multi', trim: 'chrome', paint: '#c9ced3',
      top: [[135, 186], [52, 210], [10, 310], [0, 460], [14, 600], [54, 700], [112, 762, 1], [320, 826], [720, 890], [1150, 940], [1490, 980, 1], [2140, 1358], [2370, 1424], [2620, 1442], [2900, 1433], [3200, 1392], [3530, 1300], [3860, 1186], [4100, 1122], [4320, 1102], [4540, 1100], [4622, 1090, 1], [4650, 1005], [4672, 890], [4686, 750], [4680, 610], [4654, 400], [4616, 240], [4550, 200]],
      dlo: [[1730, 984, 1], [1850, 1072], [2270, 1340], [2440, 1384], [2660, 1400], [2900, 1390], [3180, 1346], [3430, 1262], [3622, 1150, 1], [3480, 1066], [3200, 1020], [2600, 998]],
      pillar: [2700], divide: 3300, doors: [1650, 2700, 3400], belt: [[60, 716], [560, 830], [1200, 924], [1720, 968], [2700, 986], [3300, 1016], [3900, 1086], [4600, 1056]],
      crease: [[[[640, 868], [1500, 896], [2500, 872], [3300, 806], [3900, 730]], .95, 40], [[[2950, 900], [3600, 950], [4300, 958]], .7, 62], [[[1260, 318], [2300, 338], [3160, 430]], .8, 36]], handles: [[2480, 906], [3250, 918]], sill: 220,
      head: [[50, 676, 1], [200, 692], [430, 752], [640, 838], [668, 868, 1], [480, 846], [250, 800], [104, 756, 1]], drl: 2, tail: [[4316, 968, 1], [4420, 1010], [4560, 1020], [4640, 1004, 1], [4666, 886, 1], [4560, 862], [4400, 896], [4330, 932, 1]], tailbar: 2, bumpF: 566, bumpR: 640, mirror: [1800, 990], sport: 1 },
    a3: { L: 4458, ax: [865, 3502], R: 318, rim: 236, ra: 366, wheel: 'five2', trim: 'chrome', paint: '#8c1a20',
      top: [[130, 200], [50, 224], [12, 320], [0, 456], [8, 598], [40, 690], [96, 746, 1], [350, 820], [750, 892], [1130, 946], [1410, 988, 1], [2060, 1346], [2280, 1404], [2520, 1416], [2800, 1403], [3080, 1354], [3380, 1256], [3640, 1150], [3830, 1106], [4080, 1096], [4300, 1100], [4396, 1092, 1], [4418, 1000], [4444, 880], [4458, 740], [4450, 600], [4424, 390], [4392, 250], [4330, 212]],
      dlo: [[1636, 996, 1], [1760, 1086], [2165, 1330], [2320, 1364], [2530, 1376], [2790, 1360], [3050, 1311], [3300, 1212], [3476, 1112, 1], [3380, 1066], [3080, 1036], [2500, 1012]],
      pillar: [2510], divide: 3160, doors: [1550, 2510, 3240], belt: [[60, 700], [560, 826], [1100, 928], [1620, 980], [2700, 1006], [3400, 1048], [3900, 1076], [4390, 1062]],
      crease: [[[[640, 862], [1600, 916], [2600, 946], [3500, 966], [4080, 972]], 1.35, 24], [[[1330, 430], [2200, 470], [3060, 572]], .8, 34]], handles: [[2300, 876], [3070, 902]], sill: 236,
      head: [[44, 656, 1], [180, 672], [420, 724], [570, 786], [628, 850, 1], [470, 836], [230, 790], [88, 738, 1]], drl: 1, tail: [[4082, 1000, 1], [4270, 1010], [4404, 992, 1], [4436, 880, 1], [4300, 868], [4130, 908, 1]], tailbar: 1, bumpF: 552, bumpR: 636, mirror: [1700, 1004], sport: 1 }
  };
  var COVER = { L: 4600, ax: [800, 3560], R: 322, top: [[90, 40], [30, 200], [6, 420], [40, 620], [140, 760], [420, 830], [900, 910], [1380, 990], [1900, 1290], [2250, 1420], [2600, 1450], [3000, 1420], [3400, 1300], [3850, 1130], [4200, 1096], [4470, 1060], [4560, 900], [4600, 620], [4590, 260], [4540, 40]] };

  function hex(c) { c = /^#[0-9a-f]{6}$/i.test(c) ? c : '#9aa0a6'; return [1, 3, 5].map(function (i) { return Math.pow(parseInt(c.substr(i, 2), 16) / 255, 2.2); }); }
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function lin(P, x) { if (x <= P[0][0]) return P[0][1]; for (var i = 1; i < P.length; i++) if (x <= P[i][0]) { var a = P[i - 1], b = P[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return P[P.length - 1][1]; }
  function smooth(P, step) {   /* a polyline turned into an evenly sampled, gently rounded curve */
    var a = P[0][0], b = P[P.length - 1][0], o = []; for (var x = a; x <= b; x += step) { var s = 0; for (var k = -3; k <= 3; k++) s += lin(P, Math.max(a, Math.min(b, x + k * 45))); o.push([x, s / 7]); } return o;
  }

  function art(c, W, paint, lights) {
    var k = W / 600, H = Math.round(W * 220 / 600), m = S * k, X = function (x) { return (300 + c.L * S / 2) * k - x * m; }, Y = function (z) { return GY * k - z * m; };
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d');
    function path(P, open) {
      var Q = P.map(function (p) { return [X(p[0]), Y(p[1]), p[2]]; }), n = Q.length, p = new Path2D(); p.moveTo(Q[0][0], Q[0][1]);
      for (var i = 0; i < n - (open ? 1 : 0); i++) { var a = Q[i], b = Q[(i + 1) % n], z = a[2] || (open && !i) ? a : Q[(i - 1 + n) % n], d = b[2] || (open && i + 2 >= n) ? b : Q[(i + 2) % n]; p.bezierCurveTo(a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (d[0] - a[0]) / 6, b[1] - (d[1] - a[1]) / 6, b[0], b[1]); }
      if (!open) p.closePath(); return p;
    }
    function line(P, col, w, blur) { g.save(); g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.lineJoin = 'round'; if (blur) g.filter = 'blur(' + blur * k + 'px)'; g.stroke(P instanceof Path2D ? P : path(P, true)); g.restore(); }
    function lg(x0, z0, x1, z1, st) { var q = g.createLinearGradient(X(x0), Y(z0), X(x1), Y(z1)); st.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }

    /* ---------- body mask: outline minus the wheel arches ---------- */
    var bot = c.sill, sh = path(c.top.concat([[c.L - 140, bot - 30, 1], [140, bot - 30, 1]]));
    g.fillStyle = '#fff'; g.fill(sh); g.globalCompositeOperation = 'destination-out'; c.ax.forEach(function (x) { g.beginPath(); g.arc(X(x), Y(c.R + 6), c.ra * m, 0, 7); g.fill(); g.fillRect(X(x) - c.ra * m * .985, Y(c.R - 30), c.ra * m * 1.97, H); }); g.globalCompositeOperation = 'source-over';
    var im = g.getImageData(0, 0, W, H), D = im.data, x, y, i, base = hex(paint), lum = base[0] * .3 + base[1] * .6 + base[2] * .1, tops = new Float32Array(W), beltL = new Float32Array(W);
    var cr = c.crease.map(function (q) { var P = smooth(q[0], 60), L = new Float32Array(W); for (var i = 0; i < W; i++) L[i] = lin(P, (X(0) - i) / m); return { z: L, a: q[0][0][0], b: q[0][q[0].length - 1][0], s: q[1], w: q[2] }; }), bl = smooth(c.belt, 60);
    for (x = 0; x < W; x++) { beltL[x] = lin(bl, (X(0) - x) / m); tops[x] = -1; for (y = 0; y < H; y++) if (D[(y * W + x) * 4 + 3] > 60) { tops[x] = (GY * k - y) / m; break; } }
    for (var pass = 0; pass < 2; pass++) for (x = 2; x < W - 2; x++) if (tops[x] > 0 && tops[x - 2] > 0 && tops[x + 2] > 0) tops[x] = (tops[x - 2] + tops[x - 1] + tops[x] + tops[x + 1] + tops[x + 2]) / 5;
    /* ---------- the studio, as seen in a mirror: e is how far up the reflection points, f how far forward ---------- */
    function env(e, f) { if (e < 0) return .05 + .15 * Math.exp(e * 5); var s = .10 + .10 * (1 - sm(0, .02, e)) + .36 * sm(.0, .20, e); s += .92 * sm(.36, .52, e) * (1 - sm(.72, .88, e)); return s + .10 * sm(.86, 1, e) + .10 * f; }
    var cab0 = c.dlo[0][0], cab1 = 0; c.dlo.forEach(function (p) { cab1 = Math.max(cab1, p[0]); });
    for (y = 0; y < H; y++) { var z = (GY * k - y) / m; for (x = 0; x < W; x++) {
      i = (y * W + x) * 4; if (!D[i + 3]) continue; var mx = (X(0) - x) / m, zt = tops[x], zb = Math.min(beltL[x], zt - 26), nz, nx = 0;
      if (z > zb) { var u = (z - zb) / Math.max(20, zt - zb), cab = sm(cab0 - 60, cab0 + 120, mx) * (1 - sm(cab1 - 40, cab1 + 260, mx)); nz = (.30 + .70 * Math.pow(u, .8)) * (1 - cab) + cab * (.30 + .10 * u + .60 * Math.pow(u, 7)); }
      else { var d = zb - z, v = (z - bot) / (zb - bot); nz = .24 * Math.exp(-d / (c.soft ? 95 : 62)) + .19 * (v - .47) - .30 * Math.pow(Math.max(0, 1 - v * 3.2), 2); }
      for (var q = 0; q < cr.length; q++) { var K = cr[q], fd = sm(K.a - 30, K.a + 260, mx) * (1 - sm(K.b - 300, K.b + 40, mx)); if (!fd) continue; var dd = z - K.z[x]; if (dd > -260 && dd < 200) nz += K.s * fd * (dd > 0 ? .27 * Math.exp(-dd / (K.w * 1.7)) : .27 * Math.exp(dd / 5) - .20 * Math.exp(dd / (K.w * 2.4)) * (1 - Math.exp(dd / 5))); }
      var fr = Math.max(0, 1 - mx / 430), rr = Math.max(0, 1 - (c.L - mx) / 330); nx = .86 * fr * fr - .84 * rr * rr;
      for (q = 0; q < 2; q++) { var ax = mx - c.ax[q], az = z - c.R, r = Math.sqrt(ax * ax + az * az) - c.ra; if (r < 150 && r > -4 && az > -120) { var fl = Math.pow(1 - Math.max(0, r) / 150, 2) * .26, ir = 1 / (r + c.ra); nz += fl * az * ir; nx -= fl * ax * ir; } }
      if (nz > .98) nz = .98; if (nz < -.8) nz = -.8; var nn = 1 - nz * nz - nx * nx; nn = nn > .02 ? Math.sqrt(nn) : .14; var e = 2 * nz * nn, F = .045 + .75 * Math.pow(1 - nn, 4), E = env(nz > .7071 ? 2 - e : e, nx), key = .34 + .66 * Math.max(0, nz * .74 + nn * .56 + nx * .22), low = sm(bot - 10, bot + 170, z) * .42 + .58;
      var t = key * .62 + E * .60, sp = E * F * 1.5 + Math.pow(Math.max(0, E - .9), 1) * .22; if (lum < .06) sp += E * .055;
      for (q = 0; q < 3; q++) { var o = (base[q] * t + sp) * low; o = o / (1 + o * .20); D[i + q] = 255 * Math.pow(o > 1 ? 1 : o, .4545); }
    } }
    g.putImageData(im, 0, 0);

    var bodyClip = path(c.top.concat([[c.L - 140, bot - 30, 1], [140, bot - 30, 1]])), dark = lum < .06, seam = dark ? 'rgba(0,0,0,.85)' : 'rgba(10,12,15,.72)', edge = dark ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.42)';
    /* ---------- panel gaps, each with a lit edge ---------- */
    g.save(); g.globalCompositeOperation = 'source-atop';
    var zb0 = function (x) { return lin(bl, x); }, dz = c.sill + (c.sport ? 96 : 74);
    function gap(P) { line(P, edge, .55); g.save(); g.translate(-.45 * k, 0); line(P, seam, .62); g.restore(); }
    var ra = c.ax[1], arch = function (a) { return [ra + Math.cos(a) * (c.ra + 24), c.R + Math.sin(a) * (c.ra + 24)]; };
    gap([[c.doors[0] + 90, zb0(c.doors[0]) + 4], [c.doors[0] + 14, 820], [c.doors[0] - 4, 560], [c.doors[0] + 26, dz + 40], [c.doors[0] + 70, dz, 1], [c.doors[1], dz, 1], [c.doors[2] - 230, dz]]);
    gap([[c.doors[1] - 4, zb0(c.doors[1]) + 14], [c.doors[1] + 2, dz]]);
    gap([[c.doors[2] + 20, zb0(c.doors[2]) + 10], [c.doors[2] - 6, 860], arch(2.32), arch(2.75), [c.doors[2] - 250, dz]]);
    gap([[c.ax[0] - 372, c.bumpF + 40], [c.ax[0] - 420, c.bumpF + 84], [c.head[3][0] - 60, c.head[3][1] - 46]]);   /* front bumper */
    gap([[c.ax[1] + 372, c.bumpR - 30], [c.ax[1] + 470, c.bumpR + 40], [c.L - 26, c.bumpR + 62]]);
    if (c.soft) gap([[20, c.bumpF], [300, c.bumpF + 14], [c.ax[0] - 368, c.bumpF + 6]]);
    var hl = []; for (x = c.head[4][0]; x < cab0 - 60; x += 90) hl.push([x, Math.min(zb0(x) + 10, lin(c.top.filter(function (p) { return p[1] > 600; }), x) - 24)]); if (hl.length > 2) gap(hl);
    gap([[c.dlo[c.kink ? 9 : 8][0] + 150, lin(bl, c.dlo[8][0] + 150) + 10], [c.L - 280, zb0(c.L - 280) + 6]]);
    /* fuel door, side marker, body-side moulding */
    g.save(); g.globalAlpha = .8; g.strokeStyle = seam; g.lineWidth = .45 * k; g.beginPath(); g.roundRect(X(c.ax[1] + 330), Y(860), 150 * m, 140 * m, 14 * m); g.stroke(); g.restore();
    if (c.mould) { g.fillStyle = lg(0, c.mould[3], 0, c.mould[2], [[0, 'rgba(255,255,255,.34)'], [.3, 'rgba(255,255,255,.05)'], [1, 'rgba(0,0,0,.5)']]); g.beginPath(); g.roundRect(X(c.mould[1]), Y(c.mould[3]), (c.mould[1] - c.mould[0]) * m, (c.mould[3] - c.mould[2]) * m, 14 * m); g.fill(); }
    if (c.sport) { g.fillStyle = 'rgba(8,9,11,.88)'; g.fill(path([[30, 330, 1], [60, 240, 1], [330, 236, 1], [390, 330, 1], [300, 420, 1], [120, 430, 1]])); line([[70, 335], [330, 318]], 'rgba(255,255,255,.16)', .5); g.fillStyle = 'rgba(8,9,11,.86)'; g.fill(path([[c.L - 20, 330, 1], [c.L - 60, 220, 1], [c.L - 330, 214, 1], [c.L - 270, 330, 1]])); }
    else { g.fillStyle = 'rgba(8,9,11,.7)'; g.fill(path([[34, 340, 1], [80, 262, 1], [300, 262, 1], [270, 360, 1], [90, 392, 1]])); }
    g.fillStyle = lg(0, bot + 34, 0, bot - 34, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.75)']]); g.fillRect(0, Y(bot + 34), W, 80 * m);
    /* reflectors */
    if (!c.soft) { g.fillStyle = '#a3241c'; g.beginPath(); g.roundRect(X(c.L - 70), Y(c.bumpR - 110), 120 * m, 30 * m, 8 * m); g.fill(); }
    g.restore();

    /* ---------- glass ---------- */
    var glass = path(c.dlo), G2 = c.dlo2 ? path(c.dlo2) : null, all = new Path2D(); all.addPath(glass); if (G2) all.addPath(G2);
    /* windscreen and rear screen seen edge-on, as dark slivers inside the outline */
    var pr = c.top.filter(function (p) { return p[0] > cab0 - 260 && p[0] < c.dlo[3][0] + 160 && p[1] > 880; }); if (pr.length > 1) { g.save(); g.clip(bodyClip); line(pr.map(function (p) { return [p[0] + 14, p[1] - 14]; }), 'rgba(8,10,13,.92)', 34 * S); g.restore(); }
    var rrS = c.top.filter(function (p) { return p[0] > cab1 - 260 && p[0] < cab1 + 250 && p[1] > 1090; }); if (rrS.length > 1) { g.save(); g.clip(bodyClip); line(rrS.map(function (p) { return [p[0] - 4, p[1] - 6]; }), 'rgba(8,10,13,.8)', 15 * S); g.restore(); }
    line(all, 'rgba(6,7,9,.96)', 5.0 * (c.trim === 'chrome' ? .5 : .62)); if (c.trim === 'chrome') { line(all, '#6d747b', 2.0); line(all, '#f0f3f5', .75); } else if (c.trim === 'gloss') line(all, 'rgba(255,255,255,.12)', .5);
    g.fillStyle = lg(0, 1400, 0, 950, [[0, '#0f151b'], [.45, '#1a232c'], [1, '#0b0e12']]); g.fill(all); g.save(); g.clip(all);
    /* cabin: the far windows, seats and wheel */
    g.fillStyle = 'rgba(126,148,166,.30)'; g.save(); g.translate(40 * m, 6 * m); g.scale(1, 1); g.fill(path(c.dlo.map(function (p) { return [p[0] + 30, p[1] - 26 + (p[1] < 1060 ? 66 : 0), p[2]]; }))); g.restore();
    [[c.pillar[0] - 130, 1], [c.doors[2] - 130, .94]].forEach(function (s) { g.fillStyle = '#0a0c0f'; g.fill(path([[s[0] - 90, 900], [s[0] - 60, 1080], [s[0] + 20, 1185 * s[1] + 20], [s[0] + 130, 1180 * s[1]], [s[0] + 170, 1060], [s[0] + 190, 900]])); g.beginPath(); g.roundRect(X(s[0] + 150), Y(1300 * s[1] + 14), 130 * m, 118 * m, 34 * m); g.fill(); });
    g.strokeStyle = '#0a0c0f'; g.lineWidth = 16 * m; g.beginPath(); g.ellipse(X(c.dlo[0][0] + 420), Y(1010), 46 * m, 150 * m, .42, 0, 7); g.stroke();
    /* reflections on the glass */
    g.fillStyle = lg(0, 1390, 0, 1010, [[0, 'rgba(236,244,250,.62)'], [.2, 'rgba(214,228,238,.30)'], [.42, 'rgba(190,208,220,.07)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.085)'; g.fill(path([[c.dlo[0][0] + 250, 900, 1], [c.dlo[0][0] + 640, 1420, 1], [c.dlo[0][0] + 890, 1420, 1], [c.dlo[0][0] + 470, 900, 1]])); g.fill(path([[c.pillar[0] + 250, 900, 1], [c.pillar[0] + 560, 1420, 1], [c.pillar[0] + 640, 1420, 1], [c.pillar[0] + 320, 900, 1]]));
    g.fillStyle = '#07080a'; c.pillar.forEach(function (p) { g.fill(path([[p - 44, 900, 1], [p - 26, 1420, 1], [p + 46, 1420, 1], [p + 40, 900, 1]])); }); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(X(c.pillar[0] + 6), Y(1400), 1.2 * k * .4, 460 * m);
    if (c.divide) { g.fillStyle = '#07080a'; g.fill(path([[c.divide - 14, 900, 1], [c.divide - 26, 1420, 1], [c.divide + 6, 1420, 1], [c.divide + 18, 900, 1]])); }
    g.restore();

    /* ---------- lamps ---------- */
    function lamp(P, f) { var p = path(P); g.save(); g.clip(bodyClip); line(p, 'rgba(0,0,0,.7)', .9); g.restore(); g.save(); g.clip(p); f(); g.restore(); g.save(); g.clip(bodyClip); line(p, 'rgba(255,255,255,.28)', .35); g.restore(); }
    lamp(c.head, function () {
      var h = c.head, x1 = 700, zt = 860, on = lights; g.fillStyle = lg(0, 860, 0, 620, c.soft ? [[0, '#f3f6f8'], [.5, '#b9c2c9'], [1, '#808a92']] : [[0, '#7d8790'], [.5, '#363c43'], [1, '#14171b']]); g.fillRect(0, 0, W, H);
      if (c.amber) { g.fillStyle = 'rgba(232,140,40,.85)'; g.fillRect(X(c.amber[1]), 0, (c.amber[1] - c.amber[0]) * m, H); }
      [[190, c.soft ? 60 : 46], [330, c.soft ? 0 : 40]].forEach(function (e) { if (!e[1]) return; var cx = X(e[0]), cz = Y(lin([[0, 660], [200, 706], [400, 752], [600, 800]], e[0])), r = e[1] * m, q = g.createRadialGradient(cx + r * .25, cz - r * .3, r * .1, cx, cz, r); q.addColorStop(0, on ? '#fffdf0' : '#dfe8ef'); q.addColorStop(.5, on ? '#fff1c8' : '#5c6771'); q.addColorStop(1, on ? '#cda85c' : '#15191d'); g.fillStyle = q; g.beginPath(); g.ellipse(cx, cz, r * .72, r, 0, 0, 7); g.fill(); });
      if (c.drl) line(c.drl === 2 ? [[90, 744], [300, 800], [600, 852]] : [[110, 676], [300, 704], [540, 784]], on ? '#ffffff' : '#dfe9f1', c.drl === 2 ? 1.1 : .9);
      g.fillStyle = lg(0, 860, 0, 700, [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
    });
    lamp(c.tail, function () {
      g.fillStyle = lg(0, 1020, 0, 840, lights ? [[0, '#ff6a55'], [.5, '#ff2a1c'], [1, '#a80e0a']] : [[0, '#c4392e'], [.45, '#8e1612'], [1, '#4d0a08']]); g.fillRect(0, 0, W, H);
      if (c.tailbar) { var t = c.tail, n = c.tailbar; for (var j = 0; j < 2; j++) line([[t[0][0] + 40, t[0][1] - 18 - j * 34], [t[2][0] - 20, t[2][1] - 34 - j * 36]], lights ? '#ffd5cc' : 'rgba(255,120,104,.75)', n === 2 ? .7 : .85); } else { g.fillStyle = 'rgba(255,240,235,.62)'; g.fillRect(X(c.L - 60), Y(c.tail[0][1] - 40), 130 * m, 34 * m); }
      g.fillStyle = lg(0, 1020, 0, 930, [[0, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
    });

    /* ---------- handles, mirror, aerial, exhaust ---------- */
    c.handles.forEach(function (h) { var w = 190 * m, x0 = X(h[0]) - w / 2, y0 = Y(h[1]); g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(X(h[0] - 10), y0 + 4 * m, 82 * m, 34 * m, 0, 0, 7); g.fill(); var q = g.createLinearGradient(0, y0 - 18 * m, 0, y0 + 20 * m), a = 'rgb(' + base.map(function (b) { return Math.round(255 * Math.pow(Math.min(1, b * 1.1 + .22), .4545)); }) + ')', b = 'rgb(' + base.map(function (b) { return Math.round(255 * Math.pow(b * .35, .4545)); }) + ')'; q.addColorStop(0, a); q.addColorStop(.5, 'rgb(' + base.map(function (v) { return Math.round(255 * Math.pow(v * .8, .4545)); }) + ')'); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.roundRect(x0, y0 - 17 * m, w, 32 * m, 15 * m); g.fill(); });
    (function () { var x0 = c.mirror[0], z0 = c.mirror[1], P = path([[x0 - 10, z0 + 14], [x0 + 24, z0 + 118], [x0 + 130, z0 + 138], [x0 + 236, z0 + 124], [x0 + 250, z0 + 48], [x0 + 200, z0 + 8], [x0 + 80, z0 - 4]]), t = function (f, a) { return 'rgb(' + base.map(function (b) { return Math.round(255 * Math.pow(Math.min(1, b * f + a), .4545)); }) + ')'; }; g.fillStyle = 'rgba(0,0,0,.5)'; g.save(); g.filter = 'blur(' + 1.2 * k + 'px)'; g.translate(0, 26 * m); g.fill(P); g.restore(); g.fillStyle = lg(0, z0 + 140, 0, z0, [[0, t(1.05, .30)], [.35, t(.95, .05)], [.75, t(.5, 0)], [1, t(.16, 0)]]); g.fill(P); line(P, 'rgba(0,0,0,.55)', .4); if (!c.soft) line([[x0 + 40, z0 + 62], [x0 + 170, z0 + 66]], lights ? '#ffb04a' : 'rgba(255,190,120,.45)', .7); })();
    if (!c.soft) { var fx = c.pillar[0] + 560, fz = function (x) { return lin(c.top, x) - 7; }; g.fillStyle = 'rgba(12,14,17,.96)'; g.fill(path([[fx, fz(fx), 1], [fx + 95, fz(fx + 95) + 34], [fx + 150, fz(fx + 150) + 52, 1], [fx + 168, fz(fx + 168), 1]])); }
    g.fillStyle = lg(0, bot + 30, 0, bot - 60, [[0, '#e6e9eb'], [.5, '#6b7177'], [1, '#26292d']]); g.beginPath(); g.roundRect(X(c.L - 64), Y(bot - 6), 130 * m, 52 * m, 20 * m); g.fill();
    g.save(); g.globalCompositeOperation = 'source-atop'; c.ax.forEach(function (x) { var q = g.createRadialGradient(X(x), Y(c.R + 6), c.ra * m, X(x), Y(c.R + 6), (c.ra + 46) * m); q.addColorStop(0, 'rgba(0,0,0,.42)'); q.addColorStop(.2, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(X(x), Y(c.R + 6), (c.ra + 46) * m, 0, 7); g.fill(); }); g.restore();

    /* ---------- wheels, drawn behind the body so the arches cut them ---------- */
    g.globalCompositeOperation = 'destination-over'; c.ax.forEach(function (x) { var w = wheel(c, m); g.drawImage(w, X(x) - w.width / 2, Y(c.R) - w.height / 2); });
    g.fillStyle = '#050607'; c.ax.forEach(function (x) { g.beginPath(); g.arc(X(x), Y(c.R + 6), (c.ra + 3) * m, Math.PI, 0); g.lineTo(X(x) + (c.ra + 3) * m, Y(c.R - 60)); g.lineTo(X(x) - (c.ra + 3) * m, Y(c.R - 60)); g.fill(); }); g.fillStyle = '#08090a'; g.fillRect(X(c.L - 260), Y(bot + 20), (c.L - 520) * m, 74 * m); g.globalCompositeOperation = 'source-over';
    /* the arch throws a shadow on the top of each tyre */
    c.ax.forEach(function (x) { g.save(); g.beginPath(); g.arc(X(x), Y(c.R), (c.R + 2) * m, 0, 7); g.clip(); g.beginPath(); g.arc(X(x), Y(c.R + 6), c.ra * m, 0, 7); g.clip(); g.fillStyle = lg(0, 2 * c.R, 0, c.R + 40, [[0, 'rgba(0,0,0,.86)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(X(x) - 500 * m, Y(2 * c.R + 60), 1000 * m, 700 * m); g.restore(); });
    return cv;
  }

  function wheel(c, m) {
    var R = c.R * m, r = c.rim * m, n = Math.ceil(R * 2 + 4), w = document.createElement('canvas'); w.width = w.height = n; var g = w.getContext('2d'), i, a; g.translate(n / 2, n / 2);
    var q = g.createRadialGradient(0, 0, r, 0, 0, R); q.addColorStop(0, '#0a0b0c'); q.addColorStop(.12, '#24272a'); q.addColorStop(.55, '#1a1c1e'); q.addColorStop(.86, '#26292c'); q.addColorStop(1, '#0b0c0d'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = Math.max(.4, 5 * m); g.beginPath(); g.arc(0, 0, (R + r) / 2, 0, 7); g.stroke(); g.strokeStyle = 'rgba(190,205,215,.22)'; g.lineWidth = 9 * m; g.beginPath(); g.arc(0, 0, R - 9 * m, -2.5, -.7); g.stroke();
    var bar = g.createLinearGradient(0, -r, 0, r); bar.addColorStop(0, '#08090a'); bar.addColorStop(1, '#2d3135'); g.fillStyle = bar; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    /* brake */
    if (c.wheel.indexOf('cap')) { q = g.createRadialGradient(0, 0, 0, 0, 0, r * .74); q.addColorStop(0, '#24272a'); q.addColorStop(.52, '#3c4044'); q.addColorStop(.56, '#8c9298'); q.addColorStop(1, '#6d7379'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * .74, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.4 * m * 2; for (i = 0; i < 5; i++) { g.beginPath(); g.arc(0, 0, r * (.60 + i * .028), 0, 7); g.stroke(); } g.fillStyle = '#3f444a'; g.beginPath(); g.arc(0, 0, r * .80, -.55, .45); g.arc(0, 0, r * .52, .45, -.55, true); g.fill(); }
    var al = g.createLinearGradient(-r * .4, -r, r * .4, r); (c.wheel === 'five2' || c.wheel === 'twin5' ? [[0, '#e3e7ea'], [.45, '#a9b0b6'], [1, '#666d74']] : [[0, '#f0f3f5'], [.45, '#b8bec4'], [1, '#737a81']]).forEach(function (s) { al.addColorStop(s[0], s[1]); });
    function spoke(a, w0, w1, r0, r1, off) { g.save(); g.rotate(a); g.translate(off || 0, 0); g.beginPath(); g.moveTo(-w0, -r0); g.lineTo(-w1, -r1); g.lineTo(w1, -r1); g.lineTo(w0, -r0); g.closePath(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 9 * m; g.shadowOffsetY = 5 * m; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4 * m; g.beginPath(); g.moveTo(-w0, -r0); g.lineTo(-w1, -r1); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.moveTo(w0, -r0); g.lineTo(w1, -r1); g.stroke(); g.restore(); }
    g.fillStyle = al; var T = Math.PI * 2;
    if (c.wheel === 'star') for (i = 0; i < 7; i++) { a = i * T / 7; spoke(a - .13, r * .075, r * .062, r * .16, r * .95); spoke(a + .13, r * .075, r * .062, r * .16, r * .95); }
    else if (c.wheel === 'twin5') for (i = 0; i < 5; i++) { a = i * T / 5; spoke(a - .20, r * .075, r * .085, r * .14, r * .95); spoke(a + .20, r * .075, r * .085, r * .14, r * .95); }
    else if (c.wheel === 'multi') for (i = 0; i < 5; i++) { a = i * T / 5; spoke(a - .24, r * .055, r * .06, r * .16, r * .95); spoke(a, r * .055, r * .05, r * .16, r * .95); spoke(a + .24, r * .055, r * .06, r * .16, r * .95); }
    else if (c.wheel === 'five2') for (i = 0; i < 5; i++) { a = i * T / 5; spoke(a, r * .19, r * .27, r * .14, r * .95); g.save(); g.rotate(a); g.fillStyle = '#16181b'; g.beginPath(); g.moveTo(0, -r * .40); g.lineTo(-r * .10, -r * .90); g.lineTo(r * .10, -r * .90); g.closePath(); g.fill(); g.restore(); g.fillStyle = al; }
    else {   /* steel wheel with a full cover */
      g.beginPath(); g.arc(0, 0, r * .97, 0, 7); g.fill(); var N = c.wheel === 'cap' ? 7 : 8; for (i = 0; i < N; i++) { g.save(); g.rotate(i * T / N + .2); g.fillStyle = 'rgba(14,16,18,.86)'; g.beginPath(); if (c.wheel === 'cap') g.roundRect(-r * .075, -r * .86, r * .15, r * .30, r * .07); else { g.moveTo(-r * .10, -r * .86); g.quadraticCurveTo(r * .05, -r * .62, -r * .03, -r * .38); g.lineTo(r * .05, -r * .38); g.quadraticCurveTo(r * .19, -r * .60, r * .11, -r * .86); } g.fill(); g.restore(); }
      q = g.createRadialGradient(-r * .2, -r * .3, 0, 0, 0, r); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.32)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * .97, 0, 7); g.fill(); g.fillStyle = al;
    }
    g.lineWidth = 15 * m; g.strokeStyle = al; g.beginPath(); g.arc(0, 0, r - 8 * m, 0, 7); g.stroke(); g.lineWidth = 2.6 * m; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(0, 0, r - 2 * m, -2.9, -.3); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(0, 0, r - 16 * m, 0, 7); g.stroke();
    q = g.createRadialGradient(-r * .05, -r * .07, 0, 0, 0, r * .24); q.addColorStop(0, '#f2f5f7'); q.addColorStop(.7, '#9ba2a9'); q.addColorStop(1, '#5b6269'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * .23, 0, 7); g.fill(); g.fillStyle = '#17191c'; g.beginPath(); g.arc(0, 0, r * .115, 0, 7); g.fill();
    if (c.wheel.indexOf('cap')) { g.fillStyle = '#25282c'; for (i = 0; i < 5; i++) { a = i * T / 5 + .3; g.beginPath(); g.arc(Math.cos(a) * r * .175, Math.sin(a) * r * .175, r * .022, 0, 7); g.fill(); } }
    return w;
  }

  /* a car under a dust cover: what is under it hasn't been decided */
  function cover(W) {
    var c = COVER, k = W / 600, H = Math.round(W * 220 / 600), m = S * k, X = function (x) { return (300 + c.L * S / 2) * k - x * m; }, Y = function (z) { return GY * k - z * m; }, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), n = c.top.length, i;
    g.beginPath(); c.top.forEach(function (p, i) { var q = c.top[i - 1]; if (!i) g.moveTo(X(p[0]), Y(p[1])); else { var a = c.top[i - 2] || q, b = c.top[i + 1] || p; g.bezierCurveTo(X(q[0] + (p[0] - a[0]) / 6), Y(q[1] + (p[1] - a[1]) / 6), X(p[0] - (b[0] - q[0]) / 6), Y(p[1] - (b[1] - q[1]) / 6), X(p[0]), Y(p[1])); } });
    for (i = 0; i <= 22; i++) { var hx = c.L - 60 - i * (c.L - 150) / 22; g.quadraticCurveTo(X(hx + 100), Y(i % 2 ? 26 : 54), X(hx), Y(38)); } g.closePath(); g.fillStyle = '#fff'; g.fill();
    var im = g.getImageData(0, 0, W, H), D = im.data, tops = [], x, y; for (x = 0; x < W; x++) { tops[x] = 0; for (y = 0; y < H; y++) if (D[(y * W + x) * 4 + 3] > 60) { tops[x] = (GY * k - y) / m; break; } }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = (y * W + x) * 4; if (!D[i + 3]) continue; var mx = (X(0) - x) / m, z = (GY * k - y) / m, d = tops[x] - z, lo = sm(720, 40, z), f = Math.sin(mx * .011 + Math.sin(mx * .0023) * 3 + z * .0012) * .55 + Math.sin(mx * .027 + z * .003 + 1.7) * .30 + Math.sin(mx * .0061 - z * .004) * .3, wh = 0; c.ax.forEach(function (a) { var q = Math.hypot(mx - a, z - c.R) - c.R; wh += Math.exp(-q * q / 5200) * sm(-40, 160, z); });
      var v = .16 + .50 * Math.exp(-d / 95) + .16 * sm(300, 1000, z) + f * (.03 + .05 * lo) + wh * .035 - .05 * lo; v = Math.max(.03, v); D[i] = 255 * Math.pow(v * .80, .4545); D[i + 1] = 255 * Math.pow(v * .82, .4545); D[i + 2] = 255 * Math.pow(v * .88, .4545); }
    g.putImageData(im, 0, 0); return cv;
  }

  var cache = {}, keys = [];
  window.KSANCarArt = function (car, o) {
    o = o || {}; car = car || {}; var id = car.locked ? 'cover' : CARS[car.id] ? car.id : car.like && CARS[car.like] ? car.like : 'c300', W = o.w || 1200, p = o.paint || car.color || (CARS[id] || {}).paint, key = [id, W, p, !!o.lights].join('|'); if (cache[key]) return cache[key];
    var a = id === 'cover' ? cover(W) : art(CARS[id], W, p, o.lights); cache[key] = a; keys.push(key); if (keys.length > 40) delete cache[keys.shift()]; return a;
  };
  window.KSANCarArt.shape = CARS; window.KSANCarArt.lamp = function (car) { var c = CARS[car.id] || CARS[car.like] || CARS.c300, x = c.head[0][0] + 60; return car.locked ? null : [300 + c.L * S / 2 - x * S, GY - 700 * S]; };
  window.KSANCarSketch = function (car, o) { return '<img class="sketch" alt="" src="' + window.KSANCarArt(car, { w: o && o.mini ? 420 : 1000 }).toDataURL('image/png') + '">'; };
})();
