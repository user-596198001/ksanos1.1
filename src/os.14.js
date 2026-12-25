  /* =====================================================================
     KSAN 9 · the shell. One crystal material; a taskbar with a Start button,
     pinned apps, window buttons and tray; a two-column Start menu; desktop
     icons; workspaces; show desktop. The floating dock is still there
     (Settings, Desktop, App launcher).
     ===================================================================== */
  (function shell() {
    var bar = $('.taskbar'), dock = $('[data-dock]'), top = $('.topbar'); if (!bar || !dock) return;
    var icons = $('[data-icons]');

    /* ---- every app gets its own hue, used by its icon everywhere ---- */
    var HUE = { command: 214, files: 42, majin: 205, portfolio: 24, academics: 262, career: 200, garagev: 4, logbook: 158, shop: 330, gaming: 276, osrs: 36, casino: 142, terminal: 220, linux: 190, settings: 212, tasks: 146, notes: 46, planner: 354, health: 168, activity: 190, library: 28, calculator: 230, clock: 200, music: 338, gallery: 300, tv: 2, chess: 34 };
    var BASE = { Work: 212, Life: 150, Play: 285, Systems: 196, Tools: 34, About: 230 };
    var hue = document.createElement('style');
    hue.textContent = Object.keys(APPS).map(function (k, i) {
      var h = HUE[k] !== undefined ? HUE[k] : ((BASE[APPS[k].cat] || 210) + (i * 47) % 60 - 30 + 360) % 360;
      return ['open', 'la', 'app', 'task', 'place'].map(function (a) { return '[data-' + a + '="' + k + '"]'; }).join(',') + '{--h:' + h + '}';
    }).join('') + '[data-open=terminal],[data-la=terminal],[data-app=terminal],[data-task=terminal],[data-open=linux],[data-la=linux],[data-app=linux],[data-task=linux]{--sat:18%;--lum:-14%}';
    document.head.appendChild(hue);

    /* ---- taskbar: the page's top-bar buttons move into a tray, so there is one bar, not two ---- */
    var up = $('[data-uptime]', bar); if (up) up.hidden = true;
    var trayEl = document.createElement('div'); trayEl.className = 'tb-tray';
    var look = document.createElement('button'); look.type = 'button'; look.className = 'icon-btn'; look.setAttribute('data-look', '');
    [$('[data-search]'), qsBtn, $('[data-bell]')].forEach(function (b) { if (b) trayEl.appendChild(b); });
    trayEl.insertBefore(look, trayEl.firstChild ? trayEl.firstChild.nextSibling : null);
    var clk = document.createElement('button'); clk.type = 'button'; clk.className = 'tb-clock'; clk.title = 'Open the planner';
    clk.innerHTML = '<b></b><span></span>'; trayEl.appendChild(clk);
    clk.addEventListener('click', function () { openApp(APPS.planner ? 'planner' : 'clock'); });
    var peek = document.createElement('button'); peek.type = 'button'; peek.className = 'tb-peek'; peek.title = 'Show desktop'; peek.setAttribute('aria-label', 'Show desktop');
    var ws = $('.ws-switch', bar), tasks = $('[data-tasks]', bar);
    tasks.setAttribute('role', 'toolbar'); tasks.setAttribute('aria-label', 'Open windows');
    bar.appendChild(tasks); if (ws) bar.appendChild(ws); bar.appendChild(trayEl); bar.appendChild(peek);
    function clockDraw() {
      var d = new Date();
      clk.firstChild.textContent = d.toLocaleTimeString(S.clock24 ? 'en-GB' : 'en-US', { hour: S.clock24 ? '2-digit' : 'numeric', minute: '2-digit' });
      clk.lastChild.textContent = d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
      clearTimeout(clockDraw.t); clockDraw.t = setTimeout(clockDraw, 60020 - d % 60000);   /* once a minute, on the minute */
    }
    var SUN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>';
    function lookDraw() { var n = theme() === 'dark'; look.innerHTML = (n ? SUN : icon('moon')); look.title = n ? 'Switch to Day' : 'Switch to Night'; look.setAttribute('aria-label', look.title); }
    look.addEventListener('click', function () { setTheme(theme() === 'dark' ? 'light' : 'dark'); });
    window.addEventListener('storage', function (e) { if (e.key === 'archive-theme' && e.newValue) { html.dataset.theme = e.newValue === 'light' ? 'light' : 'dark'; applySettings(); lookDraw(); } });

    /* ---- show desktop: put every window on this workspace away, then bring the same ones back ---- */
    var away = null;
    function showDesktop() {
      var vis = Object.keys(W).filter(function (k) { return !W[k].el.hidden && +W[k].el.dataset.ws === curWs; });
      if (vis.length) { vis.sort(function (a, b) { return W[a].el.style.zIndex - W[b].el.style.zIndex; }); away = vis; vis.forEach(minimizeWin); }
      else if (away) { away.forEach(function (k) { if (W[k]) { W[k].el.hidden = false; if (W[k].chip) W[k].chip.classList.remove('is-min'); focusWin(k); } }); away = null; syncDock(); emit('windows'); }
    }
    document.addEventListener('keydown', function (e) { if (e.ctrlKey && e.altKey && e.code === 'KeyD') { e.preventDefault(); K.showDesktop(); } });
    K.showDesktop = showDesktop; peek.addEventListener('click', showDesktop);

    /* ---- window buttons: only this workspace's windows ---- */
    function chips() { Object.keys(W).forEach(function (k) { if (W[k].chip) W[k].chip.hidden = +W[k].el.dataset.ws !== curWs; }); }
    on('ws', chips); on('windows', chips);

    /* ---- where the launcher lives ---- */
    var home = document.createComment('dock'); dock.parentNode.insertBefore(home, dock);
    function place() {
      var float = S.shell === 'dock', now = os.dataset.shell; os.dataset.shell = float ? 'dock' : 'bar'; document.body.dataset.shell = os.dataset.shell;
      if (now === os.dataset.shell) return;
      if (float) home.parentNode.insertBefore(dock, home.nextSibling); else bar.insertBefore(dock, bar.firstChild);
      K.drawDock();
    }
    var draw = K.drawDock;
    K.drawDock = function () {
      draw(); var l = $('[data-launch]', dock); if (!l) return;
      l.innerHTML = '<span class="tip">Start</span><i class="orb" aria-hidden="true"></i><span class="st">Start</span>';
      l.setAttribute('aria-haspopup', 'dialog');
    };
    document.body.classList.add('k9');
    place(); K.drawDock();
    on('settings', function () { place(); lookDraw(); clockDraw(); });
    clockDraw(); lookDraw();

    /* ---- desktop icons: one click selects, two open, Enter opens; a tap opens on touch ---- */
    icons.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b || e.detail === 0 || mobile() || (e.pointerType && e.pointerType !== 'mouse')) return;
      if (e.detail < 2) { e.stopPropagation(); $$('.sel', icons).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); }
    }, true);
    os.addEventListener('pointerdown', function (e) { if (!e.target.closest('.d-icon')) $$('.sel', icons).forEach(function (x) { x.classList.remove('sel'); }); });

    /* ---- Start menu ---- */
    var box = $('.ln-box', launchEl), q = $('[data-lq]', launchEl), grid = $('[data-lg]', launchEl), foot = $('.ln-foot', launchEl), all = false;
    launchEl.classList.add('k9-start'); box.setAttribute('aria-label', 'Start');
    var head = document.createElement('div'); head.className = 'st-head'; head.innerHTML = '<i class="orb big" aria-hidden="true"></i><div><b>KSAN</b><span></span></div>'; box.insertBefore(head, box.firstChild);
    var side = document.createElement('nav'); side.className = 'st-side'; side.setAttribute('aria-label', 'Places');
    side.innerHTML = [['files', 'My files'], ['portfolio', 'Projects'], ['academics', 'Academics'], ['career', 'Avionics career'], ['garagev', 'Garage'], ['logbook', 'Journal'], null, ['settings', 'Settings'], ['health', 'System Health'], ['terminal', 'Terminal']].map(function (p) {
      return p ? (APPS[p[0]] ? '<button type="button" data-place="' + p[0] + '">' + icon(APPS[p[0]].icon) + '<span>' + p[1] + '</span></button>' : '') : '<hr>'; }).join('');
    box.insertBefore(side, grid.nextSibling);
    side.addEventListener('click', function (e) { var b = e.target.closest('[data-place]'); if (b) { closeLauncher(); openApp(b.dataset.place); } });
    q.placeholder = 'Search apps, notes, files and settings';
    var old = drawLauncher;
    function rowOf(k) { return '<button type="button" data-la="' + k + '"><span class="d-tile">' + icon(APPS[k].icon) + '</span><span>' + esc(APPS[k].title) + '</span></button>'; }
    drawLauncher = function (s) {
      box.classList.toggle('is-all', all && !s); box.classList.toggle('is-q', !!s);
      if (s || all) old(s);
      else {
        var p = (S.dockApps || ['command', 'tasks', 'notes', 'majin', 'portfolio', 'academics', 'garagev', 'terminal']).filter(function (k) { return APPS[k] && !APPS[k].hidden; }).slice(0, 8);
        var r = recent.filter(function (x) { return APPS[x.id] && !APPS[x.id].hidden && p.indexOf(x.id) < 0; }).slice(0, 4);
        grid.innerHTML = '<h4 class="ln-cat">Pinned</h4><div class="ln-row">' + p.map(rowOf).join('') + '</div>' + (r.length ? '<h4 class="ln-cat">Recent</h4><div class="ln-row">' + r.map(function (x) { return rowOf(x.id); }).join('') + '</div>' : '');
        $$('[data-la]', grid).forEach(function (b) { b.addEventListener('click', function () { closeLauncher(); openApp(b.dataset.la); }); });
      }
      if (!s) { var m = document.createElement('button'); m.type = 'button'; m.className = 'st-all'; m.innerHTML = all ? icon('left') + 'Back' : 'All apps' + icon('right'); m.addEventListener('click', function () { all = !all; drawLauncher(''); grid.scrollTop = 0; q.focus(); }); if (all) grid.insertBefore(m, grid.firstChild); else grid.appendChild(m); }
    };
    var open0 = openLauncher, close0 = closeLauncher;
    openLauncher = function () { all = false; $('span', head).textContent = new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }); open0(); document.body.classList.add('start-open'); };
    closeLauncher = function () { close0(); document.body.classList.remove('start-open'); };
    /* arrow keys walk the menu */
    box.addEventListener('keydown', function (e) {
      if (['ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
      var l = [q].concat($$('[data-la],[data-lf],.st-all', grid)), i = l.indexOf(document.activeElement); e.preventDefault();
      l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus();
    });
  })();

