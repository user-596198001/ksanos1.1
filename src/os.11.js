
  /* =====================================================================
     KSAN 6: one OS. Every page of the site is an app here.
     · Page apps: the site's pages run inside windows (?embed=1 strips
       their own chrome, so there is never a window inside a window).
     · Four groups everywhere: Work · Life · Play · Systems (+ Tools).
     · A curated dock and desktop, and a first-run welcome.
     ===================================================================== */
  Object.assign(I, {
    majin: '<path d="M12 3 5 6v5c0 4.4 3 8 7 10 4-2 7-5.6 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    shop: '<path d="M5 7h14l-1.4 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    pad: '<rect x="2.5" y="8" width="19" height="10" rx="5"/><path d="M7.5 11v4M5.5 13h4"/><circle cx="15.5" cy="12" r=".9" fill="currentColor"/><circle cx="17.5" cy="14.5" r=".9" fill="currentColor"/>',
    folio: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M8 13h8M8 16h5"/>',
    shield: '<path d="M12 3 5 6v5c0 4.4 3 8 7 10 4-2 7-5.6 7-10V6z"/><path d="M9.5 12h5"/>',
    car: '<path d="M4 15.5 5.6 10a2 2 0 0 1 1.9-1.4h9a2 2 0 0 1 1.9 1.4l1.6 5.5"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.2"/><circle cx="16.5" cy="19.5" r="1.2"/>',
    log: '<path d="M6 4h10l3 3v13H6z"/><path d="M9 10h7M9 13h7M9 16h4"/>'
  });

  var PAGE_OK = /^[a-z0-9-]+\.html(#[a-z0-9-]*)?$/;
  function embedUrl(u) { u = String(u || ''); var h = '', i = u.indexOf('#'); if (i > -1) { h = u.slice(i); u = u.slice(0, i); } return u + '?embed=1' + h; }
  function pageApp(d) {
    app(Object.assign({ flush: true, desk: false,
      onArg: function (body, arg) { var f = body.querySelector('iframe'); if (f && arg && PAGE_OK.test(arg)) f.src = embedUrl(arg); },
      render: function (body, arg) {
        var src = arg && PAGE_OK.test(arg) ? arg : d.src;
        body.innerHTML = '<div class="os-pageapp"><iframe class="os-frame" src="' + esc(embedUrl(src)) + '" title="' + esc(d.title) + '" loading="eager"></iframe><div class="os-pageload" aria-hidden="true"><span></span></div></div>';
        var f = body.querySelector('iframe'); f.addEventListener('load', function () { body.querySelector('.os-pageapp').classList.add('ready'); });
      } }, d));
  }
  pageApp({ id: 'portfolio', title: 'Portfolio', file: 'portfolio', icon: 'folio', src: 'projects.html', w: 1080, h: 720, keys: 'projects write-ups builds portfolio radar' });
  pageApp({ id: 'majin', title: 'MAJIN CB', file: 'majin.cb · 1st place', icon: 'majin', src: 'majin.html', w: 1180, h: 760, keys: 'majin landing gear esp32 competition first place simulator' });
  pageApp({ id: 'garagev', title: 'Garage', file: 'garage', icon: 'car', src: 'garage.html', w: 1240, h: 800, keys: 'cars photos build plan savings paint a3 camry civic bmw' });
  pageApp({ id: 'logbook', title: 'Logbook', file: 'logbook · published journal', icon: 'log', src: 'journal.html', w: 900, h: 700, keys: 'journal published entries log diary' });
  pageApp({ id: 'shop', title: 'Shopping list', file: 'shopping.list', icon: 'shop', src: 'shop.html', w: 920, h: 700, keys: 'shopping buy wishlist purchase price' });
  pageApp({ id: 'gaming', title: 'Gaming hub', file: 'gaming.hub', icon: 'pad', src: 'gaming.html', w: 1080, h: 800, keys: 'gaming runescape osrs emulators r36s' });
  pageApp({ id: 'admin', title: 'Admin', file: 'admin.console', icon: 'shield', src: 'admin.html', w: 1100, h: 720, keys: 'admin storage backup export import cache reset' });
  if (APPS.linux) { APPS.linux.title = 'KLinux'; APPS.linux.file = 'klinux // hacker edition'; APPS.linux.w = 1180; APPS.linux.h = 760; APPS.linux.flush = true; APPS.linux.keys += ' dojo avionics cyber ctf hacker';
    APPS.linux.render = function (body) { body.innerHTML = '<div class="os-pageapp"><iframe class="os-frame" src="klinux.html?embed=1" title="KLinux" loading="eager"></iframe><div class="os-pageload" aria-hidden="true"><span></span></div></div>'; body.querySelector('iframe').addEventListener('load', function () { body.querySelector('.os-pageapp').classList.add('ready'); }); }; }
  if (APPS.garage) { APPS.garage.title = 'Garage log'; APPS.garage.keys += ' service maintenance log'; }
  if (APPS.projects) APPS.projects.title = 'Projects hub';
  if (APPS.journal) APPS.journal.title = 'Private journal';

  /* one map for the start menu, dock and search */
  var GROUP = {
    Work: ['command', 'portfolio', 'majin', 'projects', 'academics', 'career', 'study', 'library', 'aviation', 'radar', 'planner', 'tasks', 'goals', 'analytics', 'focus', 'resume'],
    Life: ['logbook', 'journal', 'garagev', 'garage', 'finance', 'shop', 'habits', 'notes', 'contacts', 'gallery', 'photos', 'music'],
    Play: ['gaming', 'chess', 'arcade', 'casino', 'tv', 'sketch'],
    Systems: ['terminal', 'linux', 'files', 'settings', 'admin', 'health', 'sysmon', 'activity', 'archive'],
    Tools: ['calculator', 'clock', 'editor', 'viewer', 'contact'],
    About: ['about', 'readme']
  };
  var OLD = { Productivity: 'Work', Specialised: 'Work', School: 'Work', Games: 'Play', Media: 'Play', System: 'Systems', Utilities: 'Tools', Vehicle: 'Life', Parts: 'Life' };
  Object.keys(APPS).forEach(function (k) { var g = null; Object.keys(GROUP).forEach(function (n) { if (GROUP[n].indexOf(k) > -1) g = n; }); APPS[k].cat = g || OLD[APPS[k].cat] || 'About'; });

  /* curated dock + desktop, once (anything you customise later is kept) */
  if (!S.v6) { delete S.dockApps; S.v6 = 1; store('ksan.settings', S); }
  if (K.drawDock) K.drawDock();
  if (K.drawDesk) K.drawDesk();

  /* first visit: a welcome that shows the shape of the place */
  if (!SOLO && !store('ksan.v6.welcome')) setTimeout(function () {
    if (document.querySelector('.os-welcome')) return;
    var d = document.createElement('div'); d.className = 'os-welcome'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Welcome to KSAN');
    d.innerHTML = '<div class="ow-card"><p class="ow-k">Welcome to KSAN</p><h2>Home is your day at a glance.</h2><p>Apps open full screen from the menu, the bar at the bottom, or <kbd>Ctrl</kbd> <kbd>K</kbd>.</p>' +
      '<div class="ow-g">' + [['Work', 'MAJIN CB, portfolio, academics, study', 'majin'], ['Life', 'Logbook, garage, finance, shopping', 'car'], ['Play', 'Gaming hub, chess, arcade, Lounge, TV', 'pad'], ['Systems', 'Terminal, KLinux and its dojos, settings, admin', 'terminal']].map(function (g) { return '<button type="button" data-ow="' + g[0] + '"><span>' + icon(g[2]) + '</span><b>' + g[0] + '</b><small>' + g[1] + '</small></button>'; }).join('') + '</div>' +
      '<div class="ow-a"><button type="button" class="btn" data-ow-majin>See MAJIN CB</button><button type="button" class="btn primary" data-ow-go>Start exploring</button></div></div>';
    document.body.appendChild(d);
    function close() { store('ksan.v6.welcome', 1); d.classList.add('out'); setTimeout(function () { d.remove(); }, 260); }
    d.querySelector('[data-ow-go]').addEventListener('click', close);
    d.querySelector('[data-ow-majin]').addEventListener('click', function () { close(); openApp('majin'); });
    $$('[data-ow]', d).forEach(function (b) { b.addEventListener('click', function () { close(); var l = document.querySelector('[data-launch]'); if (l) l.click(); setTimeout(function () { var s = document.querySelector('[data-start-q], .start input, [data-sq]'); if (s) { s.value = ''; } var h = Array.prototype.slice.call(document.querySelectorAll('.start h3, .st-cat, [data-scat]')).filter(function (x) { return x.textContent.trim().indexOf(b.dataset.ow) === 0; })[0]; if (h) h.scrollIntoView({ block: 'start' }); }, 80); }); });
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    d.querySelector('[data-ow-go]').focus();
  }, 900);

  /* pages inside windows can open other apps: parent.KSAN_CORE.openApp(id, arg) */
  K.openPage = function (page) {
    var base = String(page || '').split('#')[0], hash = String(page || '').split('#')[1] || '';
    var map = { 'projects.html': ['portfolio'], 'majin.html': ['majin'], 'garage.html': ['garagev'], 'journal.html': ['logbook'], 'shop.html': ['shop'], 'gaming.html': ['gaming'], 'admin.html': ['admin'], 'academics.html': ['academics', hash || undefined], 'tv.html': ['tv'], 'chess.html': ['chess'], 'klinux.html': ['linux'], 'desktop.html': ['command'], 'os.html': ['command'] };
    var am = base === 'os.html' && /^app=([a-z]+)$/.exec(hash); if (am && APPS[am[1]]) return openApp(am[1]), true;
    if (map[base]) return openApp(map[base][0], map[base][1]), true;
    if (/^project-[a-z0-9-]+\.html$/.test(base)) return openApp('portfolio', base), true;
    if (/^apps\/casino\//.test(page)) return openApp('casino', hash || undefined), true;
    return false;
  };

  if (S.dockApps) S.dockApps = S.dockApps.filter(function (k) { return APPS[k] && !APPS[k].hidden; });
