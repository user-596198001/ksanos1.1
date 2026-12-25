  /* =====================================================================
     The Ask page (app.html#ask), reached from the box on Home.
     The assistant is a set of rules over your own KSAN data, running in this
     browser. It is not an AI model and sends nothing anywhere. If it doesn't
     know, it says so.
     ===================================================================== */
  (function hub() {
    if (!SOLO) return;
    var DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], log = [];
    function acad() { return window.KSANAcademics && window.KSANAcademics.summary ? window.KSANAcademics.summary(store) : null; }
    function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
    function link(id, t, arg) { return '<a href="' + esc(K.href(id) + (arg ? (/^#/.test(K.href(id)) ? '/' : '#') + arg : '')) + '">' + esc(t) + '</a>'; }
    function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }

    /* pulls a day and a time out of "call SAIT friday at 3pm" */
    function when(s) {
      var d = null, t = '', now = new Date(), m;
      function cut(re) { m = re.exec(s); if (m) s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)); return m; }
      if (cut(/\b(?:at\s+)(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i) || cut(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i)) { var h = +m[1] % 24; if (/pm/i.test(m[3] || '') && h < 12) h += 12; if (/am/i.test(m[3] || '') && h === 12) h = 0; if (!m[3] && h > 0 && h < 8) h += 12; t = pad(h) + ':' + (m[2] || '00'); }
      if (cut(/\b(?:on |by |due )?(\d{4}-\d{2}-\d{2})\b/i)) d = m[1];
      else if (cut(/\b(?:on |by |due )?(today|tonight)\b/i)) d = ymd(now);
      else if (cut(/\b(?:on |by |due )?tomorrow\b/i)) d = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      else if (cut(/\b(?:in )(\d{1,3}) (day|week)s?\b/i)) d = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + m[1] * (/w/i.test(m[2]) ? 7 : 1)));
      else if (cut(/\b(?:on |by |due |next |this )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i)) { var k = (DAYS.indexOf(m[1].toLowerCase()) - now.getDay() + 7) % 7 || 7; d = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + k)); }
      else if (cut(/\b(?:on |by |due )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})\b/i)) { var mo = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase()) / 3, x = new Date(now.getFullYear(), mo, +m[2]); if (ymd(x) < ymd(now)) x.setFullYear(x.getFullYear() + 1); d = ymd(x); }
      if (t && !d) { d = ymd(now); if (t <= pad(now.getHours()) + ':' + pad(now.getMinutes())) d = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)); }
      return { text: s.replace(/\s+/g, ' ').trim(), date: d || '', time: t };
    }
    function dayName(d) { return dueLabel(d); }

    /* arithmetic read by a small parser; nothing typed is ever run as code */
    function calc(s) {
      s = s.replace(/[x×]/gi, '*').replace(/÷/g, '/').replace(/,(?=\d{3})/g, ''); var t = s.match(/\d*\.?\d+(?:e[+-]?\d+)?|[-+*\/^%()]/gi) || [], i = 0; if (!t.length || t.join('') !== s.replace(/\s+/g, '')) return NaN;
      function add() { var v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; }
      function mul() { var v = pow(); while (t[i] === '*' || t[i] === '/' || t[i] === '%') { var o = t[i++], b = pow(); v = o === '*' ? v * b : o === '/' ? v / b : v % b; } return v; }
      function pow() { var v = un(); if (t[i] === '^') { i++; v = Math.pow(v, pow()); } return v; }
      function un() { if (t[i] === '-') { i++; return -un(); } if (t[i] === '(') { i++; var v = add(); if (t[i++] !== ')') return NaN; return v; } return parseFloat(t[i++]); }
      var r = add(); return i === t.length ? r : NaN;
    }
    function n8(n) { return String(+n.toPrecision(7)); }
    var UNIT = { km: ['mi', .621371], mi: ['km', 1.609344], m: ['ft', 3.28084], ft: ['m', .3048], nm: ['km', 1.852], kg: ['lb', 2.204623], lb: ['kg', .45359237], l: ['gal', .2641721], gal: ['l', 3.785412], kt: ['mph', 1.150779], psi: ['kpa', 6.894757], kpa: ['psi', .1450377], hpa: ['inhg', .02953], inhg: ['hpa', 33.8639], 'in': ['mm', 25.4], mm: ['in', .0393701], nmi: ['km', 1.852] };
    /* short reference answers, from standard avionics material */
    var REF = [
      [/locali[sz]er|\bloc\b/, 'Localizer', '108.10 to 111.95 MHz (VHF, odd tenths). 90 Hz and 150 Hz tones: equal depth on the centreline.'],
      [/glide ?(slope|path)|\bg\/?s\b/, 'Glideslope', '329.15 to 335.00 MHz (UHF). Tuned automatically with its paired localizer frequency.'],
      [/marker/, 'Marker beacon', '75 MHz. Outer 400 Hz blue, middle 1,300 Hz amber, inner 3,000 Hz white.'],
      [/\bvor\b/, 'VOR', '108.00 to 117.95 MHz. Bearing is the phase difference between a 30 Hz reference and a 30 Hz variable signal.'],
      [/\bdme\b/, 'DME', '962 to 1,213 MHz, pulse pairs. Shows slant range, so it over-reads close in and high up.'],
      [/transponder|\bxpdr\b|squitter|mode [acs]\b/, 'Transponder', 'Interrogated on 1,030 MHz, replies on 1,090 MHz. Mode A is the code, Mode C adds altitude, Mode S adds a 24-bit address.'],
      [/\badf\b|\bndb\b/, 'ADF', '190 to 1,750 kHz. The loop antenna gives direction; the sense antenna removes the 180° ambiguity.'],
      [/\belt\b/, 'ELT', '406 MHz to the satellites, with a 121.5 MHz homing signal.'],
      [/\bvhf\b|comm? radio|\bcomm?\b/, 'VHF comm', '118.000 to 136.975 MHz, AM.'],
      [/7500|7600|7700|squawk/, 'Squawk codes', '7500 unlawful interference, 7600 radio failure, 7700 emergency.'],
      [/arinc ?429/, 'ARINC 429', 'One transmitter, up to 20 receivers. 32-bit words: label, SDI, data, SSM, odd parity. 12.5 or 100 kbit/s.'],
      [/de ?morgan/, 'De Morgan', '<span class="ov">A·B</span> = <span class="ov">A</span> + <span class="ov">B</span>, and <span class="ov">A + B</span> = <span class="ov">A</span> · <span class="ov">B</span>'],
      [/three greens?|gear logic|gear unsafe/, 'Gear unsafe', 'C · <span class="ov">A · B · F̅</span> in short: gear commanded down but not every switch confirms it.']
    ];
    REF[REF.length - 1][2] = 'Commanded down but not every leg confirmed. On M.A.J.I.N CB: RED = C · (<span class="ov">A</span> + <span class="ov">B</span> + F).';

    function today1() {
      var t0 = today(), due = K.tasks.dueSoon(0), ev = allEvents().filter(function (e) { return e.date === t0 && e.kind !== 'task' && e.kind !== 'reminder'; }), rem = K.rem.upcoming().filter(function (r) { return r.at.slice(0, 10) <= t0; }), A = acad(), dl = A ? A.deadlines.filter(function (d) { return d.due && (parseDay(d.due) - parseDay(t0)) / 864e5 <= 7; }) : [];
      var L = due.map(function (t) { return esc(t.text) + (t.due < t0 ? ' <i>late</i>' : ''); }).concat(rem.map(function (r) { return esc(r.at.slice(11, 16) + ' ' + r.text); }), ev.map(function (e) { return esc(e.title); }), dl.map(function (d) { return esc((d.course ? d.course + ': ' : '') + d.title) + ' <i>' + esc(dayName(d.due)) + '</i>'; }));
      var P = (window.KSAN_CONFIG || {}).priority, c = K.career && K.career.summary();
      return (L.length ? 'Here is what is on:' + list(L) : 'Nothing is due today.') + '<p>' + (c && c.next ? 'For study, ' + link('career', c.next.n, 'study') + ' is next.' : '') + '</p>';
    }
    function taskMatch(q) { q = q.toLowerCase().trim(); var o = K.tasks.open(); return o.filter(function (t) { return t.text.toLowerCase() === q; })[0] || o.filter(function (t) { return t.text.toLowerCase().indexOf(q) > -1; })[0]; }
    function catFor(s) { var T = [['Fuel', /gas\b|fuel|petro|esso|shell/], ['Groceries', /grocer|superstore|costco|walmart/], ['Food', /food|lunch|dinner|breakfast|coffee|tim|mcd|pizza|eat/], ['Parts', /part|alternator|gasket|filter|brake|oil/], ['Electronics', /esp32|sensor|arduino|servo|electronic|cable/], ['School', /tuition|book|school|sait/], ['Phone', /phone|telus|rogers/], ['Entertainment', /game|movie|osrs|membership/]]; for (var i = 0; i < T.length; i++) if (T[i][1].test(s.toLowerCase())) return T[i][0]; return 'Other'; }

    function answer(raw) {
      var s = clean(raw, 240).replace(/[‘’]/g, "'"), q = s.toLowerCase().replace(/[?!.]+$/, '').trim(), m, A, c;
      if (/^(help|what can you do|commands)/.test(q) || !q) return 'I answer from what is saved in KSAN. Try:' + list(['what’s on today', 'add task call SAIT friday', 'remind me to charge the scanner at 7pm', 'spent 45 on gas', 'buy M2 screws', 'what’s my gpa', 'weather at the airport', 'localizer frequency', '12 / 330', '30 c to f', 'open calculator']);
      if ((m = /^remind me (?:to |about )?(.+)/i.exec(s))) { var w = when(m[1]); if (!w.text) return 'Remind you about what?'; if (!w.date) w.date = today(); if (!w.time) w.time = w.date === today() && new Date().getHours() >= 9 ? pad(Math.min(23, new Date().getHours() + 1)) + ':00' : '09:00'; var r = K.rem.add(w.text, w.date + 'T' + w.time, 'none'); return r ? 'Reminder set: <b>' + esc(w.text) + '</b>, ' + esc(dayName(w.date)) + ' at ' + w.time + '. It shows while KSAN is open.' : 'I could not read the time. Try: remind me to call SAIT friday at 3pm.'; }
      if ((m = /^(?:add |new |create )?(?:a )?(?:task|todo|to-do)s?[: ]+(?:to )?(.+)/i.exec(s)) && !/^(?:my )?tasks?$/.test(q)) { var x = when(m[1]); if (!x.text) return 'What should the task say?'; K.tasks.add({ text: x.text, due: x.date }); return 'Added <b>' + esc(x.text) + '</b>' + (x.date ? ', due ' + esc(dayName(x.date)) : '') + '. ' + link('tasks', 'Tasks'); }
      if ((m = /^(?:done|finished|complete|completed|tick)(?: with)?[: ]+(.+)/i.exec(s))) { var t = taskMatch(m[1]); if (!t) return 'No open task matches “' + esc(m[1]) + '”.'; K.tasks.update(t.id, { done: true }); return 'Done: <b>' + esc(t.text) + '</b>. ' + plural(K.tasks.open().length, 'task') + ' left.'; }
      if ((m = /^(?:i )?(?:spent|paid) \$?([\d,]+(?:\.\d{1,2})?)(?: ?(?:dollars|bucks|cad))?(?: (?:on|for|at) (.+))?/i.exec(s))) { var amt = +m[1].replace(/,/g, ''), cat = catFor(m[2] || ''), e = K.fin.addExpense({ amount: amt, cat: cat, note: m[2] || '' }); return e ? 'Logged ' + kfmt(amt) + ' under ' + cat + '. You have spent ' + kfmt(K.fin.spentIn(today().slice(0, 7), '')) + ' this month. ' + link('finance', 'Finance') : 'I need an amount above zero.'; }
      if ((m = /^(?:buy|need to buy|add) (.+?)(?: to (?:the |my )?(?:shopping )?list)?$/i.exec(s)) && (/^(buy|need to buy)/.test(q) || / list$/.test(q))) { var sh = store('ksan.shop') || {}; if (!Array.isArray(sh.items)) sh.items = []; sh.items.unshift({ id: uid(), bought: false, added: Date.now(), name: clean(m[1], 80), price: 0, pri: /^need/.test(q) ? 'need' : 'want', cat: 'Other', link: '', note: '' }); store('ksan.shop', sh); emit('shop'); return 'Added <b>' + esc(m[1]) + '</b> to your ' + link('shop', 'shopping list') + '.'; }
      if ((m = /^(?:open|go to|show me|show|launch) (?:the |my )?(.+)/.exec(q))) { var nm = m[1], ids = Object.keys(APPS), al = { runescape: 'gaming', osrs: 'gaming', logbook: 'career', licence: 'career', license: 'career', grades: 'academics', money: 'finance', shopping: 'shop', 'shopping list': 'shop', lounge: 'casino', garage: 'garagev', journal: 'logbook', calendar: 'planner', projects: 'portfolio', 'ksan os': '', klinux: 'linux', home: 'command', majin: 'majin', 'majin cb': 'majin' }, hit = al[nm] || ids.filter(function (k) { return APPS[k].title.toLowerCase() === nm || k === nm; })[0] || ids.filter(function (k) { return !APPS[k].hidden && APPS[k].title.toLowerCase().indexOf(nm) === 0; })[0]; if (hit) { setTimeout(function () { openApp(hit); }, 250); return 'Opening ' + esc(APPS[hit].title) + '…'; } }
      if (/^(what'?s|what is|whats)? ?(on|due|today|happening|up)\b|what should i (do|work)|my day|plan my|^today|agenda|due (today|this week)/.test(q)) return today1();
      if (/^(my )?tasks?$|open tasks|to-?do list/.test(q)) { var o = K.tasks.open(); return o.length ? plural(o.length, 'open task') + ':' + list(o.slice(0, 8).map(function (t) { return esc(t.text) + (t.due ? ' <i>' + esc(dayName(t.due)) + '</i>' : ''); })) : 'No open tasks.'; }
      if (/\bgpa\b|average|\bgrades?\b|\bmarks?\b/.test(q)) { A = acad(); if (!A) return 'Academics is still loading. Ask again in a moment.'; var g = A.courses.filter(function (x) { return x.pct != null; }).sort(function (a, b) { return a.pct - b.pct; }); var one = g.filter(function (x) { return q.replace(/\s/g, '').indexOf(String(x.code).toLowerCase().replace(/\s/g, '')) > -1; })[0]; if (one) return '<b>' + esc(one.code) + '</b>: ' + one.pct + '%.'; return 'GPA <b>' + (A.gpa != null ? A.gpa.toFixed(2) : '—') + '</b>, average <b>' + (A.avg != null ? A.avg.toFixed(1) + '%' : '—') + '</b> across ' + plural(A.graded, 'graded course') + '.' + (g.length ? ' Highest: ' + esc(g[g.length - 1].code) + ' at ' + g[g.length - 1].pct + '%. Lowest: ' + esc(g[0].code) + ' at ' + g[0].pct + '%.' : '') + ' ' + link('academics', 'Academics'); }
      if (/\bame\b|licen[cs]e|logbook|experience|career|months? (left|to go)/.test(q)) { c = K.career.summary(); return 'You have <b>' + n8(+c.months.toFixed(1)) + ' of ' + c.need + ' months</b>, counting planned SAIT credit, and <b>' + c.tasks + '%</b> of the task list signed (70% needed). ' + link('career', 'Path') + ', ' + link('career', 'logbook', 'log'); }
      if (/study|learn next|exam/.test(q)) { c = K.career.summary(); return (c.next ? 'Next for your licence: <b>' + esc(c.next.n) + '</b>. ' : '') + link('career', 'Study list', 'study') + ', ' + link('study', 'flashcards'); }
      if (/runescape|osrs|keiksy|combat level/.test(q)) { var RT = store('ksan.osrs.' + String((window.KSAN_CONFIG || {}).osrs || 'KEIKSY').toLowerCase()); return RT && RT.skills ? '<b>' + esc(RT.name) + '</b>: combat ' + RT.combat + ', total level ' + RT.skills.overall[1].toLocaleString('en-CA') + '. ' + link('gaming', 'Tracker') : 'Open ' + link('gaming', 'Gaming') + ' once so the tracker can load.'; }
      if (/\bcivic\b|\bcamry\b|328i|\bcars?\b|garage/.test(q)) { var cars = K.garage.owned(), h1 = cars.filter(function (v) { return q.indexOf(String(v.model).toLowerCase().split(' ')[0]) > -1; }); return list((h1.length ? h1 : cars).map(function (v) { return '<b>' + esc(v.year + ' ' + v.model) + '</b>: ' + (v.status === 'operational' ? 'running' : 'down') + (v.status !== 'operational' && v.note ? '. ' + esc(v.note) : ''); })) + link('garagev', 'Garage'); }
      if (/weather|metar|wind\b|density|altimeter|ceiling|visibility/.test(q)) { var id = window.KSANDeck.field(), rec = window.KSANDeck.last(id); if (!rec) return 'The ' + id + ' report has not loaded yet.'; var d = rec.d, T = window.KSANDeck.text, dn = window.KSANDeck.density(d, window.KSANDeck.FIELDS[id].el); return '<b>' + id + '</b> at ' + pad(d.hh) + ':' + pad(d.mm) + 'Z: ' + d.cat + ', wind ' + esc(T.wind(d)) + ', visibility ' + esc(T.vis(d)) + ', ' + esc(T.sky(d)) + ', ' + d.temp + '°C.' + (dn ? ' Density altitude about ' + dn.da.toLocaleString('en-CA') + ' ft.' : ''); }
      if (/spend|spent|budget|money/.test(q)) return 'You have spent <b>' + kfmt(K.fin.spentIn(today().slice(0, 7), '')) + '</b> this month. ' + link('finance', 'Finance');
      if (/shopping|to buy/.test(q)) { var b = ((store('ksan.shop') || {}).items || []).filter(function (x) { return !x.bought; }); return b.length ? plural(b.length, 'thing') + ' to buy:' + list(b.slice(0, 6).map(function (x) { return esc(x.name); })) : 'Nothing on the list.'; }
      if (/majin/.test(q)) return 'M.A.J.I.N CB is your landing gear bench: U1 runs the gear, U2 is the touch screen, U3 the camera. It took 1st place in December 2026. ' + link('majin', 'Run the virtual one');
      if (/^(time|zulu|utc|what time)/.test(q)) return 'Local ' + new Date().toTimeString().slice(0, 5) + ', ' + new Date().toISOString().slice(11, 16) + 'Z.';
      if ((m = /^ata ?(\d{2})$/.exec(q))) { var ch = (D.ata || []).filter(function (a) { return a[0] === m[1]; })[0]; return ch ? '<b>ATA ' + ch[0] + '</b>: ' + esc(ch[1]) + '. ' + esc(ch[2]) : 'ATA ' + m[1] + ' is not in your library yet.'; }
      if (/\b[vir]\s*=/.test(q)) { var oh = {}; q.replace(/\b([vir])\s*=\s*(\d*\.?\d+)\s*(k|m)?/g, function (_, k, v, u) { oh[k] = +v * (u === 'k' ? 1e3 : u === 'm' ? 1e-3 : 1); }); if (Object.keys(oh).length === 2) { if (oh.v === undefined) oh.v = oh.i * oh.r; else if (oh.i === undefined) oh.i = oh.v / oh.r; else oh.r = oh.v / oh.i; if ([oh.v, oh.i, oh.r].every(isFinite)) return 'V = ' + n8(oh.v) + ' V, I = ' + n8(oh.i * 1000) + ' mA, R = ' + n8(oh.r) + ' Ω, P = ' + n8(oh.v * oh.i) + ' W.'; } return 'Give me two of V, I and R, like v=12 r=330.'; }
      if ((m = /^(?:convert )?(-?\d*\.?\d+) ?°?([a-z]+)(?: (?:to|in|as) °?([a-z]+))?$/.exec(q))) { var f = m[2], z = m[3], v0 = +m[1]; if (f === 'c' && (!z || z === 'f')) return n8(v0 * 9 / 5 + 32) + ' °F'; if (f === 'f' && (!z || z === 'c')) return n8((v0 - 32) * 5 / 9) + ' °C'; if (UNIT[f] && (!z || z === UNIT[f][0])) return n8(v0 * UNIT[f][1]) + ' ' + UNIT[f][0]; }
      var cv = calc(q.replace(/^(calc|what'?s|what is|=)\s*/, '')); if (isFinite(cv) && /[-+*\/^%x×÷]/.test(q)) return '= <b>' + n8(cv) + '</b>';
      for (var i = 0; i < REF.length; i++) if (REF[i][0].test(q)) return '<b>' + REF[i][1] + '.</b> ' + REF[i][2];
      var lib = (D.library || []).filter(function (n) { return n.title.toLowerCase().split(/\W+/).some(function (w) { return w.length > 3 && q.indexOf(w) > -1; }); })[0]; if (lib) return '<b>' + esc(lib.title) + '.</b> ' + fmt(lib.body);
      var hits = K.search ? [] : []; try { hits = K.search(q) || []; } catch (e) {} hits = (Array.isArray(hits) ? hits : []).slice(0, 5); if (hits.length) { log.hits = hits; return 'I found this in your data:<ul>' + hits.map(function (h, j) { return '<li><button type="button" class="linkbtn" data-hit="' + j + '">' + esc(h.label) + '</button> <i>' + esc(h.kind || '') + '</i></li>'; }).join('') + '</ul>'; }
      return 'I don’t have that. I only know what is saved in KSAN and a few avionics references. Type <b>help</b> for examples.';
    }
    K.ask = answer;

    app({ id: 'ask', title: 'Ask', icon: 'command', hidden: true, w: 760, cat: 'Work', render: function (body) {
      body.innerHTML = '<div class="hb"><h1>Ask</h1><section class="hb-ask"><div class="hb-log" data-log aria-live="polite"></div><form data-af><input name="q" autocomplete="off" maxlength="240" placeholder="Ask, add a task, or look something up" aria-label="Ask"><button class="btn primary">Ask</button></form><div class="hb-chips">' + ['What’s on today', 'What’s my GPA', 'My licence', 'Airport weather', 'Localizer frequency', 'Help'].map(function (t) { return '<button type="button">' + t + '</button>'; }).join('') + '</div></section></div>';
      var logEl = $('[data-log]', body), form = $('[data-af]', body);
      function say(q) { var a; try { a = answer(q); } catch (e) { recordCrash('assistant', e, 'answer'); a = 'Something went wrong with that one. It is noted in System Health.'; } log.push([q, a]); if (log.length > 20) log.shift(); paint(); }
      function paint() { logEl.innerHTML = log.length ? log.map(function (l) { return '<p class="q">' + esc(l[0]) + '</p><div class="a">' + l[1] + '</div>'; }).join('') : '<div class="a">' + answer('help') + '</div>'; logEl.scrollTop = log.length ? logEl.scrollHeight : 0; }
      logEl.addEventListener('click', function (e) { var b = e.target.closest('[data-hit]'); if (b && log.hits && log.hits[b.dataset.hit]) log.hits[b.dataset.hit].run(); });
      form.addEventListener('submit', function (e) { e.preventDefault(); var v = form.q.value.trim(); if (!v) return; form.q.value = ''; say(v); });
      $('.hb-chips', body).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) say(b.textContent.replace('Airport weather', 'weather')); });
      paint(); var q0 = ''; try { q0 = sessionStorage.getItem('ksan.ask') || ''; sessionStorage.removeItem('ksan.ask'); } catch (e) {}
      window.KSANDeck.metar(window.KSANDeck.field()).catch(function () {}); if (q0) K.load('academics.js').catch(function () {}).then(function () { window.KSANDeck.metar(window.KSANDeck.field()).catch(function () {}); say(q0); });
      else K.load('academics.js').catch(function () {});
      setTimeout(function () { form.q.focus({ preventScroll: true }); }, 60);
    } });
    K.soloStart();
  })();
