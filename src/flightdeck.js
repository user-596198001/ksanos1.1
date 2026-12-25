/* =====================================================================
   Flight deck widgets, shared by the sign-in page and Home.
   - Airport weather: the real METAR, read from VATSIM's public METAR
     service (it allows other sites to read it) and decoded here.
   - Live traffic: a public ADS-B map shown in a frame. The free ADS-B data
     services don't let another site read their numbers, so KSAN frames the
     map instead of drawing its own.
   Estimates (density altitude, wind components) are for interest, not flight.
   ===================================================================== */
(function () {
  'use strict';
  var VAR_E = 14;   /* magnetic variation around Calgary, degrees east, rounded */
  var FIELDS = {
    CYYC: { n: 'Calgary International', lat: 51.1139, lon: -114.0203, el: 3606, rw: [8, 11, 17, 26, 29, 35] },
    CYBW: { n: 'Springbank', lat: 51.1031, lon: -114.3742, el: 3939, rw: [8, 17, 26, 35] }
  };
  var MAPS = {
    adsbfi: { n: 'adsb.fi', url: function (f, z) { return 'https://globe.adsb.fi/?hideSideBar&hideButtons&enableLabels&zoom=' + z + '&lat=' + f.lat + '&lon=' + f.lon; } },
    live: { n: 'airplanes.live', url: function (f, z) { return 'https://globe.airplanes.live/?hideSidebar&hideButtons&enableLabels&zoom=' + z + '&lat=' + f.lat + '&lon=' + f.lon; } }
  };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pad(n) { return String(n).padStart(2, '0'); }
  function field() { var f = get('ksan.deck.field', 'CYYC'); return FIELDS[f] ? f : 'CYYC'; }

  /* ---------- METAR ---------- */
  var WX = { DZ: 'drizzle', RA: 'rain', SN: 'snow', SG: 'snow grains', IC: 'ice crystals', PL: 'ice pellets', GR: 'hail', GS: 'small hail', UP: 'unknown precipitation', BR: 'mist', FG: 'fog', FU: 'smoke', VA: 'volcanic ash', DU: 'dust', SA: 'sand', HZ: 'haze', PY: 'spray', PO: 'dust whirls', SQ: 'squalls', FC: 'funnel cloud', SS: 'sandstorm', DS: 'duststorm' };
  var DESC = { MI: 'shallow ', PR: 'partial ', BC: 'patches of ', DR: 'drifting ', BL: 'blowing ', SH: 'showers of ', TS: 'thunderstorm ', FZ: 'freezing ' };
  var SKY = { FEW: 'few', SCT: 'scattered', BKN: 'broken', OVC: 'overcast', VV: 'sky obscured' };
  function sm(t) { var m = /^([MP])?(?:(\d+)\/(\d+)|(\d+))SM$/.exec(t); return m ? { v: m[4] ? +m[4] : m[2] / m[3], p: m[1] || '' } : null; }
  function wxText(t) {
    var m = /^(\+|-|VC)?((?:MI|PR|BC|DR|BL|SH|TS|FZ)?)((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)*)$/.exec(t);
    if (!m || (!m[2] && !m[3])) return null;
    var k = (m[3].match(/../g) || []).map(function (x) { return WX[x]; }).join(' and ');
    var s = (DESC[m[2]] || '') + (m[2] === 'TS' && k ? 'with ' : '') + k;
    return ((m[1] === '-' ? 'light ' : m[1] === '+' ? 'heavy ' : '') + s + (m[1] === 'VC' ? ' nearby' : '')).trim();
  }
  function decode(raw) {
    raw = String(raw || '').replace(/\s+/g, ' ').trim().replace(/^(METAR|SPECI) /, '').replace(/=$/, '');
    var t = raw.split(' '), o = { raw: raw, icao: t[0], wx: [], sky: [], vis: null, visP: '', wind: null, temp: null, dew: null, inhg: null };
    if (!/^[A-Z][A-Z0-9]{3}$/.test(t[0]) || !/^\d{6}Z$/.test(t[1] || '')) return null;
    o.day = +t[1].slice(0, 2); o.hh = +t[1].slice(2, 4); o.mm = +t[1].slice(4, 6);
    for (var i = 2; i < t.length; i++) {
      var x = t[i], m;
      if (x === 'RMK' || x === 'TEMPO' || x === 'BECMG' || x === 'NOSIG') break;
      if ((m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(x))) { var k = m[4] === 'MPS' ? 1.94384 : 1; o.wind = { dir: m[1] === 'VRB' ? null : +m[1], kt: Math.round(m[2] * k), gust: m[3] ? Math.round(m[3] * k) : 0 }; }
      else if (/^\d$/.test(x) && /^\d\/\d+SM$/.test(t[i + 1] || '')) { o.vis = +x + sm(t[i + 1]).v; i++; }
      else if ((m = sm(x))) { o.vis = m.v; o.visP = m.p; }
      else if (x === 'CAVOK') { o.vis = 6.2; o.visP = 'P'; }
      else if (/^\d{4}$/.test(x) && o.vis == null) { o.vis = x === '9999' ? 6.2 : +x / 1609.344; o.visP = x === '9999' ? 'P' : ''; }
      else if ((m = /^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?/.exec(x))) o.sky.push({ c: m[1], ft: +m[2] * 100, t: m[3] || '' });
      else if (/^(SKC|CLR|NSC|NCD)$/.test(x)) o.clear = true;
      else if ((m = /^(M?\d{2})\/(M?\d{2})?$/.exec(x))) { o.temp = +m[1].replace('M', '-'); if (m[2]) o.dew = +m[2].replace('M', '-'); }
      else if ((m = /^A(\d{4})$/.exec(x))) o.inhg = m[1] / 100;
      else if ((m = /^Q(\d{4})$/.exec(x))) o.inhg = Math.round(m[1] * 2.952998) / 100;
      else { var w = wxText(x); if (w) o.wx.push(w); }
    }
    var ceil = o.sky.filter(function (s) { return /^(BKN|OVC|VV)$/.test(s.c); }).map(function (s) { return s.ft; }); o.ceil = ceil.length ? Math.min.apply(null, ceil) : null;
    var C = o.ceil == null ? 99999 : o.ceil, V = o.vis == null ? 99 : o.visP === 'M' ? o.vis - .01 : o.vis;
    o.cat = C < 500 || V < 1 ? 'LIFR' : C < 1000 || V < 3 ? 'IFR' : C <= 3000 || V <= 5 ? 'MVFR' : 'VFR';
    return o;
  }
  /* pressure altitude from the altimeter setting, then 120 ft per degree away from standard */
  function density(o, el) { if (o.inhg == null || o.temp == null) return null; var pa = el + (29.92 - o.inhg) * 1000, isa = 15 - 1.98 * pa / 1000; return { pa: Math.round(pa), da: Math.round((pa + 120 * (o.temp - isa)) / 10) * 10 }; }
  function runway(o, rw) {
    if (!o.wind || o.wind.dir == null || o.wind.kt < 3) return null;
    var mag = o.wind.dir - VAR_E, best = null;
    rw.forEach(function (r) { var a = (mag - r * 10) * Math.PI / 180, h = o.wind.kt * Math.cos(a), x = o.wind.kt * Math.sin(a); if (!best || h > best.head) best = { rw: pad(r), head: h, cross: x }; });
    return { rw: best.rw, head: Math.round(best.head), cross: Math.round(Math.abs(best.cross)), side: best.cross >= 0 ? 'right' : 'left' };
  }
  function visText(o) { if (o.vis == null) return 'not reported'; var v = o.vis, w = Math.floor(v), f = v - w, F = { 0.125: '⅛', 0.25: '¼', 0.375: '⅜', 0.5: '½', 0.625: '⅝', 0.75: '¾', 0.875: '⅞' }[Math.round(f * 1000) / 1000]; return (o.visP === 'M' ? 'under ' : o.visP === 'P' ? 'over ' : '') + (F ? (w || '') + F : Math.round(v * 10) / 10) + ' SM'; }
  function windText(o) { if (!o.wind) return 'not reported'; if (!o.wind.kt) return 'calm'; return (o.wind.dir == null ? 'variable' : String(o.wind.dir).padStart(3, '0') + '°') + ' at ' + o.wind.kt + (o.wind.gust ? ', gusting ' + o.wind.gust : '') + ' kt'; }
  function skyText(o) { return o.sky.length ? o.sky.map(function (s) { return SKY[s.c] + ' ' + s.ft.toLocaleString('en-CA') + (s.t ? ' ' + s.t : ''); }).join(', ') : 'clear'; }

  var cache = {}, busy = {};
  function metar(id) {
    if (cache[id] && Date.now() - cache[id].at < 6e5) return Promise.resolve(cache[id]); if (busy[id]) return busy[id];
    function pull(u) { return fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('error ' + r.status); return r.text(); }).then(function (t) { var d = decode(t.split('\n')[0]); if (!d || d.icao !== id) throw new Error('no report'); return d; }); }
    var p = busy[id] = pull('https://metar.vatsim.net/metar.php?id=' + id).catch(function () { return pull('https://metar.vatsim.net/' + id); }).then(function (d) { cache[id] = { at: Date.now(), d: d }; put('ksan.deck.metar.' + id, JSON.stringify(cache[id])); return cache[id]; });
    p.then(function () { busy[id] = null; }, function () { busy[id] = null; }); return p;
  }
  function last(id) { if (cache[id]) return cache[id]; try { var o = JSON.parse(get('ksan.deck.metar.' + id, 'null')), d = o && decode(o.d.raw); return d ? { at: +o.at || 0, d: d, old: true } : null; } catch (e) { return null; } }

  function mountWx(el, small) {
    function draw(rec, err) {
      var id = field(), F = FIELDS[id], h = '<header><h3>' + id + ' weather</h3>' + (rec ? '<span class="fd-cat ' + rec.d.cat + '">' + rec.d.cat + '</span>' : '') + (small ? '' : '<button type="button" class="fd-sw" data-fd-field>' + (id === 'CYYC' ? 'CYBW' : 'CYYC') + '</button>') + '</header>';
      if (!rec) h += '<p class="fd-note">' + (err ? 'The report could not be loaded. ' + (navigator.onLine === false ? 'You are offline.' : 'It tries again in ten minutes.') : 'Loading the latest report…') + '</p>';
      else {
        var o = rec.d, dn = density(o, F.el), rw = runway(o, F.rw), rows = [['Wind', windText(o)], ['Visibility', visText(o)], ['Sky', skyText(o)], ['Temp / dew', (o.temp == null ? '—' : o.temp + '°') + ' / ' + (o.dew == null ? '—' : o.dew + '°')], ['Altimeter', o.inhg == null ? '—' : o.inhg.toFixed(2) + ' inHg']];
        if (o.wx.length) rows.splice(3, 0, ['Weather', o.wx.join(', ')]);
        if (!small) { if (rw) rows.push(['Into wind', 'RWY ' + rw.rw + ' · ' + rw.head + ' kt head, ' + rw.cross + ' kt ' + (rw.cross ? rw.side : 'cross')]); if (dn) rows.push(['Density alt.', dn.da.toLocaleString('en-CA') + ' ft (field ' + F.el.toLocaleString('en-CA') + ')']); }
        h += '<dl>' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl><code class="fd-raw">' + esc(o.raw) + '</code>' + (err || rec.old && Date.now() - rec.at > 36e5 ? '<p class="fd-note">Saved copy. A newer report could not be loaded.</p>' : '');
      }
      el.innerHTML = h; var b = el.querySelector('[data-fd-field]'); if (b) b.addEventListener('click', function () { put('ksan.deck.field', b.textContent); draw(last(field())); load(); el.dispatchEvent(new CustomEvent('fd-field', { bubbles: true })); });
    }
    function load() { var id = field(); metar(id).then(function (r) { if (field() === id) draw(r); }).catch(function (e) { if (field() === id) draw(last(id), e); }); }
    el.classList.add('fd-wx'); draw(last(field())); load();
    var t = setInterval(function () { if (!el.isConnected) return clearInterval(t); if (!document.hidden) load(); }, 6e5);
  }

  function mountRadar(el) {
    var zoom = 9;
    function draw() {
      var src = MAPS[get('ksan.deck.map', 'adsbfi')] ? get('ksan.deck.map', 'adsbfi') : 'adsbfi', other = src === 'adsbfi' ? 'live' : 'adsbfi', id = field(), F = FIELDS[id], u = MAPS[src].url(F, zoom);
      el.innerHTML = '<header><h3>Live traffic, ' + id + '</h3><span class="fd-tools"><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-m>Use ' + MAPS[other].n + '</button><a href="' + esc(u.replace(/hideSide[Bb]ar&hideButtons&/, '')) + '" target="_blank" rel="noopener noreferrer">Full map</a><a href="https://www.flightradar24.com/' + F.lat.toFixed(2) + ',' + F.lon.toFixed(2) + '/' + zoom + '" target="_blank" rel="noopener noreferrer">Flightradar24</a></span></header>' +
        '<div class="fd-map">' + (navigator.onLine === false ? '<p>You are offline. The map needs a connection.</p>' : '<p>Loading ' + MAPS[src].n + '. If it stays blank, use ' + MAPS[other].n + '.</p><iframe title="Live aircraft around ' + id + ', by ' + MAPS[src].n + '" src="' + esc(u) + '" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups"></iframe>') + '</div>';
      el.querySelector('[data-m]').addEventListener('click', function () { put('ksan.deck.map', other); draw(); });
      Array.prototype.forEach.call(el.querySelectorAll('[data-z]'), function (b) { b.addEventListener('click', function () { zoom = Math.max(5, Math.min(13, zoom + +b.dataset.z)); draw(); }); });
    }
    el.classList.add('fd-radar'); draw(); el.redraw = draw;
  }
  window.KSANDeck = { decode: decode, density: density, runway: runway, metar: metar, last: last, field: field, FIELDS: FIELDS, mountWx: mountWx, mountRadar: mountRadar, text: { wind: windText, vis: visText, sky: skyText } };
})();
