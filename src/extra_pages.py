# executed from build.py: guest.html (lite dashboard), admin.html (local console),
# then a pass over every page that adds guest-aware guards and the skin loader.
import re, glob, os

# ------------------------------------------------------------------ admin.html
admin_body = '''
<section class="ad" data-admin>
  <header class="ad-head">
    <div><p class="ad-k">local admin console</p><h1>Control room</h1></div>
    <p class="ad-warn"><b>Runs in this browser only.</b> There's no server: this page reads and writes this device's storage. The sign-in that gets you here is client-side, so treat it as a door, not a lock. Never paste passwords or API keys into anything here.</p>
  </header>
  <div class="ad-grid" data-ad-stats></div>
  <nav class="ad-tabs" role="tablist">
    <button type="button" role="tab" data-at="data" aria-selected="true">Data</button>
    <button type="button" role="tab" data-at="backup" aria-selected="false">Backup</button>
    <button type="button" role="tab" data-at="publish" aria-selected="false">Publish</button>
    <button type="button" role="tab" data-at="system" aria-selected="false">System</button>
  </nav>
  <div data-ad-pane></div>
</section>
'''
open('admin.html', 'w').write(page('ksan · admin', '', 'ws/admin', admin_body, css=('admin.css',), scripts=('admin.js',), main_class='pg ad-main',
     status='<span class="tray-status"><span class="dot"></span>local</span>'))

# ------------------------------------------------------------------ shop.html
shop_body = """
    <header class="pg-head sh-head">
      <span class="pg-k">life · shopping list</span>
      <h1>Shopping list</h1>
      <p>Everything you mean to buy, sorted by how much you need it. Press <kbd>N</kbd> to add.</p>
      <div class="sh-actions"><button type="button" class="btn primary" data-add>+ Add item</button><button type="button" class="btn" data-export>Export</button><label class="btn">Import<input type="file" accept=".json,application/json" data-import hidden></label></div>
    </header>
    <section class="sh" data-shop>
      <div class="sh-sum" data-sum></div>
      <div class="sh-cats" data-cats role="toolbar" aria-label="Category"></div>
      <div class="sh-form" data-form hidden></div>
      <div class="sh-list" data-list></div>
    </section>
"""
open('shop.html', 'w').write(page('shopping list — ksan', 'Shopping list', 'ws/08', shop_body, css=('shop.css',), scripts=('shop.js',), main_class='pg sh-main'))

# ------------------------------------------------------------------ gaming.html
gaming_body = """
    <section class="gz" data-gaming>
      <nav class="gz-n" data-gn aria-label="Blades"></nav>
      <div data-blades></div>
      <canvas class="gz-av" data-av aria-label="Your avatar. Drag to turn it."></canvas>
      <div class="gz-f"><button type="button" data-snd aria-pressed="false">Sound off</button><span>Arrows move, Enter plays, Q and E change blade</span><b data-gt></b></div>
      <div class="gm-run" data-run hidden><header><b data-rn></b><button type="button" class="btn small" data-rx>Close</button></header><iframe title="Emulator" data-rf sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-downloads" allow="gamepad; fullscreen; autoplay"></iframe></div>
    </section>
"""
open('gaming.html', 'w').write(page('gaming — ksan', 'Gaming', 'ws/09', gaming_body, css=('gaming.css',), scripts=('ksan-config.js', 'emulators.js', 'avatar.js', 'gaming.js', 'osrs.js'), main_class='pg gm-main'))

# ------------------------------------------------------------------ guards: signed out goes to the sign-in page; ?embed=1 = shown inside a KSAN OS window
OLD = "if(sessionStorage.getItem('archive-auth')!=='1')location.replace('index.html');"
for f in sorted(glob.glob('*.html')):
    s = open(f).read()
    if OLD in s and "dataset.embed" not in s:
        open(f, 'w').write(s.replace(OLD, OLD + "if(/[?&]embed=1/.test(location.search))document.documentElement.dataset.embed='1';", 1))

# ------------------------------------------------------------------ v6 editorial layer
# Content pages share one header, one container, one footer (prev / next + site map).
# Apps (KSAN OS, KLinux, Lounge, Chess) keep their own chrome.
import re as _re
HEADS = {}
ED_PAGES = ['home.html', 'projects.html', 'journal.html', 'garage.html', 'academics.html', 'shop.html', 'gaming.html', 'admin.html', 'guest.html', 'tv.html', 'majin.html'] + sorted(glob.glob('project-*.html'))
for f in ED_PAGES:
    if not os.path.exists(f): continue
    s = open(f).read()
    if '<body class="ed' in s: continue
    s = s.replace('<body>', '<body class="ed">', 1) if '<body>' in s else _re.sub(r'<body class="', '<body class="ed ', s, count=1)
    if f in HEADS:
        g, t, l = HEADS[f]
        s = s.replace(f'<h1 class="sr-only">{t}</h1>', '', 1)
        s = s.replace('<main id="main" class="desktop no-icons">', f'<main id="main" class="desktop no-icons">\n    <header class="pg-head ed-head"><span class="pg-k">{g.lower()} · {t.lower()}</span><h1>{t}</h1><p>{l}</p></header>', 1)
    if f.startswith('project-'):
        s = s.replace('<main id="main" class="desktop no-icons">', '<main id="main" class="desktop no-icons">\n    <nav class="ed-crumb" aria-label="Breadcrumb"><a href="projects.html">Projects</a><span>/</span><span aria-current="page">' + _re.search(r'<h1>(.*?)</h1>', s).group(1) + '</span></nav>', 1)
    open(f, 'w').write(s)
