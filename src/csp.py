"""Add a Content-Security-Policy to every page. Run after build.py, before make_sw.py:  python3 csp.py <site folder>
Inline scripts are allowed by SHA-256 hash, so an injected one can't run. Inline STYLES are allowed
('unsafe-inline'): the interface sets thousands of them, and a style can't run code. A meta tag can't
set frame-ancestors; that needs a real HTTP header, which GitHub Pages doesn't offer."""
import base64, glob, hashlib, os, re, sys
os.chdir(sys.argv[1])
def h(t): return "'sha256-" + base64.b64encode(hashlib.sha256(t.encode()).digest()).decode() + "'"
SCRIPT = re.compile(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', re.S)
PY = 'https://cdn.jsdelivr.net/pyodide/'
def policy(name, inline):
    script, connect, frame = ["'self'"] + inline, ["'self'", 'data:', 'blob:'], ["'self'", 'blob:']
    worker = ["'self'", 'blob:']
    if name in ('os.html', 'app.html', 'chess.html'):
        script.append("'wasm-unsafe-eval'"); connect.append('https://api.anthropic.com')          # Stockfish; optional chess coach
    if name in ('os.html', 'app.html'):
        connect += ['https://api.open-meteo.com', 'https://geocoding-api.open-meteo.com']; frame.append('https://www.youtube-nocookie.com')
        connect += ['ws:', 'wss:']          # ESP32 radar live link: the address is typed in, so it can't be listed ahead of time
    if name == 'app.html':          # flight deck: airport reports, and the live traffic map in a frame
        connect.append('https://metar.vatsim.net'); frame += ['https://globe.adsb.fi', 'https://globe.airplanes.live']
    if name == 'gaming.html': connect.append('https://api.wiseoldman.net')          # RuneScape tracker
    if name == 'tv.html': frame.append('https://www.youtube-nocookie.com')
    if name == 'klinux.html':
        script += ["'wasm-unsafe-eval'", PY]; connect.append(PY); frame.append('https:')            # Pyodide; the Web app opens any https site in a frame
    return '; '.join(["default-src 'none'", 'script-src ' + ' '.join(script), "style-src 'self' 'unsafe-inline'",
        "font-src 'self'" + (' data:' if name.startswith(('portfolio', 'work-')) else ''), "img-src 'self' data: blob: https://i.ytimg.com", "media-src 'self' data: blob:",
        'connect-src ' + ' '.join(connect), 'frame-src ' + ' '.join(frame), 'worker-src ' + ' '.join(worker), "manifest-src 'self'", "base-uri 'none'", "form-action 'self'", "object-src 'self' blob:"])
extra = {}
if os.path.exists('majin/dashboard.html'):      # shown through srcdoc inside majin.html, which inherits majin's policy
    extra['majin.html'] = extra['work-majin.html'] = [h(x) for x in SCRIPT.findall(open('majin/dashboard.html').read())]
if os.path.exists('radar/dashboard.html'): extra['project-esp32-radar.html'] = extra['work-radar.html'] = [h(x) for x in SCRIPT.findall(open('radar/dashboard.html').read())]
n = 0
for f in sorted(glob.glob('*.html') + ['apps/casino/index.html']):
    s = open(f).read(); s = re.sub(r'\n?\s*<meta http-equiv="Content-Security-Policy"[^>]*>', '', s)
    p = policy(os.path.basename(f) if '/' not in f else f, [h(x) for x in SCRIPT.findall(s)] + extra.get(f, []))
    s = re.sub(r'(<meta charset="UTF-8">)', lambda m: m.group(1) + '\n  <meta http-equiv="Content-Security-Policy" content="' + p + '">', s, count=1)
    assert 'Content-Security-Policy' in s, f
    open(f, 'w').write(s); n += 1
print('csp', n, 'pages')
