#!/usr/bin/env python3
"""KSAN tool. Needs Python 3 and nothing else.

  python ksan.py serve          open the site on this computer (http://localhost:8000)
  python ksan.py check          look for missing files and dead links in this folder
  python ksan.py check URL      compare a live site with this folder, e.g. https://example.com
  python ksan.py build          rebuild the pages from src/ after changing them
"""
import functools, http.server, json, os, re, subprocess, sys, threading, urllib.request, webbrowser
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))

def serve(port=8000):
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    with http.server.ThreadingHTTPServer(('127.0.0.1', port), h) as s:
        threading.Timer(.6, webbrowser.open, [f'http://localhost:{port}/']).start()
        print(f'KSAN is at http://localhost:{port}/   Press Ctrl+C to stop.')
        try: s.serve_forever()
        except KeyboardInterrupt: print()

def wanted(): return json.load(open(os.path.join(HERE, 'files.json')))

def check_folder():
    bad = [f for f in wanted() if not os.path.exists(os.path.join(HERE, f))]
    for p in sorted(f for f in os.listdir(HERE) if f.endswith('.html')):
        text = open(os.path.join(HERE, p), encoding='utf-8').read(); ids = set(re.findall(r'\bid="([^"]+)"', text))
        for link in re.findall(r'(?:href|src)="([^"]+)"', text):
            if re.match(r'https?:|mailto:|tel:|data:|//|javascript', link) or "'" in link: continue
            path, _, frag = link.partition('#'); path = path.split('?')[0]
            if path and not os.path.exists(os.path.join(HERE, path)): bad.append(f'{p} links to {path}')
            elif not path and frag and frag not in ids: bad.append(f'{p} links to #{frag}, which is not on the page')
    return bad

def check_live(url):
    url = url.rstrip('/') + '/'
    def ask(f):
        try:
            with urllib.request.urlopen(urllib.request.Request(url + f, method='HEAD', headers={'User-Agent': 'ksan-check'}), timeout=20) as r: return None if r.status == 200 else f
        except Exception: return f
    with ThreadPoolExecutor(12) as x: return [f for f in x.map(ask, wanted()) if f]

def main(a):
    if not a or a[0] not in ('serve', 'check', 'build'): print(__doc__); return 1
    if a[0] == 'serve': serve(int(a[1]) if len(a) > 1 else 8000); return 0
    if a[0] == 'build': return subprocess.call(['sh', os.path.join(HERE, 'src', 'build_all.sh'), HERE])
    bad = check_live(a[1]) if len(a) > 1 else check_folder()
    for b in bad: print('  missing:', b)
    print(f'{len(bad)} problem(s).' if bad else 'Everything is here.'); return bool(bad)

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
