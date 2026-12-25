"""Assistant, Tools, and MAJIN bench (first written for KSAN 10; screens replaced in 11 are covered by test_v11).
Outside services are simulated: the METAR service, the traffic map and Wise Old Man. Run from the built site on :8765."""
import asyncio, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; R = []; METAR = 'CYYC 240200Z 19006KT 15SM FEW190 BKN220 M09/M13 A2976 RMK AC1CI7 SLP161\n'
AUTH = "try{sessionStorage.setItem('archive-auth','1');sessionStorage.setItem('ksan.booted','1');localStorage.setItem('ksan.v6.welcome','1')}catch(e){}"
def ok(n, c, i=''): R.append(bool(c)); print(('ok   ' if c else 'FAIL ') + n, '' if c else i)
async def ctx(b, auth=True, metar=True, **k):
    k.setdefault('viewport', {'width': 1440, 'height': 900}); c = await b.new_context(service_workers='block', **k); E = []; H = []
    async def r(x):
        u = x.request.url
        if 'localhost' in u: return await x.continue_()
        H.append(u)
        if 'metar.vatsim' in u and metar: return await x.fulfill(status=200, headers={'access-control-allow-origin': '*'}, content_type='text/plain', body=METAR)
        if 'globe.' in u: return await x.fulfill(status=200, content_type='text/html', body='<p>map</p>')
        await x.abort()
    await c.route('**/*', r)
    if auth: await c.add_init_script(AUTH)
    pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)) if 'sessionStorage' not in str(e) else None); pg.on('console', lambda m: E.append(m.text[:160]) if 'Content Security' in m.text else None)
    return c, pg, E, H
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); W = lambda pg, t: pg.wait_for_timeout(t)
        # ---- the assistant and Tools
        c, pg, E, H = await ctx(b); await pg.goto(U + 'app.html#ask'); await W(pg, 1900)
        ok('no desktop, dock or window bars', await pg.evaluate("['.dock','.os-icons','.win-bar','.os-wall','.widgets'].every(s=>[...document.querySelectorAll(s)].every(e=>!e.offsetParent))"))
        async def ask(q): await pg.fill('[data-af] input', q); await pg.press('[data-af] input', 'Enter'); await W(pg, 120); return await pg.locator('.hb-log .a').last.inner_text()
        for q, want in (('what’s on today', 'today'), ('add task call SAIT friday', 'Added call SAIT'), ('what\'s my gpa', '3.89'), ('localizer frequency', '108.10'), ('12 / 330', '0.03636'), ('v=12 r=330', '36.36'), ('30 c to f', '86 °F'), ('330000 km in mi', '205,0'.replace(',', '')), ('ata 32', 'Landing gear'), ('airport weather', 'VFR'), ('is the civic running', 'alternator'), ('my licence', '18 of 48'), ('spent 45.50 on gas', 'under Fuel'), ('buy M2 screws', 'shopping list'), ('remind me to charge the scanner tomorrow at 7pm', '19:00'), ('done call sait', 'Done: call SAIT'), ('who won the hockey game', 'don’t have that'), ('alert(1)', 'don’t have that')):
            a = await ask(q); ok('assistant: ' + q, want in a, a[:140])
        a = await ask('<img src=x onerror=alert(1)>'); ok('typed markup stays text', await pg.locator('.hb-log img').count() == 0)
        st = await pg.evaluate("[KSANStore.read('ksan.shop').items[0].name,KSAN_CORE.rem.upcoming().length,KSAN_CORE.tasks.all().filter(t=>t.text=='call SAIT')[0].done]"); ok('what it adds is really saved', st == ['M2 screws', 1, True], st)
        await pg.click('.nav a[href="app.html#tools"]'); await W(pg, 400); n = await pg.locator('.tl-g a').count(); ids = await pg.evaluate("Object.keys(KSAN_CORE.apps).filter(k=>!KSAN_CORE.apps[k].hidden&&!['command','about','readme','majin','gaming','casino','chess','arcade'].includes(k)).length"); ok('Tools lists every tool', n >= ids, (n, ids)); await pg.fill('[data-tf]', 'budget'); ok('and finds one by what it does', await pg.locator('.tl-g a:visible').all_inner_texts() == ['Finance\nExpenses, budget, savings'], await pg.locator('.tl-g a:visible').all_inner_texts())
        bad = []
        for i in await pg.evaluate("[...document.querySelectorAll('.tl-g a')].map(a=>a.getAttribute('href')).filter(h=>h[0]=='#').map(h=>h.slice(1))"):
            await pg.evaluate("i=>{location.hash=i}", i); await W(pg, 380); v = await pg.evaluate("[...document.querySelectorAll('.os-win')].filter(w=>!w.hidden).map(w=>w.dataset.app)")
            if v != [i] or not await pg.evaluate("i=>{const w=document.querySelector('.os-win[data-app='+i+'] .win-body');return w.innerText.trim().length>0||!!w.querySelector('canvas,svg,iframe')}", i): bad.append((i, v))
        ok('every tool opens as its own page', not bad, bad); await pg.go_back(); await W(pg, 300); ok('Back works', '#' in pg.url); ok('no script or policy errors', not E, E[:3]); await c.close()
        # ---- MAJIN
        c, pg, E, H = await ctx(b, reduced_motion='reduce'); await pg.goto(U + 'majin.html'); await W(pg, 5500); o = await pg.evaluate("['[data-air]','[data-con]','[data-hub]'].map(s=>document.querySelector(s).getBoundingClientRect().left)"); ok('aircraft left, controller middle, U1 right', o[0] < o[1] < o[2], o)
        ok('U2 and U3 are both on the controller', await pg.locator('[data-con] [data-u2]').count() == 1 and await pg.locator('[data-con] [data-u3]').count() == 1); ok('17 wires and one radio link are drawn', await pg.locator('[data-wires] [data-w]').count() == 17 and await pg.locator('[data-wires] .air').count() == 1)
        await pg.click('[data-sw=lever]'); await W(pg, 1900); ok('lever down gives three greens', await pg.inner_text('[data-state]') == 'DOWN AND LOCKED' and await pg.locator('[data-con] .mj-lamp.g.on').count() == 3); ok('and the pins agree', await pg.inner_text('[data-pin=a] em') == 'LOW' and await pg.inner_text('[data-pin=gr] em') == 'HIGH')
        await pg.click('[data-sw=fault]'); await W(pg, 300); ok('a fault drops the right green and goes unsafe', await pg.inner_text('[data-state]') == 'UNSAFE' and await pg.inner_text('[data-pin=gr] em') == 'LOW'); ok('no errors', not E, E[:3]); await c.close()
        # ---- phone, light and signed out
        for th in ('dark', 'light'):
            c, pg, E, H = await ctx(b, viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); await c.add_init_script("try{localStorage.setItem('ksan.v9','2');localStorage.setItem('archive-theme','%s')}catch(e){}" % th); bad = []
            for f in ('home.html', 'app.html#ask', 'app.html#tools', 'app.html#career', 'majin.html', 'projects.html', 'gaming.html', 'academics.html', 'garage.html', 'journal.html', 'apps/casino/index.html'):
                await pg.goto('about:blank'); await pg.goto(U + f); await W(pg, 1000); w = await pg.evaluate("Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.win-body')].filter(e=>e.offsetParent).map(e=>e.scrollWidth))")
                if w > 391: bad.append((f, w))
            ok('nothing overflows a phone, ' + th, not bad, bad); ok('no phone errors, ' + th, not E, E[:3]); await c.close()
        c, pg, E, H = await ctx(b, auth=False)
        for f in ('home.html', 'majin.html', 'apps/casino/index.html'): await pg.goto(U + f); await W(pg, 600); ok('signed out, %s returns to sign in' % f, 'index.html' in pg.url and 'casino' not in pg.url, pg.url)
        await c.close(); print('passed', sum(R), 'of', len(R)); await b.close(); sys.exit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
