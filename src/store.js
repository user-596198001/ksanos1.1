/* =====================================================================
   KSAN storage service (window.KSANStore). Loaded first on every page.

   Contract
     read(key)          value, or null when absent. A record that is not
                        valid JSON is copied to ksan.quarantine.* before
                        null is returned, so a default can never overwrite
                        the only copy. If even the copy can't be written the
                        key is locked and write() refuses it.
     write(key, value)  true when it is on disk. On failure (storage full or
                        blocked) the value stays in memory for this tab, the
                        user is told, and it is retried after any later write.
     io(key[, value])   read or write, for modules that take one function.
     dump()             { key: raw string } of everything KSAN owns, with
                        unsaved values included and secrets left out.
     replace(map, all)  all-or-nothing restore: rolls back if any key fails.
     pack / unpack      the one backup format, with a SHA-256 checksum.
   ===================================================================== */
(function () {
  'use strict';
  var Q = 'ksan.quarantine.', SECRET = ['ksan.assistant'];
  var pending = {}, locked = {}, subs = [], LS = null;
  try { LS = window.localStorage; } catch (e) {}

  function mine(k) { return k.indexOf('ksan.') === 0 || k === 'archive-theme'; }
  function keys() { var o = []; if (LS) for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (mine(k)) o.push(k); } return o; }
  function tell(p) { subs.forEach(function (f) { try { f(p); } catch (e) {} }); if (p.type !== 'recovered') banner(p); else hideBanner(); }

  function quarantine(k, raw) {
    var have = keys().some(function (x) { return x.indexOf(Q) === 0 && x.slice(Q.length + 14) === k && LS.getItem(x) === raw; });
    if (have) return true;
    try { LS.setItem(Q + Date.now() + '.' + k, raw); } catch (e) { locked[k] = true; tell({ type: 'locked', key: k }); return false; }
    tell({ type: 'corrupt', key: k }); return true;
  }
  function read(k) {
    if (pending[k] !== undefined) return JSON.parse(pending[k]);
    var raw = null; try { raw = LS && LS.getItem(k); } catch (e) { return null; }
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch (e) { quarantine(k, raw); return null; }
  }
  function flush() {
    var ks = Object.keys(pending); if (!ks.length) return;
    ks.forEach(function (k) { try { LS.setItem(k, pending[k]); delete pending[k]; } catch (e) {} });
    if (!Object.keys(pending).length) tell({ type: 'recovered' });
  }
  function write(k, v) {
    if (v === undefined) return false;
    var s = JSON.stringify(v);
    if (locked[k]) { pending[k] = s; tell({ type: 'locked', key: k }); return false; }
    try { LS.setItem(k, s); }
    catch (e) { pending[k] = s; tell({ type: 'full', key: k }); return false; }
    delete pending[k]; flush(); return true;
  }
  function remove(k) { delete pending[k]; delete locked[k]; try { LS.removeItem(k); } catch (e) {} flush(); }

  function dump() {
    var d = {}; keys().forEach(function (k) { if (SECRET.indexOf(k) < 0) d[k] = LS.getItem(k); });
    Object.keys(pending).forEach(function (k) { if (SECRET.indexOf(k) < 0) d[k] = pending[k]; }); return d;
  }
  /* Restore or merge. Only KSAN's own string records are accepted; secrets in old backups are ignored. */
  function replace(map, all) {
    var before = {}, ks = Object.keys(map).filter(function (k) { return mine(k) && typeof map[k] === 'string' && SECRET.indexOf(k) < 0; });
    keys().forEach(function (k) { before[k] = LS.getItem(k); });
    try {
      if (all) keys().forEach(function (k) { if (SECRET.indexOf(k) < 0 && k.indexOf(Q) !== 0) LS.removeItem(k); });
      ks.forEach(function (k) { LS.setItem(k, map[k]); });
    } catch (e) {
      keys().forEach(function (k) { LS.removeItem(k); });
      Object.keys(before).forEach(function (k) { try { LS.setItem(k, before[k]); } catch (x) {} });
      throw new Error('There isn\'t enough storage for that backup. Nothing was changed.');
    }
    pending = {}; locked = {}; return ks.length;
  }

  function sha(s) {
    if (!(window.crypto && crypto.subtle)) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  function pack(extra) {
    var d = dump(), out = Object.assign({ app: 'KSAN OS', format: 4, exported: new Date().toISOString(), data: d }, extra || {});
    return sha(JSON.stringify(d)).then(function (h) { if (h) out.sha256 = h; return out; });
  }
  /* Accepts every format KSAN has ever written. Rejects damaged files instead of importing half of one. */
  function unpack(text) {
    var j; try { j = JSON.parse(text); } catch (e) { return Promise.reject(new Error('That file is not valid JSON.')); }
    if (j && j.kind === 'ksan-backup' && j.storage && typeof j.storage === 'object') return Promise.resolve({ data: j.storage, files: [], photos: j.photos || [], made: j.made, verified: false });
    if (j && j.app === 'KSAN OS' && j.data && typeof j.data === 'object') {
      var r = { data: j.data, files: j.files || [], photos: j.photos || [], made: j.exported, verified: false };
      if (!j.sha256) return Promise.resolve(r);
      return sha(JSON.stringify(j.data)).then(function (h) { if (h && h !== j.sha256) throw new Error('This backup is damaged: its checksum doesn\'t match. Nothing was changed.'); r.verified = !!h; return r; });
    }
    if (j && (j.settings || j.tasks || j.notes)) { var d = {}; Object.keys(j).forEach(function (k) { if (j[k] != null) d['ksan.' + k] = JSON.stringify(j[k]); }); return Promise.resolve({ data: d, files: [], photos: [], verified: false }); }
    return Promise.reject(new Error('That file is not a KSAN backup.'));
  }
  function save(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }

  /* ------------------------------------------------------------ telling the user */
  var bar = null, MSG = {
    full: ['Storage is full', 'Your latest changes are only in this tab. Export a backup now, then free some space.'],
    corrupt: ['A saved record was damaged', 'The original was set aside, not deleted. Open System Health to export it.'],
    locked: ['A damaged record can\'t be set aside', 'Storage is full, so KSAN is refusing to overwrite it. Export a backup, then free some space.']
  };
  function banner(p) {
    try { if (window.top !== window && window.top.KSANStore) { window.top.KSANStore._banner(p); return; } } catch (e) {}
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { banner(p); }); return; }
    var m = MSG[p.type]; if (!m) return;
    if (!bar) { bar = document.createElement('div'); bar.className = 'store-alert'; bar.setAttribute('role', 'alert'); document.body.appendChild(bar); }
    bar.innerHTML = '<div><b></b><p></p></div><button type="button" data-e>Export backup</button><button type="button" data-x aria-label="Dismiss">✕</button>';
    bar.querySelector('b').textContent = m[0]; bar.querySelector('p').textContent = m[1];
    bar.querySelector('[data-e]').onclick = function () { pack().then(function (o) { save('ksan-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(o)); }); };
    bar.querySelector('[data-x]').onclick = hideBanner;
  }
  function hideBanner() { if (bar) { bar.remove(); bar = null; } }
  window.addEventListener('beforeunload', function (e) { flush(); if (Object.keys(pending).length) { e.preventDefault(); e.returnValue = ''; } });

  window.KSANStore = {
    read: read, write: write, remove: remove, keys: keys, dump: dump, replace: replace, pack: pack, unpack: unpack, save: save, sha256: sha, flush: flush, _banner: banner,
    io: function (k, v) { return v === undefined ? read(k) : write(k, v); },
    scoped: function (prefix) { return function (k, v) { return v === undefined ? read(prefix + k) : write(prefix + k, v); }; },
    onProblem: function (f) { subs.push(f); },
    pending: function () { return Object.keys(pending); },
    secrets: function () { return SECRET.filter(function (k) { try { return LS.getItem(k) != null && LS.getItem(k) !== 'null'; } catch (e) { return false; } }); },
    quarantined: function () { return keys().filter(function (k) { return k.indexOf(Q) === 0; }).map(function (k) { return { id: k, key: k.slice(Q.length + 14), t: +k.slice(Q.length, Q.length + 13), raw: LS.getItem(k) }; }).sort(function (a, b) { return b.t - a.t; }); }
  };
})();
