/* =====================================================================
   RuneScape account tracker. Reads the public Wise Old Man API for the
   account in ksan-config.js (osrs: 'NAME') and shows levels, XP and gains.
   The last good answer is kept in this browser, so it opens at once and
   works offline. "New scan" asks Wise Old Man to re-read the hiscores.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.querySelector('[data-osrs]'); if (!root) return;
  var RSN = String((window.KSAN_CONFIG || {}).osrs || 'KEIKSY').replace(/[^\w \-]/g, '').slice(0, 12), API = 'https://api.wiseoldman.net/v2/players/' + encodeURIComponent(RSN), KEY = 'ksan.osrs.' + RSN.toLowerCase(), io = window.KSANStore.io;
  var ORDER = ['attack', 'hitpoints', 'mining', 'strength', 'agility', 'smithing', 'defence', 'herblore', 'fishing', 'ranged', 'thieving', 'cooking', 'prayer', 'crafting', 'firemaking', 'magic', 'fletching', 'woodcutting', 'runecrafting', 'slayer', 'farming', 'construction', 'hunter', 'sailing'];
  var PERIODS = [['day', 'Today'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']];
  /* copy taken from Wise Old Man on 24 December 2026, shown until the first live answer */
  var SEED = { name: 'KEIKSY', at: 0, seed: true, updated: '2026-12-24T00:06:55.117Z', combat: 80, skills: { overall: [55156067, 1685, 1238655], attack: [691206, 69, -1], defence: [22, 1, -1], strength: [5348382, 90, 1347065], hitpoints: [5407078, 90, 1302990], ranged: [5370152, 90, 1168222], prayer: [123892, 52, -1], magic: [8771808, 95, 835218], cooking: [2024332, 80, 1078466], woodcutting: [1986313, 80, 935162], fletching: [1986140, 80, 937369], fishing: [739431, 70, 1497419], firemaking: [1986317, 80, 1177433], crafting: [1986182, 80, 817461], smithing: [1986467, 80, 678440], mining: [739086, 70, 1648601], herblore: [1986503, 80, 663790], agility: [1221071, 75, 924918], thieving: [1475836, 77, 765864], slayer: [204121, 57, 1935380], farming: [9195710, 95, 457838], runecrafting: [101763, 50, 1586739], hunter: [848222, 71, 1102234], construction: [976033, 72, 973704], sailing: [0, 1, -1] }, gains: {}, line: [] };
  var XP = [0, 0]; (function () { for (var l = 1, p = 0; l < 99; l++) { p += Math.floor(l + 300 * Math.pow(2, l / 7)); XP[l + 1] = Math.floor(p / 4); } })();
    var o = ' stroke="#17120c" stroke-width="1.1" stroke-linejoin="round"', ART = {
      attack: '<path fill="#d9dde2"' + o + ' d="m20.5 3-1 5L10 17.5 6.5 14 16 4.5z"/><path fill="#b8862f"' + o + ' d="m4.5 12.5 7 7-1.8 1.3-2-2L4.8 21 3 19.200l2.2-2.9-2-2z"/>',
      hitpoints: '<path fill="#d3221c"' + o + ' d="M12 21C5 16 2.5 12.5 2.5 8.6 2.5 5.5 5 3.5 7.5 3.500c2 0 3.5 1 4.5 2.7 1-1.7 2.5-2.7 4.5-2.7 2.5 0 5 2 5 5.100C21.5 12.5 19 16 12 21z"/><path fill="#ff8d80" d="M6 6.500c1-1 2.3-1 3-.5L6.5 9.500c-1-.6-1.2-2-.5-3z"/>',
      mining: '<path fill="#8a5a2b"' + o + ' d="M12.5 7.5 15 10 5.5 21 3 18.500z"/><path fill="#aeb4bc"' + o + ' d="M7 3.500c5-1 11 2 13.5 9.500l-2.5 1c-2-4.5-6-7.5-11-8z"/>',
      strength: '<path fill="#e0ac7c"' + o + ' d="M6 9V6.500C6 5 8.5 5 8.5 6.500V5c0-1.7 2.8-1.7 2.8 0v-.5c0-1.7 2.8-1.7 2.8 0V6c0-1.5 2.7-1.5 2.7 0v6c0 3-1.3 4-1.3 5.500V21H8v-3.500C5.5 16 4.5 14 4.5 11.5 4.5 10 5 9 6 9z"/><path fill="none"' + o + ' d="M8.5 6.500V10M11.3 5v5M14.1 5.500V10M6 9.500c2 0 4 .5 4.5 3"/>',
      agility: '<circle fill="#cfd4da"' + o + ' cx="15" cy="4.5" r="2.3"/><path fill="none" stroke="#17120c" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" d="M6 9.5 10.5 8l3 1.5-2.5 5 3.5 2.5-1 4M11 14.5 8 18H4M13.5 9.500l2 2.500h3.5"/><path fill="none" stroke="#cfd4da" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M6 9.5 10.5 8l3 1.5-2.5 5 3.5 2.5-1 4M11 14.5 8 18H4M13.5 9.500l2 2.500h3.5"/>',
      smithing: '<path fill="#8d939b"' + o + ' d="M2.5 7H8v-.8h12.500V9c-3.5 0-5 1.5-5.5 4l2 3.500v2.700H7v-2.700L9 13c-3.5 0-6-2-6.5-6z"/><path fill="#c9ced4" d="M8.7 7h11.200v1H8.700z"/>',
      defence: '<path fill="#9aa1a9"' + o + ' d="M12 2.5 20 5v6.500c0 5-3.5 8-8 10-4.5-2-8-5-8-10V5z"/><path fill="#c9ced4" d="M12 4.2 6 6v5.500c0 3.6 2.4 6 6 7.800z"/>',
      herblore: '<path fill="#2f9e33"' + o + ' d="M12 13C8 13 3.5 11 3 6c4 0 7 1.5 8.3 4C11 7 11.3 4.5 12 2.5 12.7 4.5 13 7 12.7 10 14 7.5 17 6 21 6c-.5 5-5 7-9 7z"/><path fill="#57c74f"' + o + ' d="M12 13c-3 .5-5.5 2.5-6 6 3 0 5-1.5 6-4 1 2.5 3 4 6 4-.5-3.5-3-5.5-6-6z"/><path fill="none" stroke="#17120c" stroke-width="1.3" d="M12 12v9"/>',
      fishing: '<path fill="#8fb4cf"' + o + ' d="M3 12c3-5 8.5-6.5 13-3.200L21 5.500l-.8 6.5.8 6.5-5-3.300C11.5 18.5 6 17 3 12z"/><circle cx="7.5" cy="11" r="1.2" fill="#17120c"/><path fill="none"' + o + ' d="M11 8.500c1.2 2 1.2 5 0 7"/>',
      ranged: '<path fill="none" stroke="#17120c" stroke-width="3.4" d="M6 3c8 1 14 7 15 15"/><path fill="none" stroke="#a86a2c" stroke-width="1.9" d="M6 3c8 1 14 7 15 15"/><path fill="none" stroke="#e8e2d0" stroke-width=".9" d="M6 3 21 18"/><path fill="none" stroke="#d9dde2" stroke-width="1.5" d="M4 20 16.5 7.5"/><path fill="#5aa845"' + o + ' d="m3 21 .5-4 3 3z"/><path fill="#d9dde2"' + o + ' d="m19 5-1 4-3-3z"/>',
      thieving: '<path fill="#33363c"' + o + ' d="M2 9c4-2 7-1.5 10 0 3-1.5 6-2 10 0 0 5-2 7.5-5 7.5-2.3 0-3.5-1.5-5-3.5-1.5 2-2.7 3.5-5 3.500C4 16.5 2 14 2 9z"/><path fill="#e8e2d0" d="M5 11c1.7-1 3.5-.7 4.5.7-1.5 1.2-3.5 1-4.5-.7zM19 11c-1.7-1-3.5-.7-4.5.7 1.5 1.2 3.5 1 4.5-.7z"/>',
      cooking: '<path fill="#b5742c"' + o + ' d="M4 10h16c0 6-2.5 10.5-8 10.500S4 16 4 10z"/><path fill="#d79a48"' + o + ' d="M3 8h18v2.800H3z"/><path fill="#e8c23a"' + o + ' d="M6.5 8C7 5 9 4 12 4s5 1 5.5 4z"/><path fill="#e09b56" d="M6.5 12.500c.3 2.5 1.3 4.3 2.5 5.3-1-2-1.3-3.5-1.3-5.300z"/>',
      prayer: '<path fill="#f6f3e4"' + o + ' d="M12 1.5 14 10l8.5 2-8.5 2-2 8.500L10 14l-8.5-2L10 10z"/><path fill="#fff" d="M12 7l.8 4.200L17 12l-4.2.8L12 17l-.8-4.200L7 12l4.2-.8z"/>',
      crafting: '<path fill="#a86a2c"' + o + ' d="M9.5 9 12 6.5 21 18l-3 3z"/><path fill="#aeb4bc"' + o + ' d="M3 8.5 8.5 3l5 4.5-5.5 5.500z"/>',
      firemaking: '<path fill="#e2541b"' + o + ' d="M12 2c1 4 6 6 6 12 0 4-2.7 7.5-6 7.500S6 18 6 14c0-2.5 1-4 2-5 .3 1.5 1 2.5 2 3C9.5 8 10.5 5 12 2z"/><path fill="#f8c22e" d="M12 11c.7 2.5 3 3.5 3 6 0 2-1.3 3.5-3 3.500S9 19 9 17c0-2 2-3.5 3-6z"/>',
      magic: '<path fill="#3345c9"' + o + ' d="M13.5 2.5 16 17H7.500L10 8 7.5 6z"/><path fill="#2836a3"' + o + ' d="M2.5 18c3-2 16-2 19 0-2 3.5-17 3.5-19 0z"/><path fill="#f5d93c" d="m12.2 9 .8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z"/>',
      fletching: '<path fill="none" stroke="#17120c" stroke-width="3" d="M5 19 19 5"/><path fill="none" stroke="#b07a3c" stroke-width="1.6" d="M5 19 19 5"/><path fill="#d9dde2"' + o + ' d="M21.5 2.5 20 9l-5-5z"/><path fill="#5aa845"' + o + ' d="m3 16.5 4.5-1.500L9 16.5 7.5 21 5.5 21.5 5 19l-2.5-.5z"/>',
      woodcutting: '<path fill="#7a4a1f"' + o + ' d="M10.3 13h3.400l.8 8.500h-5z"/><path fill="#2f8f35"' + o + ' d="M12 2c3 0 4.5 1.8 4.5 3.5 2.5.3 4 2 4 4.2 0 3-2.5 4.8-5 4.3-2 1.5-5 1.5-7 0-2.5.5-5-1.3-5-4.3 0-2.2 1.5-3.9 4-4.200C7.5 3.8 9 2 12 2z"/><path fill="#55b94f" d="M8.5 6.500c.5-1.7 2-2.6 3.5-2.6-.8 1-1.8 2.3-3.5 2.600z"/>',
      runecrafting: '<path fill="#c2571e"' + o + ' d="m12 2 7.5 5v10L12 22l-7.5-5V7z"/><path fill="#f3c04a"' + o + ' d="m12 7 3.5 5-3.5 5-3.5-5z"/>',
      slayer: '<path fill="#ded8c6"' + o + ' d="M12 2.500c5 0 8 3.2 8 7.5 0 2.5-1 4-2.5 5v3h-2v2.500h-7V18h-2v-3C5 14 4 12.5 4 10c0-4.3 3-7.5 8-7.500z"/><path fill="#17120c" d="M7 9.500h3.700v3.300H7zM13.3 9.500H17v3.300h-3.700zM12 13.500l1.2 2.300h-2.400zM10 18h1v2.300h-1zM13 18h1v2.300h-1z"/>',
      farming: '<path fill="#8d939b"' + o + ' d="M7.5 8h9l1.5 12.500H7z"/><path fill="none" stroke="#17120c" stroke-width="3" d="M8.5 8c0-5 7-5 7 0"/><path fill="none" stroke="#c9ced4" stroke-width="1.5" d="M8.5 8c0-5 7-5 7 0"/><path fill="#aeb4bc"' + o + ' d="M7.3 16.5 3.8 8.5 2 9 1.5 7l5-1.5.3 2-1.3.5 2.3 4z"/><path fill="#57c74f"' + o + ' d="M12 18c-2.5-1-3-3-3-5 2.5.3 3 2.5 3 5zM12 18c2.5-1 3-3 3-5-2.5.3-3 2.5-3 5z"/>',
      construction: '<path fill="#c9ced4"' + o + ' d="m9 9 12 8.5-1.5 2.5-1.5-.8-.7.8-1.8-1.2-.7.8-1.8-1.3-.7.8-1.8-1.4-.7.800L6 14z"/><path fill="#a86a2c"' + o + ' d="M3.5 6.5 8 4l3 5.500L6.5 15 3 12.500z"/><path fill="#17120c" d="m5.5 8.2 2-1.1 1.3 2.4-2.2 2.3-1.3-.9z"/>',
      hunter: '<g fill="#8a6a46"' + o + '><ellipse cx="6" cy="9.5" rx="2" ry="2.8"/><ellipse cx="10" cy="5.8" rx="2" ry="2.8"/><ellipse cx="14.5" cy="5.8" rx="2" ry="2.8"/><ellipse cx="18.5" cy="9.5" rx="2" ry="2.8"/><path d="M12.2 11c3 0 5.8 4 5.8 6.8 0 3-3.3 2.2-5.8 2.200s-5.8.8-5.8-2.200c0-2.8 2.8-6.8 5.8-6.800z"/></g>',
      sailing: '<path fill="none" stroke="#17120c" stroke-width="4.2" stroke-linecap="round" d="M12 7v13.500M8 10.500h8M4 14c.5 4.5 4 6.7 8 6.700s7.5-2.2 8-6.7"/><path fill="none" stroke="#b9c0c8" stroke-width="2.2" stroke-linecap="round" d="M12 7v13.500M8 10.500h8M4 14c.5 4.5 4 6.7 8 6.700s7.5-2.2 8-6.7"/><circle fill="none" stroke="#17120c" stroke-width="3.8" cx="12" cy="4.7" r="2"/><circle fill="none" stroke="#b9c0c8" stroke-width="1.8" cx="12" cy="4.7" r="2"/>'
    };
  function num(n) { return Math.round(n).toLocaleString('en-CA'); }
  function sh(n) { return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : num(n); }
  function nice(k) { return k === 'runecrafting' ? 'Runecraft' : k.charAt(0).toUpperCase() + k.slice(1); }
  function esc(v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(iso) { var m = Math.round((Date.now() - new Date(iso)) / 6e4); return !(m >= 0) ? '' : m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; }
  var D = io(KEY); if (!D || D.name !== RSN || !D.skills) D = RSN === SEED.name ? SEED : null;
  var sel = 'attack', per = 'week', state = '', err = '', busy = null, lastScan = 0;

  function get(p) { return fetch(API + p, { headers: { Accept: 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (r.status === 429) throw new Error('Wise Old Man asked KSAN to slow down. Try again in a minute.'); if (r.status === 404) throw new Error('Wise Old Man has no account called ' + RSN + '.'); if (!r.ok) throw new Error('Wise Old Man answered with error ' + r.status + '.'); return r.json(); }); }
  /* the answers come from another site, so only numbers and known names are kept */
  function fold(g) { var o = { xp: 0, lv: 0, s: {} }, k = (g.data && g.data.skills) || {}; if (k.overall) { o.xp = +k.overall.experience.gained || 0; o.lv = +(k.overall.level || {}).gained || 0; } ORDER.forEach(function (n) { var x = k[n]; if (x && x.experience && x.experience.gained > 0 && x.experience.start >= 0) o.s[n] = [+x.experience.gained, +(x.level || {}).gained || 0]; }); return o; }
  function refresh(force) {
    if (busy) return busy; if (!force && D && !D.seed && Date.now() - D.at < 18e5) return Promise.resolve();
    state = 'loading'; err = ''; draw();
    busy = Promise.all([get(''), get('/snapshots/timeline?metric=overall&period=year')].concat(PERIODS.map(function (p) { return get('/gained?period=' + p[0]); }))).then(function (r) {
      var p = r[0], raw = p.latestSnapshot && p.latestSnapshot.data; if (!raw || !raw.skills) throw new Error('Wise Old Man sent an answer KSAN did not understand.');
      var n = { name: RSN, at: Date.now(), updated: String(p.updatedAt || '').slice(0, 30), combat: +p.combatLevel || 0, skills: {}, gains: {}, line: [] }, day = {};
      ['overall'].concat(ORDER).forEach(function (k) { var s = raw.skills[k]; if (s) n.skills[k] = [Math.max(0, +s.experience || 0), +s.level || 1, +s.rank || -1]; });
      (Array.isArray(r[1]) ? r[1] : []).forEach(function (x) { var d = String(x.date).slice(0, 10); if (/^\d{4}-\d\d-\d\d$/.test(d) && +x.value > 0 && !(day[d] >= +x.value)) day[d] = +x.value; }); n.line = Object.keys(day).sort().map(function (d) { return [d, day[d]]; });
      PERIODS.forEach(function (q, i) { n.gains[q[0]] = fold(r[i + 2] || {}); }); D = n; io(KEY, D); state = '';
    }).catch(function (e) { state = 'error'; err = navigator.onLine === false ? 'You are offline.' : e instanceof TypeError ? 'KSAN could not reach Wise Old Man.' : e.message; }).then(function () { busy = null; draw(); });
    return busy;
  }
  function scan() {   /* only ever on a click */
    if (Date.now() - lastScan < 6e4) { state = 'error'; err = 'One scan a minute is the limit.'; return draw(); }
    lastScan = Date.now(); state = 'loading'; draw();
    fetch(API, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok && r.status !== 400) throw new Error(r.status === 429 ? 'Scanned less than a minute ago. Try again shortly.' : 'The scan failed (error ' + r.status + ').'); return refresh(true); }).catch(function (e) { state = 'error'; err = e instanceof TypeError ? 'KSAN could not reach Wise Old Man.' : e.message; draw(); });
  }
  function chart(L) {
    if (L.length < 2) return ''; var W = 640, H = 120, t0 = +new Date(L[0][0]), t1 = +new Date(L[L.length - 1][0]), a = L[0][1], b = L[L.length - 1][1], P = L.map(function (p) { return ((+new Date(p[0]) - t0) / (t1 - t0 || 1) * W).toFixed(1) + ' ' + (H - 6 - (p[1] - a) / (b - a || 1) * (H - 14)).toFixed(1); });
    return '<figure class="rt-c"><figcaption><b>Total XP, last year</b><span>' + sh(a) + ' to ' + sh(b) + '</span></figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Total XP rose from ' + sh(a) + ' to ' + sh(b) + '"><path d="M' + P.join('L') + 'L' + W + ' ' + H + 'L0 ' + H + 'Z" class="f"/><path d="M' + P.join('L') + '" class="l"/></svg></figure>';
  }
  window.KSANRune = { data: function () { return D; }, art: ART };
  function draw() {
    document.dispatchEvent(new Event('osrs'));
    if (!D) { root.innerHTML = '<div class="rt"><header class="rt-h"><h2>' + esc(RSN) + '</h2></header><p class="rt-n">' + esc(err || 'Loading…') + '</p></div>'; return; }
    var o = D.skills.overall || [0, 0, -1], g = D.gains[per], s = D.skills[sel] || [0, 1, -1], next = s[1] < 99 ? XP[s[1] + 1] : 0, base = XP[s[1]], G = g ? Object.keys(g.s).sort(function (a, b) { return g.s[b][0] - g.s[a][0]; }) : [];
    root.innerHTML = '<div class="rt"><header class="rt-h"><h2>' + esc(D.name) + '</h2><span>' + (state === 'loading' ? 'Updating…' : 'Scanned ' + ago(D.updated)) + '</span><button type="button" class="btn small" data-r>Refresh</button><button type="button" class="btn small" data-s>New scan</button></header>' + (state === 'error' ? '<p class="rt-n" role="status">' + esc(err) + ' Showing the last saved copy.</p>' : '') +
      '<dl class="rt-k"><div><dt>Combat</dt><dd>' + D.combat + '</dd></div><div><dt>Total level</dt><dd>' + num(o[1]) + '</dd></div><div><dt>Total XP</dt><dd>' + sh(o[0]) + '</dd></div><div><dt>Rank</dt><dd>' + (o[2] > 0 ? num(o[2]) : 'unranked') + '</dd></div></dl>' +
      '<div class="rt-g"><div><div class="rt-s" role="group" aria-label="Skills">' + ORDER.map(function (k) { var x = D.skills[k] || [0, 1]; return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === sel) + '" aria-label="' + nice(k) + ' ' + x[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ART[k] || '') + '</svg><b>' + x[1] + '</b></button>'; }).join('') + '</div>' +
      '<div class="rt-d"><b>' + nice(sel) + ' ' + s[1] + '</b><span>' + num(s[0]) + ' XP' + (s[2] > 0 ? ', rank ' + num(s[2]) : '') + '</span><i style="--p:' + (next ? (s[0] - base) / (next - base) : 1).toFixed(3) + '"></i><span>' + (next ? num(next - s[0]) + ' XP to ' + (s[1] + 1) : 'Maxed') + '</span></div></div>' +
      '<div class="rt-x"><div class="rt-p" role="tablist" aria-label="Gains over">' + PERIODS.map(function (p) { return '<button type="button" role="tab" data-p="' + p[0] + '" aria-selected="' + (p[0] === per) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      (g ? '<p class="rt-t"><b>+' + num(g.xp) + '</b> XP' + (g.lv > 0 ? ', ' + g.lv + (g.lv === 1 ? ' level' : ' levels') : '') + '</p>' + (G.length ? '<ul>' + G.slice(0, 7).map(function (k) { return '<li><svg viewBox="0 0 24 24" aria-hidden="true">' + (ART[k] || '') + '</svg><span>' + nice(k) + (g.s[k][1] ? ' <small>+' + g.s[k][1] + ' lvl</small>' : '') + '</span><b>+' + num(g.s[k][0]) + '</b></li>'; }).join('') + '</ul>' : '<p class="rt-n">No XP gained in this period.</p>') : '<p class="rt-n">Gains appear after the first live update.</p>') + chart(D.line) + '</div></div></div>';
  }
  root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { sel = b.dataset.k; draw(); $f('[data-k="' + sel + '"]'); } else if (b.dataset.p) { per = b.dataset.p; draw(); $f('[data-p="' + per + '"]'); } else if ('r' in b.dataset) refresh(true); else if ('s' in b.dataset) scan(); });
  function $f(s) { var b = root.querySelector(s); if (b) b.focus({ preventScroll: true }); }
  draw(); refresh();
})();
