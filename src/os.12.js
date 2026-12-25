
  /* =====================================================================
     KSAN 7 · RocketDock behaviour: icons grow toward the cursor (cosine
     falloff), bounce on launch, running apps that aren't pinned appear
     after a divider with an amber light.
     ===================================================================== */
  (function rocketDock() {
    var dock = $('[data-dock]'); if (!dock) return;
    /* Positions are measured once when the pointer arrives; after that every frame only writes transforms,
       so nothing on the page is laid out again. Icons under the pointer stay under the pointer. */
    var raf = 0, mx = null, geo = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function measure() {
      geo = $$('.dock-item:not(.launch)', dock).filter(function (b) { return b.offsetWidth; }).map(function (b) { var r = b.getBoundingClientRect(); return { b: b, l: r.left, w: r.width, c: r.left + r.width / 2 }; });
    }
    function apply() {
      raf = 0; if (!geo) return;
      if (mx == null) { geo.forEach(function (g) { g.b.style.transform = ''; }); geo = null; dock.classList.remove('mag'); return; }
      var float = os.dataset.shell === 'dock', MAX = float ? 1.62 : 1.34, R = float ? 150 : 104, acc = 0, at = 0;
      geo.forEach(function (g) { var d = Math.abs(mx - g.c); g.s = d > R ? 1 : 1 + (MAX - 1) * (Math.cos(d / R * Math.PI) + 1) / 2; g.g = g.w * (g.s - 1); g.x = acc + g.g / 2; at += g.g * clamp((mx - g.l) / g.w, 0, 1); acc += g.g; });
      geo.forEach(function (g) { g.b.style.transform = 'translate3d(' + (g.x - at).toFixed(1) + 'px,0,0) scale(' + g.s.toFixed(3) + ')'; });
    }
    function sideways() { return os.dataset.shell === 'dock' && os.dataset.dockpos === 'left'; }
    dock.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || still || S.motion === 'reduce' || sideways()) return; if (!geo) { measure(); dock.classList.add('mag'); } mx = e.clientX; if (!raf) raf = requestAnimationFrame(apply); });
    dock.addEventListener('pointerleave', function () { mx = null; if (!raf) raf = requestAnimationFrame(apply); });
    window.addEventListener('resize', function () { geo = null; });
    dock.addEventListener('click', function (e) { var b = e.target.closest('.dock-item'); if (!b || still || W[b.dataset.open]) return; b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); setTimeout(function () { b.classList.remove('bounce'); }, 750); });

    function running() {
      geo = null;
      $$('[data-run]', dock).forEach(function (n) { n.remove(); });
      if (os.dataset.shell !== 'dock') return;   /* on the taskbar, open windows have their own buttons */
      var pinned = $$('[data-open]', dock).map(function (b) { return b.dataset.open; });
      var extra = Object.keys(W).filter(function (k) { return APPS[k] && pinned.indexOf(k) < 0; });
      if (!extra.length) return;
      var sep = document.createElement('span'); sep.className = 'dock-sep'; sep.setAttribute('data-run', ''); sep.setAttribute('aria-hidden', 'true'); dock.appendChild(sep);
      extra.forEach(function (k) {
        var b = document.createElement('button'); b.className = 'dock-item is-open'; b.type = 'button'; b.setAttribute('data-run', ''); b.dataset.open = k; b.setAttribute('aria-label', APPS[k].title);
        b.innerHTML = '<span class="tip">' + esc(APPS[k].title) + '</span>' + icon(APPS[k].icon);
        b.addEventListener('click', function () { openApp(k); }); dock.appendChild(b);
      });
    }
    var draw = K.drawDock; K.drawDock = function () { draw(); running(); };
    on('windows', running);
    running();
  })();

  /* KSAN 7: a calm desktop. The big clock already tells the time, so the widget rail starts with
     Agenda, Tasks and Countdown (turn the rest back on in Settings → Widgets). Once only. */
  if (!store('ksan.v7.widgets')) {
    var keep = ['agenda', 'tasks', 'countdown'];
    store('ksan.widgets', Object.keys(WIDGETS).sort(function (a, b) { var i = keep.indexOf(a), j = keep.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }).map(function (id) { return { id: id, on: keep.indexOf(id) > -1 }; }));
    store('ksan.v7.widgets', 1); drawWidgets();
  }
