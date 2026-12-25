
  /* ---------- Radar (ESP32 sweeping radar dashboard) ---------- */
  app({ id: 'radar', title: 'Radar', file: 'radar.dash', icon: 'radar', w: 640, h: 500, dock: true, desk: true, keys: 'esp32 radar sweep sensor dashboard servo ultrasonic',
    render: function (body) {
      body.innerHTML = '<div class="rd"><canvas class="rd-cv" data-cv aria-label="Radar scope"></canvas>' +
        '<div class="rd-side"><div class="rd-read"><span><small>Angle</small><b data-ra>0°</b></span><span><small>Last echo</small><b data-rd>—</b></span><span><small>Mode</small><b data-rm>sim</b></span></div>' +
        '<label><span class="label">Range (cm)</span><input type="range" min="40" max="400" step="10" value="200" data-rr aria-label="Range"><output data-rro>200</output></label>' +
        '<label><span class="label">Sweep speed (°/s)</span><input type="range" min="10" max="180" step="5" value="60" data-rs aria-label="Sweep speed"><output data-rso>60</output></label>' +
        '<form class="rd-link" data-rl novalidate><span class="label">Live link (WebSocket)</span><input class="input" name="u" placeholder="ws://192.168.x.x:81" maxlength="80" aria-label="ESP32 WebSocket address"><div class="row"><button class="btn small primary" type="submit">Connect</button><button class="btn small" type="button" data-rdis>Simulate</button></div><p class="fine" data-rmsg>Sends "angle,distance" or {"a":..,"d":..} per step. Browsers block ws:// from an https page, so live mode works when KSAN is opened over http or locally.</p></form></div></div>';
      if (!window.KSANRadar) { body.innerHTML = empty('Radar engine failed to load.'); return; }
      var scope = window.KSANRadar($('[data-cv]', body)), sock = null;
      (body._off = body._off || []).push(function () { scope.stop(); if (sock) try { sock.close(); } catch (x) {} });
      scope.onTick(function (a, e) {
        $('[data-ra]', body).textContent = Math.round(a) + '°';
        if (e) $('[data-rd]', body).textContent = Math.round(e.d) + ' cm';
      });
      $('[data-rr]', body).addEventListener('input', function () { scope.setRange(+this.value); $('[data-rro]', body).textContent = this.value; });
      $('[data-rs]', body).addEventListener('input', function () { scope.setSpeed(+this.value); $('[data-rso]', body).textContent = this.value; });
      function msg(t) { $('[data-rmsg]', body).textContent = t; }
      $('[data-rl]', body).addEventListener('submit', function (e) {
        e.preventDefault(); var u = clean(this.u.value, 80);
        if (!/^wss?:\/\/[\w.\-:]+(\/[\w.\-\/]*)?$/.test(u)) { msg('Use an address like ws://192.168.1.50:81'); return; }
        if (sock) try { sock.close(); } catch (x) {}
        try { sock = new WebSocket(u); } catch (x) { msg('Blocked by the browser: ' + (x.message || 'insecure address from a secure page') + '.'); return; }
        msg('Connecting…');
        sock.onopen = function () { msg('Live: receiving from ' + u); $('[data-rm]', body).textContent = 'live'; };
        sock.onerror = function () { msg('Could not reach ' + u + '.'); };
        sock.onclose = function () { if (!body.isConnected) return; $('[data-rm]', body).textContent = 'sim'; scope.reset(); };
        sock.onmessage = function (m) {
          var a, d, t = String(m.data).slice(0, 200);
          try { var j = JSON.parse(t); a = +j.a; d = +j.d; } catch (x) { var p = t.split(/[,\s]+/); a = +p[0]; d = +p[1]; }
          scope.feed(a, d);
        };
      });
      $('[data-rdis]', body).addEventListener('click', function () { if (sock) try { sock.close(); } catch (x) {} sock = null; scope.reset(); $('[data-rm]', body).textContent = 'sim'; msg('Simulating.'); });
    },
    onClose: function () {} });

  /* ---------- Bench (electronics calculators) ---------- */
  var BANDS = [['black', '#1b1b1b', 0, 1], ['brown', '#7a4a21', 1, 10], ['red', '#d23b2f', 2, 100], ['orange', '#ef7d22', 3, 1e3], ['yellow', '#f2cf1d', 4, 1e4], ['green', '#2f9e55', 5, 1e5], ['blue', '#2f6fed', 6, 1e6], ['violet', '#7a5cf0', 7, 1e7], ['grey', '#8a8a8a', 8, 1e8], ['white', '#f4f4f4', 9, 1e9], ['gold', '#c9a43a', -1, .1], ['silver', '#b9bcc2', -1, .01]];
  var TOL = [['brown', '±1%'], ['red', '±2%'], ['green', '±0.5%'], ['blue', '±0.25%'], ['violet', '±0.1%'], ['gold', '±5%'], ['silver', '±10%']];
  function ohms(v) { return v >= 1e6 ? +(v / 1e6).toFixed(2) + ' MΩ' : v >= 1e3 ? +(v / 1e3).toFixed(2) + ' kΩ' : +v.toFixed(2) + ' Ω'; }
  /* bench: superseded definition removed in v8 */

  /* ---------- Focus (work / break timer) ---------- */
  var Focus = { mode: 'focus', left: 25 * 60, running: false, t: null, done: +(store('ksan.focus') || 0) };
  app({ id: 'focus', title: 'Focus', file: 'focus.app', icon: 'focus', w: 360, dock: true, keys: 'pomodoro timer focus break study',
    render: function (body) {
      var C = 2 * Math.PI * 70;
      body.innerHTML = '<div class="fc"><div class="seg" role="radiogroup" aria-label="Mode">' + [['focus', 'Focus 25'], ['short', 'Break 5'], ['long', 'Break 15']].map(function (m) { return '<button type="button" role="radio" data-fm="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        '<svg viewBox="0 0 160 160" class="fc-ring" aria-hidden="true"><circle cx="80" cy="80" r="70"/><circle cx="80" cy="80" r="70" class="fg" data-fr stroke-dasharray="' + C + ' ' + C + '"/></svg><b class="fc-time" data-ft aria-live="off"></b>' +
        '<div class="controls"><button class="play" type="button" data-fp aria-label="Start"></button><button class="btn small" type="button" data-fx>Reset</button></div><p class="fine" data-fd></p></div>';
      var LEN = { focus: 1500, short: 300, long: 900 };
      function draw() {
        if (!body.isConnected) return;
        $('[data-ft]', body).textContent = pad(Math.floor(Focus.left / 60)) + ':' + pad(Focus.left % 60);
        $('[data-fr]', body).style.strokeDashoffset = (C * (1 - Focus.left / LEN[Focus.mode])).toFixed(1);
        var pp = $('[data-fp]', body); pp.innerHTML = icon(Focus.running ? 'pause' : 'play'); pp.setAttribute('aria-label', Focus.running ? 'Pause' : 'Start');
        $$('[data-fm]', body).forEach(function (b) { b.setAttribute('aria-checked', b.dataset.fm === Focus.mode ? 'true' : 'false'); });
        $('[data-fd]', body).textContent = Focus.done + ' focus session' + (Focus.done === 1 ? '' : 's') + ' completed in this browser';
      }
      function tickF() {
        Focus.left--;
        if (Focus.left <= 0) {
          clearInterval(Focus.t); Focus.running = false;
          if (Focus.mode === 'focus') { Focus.done++; store('ksan.focus', Focus.done); notify('Focus complete', 'Take a break.', 'focus'); Focus.mode = 'short'; }
          else { notify('Break over', 'Back to it.', 'focus'); Focus.mode = 'focus'; }
          Focus.left = LEN[Focus.mode];
        }
        draw(); emit('focus');
      }
      $('[data-fp]', body).addEventListener('click', function () {
        Focus.running = !Focus.running; clearInterval(Focus.t);
        if (Focus.running) Focus.t = setInterval(tickF, 1000);
        draw(); emit('focus');
      });
      $('[data-fx]', body).addEventListener('click', function () { clearInterval(Focus.t); Focus.running = false; Focus.left = LEN[Focus.mode]; draw(); emit('focus'); });
      $$('[data-fm]', body).forEach(function (b) { b.addEventListener('click', function () { clearInterval(Focus.t); Focus.running = false; Focus.mode = b.dataset.fm; Focus.left = LEN[Focus.mode]; draw(); emit('focus'); }); });
      draw(); lifetime(body, 'focus', draw);
    } });

  /* ---------- Sketch (canvas pad) ---------- */
  app({ id: 'sketch', title: 'Sketch', file: 'sketch.app', icon: 'sketch', w: 620, h: 480, dock: true, flush: true, keys: 'draw sketch canvas whiteboard diagram',
    render: function (body) {
      body.innerHTML = '<div class="sk"><div class="sk-bar"><div class="swatches" role="radiogroup" aria-label="Ink">' + ['ink', '#ff4f00', '#2f6fed', '#1f9d55', 'erase'].map(function (c, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" data-ink="' + c + '" aria-label="' + (c === 'ink' ? 'Default ink' : c === 'erase' ? 'Eraser' : c) + '" style="--sw:' + (c === 'ink' ? 'var(--text)' : c === 'erase' ? 'var(--surface)' : c) + '"></button>'; }).join('') + '</div>' +
        '<label class="sk-size"><span class="label">Size</span><input type="range" min="1" max="24" value="3" data-sz aria-label="Brush size"></label><span class="sk-sp"></span><button type="button" class="btn small" data-sku>Undo</button><button type="button" class="btn small" data-skc>Clear</button><button type="button" class="btn small" data-sks>Save PNG</button></div><canvas class="sk-cv" data-cv aria-label="Sketch canvas"></canvas></div>';
      var cv = $('[data-cv]', body), cx = cv.getContext('2d'), ink = 'ink', size = 3, drawing = false, hist = [];
      function fit() {
        var r = cv.getBoundingClientRect(); if (!r.width) return;
        var keep = cv.width ? cv.toDataURL() : store('ksan.sketch');
        var dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (keep) { var im = new Image(); im.onload = function () { cx.drawImage(im, 0, 0, r.width, r.height); }; im.src = keep; }
      }
      function color() { var st = getComputedStyle(cv); return ink === 'ink' ? st.getPropertyValue('--text') : ink === 'erase' ? null : ink; }
      cv.addEventListener('pointerdown', function (e) {
        drawing = true; cv.setPointerCapture(e.pointerId); hist.push(cv.toDataURL()); hist = hist.slice(-20);
        var r = cv.getBoundingClientRect(); cx.beginPath(); cx.moveTo(e.clientX - r.left, e.clientY - r.top);
        cx.globalCompositeOperation = ink === 'erase' ? 'destination-out' : 'source-over';
        cx.strokeStyle = color() || '#000'; cx.lineWidth = ink === 'erase' ? size * 4 : size; cx.lineCap = cx.lineJoin = 'round';
      });
      cv.addEventListener('pointermove', function (e) { if (!drawing) return; var r = cv.getBoundingClientRect(); cx.lineTo(e.clientX - r.left, e.clientY - r.top); cx.stroke(); });
      cv.addEventListener('pointerup', function () { drawing = false; try { store('ksan.sketch', cv.toDataURL('image/png')); } catch (x) {} });
      $$('[data-ink]', body).forEach(function (b) { b.addEventListener('click', function () { ink = b.dataset.ink; $$('[data-ink]', body).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); }); });
      $('[data-sz]', body).addEventListener('input', function () { size = +this.value; });
      $('[data-sku]', body).addEventListener('click', function () { var prev = hist.pop(); if (!prev) return; var r = cv.getBoundingClientRect(), im = new Image(); im.onload = function () { cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, r.width, r.height); cx.drawImage(im, 0, 0, r.width, r.height); store('ksan.sketch', cv.toDataURL()); }; im.src = prev; });
      $('[data-skc]', body).addEventListener('click', function () { hist.push(cv.toDataURL()); var r = cv.getBoundingClientRect(); cx.clearRect(0, 0, r.width, r.height); store('ksan.sketch', null); });
      $('[data-sks]', body).addEventListener('click', function () { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'ksan-sketch.png'; document.body.appendChild(a); a.click(); a.remove(); });
      setTimeout(fit, 30);
      if (window.ResizeObserver) { var t0; new ResizeObserver(function () { clearTimeout(t0); t0 = setTimeout(fit, 120); }).observe(cv); }
    } });

  /* ---------- Garage (status board from garage-data.js) ---------- */
  /* garage: superseded definition removed in v8 */
