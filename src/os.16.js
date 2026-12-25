  /* =====================================================================
     app.html. The same apps as KSAN OS, but as plain pages under
     the tabs: no desktop, no windows, no bar to manage. app.html#tools is the
     Tools page, app.html#tasks is Tasks, app.html#career/log is one tab of an app.
     Nothing in this file runs inside os.html.
     ===================================================================== */
  (function pages() {
    if (!SOLO) return;
    var PAGE = { hub: 'home.html', osrs: 'gaming.html', portfolio: 'projects.html', projectspage: 'projects.html', majin: 'majin.html', garagev: 'garage.html', logbook: 'journal.html', shop: 'shop.html', gaming: 'gaming.html', admin: 'admin.html', casino: 'apps/casino/index.html', tv: 'tv.html', academics: 'academics.html', linux: 'klinux.html' };
    var TABS = { career: 'academics.html', resume: 'academics.html', chess: 'gaming.html', arcade: 'gaming.html', tools: 'app.html#tools' };
    var FLUSH = { terminal: 1, chess: 1, arcade: 1 }, cur = '', open1 = openApp;

    /* ---------- every tool, grouped ---------- */
    var GROUPS = [
      ['Plan', 'What is due and when', ['tasks', 'planner', 'habits', 'goals', 'focus', 'clock']],
      ['Avionics and school', 'Licence, study and test tools', ['academics', 'career', 'study', 'library', 'aviation', 'radar', 'resume', 'ask']],
      ['Projects', 'Builds and what they need', ['portfolio', 'projects', 'analytics']],
      ['Money and cars', 'Spending, parts and maintenance', ['finance', 'shop', 'garagev', 'garage']],
      ['Write and calculate', 'Notes, files and quick maths', ['notes', 'journal', 'logbook', 'calculator', 'editor', 'sketch', 'files', 'viewer']],
      ['Systems and media', 'Other desktops, the shell and your videos', ['linux', 'terminal', 'tv', 'music', 'photos', 'gallery']],
      ['People', '', ['contacts']],
      ['System', 'Backups, health and settings', ['settings', 'admin', 'health', 'activity', 'sysmon', 'archive']]
    ];
    var ABOUT = { tasks: 'To-dos and reminders', planner: 'Month view, events, deadlines', habits: 'Daily streaks', goals: 'Milestones to reach', focus: 'Work timer', clock: 'World clocks, alarms, stopwatch', career: 'AME-E path, logbook, exams', academics: 'Grades, planner, deadlines, lab counter', study: 'Flashcards', library: 'Reference notes', aviation: 'ATA chapters and phonetics', radar: 'ESP32 sweep display', resume: 'One page, print-ready', projects: 'Tasks, parts and notes per build', majin: 'Virtual landing gear bench', portfolio: 'Project write-ups', analytics: 'Charts from your data', finance: 'Expenses, budget, savings', shop: 'What to buy, by priority', garagev: 'Your cars and targets', garage: 'Maintenance records', notes: 'Quick notes', journal: 'Kept in this browser', logbook: 'Published entries', calculator: 'Scientific and electrical', editor: 'Text files', sketch: 'Draw', files: 'Everything saved here', viewer: 'PDFs and documents', photos: 'Your photos', gallery: 'Project pictures', music: 'Player', tv: 'Videos', contacts: 'People', ask: 'Answers from your own data', gaming: 'RuneScape, games, emulators', casino: 'Tables and card games', chess: 'Engine and coach', arcade: 'Stack, 2048, Mines, Snake', settings: 'Theme, backup, preferences', admin: 'Data console', health: 'Crashes and snapshots', activity: 'What you did lately', sysmon: 'Storage and memory', archive: 'Zip files', terminal: 'KSAN shell', linux: 'Ubuntu-style desktop' };
    function href(id) { return PAGE[id] || '#' + id; }
    K.href = href;
    app({ id: 'tools', title: 'Tools', icon: 'grid', w: 1100, hidden: true, cat: 'Work', render: function (body) {
      body.innerHTML = '<div class="tl"><header class="tl-h"><h1>Tools</h1><input class="input" type="search" placeholder="Find a tool" aria-label="Find a tool" data-tf></header>' + GROUPS.map(function (g) {
        return '<section><header><h2>' + g[0] + '</h2><p>' + g[1] + '</p></header><div class="tl-g">' + g[2].filter(function (k) { return APPS[k]; }).map(function (k) { return '<a href="' + href(k) + '" data-k="' + esc((APPS[k].title + ' ' + (ABOUT[k] || '') + ' ' + (APPS[k].keys || '')).toLowerCase()) + '">' + icon(APPS[k].icon) + '<span><b>' + esc(APPS[k].title) + '</b><small>' + esc(ABOUT[k] || '') + '</small></span></a>'; }).join('') + (g[0] === 'Systems and media' ? '<a href="os.html" data-k="ksan os old desktop windows">' + icon('command') + '<span><b>KSAN OS</b><small>The old desktop, still here</small></span></a>' : '') + '</div></section>';
      }).join('') + '<p class="tl-none" data-tn hidden>No tool matches that.</p></div>';
      var f = $('[data-tf]', body); f.addEventListener('input', function () { var q = f.value.trim().toLowerCase(), any = 0; $$('section', body).forEach(function (s) { var n = 0; $$('a', s).forEach(function (a) { var ok = a.dataset.k.indexOf(q) > -1; a.hidden = !ok; n += ok; }); s.hidden = !n; any += n; }); $('[data-tn]', body).hidden = !!any; });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $$('a', body).filter(function (x) { return !x.hidden; })[0]; if (a) a.click(); } });
    } });

    /* ---------- one page at a time ---------- */
    openApp = function (id, arg) {
      if (id === 'command') id = 'hub';
      if (id === 'garagev' && arg === undefined && cur === 'garagev') return null;
      if (PAGE[id]) { var u = PAGE[id]; if (id === 'portfolio' && /^project-[\w-]+\.html$/.test(arg || '')) u = arg; else if (arg && /^[\w=-]+$/.test(arg)) u += '#' + arg; location.href = u; return null; }
      if (!APPS[id]) return null;
      Object.keys(W).forEach(function (k) { if (k !== id) W[k].el.hidden = true; });
      var w = open1(id, arg); if (!w) return w; w.sized = true;
      w.el.classList.add('is-max'); w.el.classList.toggle('pg-flush', !!(FLUSH[id] || APPS[id].flush)); w.el.classList.remove('launching'); w.el.setAttribute('role', 'region');
      cur = id; var h = '#' + id + (arg && /^[\w.=-]+$/.test(arg) ? '/' + arg : '');
      if (location.hash !== h) history.pushState(null, '', location.pathname + h);
      document.title = APPS[id].title.toLowerCase() + ' — ksan'; mark(id); w.body.scrollTop = 0;
      return w;
    };
    K.openApp = openApp; K.home = K.showDesktop = function () { openApp('hub'); };
    var close1 = closeWin; closeWin = function (id) { close1(id); if (id === cur) openApp('tools'); }; K.closeWin = closeWin;
    minimizeWin = function () { openApp('hub'); };
    function mark(id) {
      var t = TABS[id] || TABS.tools; $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === t) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else a.removeAttribute('aria-current'); });
      var c = $('[data-crumb]'); var game = id === 'chess' || id === 'arcade'; c.hidden = !!TABS[id] && !game; if (!c.hidden) c.innerHTML = (game ? '<a href="gaming.html#play">Gaming</a>' : '<a href="#tools">Tools</a>') + '<span>/</span><b>' + esc(APPS[id].title) + '</b>';
      html.dataset.page = id; sub.hidden = id !== 'career' && id !== 'resume'; $$('a', sub).forEach(function (a) { if (a.getAttribute('href') === 'app.html#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); where.textContent = 'ksan / ' + id;
    }
    /* the OS keeps its search and bell in the bar at the bottom; here they belong with the tabs */
    var tray = $('.topbar .tray'), first = $('[data-theme-toggle]', tray); [$('[data-search]'), $('[data-bell]')].forEach(function (b) { if (b && tray) tray.insertBefore(b, first); });
    var where = document.createElement('span'); where.className = 'taskbar-label pg-where'; $('.taskbar').insertBefore(where, $('.taskbar').firstChild); $$('.taskbar-label:not(.pg-where)').forEach(function (x) { x.remove(); });
    var crumb = document.createElement('nav'); crumb.className = 'pg-crumb'; crumb.dataset.crumb = ''; crumb.hidden = true; crumb.setAttribute('aria-label', 'Breadcrumb'); os.insertBefore(crumb, layer);
    var sub = document.createElement('nav'); sub.className = 'subnav'; sub.setAttribute('aria-label', 'Career'); sub.hidden = true;
    sub.innerHTML = [['academics.html', 'Academics'], ['app.html#career', 'Licence'], ['app.html#resume', 'Resume'], ['projects.html', 'Projects']].map(function (x) { return '<a href="' + x[0] + '">' + x[1] + '</a>'; }).join(''); os.insertBefore(sub, layer);
    function go() {
      var h = location.hash.slice(1), m = /^app=([a-z]+)(?:&arg=(.*))?$/.exec(h) || /^([a-z]+)(?:\/([\w.=-]+))?$/.exec(h), id = m && (APPS[m[1]] || PAGE[m[1]]) ? m[1] : 'tools';
      if (/^app=/.test(h)) history.replaceState(null, '', location.pathname + '#' + id + (m && m[2] ? '/' + m[2] : ''));
      openApp(id, m && m[2] || undefined);
    }
    addEventListener('hashchange', go); addEventListener('popstate', go);
    K.soloStart = go;
  })();
