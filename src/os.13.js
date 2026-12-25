
  /* =====================================================================
     KSAN 8 · System Health + session restore
     Every line in Health is a check that runs when the app opens, not a label.
     ===================================================================== */
  window.addEventListener('error', function (e) { if (e.error) recordCrash('system', e.error, 'uncaught'); });
  window.addEventListener('unhandledrejection', function (e) { recordCrash('system', e.reason || 'rejected promise', 'promise'); });

  /* Self-test: exercises the real storage paths with throwaway keys. */
  K.selfTest = function () {
    var T = 'ksan.selftest', out = [];
    function check(name, p) { return Promise.resolve().then(p).then(function (r) { out.push([name, r === true, r === true ? '' : String(r)]); }, function (e) { out.push([name, false, e.message]); }); }
    return check('Save and read a record', function () { var v = { n: Math.random() }; return STORE.write(T, v) && STORE.read(T).n === v.n || 'value came back different'; })
      .then(function () { STORE.remove(T); return check('Save and read a file', function () { var k = '/selftest'; return IDB.put('blobs', new Blob(['ok']), k).then(function () { return IDB.get('blobs', k); }).then(function (b) { return b.text(); }).then(function (t) { return IDB.del('blobs', k).then(function () { return t === 'ok' || 'file came back different'; }); }); }); })
      .then(function () { return check('Backup packs, and its checksum verifies', function () { return STORE.pack().then(function (o) { return STORE.unpack(JSON.stringify(o)); }).then(function (b) { return b.verified || 'no checksum support here'; }); }); })
      .then(function () { return check('A tampered backup is refused', function () { return STORE.pack().then(function (o) { o.data['ksan.selftest'] = '"x"'; return STORE.unpack(JSON.stringify(o)).then(function () { return 'it was accepted'; }, function () { return true; }); }); }); })
      .then(function () { return check('Injected scripts are blocked', function () { return new Promise(function (res) { window.__inj = 0; var d = document.createElement('div'); d.innerHTML = '<img src="x:" onerror="window.__inj=1">'; d.hidden = true; document.body.appendChild(d); setTimeout(function () { d.remove(); res(window.__inj ? 'an injected handler ran' : true); }, 250); }); }); })
      .then(function () { return out; });
  };

  app({ id: 'health', title: 'System Health', file: 'system.health', icon: 'shield', w: 760, h: 640, cat: 'Systems', keys: 'health security storage recovery quarantine crash diagnostics backup integrity self test',
    render: function (body) {
      var tests = null;
      function line(state, title, text, act) { return '<li class="hl-i ' + state + '"><i aria-label="' + ({ ok: 'OK', warn: 'Needs attention', bad: 'Problem' })[state] + '"></i><div><b>' + esc(title) + '</b><p>' + esc(text) + '</p></div>' + (act ? '<button type="button" class="btn small" data-do="' + act[0] + '"' + (act[2] ? ' data-id="' + esc(act[2]) + '"' : '') + '>' + esc(act[1]) + '</button>' : '') + '</li>'; }
      function draw() {
        var used = K.data.usage(), pend = STORE.pending(), quar = STORE.quarantined(), crashes = store('ksan.crashes') || [], sec = STORE.secrets();
        Promise.all([K.data.snapshots(), !!(window.KSANAuth && window.KSANAuth.weak()),
          'serviceWorker' in navigator ? navigator.serviceWorker.getRegistration().catch(function () {}) : null]).then(function (r) {
          if (!body.isConnected) return;
          var snaps = r[0], exp = +store('ksan.lastexport') || 0, h = [], hs = [];
          h.push(line(pend.length ? 'bad' : used > 4e6 ? 'warn' : 'ok', 'Storage', pend.length ? pend.length + ' records exist only in this tab because storage is full.' : bytes(used) + ' of about 5 MB used by records.', ['storage', 'What\'s using it']));
          h.push(line(snaps.length ? 'ok' : 'warn', 'Automatic snapshots', snaps.length ? snaps.length + ' kept in this browser, newest ' + ago(snaps[0].t) + '.' : 'None yet. The first is taken a few seconds after start-up.', ['data', 'Manage']));
          h.push(line(exp && Date.now() - exp < 30 * 864e5 ? 'ok' : 'warn', 'Backup outside this browser', exp ? 'Last exported ' + ago(exp) + '.' : 'Never exported. Snapshots live in the browser, so clearing browser data erases them too.', ['export', 'Export now']));
          quar.forEach(function (q) { h.push(line('bad', 'Damaged record: ' + q.key.replace('ksan.', ''), 'Set aside ' + ago(q.t) + ' (' + bytes(q.raw.length) + '). Export it, or remove it if you don\'t need it.', ['qexp', 'Export', q.id]) + '<li class="hl-sub"><button type="button" class="btn small" data-do="qdel" data-id="' + esc(q.id) + '">Remove</button></li>'); });
          hs.push(line(r[1] ? 'bad' : 'ok', 'Sign-in password', r[1] ? 'It\'s on the list of most-guessed passwords. HOW-TO-UPDATE.txt shows how to change it.' : 'Not on the list of common passwords.'));
          hs.push(line('warn', 'What sign-in protects', 'It hides the interface; it does not encrypt anything. Anyone using this browser profile can read KSAN\'s data, and the site\'s files are public.'));
          hs.push(line(document.querySelector('meta[http-equiv="Content-Security-Policy"]') ? 'ok' : 'bad', 'Content Security Policy', document.querySelector('meta[http-equiv="Content-Security-Policy"]') ? 'Active. Only KSAN\'s own scripts can run, and only listed sites can be contacted.' : 'Missing from this page.'));
          sec.forEach(function (k) { hs.push(line('warn', 'Stored API key', 'A key from the retired Assistant is saved here unencrypted (the chess coach can still use it). It is never put in backups.', ['secdel', 'Delete key', k])); });
          hs.push(line(r[2] && r[2].active ? 'ok' : 'warn', 'Offline copy', r[2] && r[2].active ? 'Ready: KSAN starts without internet.' : 'Not active in this browser.'));
          body.innerHTML = '<div class="hl"><section><h3>Your data</h3><ul>' + h.join('') + '</ul></section><section><h3>Security</h3><ul>' + hs.join('') + '</ul></section>' +
            '<section><h3>Self-test <button type="button" class="btn small" data-do="test">Run</button></h3><ul>' + (tests ? tests.map(function (t) { return line(t[1] ? 'ok' : 'bad', t[0], t[1] ? 'Passed' : t[2]); }).join('') : '<li class="hl-none">Runs five live checks on storage, backups and script blocking.</li>') + '</ul></section>' +
            '<section><h3>App errors' + (crashes.length ? ' <button type="button" class="btn small" data-do="clr">Clear</button>' : '') + '</h3><ul>' + (crashes.length ? crashes.map(function (c) { return '<li class="hl-i bad"><i></i><div><b>' + esc((APPS[c.app] || {}).title || c.app) + (c.n > 1 ? ' ×' + c.n : '') + '</b><p>' + esc(c.msg) + ' · ' + ago(c.t) + '</p></div></li>'; }).join('') : '<li class="hl-none">None recorded.</li>') + '</ul></section></div>';
        });
      }
      body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-do]'); if (!b) return; var d = b.dataset.do, id = b.dataset.id;
        if (d === 'storage' || d === 'data') { var w = openApp('settings'); if (w && w.body._go) w.body._go(d); }
        else if (d === 'export') { b.disabled = true; K.data.exportAll(true).then(draw, function (x) { notify('Export failed', x.message, 'shield'); draw(); }); }
        else if (d === 'qexp') { var q = STORE.quarantined().filter(function (x) { return x.id === id; })[0]; if (q) STORE.save(q.key + '.damaged.txt', q.raw); }
        else if (d === 'qdel') K.confirm('Remove this damaged record?', 'This deletes the set-aside copy for good. Export it first if you might want it.', 'Remove').then(function (ok) { if (ok) { STORE.remove(id); draw(); } });
        else if (d === 'secdel') K.confirm('Delete the stored API key?', 'The chess coach\'s "Ask" box will disappear. The key itself stays valid until you revoke it with the provider.', 'Delete').then(function (ok) { if (ok) { STORE.remove(id); draw(); } });
        else if (d === 'test') { b.disabled = true; b.textContent = 'Running…'; K.selfTest().then(function (t) { tests = t; draw(); }); }
        else if (d === 'clr') { store('ksan.crashes', []); draw(); }
      });
      draw(); lifetime(body, 'crash', draw); lifetime(body, 'snaps', draw);
    } });

  /* Session restore: reopen what was open, where it was. If the last restore never finished, start clean instead. */
  var restoring = true;
  function saveSession() {
    if (restoring || SOLO) return;
    var l = Object.keys(W).filter(function (k) { return !W[k].closing; }).sort(function (a, b) { return (+W[a].el.style.zIndex || 0) - (+W[b].el.style.zIndex || 0); }).map(function (k) { var el = W[k].el; return { id: k, ws: +el.dataset.ws, min: el.hidden && +el.dataset.ws === curWs ? 1 : 0, max: el.classList.contains('is-max') ? 1 : 0 }; });
    store('ksan.session', { t: Date.now(), ws: curWs, open: l });
  }
  on('windows', saveSession); window.addEventListener('pagehide', saveSession);
  setTimeout(function () {
    var s = store('ksan.session'), stuck = store('ksan.session.booting');
    if (stuck) { store('ksan.session.booting', 0); notify('Started without your last windows', 'The previous start-up didn\'t finish, so KSAN opened clean.', 'shield'); }
    else if (S.restoreSession !== false && s && s.open && s.open.length && !Object.keys(W).length && !LINKED) {
      store('ksan.session.booting', 1);
      s.open.forEach(function (o) { if (!APPS[o.id]) return; var w = openApp(o.id); if (!w) return; w.el.dataset.ws = o.ws; if (o.max) w.el.classList.add('is-max'); if (o.min) minimizeWin(o.id); });
      setWs(s.ws || 1, true);
      setTimeout(function () { store('ksan.session.booting', 0); }, 1500);
    }
    restoring = false;
    /* once per sign-in the Dashboard comes up in front (Settings, Desktop); the entrance page clears the flag */
    var seen = 1; try { seen = sessionStorage.getItem('ksan.dash'); sessionStorage.setItem('ksan.dash', '1'); } catch (e) {}
    if (!seen && S.dashStart !== false && !LINKED) { setWs(1, true); K.home(); }
  }, 120);
