"""KSAN 12: login prompt, Home scene, Career, radar project, garage service log, locked journal, Gaming dashboard and avatar.
Outside services are simulated. Run from the built site on :8765."""
import asyncio, io, json, re, zipfile
from playwright.async_api import async_playwright
from test_v11 import wom, AUTH
U = 'http://localhost:8765/'; R = []; TABS = ['Home', 'Career', 'Garage', 'Journal', 'Gaming', 'Tools']; SUB = ['Academics', 'Licence', 'Resume', 'Projects']
SEEN = "try{sessionStorage.setItem('ksan.home.seen','1');sessionStorage.setItem('ksan.gaming.seen','1')}catch(e){}"
def ok(n, c, i=''): R.append(bool(c)); print(('ok   ' if c else 'FAIL ') + n, '' if c else i)
async def ctx(b, auth=True, seen=True, down=False, **k):
    k.setdefault('viewport', {'width': 1440, 'height': 900}); c = await b.new_context(service_workers='block', **k); E = []; H = []
    async def r(x):
        u = x.request.url
        if 'localhost' in u: return await x.continue_()
        H.append((x.request.method, u))
        if 'wiseoldman' in u: s, j = wom(u, down); return await x.fulfill(status=s, headers={'access-control-allow-origin': '*'}, content_type='application/json', body=json.dumps(j))
        await x.abort()
    await c.route('**/*', r)
    if auth: await c.add_init_script(AUTH)
    if seen: await c.add_init_script(SEEN)
    pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)) if not any(k in str(e) for k in ('sessionStorage', 'Transition was')) else None); pg.on('console', lambda m: E.append(m.text[:200]) if any(k in m.text for k in ('Content Security', 'scene:', 'avatar:', 'showroom:')) else None)
    return c, pg, E, H
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); W = lambda pg, t: pg.wait_for_timeout(t); J = lambda pg, s: pg.evaluate(s)
        # ---- sign-in
        c, pg, E, H = await ctx(b, auth=False); await pg.goto(U + 'index.html'); await W(pg, 400); x = (await pg.inner_text('main')).split(); ok('sign-in is a name, two prompts and nothing else', x[:4] == ['KSAN', '13.0', 'login:', 'password:'] and len(x) <= 6 and await pg.locator('input:visible').count() == 2, x); ok('no outside requests, fonts included', not H, H)
        await pg.keyboard.type('nobody'); await pg.keyboard.press('Enter'); ok('Enter moves to the password', await J(pg, 'document.activeElement.name') == 'password'); await pg.keyboard.type('wrong'); await pg.keyboard.press('Enter'); await W(pg, 700); ok('a wrong one is refused', 'denied' in await pg.inner_text('main') and 'index' in pg.url); await J(pg, 'KSANAuth.enter()'); await W(pg, 900); ok('signing in opens Home', pg.url.endswith('/home.html')); await c.close()
        c, pg, E, H = await ctx(b, auth=False); bad = []
        for f in ('home', 'app', 'garage', 'journal', 'gaming', 'majin', 'academics', 'projects', 'project-esp32-radar', 'tv', 'shop', 'admin', 'klinux', 'os'):
            await pg.goto(U + f + '.html'); await W(pg, 300)
            if 'index.html' not in pg.url: bad.append(f)
        ok('signed out, every page returns to sign-in', not bad, bad); await c.close()
        # ---- Home
        c, pg, E, H = await ctx(b, seen=False); await pg.goto(U + 'home.html'); await W(pg, 500); ok('the start-up plays once', await pg.locator('.boot-x').count() == 1); await pg.keyboard.press('Space'); await W(pg, 200); ok('any key skips it', await pg.locator('.boot-x').count() == 0); await pg.reload(); await W(pg, 1600); ok('and it does not repeat', await pg.locator('.boot-x').count() == 0)
        x = await pg.inner_text('.xm'); ok('no airport weather, map or checklists', not re.search('CYYC|METAR|Altimeter|traffic', x) and not H and await pg.locator('.xm iframe,.xm [type=checkbox]').count() == 0, H); t = await pg.locator('.topbar .nav a').all_inner_texts(); ok('six tabs', t == TABS, t); ok('drawn on the graphics card and moving', await J(pg, "document.querySelector('.xm').dataset.gl=='on'&&+document.querySelector('[data-scene]').dataset.frames>5"))
        at = lambda: J(pg, '__home.at()')
        ok('opens on Academics', await at() == ['Career', 'Academics']); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowDown'); ok('arrow keys move', await at() == ['Projects', 'ESP32 radar']); await pg.mouse.move(700, 500); await pg.mouse.wheel(0, 100); await W(pg, 200); ok('the wheel moves', await at() == ['Projects', 'Wiring harness']); x = await pg.inner_text('.xm-hud'); ok('GPA, dates and cars are in the readout', all(k in x for k in ('3.89', 'Christmas', 'cars running')))
        L = await J(pg, "[...document.querySelectorAll('.xm-lists a')].map(a=>a.href)"); bad = []
        for h in sorted(set(L)):
            q = await c.new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)) if not any(k in str(e) for k in ('sessionStorage', 'Transition was')) else None); s = await q.goto(h); await W(q, 800); v = (await q.inner_text('body')).strip()
            if s.status != 200 or len(v) < 20 or er: bad.append((h, s.status, len(v), er[:1]))
            await q.close()
        ok(f'all {len(set(L))} places open', not bad, bad)
        for i in range(5): await pg.keyboard.press('ArrowRight')
        await pg.keyboard.press('Enter'); await pg.fill('.xm-box input', '12 / 330'); await pg.keyboard.press('Enter'); await W(pg, 1700); ok('Ask answers', '0.036363' in await pg.inner_text('.hb-log')); await pg.goto(U + 'home.html'); await W(pg, 700); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); ok('themes change', 'Deep blue' in await pg.inner_text('.xm-lists .on li.on')); await pg.keyboard.press('ArrowLeft'); await pg.click('[data-c="6"]'); await W(pg, 200); ok('clicking a section opens it', (await at())[0] == 'System')
        for i in range(6): await pg.keyboard.press('ArrowLeft')
        await pg.keyboard.press('Enter'); await W(pg, 1200); ok('Enter opens a page', pg.url.endswith('academics.html')); ok('no errors', not E, E[:3]); await c.close()
        # ---- Career
        c, pg, E, H = await ctx(b); await pg.goto(U + 'garage.html'); await pg.click('.nav a:has-text("Career")'); await W(pg, 900); ok('Career opens on Academics', pg.url.endswith('academics.html')); bad = []
        for u, n in (('academics.html', 'Academics'), ('app.html#career', 'Licence'), ('app.html#career/log', 'Licence'), ('app.html#career/study', 'Licence'), ('app.html#career/exams', 'Licence'), ('app.html#resume', 'Resume'), ('projects.html', 'Projects'), ('majin.html', 'Projects'), ('project-esp32-radar.html', 'Projects')):
            await pg.goto('about:blank'); await pg.goto(U + u); await W(pg, 900); s = await pg.locator('.subnav:visible a').all_inner_texts(); cu = await pg.locator('.subnav a[aria-current]').all_inner_texts(); tb = await pg.locator('.topbar .nav a[aria-current]').all_inner_texts(); ck = await pg.locator('main input[type=checkbox]:visible, .os-win input[type=checkbox]:visible').count()
            if s != SUB or cu != [n] or tb != ['Career'] or (ck and '/log' not in u): bad.append((u, s, cu, tb, ck))
        ok('four parts, MAJIN CB inside Projects, no progress checklists', not bad, bad); await pg.goto('about:blank'); await pg.goto(U + 'app.html#career/log'); await W(pg, 800); await pg.fill('[name=h]', '7.5'); await pg.fill('[name=type]', 'B200'); await pg.fill('[name=reg]', 'c-abcd'); await pg.fill('[name=wo]', 'Replaced VHF'); await pg.click('[data-lf] .primary'); await W(pg, 200); ok('the logbook still logs', 'C-ABCD' in await pg.inner_text('.cr') and '7.5' in await pg.inner_text('.cr-sum')); ok('no welcome box in the way', await pg.locator('.os-welcome').count() == 0); ok('no errors', not E, E[:3]); await c.close()
        # ---- radar
        c, pg, E, H = await ctx(b); await pg.goto(U + 'project-esp32-radar.html'); await W(pg, 1200); x = await pg.inner_text('.rd'); ok('says what it is, why, how, logic, wiring, fixes, files, tests', all(k in x for k in ('What it is', 'Why it matters', 'How it works', 'Boolean logic', 'Wiring and parts', 'What went wrong', 'Documents and files', 'Tests', 'Complete')))
        z = await J(pg, "[[60,0],[41,0],[40,1],[21,1],[20,2],[11,2],[10,3],[3,3]].every(([d,z])=>__radar.classify(d,0)===z)&&__radar.classify(11.5,3)===3&&__radar.classify(12.5,3)===2&&__radar.classify(41.5,1)===1&&__radar.classify(42.5,1)===0"); ok('zones and the 2 cm hold match the firmware', z)
        await pg.click('[data-put="6"]'); await W(pg, 4500); s = await J(pg, "[__radar.state.z,__radar.state.a]"); await W(pg, 500); ok('something at 6 cm gives a steady tone and holds the sweep', s[0] == 3 and await J(pg, '__radar.state.a') == s[1], s); f = pg.frame_locator('[data-dash]'); ok('the firmware dashboard shows it', 'STEADY' in await f.locator('#zone').inner_text() and await f.locator('#lock').is_visible() and await f.locator('#conn').inner_text() == 'live'); await pg.click('[data-put="60"]'); await W(pg, 1500); ok('and the sweep carries on after', await J(pg, '__radar.state.z') < 3)
        bad = []
        for d, r in ((60, '000'), (40, '100'), (20, '110'), (10, '111')):
            await J(pg, f"(()=>{{const s=document.querySelector('[data-cm]');s.value={d};s.dispatchEvent(new Event('input'))}})()"); g = await J(pg, "[document.querySelectorAll('.rd-eq .on').length,document.querySelector('[data-row].on').dataset.row]")
            if g != [1, r]: bad.append((d, g))
        ok('logic explainer is right at each edge', not bad, bad); ls = await J(pg, "[...new Set([...document.querySelectorAll('.rd a[href^=\"radar/\"]')].map(a=>a.href))]"); bad = []
        for h in ls:
            r = await c.request.get(h); d = await r.body()
            if r.status != 200 or len(d) < 900 or (h.endswith('.pdf') and not d.startswith(b'%PDF')) or b'AP_PASS = "' in d and b'AP_PASS = ""' not in d: bad.append(h)
            if h.endswith('.zip') and any(re.search(rb'PASS = "[^"]+"', zipfile.ZipFile(io.BytesIO(d)).read(n)) for n in zipfile.ZipFile(io.BytesIO(d)).namelist()): bad.append(h)
        ok(f'all {len(ls)} files open and none has a password', not bad and len(ls) >= 5, bad); ok('no errors', not E, E[:3]); await c.close()
        # ---- garage
        for vw, vh in ((1920, 1080), (1440, 900), (1366, 768), (1280, 720), (1024, 768), (390, 844)):
            c, pg, E, H = await ctx(b, viewport={'width': vw, 'height': vh}); await pg.goto(U + 'garage.html#c300'); await W(pg, 1300); bad = []
            for car in ('camry', 'civic', '328i', 'c300', 'slot1'):
                await J(pg, f"location.hash='{car}'"); await W(pg, 950); m = await J(pg, "(()=>{const d=document.documentElement,q=s=>document.querySelector(s).getBoundingClientRect(),S=q('.gx-stage'),C=q('.gx-car canvas'),T=q('.gx-title');return {page:d.scrollHeight<=innerHeight&&d.scrollWidth<=innerWidth,car:C.left>=S.left-1&&C.right<=S.right+1&&C.bottom<=S.bottom,strip:q('.gx-strip').bottom<=innerHeight,name:T.bottom<=C.top+C.height*.45,tabs:document.querySelector('[data-tabs]').scrollWidth<=document.querySelector('[data-tabs]').clientWidth||innerWidth<821}})()")
                if not all(m.values()): bad.append((car, m))
                if vw >= 1280:
                    for i in range(await pg.locator('[data-t]').count()):
                        await pg.locator('[data-t]').nth(i).click(); o = await J(pg, "(()=>{const p=document.querySelector('[data-pane]');return p.scrollHeight-p.clientHeight})()")
                        if o > 1: bad.append((car, await pg.locator('[data-t]').nth(i).inner_text(), o))
            ok(f'garage fits {vw}x{vh}', not bad and not E, (bad, E[:2])); await c.close()
        c, pg, E, H = await ctx(b); await pg.goto(U + 'garage.html#civic'); await W(pg, 1500); ids = await J(pg, "[...document.querySelectorAll('.gx-item')].map(b=>b.dataset.car)"); ok('no dream cars; two locked bays', ids == ['camry', 'civic', '328i', 'c300', '320i', 'a3', 'slot1', 'slot2'], ids); ok('each car is its own drawing', len(set(await J(pg, "[...document.querySelectorAll('.gx-item img')].slice(0,6).map(i=>i.src)"))) == 6)
        await pg.click('[data-sa="Oil & filter"]'); await pg.fill('[data-sf] [name=date]', '2026-05-01'); await pg.fill('[data-sf] [name=odo]', '321000'); await pg.fill('[data-sf] [name=product]', '5W-30 <b>test</b>'); await pg.fill('[data-sf] [name=parts]', '42.50'); await pg.click('[data-sf] .primary'); await pg.fill('[data-of] [name=odo]', '330000'); await pg.click('[data-of] .btn'); x = await pg.inner_text('[data-pane]'); ok('oil change: type, date and distance since', '5W-30 <b>test</b>' in x and 'May 1, 2026' in x and '9,000 km ago' in x and 'Likely due' in x and '$42.50' in x, x)
        await pg.click('[data-sa="Front brakes"]'); await pg.fill('[data-sf] [name=product]', 'Ceramic pads'); await pg.click('[data-sf] .primary'); await pg.click('[data-se] >> nth=0'); await pg.fill('[data-sf] [name=notes]', 'Both sides'); await pg.click('[data-sf] .primary'); await pg.reload(); await W(pg, 1200); x = await pg.inner_text('[data-pane]'); ok('brakes added, edited and still there after a reload', 'Ceramic pads' in x and 'Both sides' in x); g = await J(pg, "JSON.parse(localStorage['ksan.garage']).cars.civic"); ok('shared with the Garage log record', len(g['services']) == 2 and g['odometer'] == 330000 and all(s['item'] and s['id'] for s in g['services'])); pg.once('dialog', lambda d: asyncio.ensure_future(d.accept())); await pg.click('[data-sd] >> nth=0'); await W(pg, 200); ok('an entry can be deleted', await pg.locator('.gx-hist li').count() == 1)
        await J(pg, "location.hash='slot1'"); await W(pg, 800); ok('locked bays say what opens them', 'C300, 320i or A3' in await pg.inner_text('.gx-title') and await pg.locator('[data-slf]').count() == 0 and not await pg.is_visible('[data-start]')); await J(pg, "location.hash='a3'"); await W(pg, 800); ok('A3 reads as not owned', 'Not owned' in await pg.inner_text('.gx-title')); pg.once('dialog', lambda d: asyncio.ensure_future(d.accept())); await pg.click('[data-t=savings]'); await pg.click('[data-bought]'); await W(pg, 600); ok('buying one gives it a service log', await pg.locator('[data-of]').count() == 1); await J(pg, "location.hash='slot1'"); await W(pg, 800); await pg.fill('[data-slf] [name=make]', 'Lexus'); await pg.fill('[data-slf] [name=model]', 'IS 350'); await pg.click('[data-slf] .primary'); await W(pg, 700); ok('and opens the bays for a new car', 'Lexus IS 350' in await pg.inner_text('.gx-title') and 'Not owned' in await pg.inner_text('.gx-title')); await pg.goto(U + 'app.html#garage'); await W(pg, 900); ok('Garage log opens with the same data', 'Civic' in await pg.inner_text('.os-win[data-app=garage]')); ok('no errors', not E, E[:3]); await c.close()
        # ---- journal
        c, pg, E, H = await ctx(b); await pg.add_init_script("if(!localStorage['ksan.journal.page'])localStorage['ksan.journal.page']=JSON.stringify({entries:[{id:'old1',date:'2026-11-20',time:'22:00',title:'Old title',body:'Old body about the cat',mood:'good',tags:'x'}],base:'[]'})"); await pg.goto(U + 'journal.html'); await W(pg, 700); ok('locked: nothing from the entries is on the page', 'Old body' not in await pg.content() and await pg.is_visible('[data-lockf]')); await pg.fill('[name=u]', 'a'); await pg.fill('[name=p]', 'b'); await pg.keyboard.press('Enter'); await W(pg, 500); ok('a wrong key is refused', 'not the key' in await pg.inner_text('[data-lm]') and not (await J(pg, '__journal.state()'))['open'])
        await J(pg, "KSANAuth.check=(u,p)=>Promise.resolve(p==='right')"); await pg.fill('[name=p]', 'right'); await pg.keyboard.press('Enter'); await W(pg, 2300); x = await J(pg, "document.querySelector('.jb-b').innerText"); ok('the right one opens it, with older entries kept', 'Old title' in x and 'November 20, 2026' in x, x); await pg.click('[data-bw]'); await pg.fill('[data-pen]', 'Flew <i>home</i>. ' + 'word ' * 900); await W(pg, 900); await pg.keyboard.press('Control+Enter'); await W(pg, 2600); s = await J(pg, '__journal.state()'); ok('a long entry runs over several pages', s['entries'] == 3 and s['pages'] >= 8, s); ok('typed markup stays text', '<i>home</i>' in await J(pg, "document.querySelector('[data-right]').textContent") and await pg.locator('.jb-p i').count() == 0); o = await J(pg, "(()=>{const r=document.querySelector('[data-right]');return r.scrollHeight-r.clientHeight})()"); ok('no text falls off the page', o <= 1, o)
        a = (await J(pg, '__journal.state()'))['at']; await pg.keyboard.press('ArrowRight'); await W(pg, 1300); ok('pages turn', (await J(pg, '__journal.state()'))['at'] == a + 2); pl = await J(pg, "(()=>{const e={id:'q',date:'2026-07-01',time:'13:00',body:'a'},f=Object.assign({},e,{body:'the cat saw a plane'});return [__journal.plate(e,360,260)===__journal.plate(e,360,260),__journal.plate(e,360,260)!==__journal.plate(f,360,260),__journal.things(f.body).join(),Math.round(__journal.phase(Date.UTC(2026,11,24,1,28))*100)]})()"); ok('paintings are repeatable and follow the words; the moon is right', pl[0] and pl[1] and pl[2] == 'plane,cat' and 48 <= pl[3] <= 52, pl)
        await pg.click('[data-bc]'); ok('contents lists every entry', await pg.locator('.jb-toc li').count() == 3); await pg.click('.jb-toc [data-go=old1]'); await W(pg, 300); await pg.click('[data-bed]'); await pg.fill('[data-pen]', 'Changed'); await pg.click('[data-bs]'); await W(pg, 400); await pg.click('[data-bdel]'); await W(pg, 300); n = (await J(pg, '__journal.state()'))['entries']; await pg.click('[data-u]'); await W(pg, 300); ok('edit, tear out and put back', n == 2 and (await J(pg, '__journal.state()'))['entries'] == 3 and 'Changed' in await J(pg, "localStorage['ksan.journal.page']"))
        async with pg.expect_download() as d: await pg.click('[data-bcopy]')
        ok('a copy downloads', (await d.value).suggested_filename == 'journal-data.js'); await pg.reload(); await W(pg, 1200); ok('it stays open for this visit', (await J(pg, '__journal.state()'))['open']); await pg.click('[data-block]'); await W(pg, 300); ok('Lock closes it and clears the page', 'Changed' not in await pg.inner_text('.jb') and await pg.is_visible('[data-lockf]')); ok('no errors', not E, E[:3]); await c.close()
        # ---- gaming
        c, pg, E, H = await ctx(b, seen=False); await pg.goto(U + 'gaming.html'); await W(pg, 400); ok('the dashboard has a start-up', await pg.locator('.gb-boot').count() == 1); await pg.keyboard.press('Space'); await W(pg, 900); ok('six blades', await pg.locator('.gb-t').all_inner_texts() == ['Home', 'Games', 'Tables', 'RuneScape', 'Emulators', 'Avatar']); x = await pg.inner_text('#home'); ok('RuneScape widget on the first blade', all(k in x for k in ('KEIKSY', '81', '1,687', 'combat')), x); bad = []
        for i, n in enumerate(('home', 'play', 'tables', 'rs', 'emu', 'avatar')):
            await J(pg, f'__gaming.go({i})'); await W(pg, 600); m = await J(pg, "(()=>{const b=document.querySelector('.gb.on'),r=b.getBoundingClientRect();return [b.id,r.right<=innerWidth+1,document.documentElement.scrollWidth<=innerWidth,[...b.querySelectorAll('.gb-i')].every(e=>e.querySelector('svg'))]})()")
            if m != [n, True, True, True]: bad.append(m)
        ok('every blade opens and every game has its own icon', not bad, bad); L = await J(pg, "[...document.querySelectorAll('#play a,#tables a')].map(a=>[a.dataset.g,a.href])"); arts = await J(pg, "new Set([...document.querySelectorAll('#play a svg,#tables a svg')].map(s=>s.innerHTML.replace(/ga\\d+/g,''))).size"); ok('14 games, 14 different icons', len(L) == 14 and arts == 14, (len(L), arts)); bad = []
        for g, h in L:
            q = await c.new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)) if not any(k in str(e) for k in ('sessionStorage', 'Transition was')) else None); await q.goto(h); await W(q, 1100); v = await q.inner_text('body')
            if er or 'gaming.html' in q.url or len(v) < 60: bad.append((g, q.url, er[:1]))
            await q.close()
        ok('every game starts', not bad, bad); await J(pg, '__gaming.go(1)'); await W(pg, 500); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowRight'); ok('arrows move between games', '2048' in await pg.inner_text('#play [data-info]'), await pg.inner_text('#play [data-info]')); await pg.keyboard.press('e'); ok('E changes blade', await J(pg, '__gaming.at()') == 'tables')
        await J(pg, '__gaming.go(5)'); await W(pg, 500); await pg.click('[data-wg="2"]'); await pg.click('[data-o=top][data-v="1"]'); await pg.click('[data-wg="3"]'); await pg.click('[data-o=hat][data-v="3"]'); await pg.click('[data-rand]'); await pg.click('[data-o=hat][data-v="1"]'); s = await J(pg, "JSON.parse(localStorage['ksan.avatar'])"); ok('the avatar can be dressed and is saved', s['hat'] == 1 and len(s) == 18, s); ok('and is drawn in 3D', await J(pg, "+document.querySelector('[data-av]').dataset.frames>5")); await J(pg, '__gaming.go(3)'); await W(pg, 500); x = await pg.inner_text('#rs'); ok('full stats and gains', '+12,345' in x and '1,687' in x); await pg.goto(U + 'apps/casino/index.html'); await W(pg, 800); ok('the old lobby leads to the Tables blade', pg.url.endswith('gaming.html#tables')); ok('no KSAN TV here', 'TV' not in await pg.inner_text('.gz')); await pg.goto(U + 'app.html#tools'); await W(pg, 800); x = await pg.inner_text('.tl'); i = x.index('Systems and media'); ok('KSAN TV sits with KLinux and the terminal', all(k in x[i:i + 420] for k in ('KLinux', 'KSAN TV', 'Terminal', 'KSAN OS')), x[i:i + 420]); ok('no errors', not E, E[:3]); await c.close()
        c, pg, E, H = await ctx(b, down=True); await pg.goto(U + 'gaming.html#rs'); await W(pg, 1000); ok('stats service down: says so, shows the saved copy', 'error 503' in await pg.inner_text('#rs') and '1,685' in await pg.inner_text('#rs')); await c.close()
        # ---- without WebGL
        c, pg, E, H = await ctx(b); await pg.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}"); bad = []
        for u, s in (('home.html', '.xm-lists li.on'), ('garage.html', '.gx-car canvas'), ('gaming.html', '#home'), ('projects.html', '.pj')):
            await pg.goto(U + u); await W(pg, 900)
            if not await pg.locator(s).first.is_visible(): bad.append(u)
        ok('everything still works without WebGL', not bad and not E, (bad, E[:2])); await c.close()
        # ---- phone and themes
        for th in ('dark', 'light'):
            c, pg, E, H = await ctx(b, viewport={'width': 390, 'height': 844}, has_touch=True); await c.add_init_script(f"try{{localStorage.setItem('ksan.v9','2');localStorage.setItem('archive-theme','{th}');sessionStorage.setItem('ksan.journal.ok','1')}}catch(e){{}}"); bad = []
            for u in ('home.html', 'academics.html', 'app.html#career', 'app.html#career/study', 'app.html#resume', 'app.html#tools', 'projects.html', 'project-esp32-radar.html', 'majin.html', 'garage.html', 'journal.html', 'gaming.html', 'gaming.html#avatar'):
                await pg.goto('about:blank'); await pg.goto(U + u); await W(pg, 900); o = await J(pg, 'document.documentElement.scrollWidth-innerWidth')
                if o > 0: bad.append((u, o))
            ok(f'nothing runs off a phone, {th}', not bad and not E, (bad, E[:3])); await c.close()
        await b.close()
    print(f'{sum(R)}/{len(R)} passed'); raise SystemExit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
