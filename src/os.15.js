  /* =====================================================================
     KSAN 9.1 · Home. There is no desktop to manage: Home is the page you land
     on, apps fill the screen when they open, and the bar at the bottom moves
     between them. Small tools still float.
     ===================================================================== */
  (function homeScreen() {
    var bar = $('.taskbar'); if (!bar || SOLO) return;
    if (!S.v91) { S.v91 = 1; S.icons = false; S.rail = false; S.full = true; S.wallpaper = 'auto'; store('ksan.settings', S); applySettings(); }
    var page = document.createElement('div'); page.className = 'os-home'; page.setAttribute('role', 'region'); page.setAttribute('aria-label', 'Home');
    page.innerHTML = '<div class="hm"><button type="button" class="hm-find">' + icon('search') + '<span>Search or open anything</span><kbd>Ctrl K</kbd></button><div class="hm-b"></div></div>';
    os.insertBefore(page, layer); page.querySelector('.hm-find').addEventListener('click', openPalette);
    var host = $('.hm-b', page), dash = APPS.command; dash.title = 'Home';
    try { dash.render(host); } catch (e) { recordCrash('command', e, 'render'); host.innerHTML = '<p class="kmeta">Home could not be drawn. Your data is safe. Open System Health from the menu.</p>'; }

    function home() { Object.keys(W).filter(function (k) { return !W[k].el.hidden && +W[k].el.dataset.ws === curWs; }).forEach(function (k) { W[k].el.hidden = true; if (W[k].chip) W[k].chip.classList.add('is-min'); W[k].el.classList.remove('is-front'); }); closeLauncher(); page.scrollTop = 0; syncDock(); emit('windows'); }
    K.home = home;
    var open1 = openApp, FULL = store('ksan.full') || {};
    openApp = function (id, arg) {
      if (id === 'command') { home(); return null; }
      var fresh = !W[id], w = open1(id, arg);
      if (w && fresh && !mobile() && S.full !== false && (FULL[id] !== undefined ? FULL[id] : (APPS[id].w || 460) >= 620)) w.el.classList.add('is-max');
      if (w && fresh) setTimeout(function () { w.sized = true; }, 60);
      return w;
    };
    K.openApp = openApp;
    /* remembers which apps you like floating and which full */
    layer.addEventListener('click', function (e) { var b = e.target.closest('[data-max]'); if (b) note(b.closest('.os-win')); }); layer.addEventListener('dblclick', function (e) { if (e.target.closest('.win-bar') && !e.target.closest('button')) note(e.target.closest('.os-win')); });
    function note(el) { if (!el) return; FULL[el.dataset.app] = el.classList.contains('is-max'); store('ksan.full', FULL); }

    function sync() {
      var up = Object.keys(W).some(function (k) { return !W[k].el.hidden && !W[k].closing && +W[k].el.dataset.ws === curWs; });
      $$('[data-dock] [data-open=command]').forEach(function (b) { b.classList.toggle('is-open', !up); if (!up) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      page.inert = Object.keys(W).some(function (k) { return !W[k].el.hidden && W[k].el.classList.contains('is-max') && +W[k].el.dataset.ws === curWs; });
      os.classList.toggle('rail', !!S.rail);
    }
    on('windows', sync); on('ws', sync); on('settings', sync); new MutationObserver(sync).observe(layer, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    var dd = K.drawDock; K.drawDock = function () { dd(); var D0 = $('[data-dock]');
      /* Home is always there, whatever has been pinned */
      if (!$('[data-open=command]', D0)) { var hb = document.createElement('button'); hb.className = 'dock-item'; hb.type = 'button'; hb.dataset.open = 'command'; hb.innerHTML = '<span class="tip">Home</span>' + icon('command'); hb.addEventListener('click', home); D0.insertBefore(hb, $('[data-launch]', D0).nextSibling); }
      $$('[data-dock] [data-open=command]').forEach(function (b) { b.setAttribute('aria-label', 'Home'); var t = $('.tip', b); if (t) t.textContent = 'Home'; }); var st = $('[data-launch] .st'); if (st) st.textContent = 'Menu'; var tp = $('[data-launch]'); if (tp) tp.setAttribute('aria-label', 'Menu · all apps (Alt Space)'); sync(); };
    K.drawDock(); var pk = $('.tb-peek', bar); if (pk) pk.remove(); K.showDesktop = home;
  })();

