"""KSAN 13: portfolio, project pages, resume, sign-in line, Home search, upload check, ksan.py. Run from the built site on :8765."""
import asyncio, json, os, re, subprocess, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; R = []; ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if not os.path.exists(ROOT + '/portfolio.html'): ROOT = '/home/claude/ksan-gh'
def ok(n, c, i=''): R.append(bool(c)); print(('ok   ' if c else 'FAIL ') + n, '' if c else str(i)[:500])
PUB = ['portfolio.html', 'portfolio-resume.html', 'work-majin.html', 'work-radar.html', 'work-harness.html', 'work-headset.html']
FL = "document.documentElement.style.scrollBehavior='auto';scrollTo(0,(document.querySelector('.flight').offsetHeight-innerHeight)*%s)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def ctx(auth=False, **k):
            k.setdefault('viewport', {'width': 1440, 'height': 900}); c = await b.new_context(service_workers='block', **k); E = []; H = []
            c.on('request', lambda r: H.append(r.url) if not r.url.startswith((U, 'blob:', 'data:', 'about:')) else None); c.on('response', lambda r: E.append(f'{r.status} {r.url}') if r.status >= 400 else None)
            if auth: await c.add_init_script("sessionStorage.setItem('archive-auth','1')")
            pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)[:200]) if 'Transition was' not in str(e) else None); pg.on('console', lambda m: E.append(m.text[:200]) if m.type == 'error' else None); return c, pg, E, H
        c, pg, E, H = await ctx(); W = pg.wait_for_timeout; J = pg.evaluate
        await pg.goto(U + 'index.html'); await pg.click('.emp a'); await W(1200); ok('sign-in leads to the portfolio without signing in', pg.url.endswith('/portfolio.html'))
        ok('phone and email at the top, as links', await J("[...document.querySelectorAll('.bar .reach a')].map(a=>a.getAttribute('href')).join()") == 'tel:+14031234567,mailto:ks@596198001.xyz')
        ok('the typeface loads from the stylesheet', await J("document.fonts.check('500 40px Wide')&&[...document.fonts].filter(f=>f.status==='loaded').length") >= 2)
        ok('all 64 opening frames arrive', await J('__pf.frames()') == 64, await J('__pf.frames()'))
        for f, i in ((0, 0), (.34, 1), (1, 2)):
            await J(FL % f); await W(1900); s = await J("[...document.querySelectorAll('[data-beat]')].map(b=>+b.style.getPropertyValue('--o'))"); ok(f'at {int(f*100)}% of the opening only line {i+1} shows', s[i] > .95 and sum(s) - s[i] < .05, s)
        async def px(): return await J("(()=>{const c=document.querySelector('[data-cv]'),d=c.getContext('2d').getImageData(c.width*.5|0,c.height*.35|0,1,1).data;return [...d].slice(0,3)})()")
        a = await px(); await J(FL % 0); await W(2200); d = await px(); ok('scrolling back plays it backwards, from green structure to cabin', a[1] > a[2] * 1.5 and abs(d[0] - d[2]) < 70 and a != d, (a, d))
        for k in ('profile', 'projects', 'capabilities', 'training', 'experience'):
            await pg.click(f'#nav a[href="#{k}"]'); await W(1500); t = await J(f"document.getElementById('{k}').getBoundingClientRect().top"); cur = await J("(document.querySelector('.bar nav [aria-current]')||{}).hash"); ok(f'{k} link scrolls there and is marked', abs(t) < 100 and cur == '#' + k, (t, cur))
        for i, k in enumerate(('majin', 'radar', 'harness', 'headset')):
            await J(f"document.documentElement.style.scrollBehavior='auto';document.getElementById('{k}').scrollIntoView()"); await W(1100); f = await J("[__pf.act(),document.querySelector('.pin .on').dataset.f,document.querySelector('.pin .on img').naturalWidth]"); ok(f'{k}: the pinned picture follows', f[0] == i and f[1] == str(i) and f[2] > 1000, f)
        for o, n in (('#grades', 'training'), ('#skills', 'capabilities'), ('#resume', 'experience')):
            await pg.goto('about:blank'); await pg.goto(U + 'portfolio.html' + o); await W(500); ok(f'old link {o} still lands', pg.url.endswith('#' + n), pg.url)
        await c.grant_permissions(['clipboard-read', 'clipboard-write']); await pg.click('[data-copy^="+1"]'); ok('copy button copies the number', await J('navigator.clipboard.readText()') == '+1 403 1234567'); await pg.click('[data-card]'); ok('the card turns over', await pg.get_attribute('[data-card]', 'aria-pressed') == 'true')
        src = open(ROOT + '/src/academics.js').read(); cr = {a: float(x) for a, x in re.findall(r"'([A-Z]{4} \d{3})': \['[^']+', ([\d.]+)\]", src)}; f = {a: float(x) for a, x in re.findall(r"'([A-Z]{4} \d{3})': '([\d.]+)'", src)}
        sh = await J("[...document.querySelectorAll('[data-set=kind] li')].map(l=>[l.querySelector('small').textContent,+l.querySelector(':scope>b').textContent])"); ok('all 18 grades match the record', len(sh) == 18 and all(abs(f[a] - v) < .06 for a, v in sh), sh)
        av = lambda L: round(sum(f[x] * cr[x] for x in L) / sum(cr[x] for x in L)); g = await J("[...document.querySelectorAll('[data-set] section')].map(s=>[parseInt(s.querySelector('h3 span').textContent),[...s.querySelectorAll('small')].map(x=>x.textContent)])"); ok('every average is right', all(a == av(L) for a, L in g), g)
        await pg.click('[data-by=term]'); ok('grouping by term switches', await pg.locator('[data-set=term]').is_visible() and not await pg.locator('[data-set=kind]').is_visible())
        async with c.expect_page() as n: await pg.click('#nav a[href="portfolio-resume.html"]')
        rp = await n.value; await rp.wait_for_load_state(); ok('resume opens in its own tab', rp.url.endswith('portfolio-resume.html') and 'Lynx Air' in await rp.inner_text('.r'))
        async with rp.expect_download() as d: await rp.click('a[download]')
        fn = await (await d.value).path(); tx = subprocess.run(['pdftotext', fn, '-'], capture_output=True, text=True).stdout; inf = subprocess.run(['pdfinfo', fn], capture_output=True, text=True).stdout; ok('resume PDF is one page with contact details', re.search(r'Pages:\s+1\n', inf) and '+1 403 1234567' in tx and 'ks@596198001.xyz' in tx, inf); await rp.close()
        body = await J('document.body.innerText'); ok('no student phrasing or first-project phrasing', not re.search(r'\bstudent\b|I built|I made|look what|by myself', body, re.I), re.findall(r'.{20}(?:student|I built|I made).{20}', body, re.I)); ok('says plainly that the diploma is in progress', 'while completing the Avionics Technology diploma' in body)
        bad = [(x, m) for x in os.listdir(ROOT) if x.endswith(('.html', '.js', '.md', '.txt', '.py', '.json')) and x not in PUB + ['files.json', 'sw.js'] for m in re.findall('khalid|abdalla|1234567|596198001', open(f'{ROOT}/{x}', errors='ignore').read(), re.I)]; ok('the rest of the site stays nameless', not bad, bad)
        bad = []
        for u in PUB:
            await pg.goto(U + u); await W(900); ls = await J("[...document.querySelectorAll('a[href],img[src]')].map(a=>a.href||a.src).filter(h=>h.startsWith(location.origin))"); ids = await J("[...document.querySelectorAll('[id]')].map(e=>e.id)")
            if not pg.url.endswith(u): bad.append(('sent away', u))
            for l in set(ls):
                q, _, h = l.partition('#'); 
                if (await c.request.get(q)).status != 200: bad.append((u, l))
                if q.endswith('/' + u) and h and h not in ids: bad.append((u, 'no #' + h))
                elif h and q.split('/')[-1] in PUB and f'id="{h}"' not in open(ROOT + '/' + q.split('/')[-1]).read(): bad.append((u, l))
                if q.endswith('.html') and q.rsplit('/', 1)[1] not in PUB + ['dashboard.html']: bad.append(('leads behind the sign-in', u, l))
        ok('every link and picture on every public page works', not bad, bad)
        await pg.goto(U + 'work-harness.html'); await W(300)
        r = await J("""(()=>{const h=__har,L='ABCDEF',A=i=>'J1-'+L[i],B=i=>'P2-'+(i+1);let bad=0,n=0;const chk=(f,w)=>{h.set(f);for(let i=0;i<6;i++)for(let j=0;j<6;j++){n++;if(h.joined(A(i),B(j))!==w(i,j))bad++}};chk(null,(i,j)=>i===j);for(let a=0;a<6;a++){chk({k:'open',a},(i,j)=>i===j&&i!==a);for(let b=a+1;b<6;b++){chk({k:'short',a,b},(i,j)=>i===j||(i===a&&j===b)||(i===b&&j===a));chk({k:'swap',a,b},(i,j)=>i===a?j===b:i===b?j===a:i===j)}}return [bad,n]})()"""); ok(f'harness meter right for every fault ({r[1]} readings)', r[0] == 0, r)
        await J("__har.set({k:'open',a:2,b:null})"); await pg.click('[data-g=short]'); a = await pg.inner_text('[data-say]'); await pg.click('[data-g=open]'); ok('wrong answer hints, right answer confirms', a.startswith('Not that one') and 'Wire C was open' in await pg.inner_text('[data-say]'), a)
        await pg.goto(U + 'work-headset.html'); await W(300); await pg.click('[data-next]'); a = await pg.inner_text('[data-say]'); await pg.click('[data-run] >> nth=5'); await W(100); ok('headset wiring steps through 14 connections', a.startswith('Wire 1 of 14') and await J("[...document.querySelectorAll('[data-p].on')].map(x=>x.dataset.p).sort().join()") == 'NATO4,PHL', a)
        await pg.goto(U + 'work-radar.html#parts'); await W(1000); bad = []
        for k, v in {'Radar_Enclosure_Base': '96 × 68 × 42.5', 'Radar_Enclosure_Lid': '96 × 68 × 7', 'Sensor_Mount_v2': '54 × 36 × 53', 'Breadboard_Riser': '83 × 55 × 4.8', 'Servo_Screw_Washer': '11 × 11 × 2.1'}.items():
            await pg.click(f'[data-part="{k}.stl"]'); await W(350); t = await pg.inner_text('[data-size]'); bad += [] if v in t else [(k, t)]
        ok('five printed parts load at their real size', not bad, bad)
        async def until(s):
            for _ in range(280):
                if await pg.inner_text('[data-state]') == s: return
                await W(250)
        await pg.goto(U + 'work-majin.html'); await until('GEAR UP'); await pg.click('[data-sw=lever]'); await until('DOWN AND LOCKED'); await pg.click('[data-sw=jam]'); await W(1500); ok('landing gear lowers, and a jammed switch reads unsafe', await pg.inner_text('[data-state]') == 'UNSAFE', await pg.inner_text('[data-state]'))
        ok('no errors, missing files or outside requests', not E and not H, (E[:4], H[:3])); await c.close()
        # ---- a missing frames file must not break the page
        c, pg, E, H = await ctx(); await c.route('**/portfolio-flight.bin', lambda r: r.fulfill(status=404)); await pg.goto(U + 'portfolio.html'); await pg.wait_for_timeout(700); ok('without the frames the still picture and all text remain', await pg.evaluate("document.querySelector('.still').naturalWidth>1000&&getComputedStyle(document.querySelector('.stage canvas')).opacity==='0'")); await c.close()
        c, pg, E, H = await ctx(reduced_motion='reduce'); await pg.goto(U + 'portfolio.html'); await pg.wait_for_timeout(500); ok('reduced motion: no scroll film', await pg.evaluate("document.querySelector('.flight').offsetHeight<=innerHeight+2")); await c.close()
        c, pg, E, H = await ctx(viewport={'width': 390, 'height': 844}, has_touch=True); await pg.goto(U + 'portfolio.html'); await pg.wait_for_timeout(500); await pg.click('[data-menu]'); v = await pg.locator('#nav').is_visible(); await pg.click('#nav a[href="#training"]'); await pg.wait_for_timeout(1500); ok('phone menu opens, goes there and closes', v and not await pg.locator('#nav').is_visible() and abs(await pg.evaluate("document.getElementById('training').getBoundingClientRect().top")) < 100); await c.close()
        # ---- sign-in
        c, pg, E, H = await ctx(); await pg.goto(U + 'index.html'); await pg.wait_for_timeout(300); await pg.fill('[name=username]', 'x'); await pg.fill('[name=password]', 'y'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400); ok('a wrong password is refused', 'denied' in await pg.inner_text('[data-msg]') and pg.url.endswith('index.html'))
        lit = "(()=>{const c=document.querySelector('[data-line]'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=1e9,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x+=3)if(d[(y*c.width+x)*4+3]>60){a=Math.min(a,y);b=Math.max(b,y)}return b-a})()"
        await pg.reload(); await pg.wait_for_timeout(9000); q = await pg.evaluate(lit); await pg.type('[name=username]', 'a'); await pg.wait_for_timeout(60); m = await pg.evaluate(lit); ok('the line rests flat and moves when you type', q <= 3 and m > q + 2, (q, m)); await c.close()
        # ---- Home
        c, pg, E, H = await ctx(auth=True); await pg.goto(U + 'home.html'); await pg.wait_for_timeout(3200); await pg.keyboard.type('chess', delay=40); await pg.wait_for_timeout(200); ok('typing on Home jumps to the match', await pg.evaluate('__home.at()') == ['Gaming', 'Chess'], await pg.evaluate('__home.at()')); await pg.wait_for_timeout(1700); await pg.keyboard.type('fin', delay=40); ok('a new word starts over', await pg.evaluate('__home.at()') == ['Tools', 'Finance'])
        n = await pg.evaluate("[...document.querySelectorAll('[data-lists] a')].map(a=>a.href.split('#')[0])"); bad = [x for x in set(n) if (await c.request.get(x)).status != 200]; ok(f'all {len(n)} places on Home exist', not bad, bad); ok('Home has no errors', not E, E[:3]); await c.close()
        c, pg, E, H = await ctx(); await pg.goto(U + 'check.html'); await pg.wait_for_timeout(200)
        for _ in range(60):
            if 'Checking' not in await pg.inner_text('[data-sum]') and 'Starting' not in await pg.inner_text('[data-sum]'): break
            await pg.wait_for_timeout(250)
        ok('upload check finds everything', (await pg.inner_text('[data-sum]')).startswith('All '), await pg.inner_text('[data-sum]')); await c.route('**/fonts/geist.woff2', lambda r: r.fulfill(status=404)); await pg.reload(); await pg.wait_for_timeout(6000); ok('and names a missing file', 'fonts/geist.woff2' in await pg.inner_text('[data-out]')); await c.close()
        x = subprocess.run([sys.executable, 'ksan.py', 'check'], cwd=ROOT, capture_output=True, text=True); ok('ksan.py check passes on the folder', x.returncode == 0, x.stdout); x = subprocess.run([sys.executable, 'ksan.py', 'check', U], cwd=ROOT, capture_output=True, text=True); ok('ksan.py check passes on the served site', x.returncode == 0, x.stdout)
        bad = []
        for w in (360, 390, 768, 900, 1024, 1180, 1440, 1920, 2560):
            c, pg, E, H = await ctx(viewport={'width': w, 'height': 844})
            for u in PUB:
                await pg.goto(U + u); await pg.wait_for_timeout(300); o = await pg.evaluate("[document.documentElement.scrollWidth>innerWidth,(()=>{const a=[...document.querySelectorAll('.bar>*')].filter(e=>e.offsetWidth&&getComputedStyle(e).display!=='none').map(e=>{const k=[...e.querySelectorAll('a')].filter(x=>x.offsetWidth);const r=k.length?[Math.min(...k.map(x=>x.getBoundingClientRect().left)),Math.max(...k.map(x=>x.getBoundingClientRect().right))]:[e.getBoundingClientRect().left,e.getBoundingClientRect().right];return r}).sort((a,b)=>a[0]-b[0]);return a.some((r,i)=>i&&r[0]<a[i-1][1]-1)||a.some(r=>r[0]<0||r[1]>innerWidth+1)})()]")
                if any(o): bad.append((w, u, o))
            await c.close()
        ok('nothing overflows and the top bar never collides, 360 to 2560', not bad, bad); await b.close()
    print('passed', sum(R), 'of', len(R))
asyncio.run(main())
