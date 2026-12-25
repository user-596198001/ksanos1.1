"""KSAN page generator. Writes the static HTML pages into /home/claude/ksan.
Shared chrome (head, top bar, taskbar) lives here so every page stays identical."""
import os, html
OUT = '/home/claude/ksan-gh'
os.chdir(OUT)

THEME_BTN = '''<button class="icon-btn" type="button" data-theme-toggle aria-label="Toggle light or dark theme" title="Theme">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>
      </button>'''
SIGNOUT = '''<button class="icon-btn" type="button" data-signout aria-label="Sign out" title="Sign out">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/></svg>
      </button>'''
SEARCH_BTN = '''<button class="search-btn" type="button" data-goto aria-label="Go to… (Ctrl K)" title="Go to (Ctrl K)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><span>Go to…</span><kbd>Ctrl K</kbd>
      </button>
      '''
CTRL = '<span class="win-ctrl"><button data-min aria-label="Minimize"></button><button data-max aria-label="Maximize"></button><button data-close aria-label="Close"></button></span>'

# Six tabs. Career and Gaming hold the pages that belong to them.
NAV = [('home.html', 'Home'), ('academics.html', 'Career'), ('garage.html', 'Garage'), ('journal.html', 'Journal'), ('gaming.html', 'Gaming'), ('app.html#tools', 'Tools')]
CAREER = [('academics.html', 'Academics'), ('app.html#career', 'Licence'), ('app.html#resume', 'Resume'), ('projects.html', 'Projects')]
CUR_ALIAS = {'Academics': 'Career', 'Projects': 'Career', 'OS': '', 'Shopping list': 'Tools', 'Admin': 'Tools', 'Lounge': 'Gaming', 'KSAN TV': 'Tools'}

def nav_html(current):
    cur = CUR_ALIAS.get(current, current)
    return ''.join(f'\n      <a class="nav-a" href="{h}"' + (' aria-current="page"' if n == cur else '') + f'>{n}</a>' for h, n in NAV)
def sub_html(current):
    if CUR_ALIAS.get(current) != 'Career': return ''
    return '\n  <nav class="subnav" aria-label="Career">' + ''.join(f'<a href="{h}"' + (' aria-current="page"' if n == current else '') + f'>{n}</a>' for h, n in CAREER) + '</nav>\n'

DESC = 'KSAN: a personal operating system for notes, builds and machines.'

def page(title, current, ws, body, gated=True, status=None, css=(), scripts=(), tray_extra='', desc=DESC, main_class='desktop no-icons'):
    guard = "if(sessionStorage.getItem('archive-auth')!=='1')location.replace('index.html');" if gated else ""
    navblock = f'\n    <nav class="nav" aria-label="Main">{nav_html(current)}\n    </nav>' if gated else ''
    if status is None:
        status = '<span class="tray-status"><span class="dot"></span>nominal</span>'
    extra_css = ''.join(f'\n  <link rel="stylesheet" href="{c}">' for c in css)
    extra_js = ''.join(f'\n  <script src="{s}" defer></script>' for s in scripts)
    main_open = f'<main id="main" class="{main_class}">' if main_class else ''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0f1012">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <title>{title}</title>
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <meta name="apple-mobile-web-app-title" content="KSAN">
  <script>try{{{guard}var d=document.documentElement,L=localStorage,t=L.getItem('archive-theme'),s=JSON.parse(localStorage.getItem('ksan.settings')||'{{}}');if(L.getItem('ksan.v9')!=='2'){{L.setItem('archive-theme',t='dark');L.setItem('ksan.v9','2')}}d.dataset.theme=t==='light'?t:'dark';if(s.accent&&(s.v9||s.accent!=='orange'))d.dataset.accent=s.accent;if(s.v9&&s.wallpaper&&s.wallpaper!=='auto')d.dataset.wall=s.wallpaper;if(s.motion==='reduce')d.dataset.motion='reduce'}}catch(e){{}}</script>
  <link rel="preload" href="fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="style.css">{extra_css}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <!-- ================= TOP BAR ================= -->
  <header class="topbar">
    <a class="brand" href="{'home.html' if gated else 'index.html'}" aria-label="KSAN home"><span class="brand-mark" aria-hidden="true"></span><span class="brand-text">ksan</span></a>{navblock}
    <div class="tray">
      {status}{tray_extra}
      <span data-clock></span>
      {SEARCH_BTN if gated else ''}{THEME_BTN}{(chr(10) + '      ' + SIGNOUT) if gated else ''}
    </div>
  </header>
{sub_html(current) if gated else ''}
  {main_open}{body}{'</main>' if main_class else ''}

  <!-- ================= TASKBAR ================= -->
  <footer class="taskbar">
    <span class="taskbar-label">{ws}</span>
    <div class="tasks" data-tasks></div>
    <span class="taskbar-right" data-uptime>session 00:00:00</span>
  </footer>

  <script src="store.js"></script>
  <script src="script.js"></script>{extra_js}
</body>
</html>
'''

def win(title, body, cls='span-12', meta='', wid=''):
    m = f'\n          <span class="win-meta">{meta}</span>' if meta else ''
    i = f' id="{wid}"' if wid else ''
    return f'''
      <section class="win {cls}"{i}>
        <div class="win-bar">
          <span class="win-title">{title}</span>{m}
          {CTRL}
        </div>{body}
      </section>'''

# ============================================================ sign-in (entrance)
signin = '''
  <main id="main" class="bios"><form class="ent-card" data-signin autocomplete="off" novalidate>
    <h1>KSAN 13.0</h1>
    <label>login: <input name="username" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64" required></label>
    <label>password: <input name="password" type="password" autocomplete="off" maxlength="128" required></label>
    <p class="signin-msg" data-msg aria-live="polite"></p><button type="submit" class="sr-only">Sign in</button>
  </form></main>
  <canvas class="line" data-line aria-hidden="true"></canvas><div class="open" aria-hidden="true"></div>
  <p class="emp"><a href="portfolio.html">employers: portfolio</a></p>
'''
open('index.html', 'w').write(page('KSAN', '', '', signin, gated=False, status='', main_class='', css=('entrance.css',), scripts=('entrance.js',)))

chk = '''
  <main id="main" class="pg" style="max-width:760px;margin:0 auto;padding:40px 22px"><h1 style="margin:0 0 10px">Upload check</h1><p data-sum aria-live="polite">Starting</p><div data-out></div><p><a href="index.html">Sign in</a></p></main>
'''
open('check.html', 'w').write(page('Upload check', '', '', chk, gated=False, status='', main_class='', scripts=('check.js',)))

home = '''
    <section class="xm" data-home aria-label="Home">
      <canvas class="xm-gl" data-scene aria-hidden="true"></canvas>
      <div class="xm-clock"><b data-t></b><span data-d></span><span data-z></span></div>
      <div class="xm-x"><div class="xm-cats" role="tablist" aria-label="Sections" data-cats></div><div class="xm-lists" data-lists></div></div>
      <p class="xm-find" data-find aria-live="polite"></p><dl class="xm-hud" data-hud></dl>
      <div class="xm-box" data-box role="dialog" aria-label="Panel" hidden></div>
    </section>
'''
open('home.html', 'w').write(page('KSAN', 'Home', 'ksan / home', home, css=('home.css',), scripts=('ksan-config.js', 'garage-data.js', 'os-data.js', 'journal-data.js', 'car-sketch.js', 'home-gl.js', 'home.js'), main_class='pg'))

# ============================================================ projects data (pages)
PROJECTS = []
# ============================================================ desktop
ICON = {
 'journal': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12.5 8H16M12.5 12H16"/>',
 'projects': '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12 4 7.5"/>',
 'garage': '<path d="M3 16v-3.5L5.5 8h11l3.5 4.5V16z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
 'os': '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
 'readme': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 10 3 2-3 2M12 15h5"/>',
 'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
}
def dicon(href, key, label, accent=False):
    return f'''
      <a class="d-icon" href="{href}">
        <span class="d-tile{' accent' if accent else ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">{ICON[key]}</svg></span>{label}
      </a>'''

# ============================================================ journal
journal = '''
    <section class="jb" data-journal aria-label="Journal">
      <div class="jb-s"><div class="jb-b" data-bookx>
        <div class="jb-back l"></div><div class="jb-back"></div>
        <div class="jb-p l" data-left></div><div class="jb-p r" data-right aria-live="polite"></div>
        <div class="jb-ms" data-measure aria-hidden="true"></div>
        <div class="jb-leaf" data-leaf hidden aria-hidden="true"><div class="f"></div><div class="b"></div></div>
        <div class="jb-cover"><i></i><div><h1>Journal</h1>
          <form class="jb-lk" data-lockf autocomplete="off" novalidate><label>Name<input name="u" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64"></label><label>Key<input name="p" type="password" autocomplete="off" maxlength="128"></label><button>Open</button><p data-lm aria-live="polite"></p></form></div></div>
      </div></div>
      <div class="jb-toc" data-toc hidden></div>
      <div class="jb-tools"><button type="button" data-prev aria-label="Previous page">Back</button><button type="button" class="go" data-bw>Write</button><button type="button" class="go" data-bs hidden>Save</button><button type="button" data-bx hidden>Cancel</button><button type="button" data-bc aria-expanded="false">Contents</button><button type="button" data-bed>Edit</button><button type="button" data-bdel>Tear out</button><button type="button" data-bcopy>Save a copy</button><button type="button" data-block>Lock</button><button type="button" data-next aria-label="Next page">Turn</button><span data-jm role="status"></span></div>
    </section>
'''
open('journal.html', 'w').write(page('journal — ksan', 'Journal', 'ws/02', journal, css=('journal.css',), scripts=('journal-data.js', 'journal.js'), main_class='pg jn-main'))

# ============================================================ projects index
projects = '''
    <section class="pj"><h1>Projects</h1>
      <a class="pj-c" href="majin.html"><div class="pj-a"><canvas data-pj="jet" width="900" height="520" aria-hidden="true"></canvas></div><div class="pj-t"><p class="pj-w">1st place, December 2026</p><h2>M.A.J.I.N CB</h2><p>Landing gear control and warning system in a 3D-printed F-22. Three ESP32 boards, three servos, a touch screen and a camera, with lamps that only go green when the gear is really down.</p><p class="pj-g">Virtual bench, Boolean logic, sketches, 3D model, technical document, firmware</p></div></a>
      <a class="pj-c r" href="project-esp32-radar.html"><div class="pj-a"><canvas data-pj="radar" width="900" height="520" aria-hidden="true"></canvas></div><div class="pj-t"><p class="pj-w">Complete, December 2026</p><h2>ESP32 sweeping radar</h2><p>An ultrasonic sensor on a servo that beeps faster as something gets closer, and hosts its own Wi-Fi radar screen for any phone nearby.</p><p class="pj-g">Virtual bench, live dashboard, wiring, logic, technical document, 3D parts, firmware</p></div></a>
      <a class="pj-c" href="project-wiring-harness.html"><div class="pj-a"><img src="portfolio-harness.webp" width="1620" height="1012" alt="" loading="lazy"></div><div class="pj-t"><p class="pj-w">Complete, 2026</p><h2>Aircraft wiring harness</h2><p>Built by hand from a wiring diagram: every crimp, solder joint, shield and lacing tie.</p><p class="pj-g">Find-the-fault bench, the work step by step, ground stud</p></div></a>
      <a class="pj-c r" href="project-headset-tester.html"><div class="pj-a"><img src="portfolio-tester.webp" width="1620" height="1012" alt="" loading="lazy"></div><div class="pj-t"><p class="pj-w">Complete, 2026</p><h2>Aircraft headset tester</h2><p>A bench box that tells you whether the fault is in the headset or the aircraft. Soldered and wired by hand.</p><p class="pj-g">All 14 connections, headset checks</p></div></a>
      <a class="pj-e" href="portfolio.html">See the employer portfolio</a>
    </section>
'''
open('projects.html', 'w').write(page('projects — ksan', 'Projects', 'ws/03', projects, css=('projects.css',), scripts=('projects.js',), main_class='pg'))

exec(open('/home/claude/ksan-src/majin_page.py').read())
exec(open('/home/claude/ksan-src/radar_page.py').read())
exec(open('/home/claude/ksan-src/work_pages.py').read())
exec(open('/home/claude/ksan-src/portfolio_page.py').read())

# ============================================================ 404
nf = '''
  <main id="main" class="dialog-wrap">
    <section class="win dialog" role="alertdialog" aria-labelledby="err-title" aria-describedby="err-desc">
      <div class="win-bar">
        <span class="win-title">system — error</span>
        <span class="win-ctrl"></span>
      </div>
      <div class="win-body">
        <svg class="warn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4.5M12 17v.5"/></svg>
        <div>
          <h1 id="err-title">File not found in archive</h1>
          <p id="err-desc">The page you asked for was moved, deleted, or never existed.</p>
          <p class="code">ERR_404 · FILE_NOT_FOUND</p>
        </div>
      </div>
      <div class="actions">
        <a class="btn" href="journal.html">Open journal</a>
        <a class="btn primary" href="home.html">Go to Home</a>
      </div>
    </section>
  </main>
'''
open('not_found.html', 'w').write(page('404 — ksan', '', 'ws/00', nf, gated=False, main_class='',
     status='<span class="tray-status"><span class="dot" style="background:var(--accent)"></span>fault</span>'))

# ============================================================ garage shell
exec(open('/home/claude/ksan-src/garage_page.py').read())
# ============================================================ OS shell
exec(open('/home/claude/ksan-src/os_page.py').read())
exec(open('/home/claude/ksan-src/school_pages.py').read())
exec(open('/home/claude/ksan-src/extra_pages.py').read())
print('built')

# designed dark: these pages stay on Night whatever the desktop is set to
for fn in ('index.html', 'majin.html', 'garage.html'):
    if os.path.exists(fn):
        s = open(fn).read(); a = "d.dataset.theme=t==='light'?t:'dark';"
        assert a in s or "d.dataset.lock" in s, fn
        open(fn, 'w').write(s.replace(a, "d.dataset.theme='dark';d.dataset.lock='1';"))
