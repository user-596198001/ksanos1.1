"""Give every page's scripts and styles a version (?v=...), so a browser can't mix old and new files, and write files.json for check.html."""
import glob, hashlib, json, os, re, sys
os.chdir(sys.argv[1])
def v(f): return hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
for p in glob.glob('*.html'):
    s = open(p).read(); s = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={v(m[2])}"' if os.path.exists(m[2]) else m[0], s); open(p, 'w').write(s)
L = []
for r, d, f in os.walk('.'):
    d[:] = [x for x in d if x not in ('node_modules', 'dist', 'src', 'src-tauri', '.github', '.git', 'docs', '__pycache__')]
    L += [os.path.normpath(os.path.join(r, n)).replace(os.sep, '/') for n in f if not n.startswith('.') and not n.endswith(('.md', '.txt', '.zip', '.bat', '.py')) and n not in ('files.json', 'package.json', 'package-lock.json', 'not_found.html')]
json.dump(sorted(L), open('files.json', 'w'), indent=0); print('stamped,', len(L), 'files listed')
