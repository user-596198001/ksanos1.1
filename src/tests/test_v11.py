"""MAJIN page: steady bench, logic, files, 3D (first written for KSAN 11; the other screens are covered by test_v12).
Outside services are simulated. Run from the built site on :8765."""
import asyncio, io, json, zipfile
from playwright.async_api import async_playwright
from test_v10 import METAR, AUTH
U = 'http://localhost:8765/'; R = []
TABS = ['Home', 'Career', 'Garage', 'Journal', 'Gaming', 'Tools']; SUB = ['Licence', 'Resume', 'Academics', 'MAJIN CB', 'Projects']
def ok(n, c, i=''): R.append(bool(c)); print(('ok   ' if c else 'FAIL ') + n, '' if c else i)
def wom(url, down):
    if down: return 503, {}
    sk = lambda xp, lv: {'experience': xp, 'level': lv, 'rank': 100}
    if '/gained' in url:
        g = lambda a, l, s=1000: {'experience': {'gained': a, 'start': s}, 'level': {'gained': l}}
        return 200, {'data': {'skills': {'overall': g(12345, 2), 'magic': g(12000, 2), 'cooking': g(345, 0), 'sailing': g(5, 0, -1), '<img>': g(9, 9)}}}
    if 'timeline' in url: return 200, [{'date': f'2026-{m:02}-01T00:00:00Z', 'value': 40000000 + m * 1000000} for m in range(1, 13)] + [{'date': 'junk', 'value': 'x'}]
    return 200, {'updatedAt': '2026-12-24T06:00:00Z', 'combatLevel': 81, 'latestSnapshot': {'data': {'skills': {'overall': sk(55200000, 1687), 'attack': sk(700000, 69), 'magic': sk(8800000, 96), 'defence': sk(22, 1)}}}}
async def ctx(b, auth=True, down=False, sw='block', **k):
    k.setdefault('viewport', {'width': 1440, 'height': 900}); c = await b.new_context(service_workers=sw, **k); E = []; H = []
    async def r(x):
        u = x.request.url
        if 'localhost' in u: return await x.continue_()
        if 'fonts.g' in u: return await x.abort()
        H.append((x.request.method, u))
        if 'wiseoldman' in u: s, j = wom(u, down); return await x.fulfill(status=s, headers={'access-control-allow-origin': '*'}, content_type='application/json', body=json.dumps(j))
        if 'metar.vatsim' in u: return await x.fulfill(status=200, headers={'access-control-allow-origin': '*'}, content_type='text/plain', body=METAR)
        if 'globe.' in u: return await x.fulfill(status=200, content_type='text/html', body='<p>map</p>')
        await x.abort()
    await c.route('**/*', r)
    if auth: await c.add_init_script(AUTH)
    pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)) if 'sessionStorage' not in str(e) else None); pg.on('console', lambda m: E.append(m.text[:200]) if 'Content Security' in m.text or 'showroom:' in m.text or '3d:' in m.text else None)
    return c, pg, E, H
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); W = lambda pg, t: pg.wait_for_timeout(t); J = lambda pg, s: pg.evaluate(s)
        # ---- MAJIN
        for vw, vh in ((1440, 900), (1280, 720), (390, 844)):
            c, pg, E, H = await ctx(b, viewport={'width': vw, 'height': vh}); await pg.goto(U + 'majin.html'); await W(pg, 600)
            m = await J(pg, """async()=>{const Q=['[data-bench]','[data-air]','[data-con]','[data-hub]','[data-u2]','[data-u3]','[data-state]','.mj-do'],seen=Q.map(()=>new Set());let sh=0,rt=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>sh+=e.value)).observe({type:'layout-shift'});new MutationObserver(m=>rt+=m.length).observe(document.querySelector('[data-wires]'),{childList:true});let run=true;(function f(){Q.forEach((s,i)=>{const r=document.querySelector(s).getBoundingClientRect();seen[i].add([r.x,r.y+scrollY,r.width,r.height].map(v=>v.toFixed(2)).join())});if(run)requestAnimationFrame(f)})();const w=t=>new Promise(r=>setTimeout(r,t)),k=s=>document.querySelector(s).click();await w(15500);k('[data-sw=lever]');await w(1500);const st=document.querySelector('[data-state]').textContent;k('[data-sw=fault]');await w(700);k('[data-sw=fault]');k('[data-sw=jam]');await w(500);k('[data-sw=jam]');k('[data-sw=lever]');await w(1300);k('[data-sw=power]');await w(400);k('[data-sw=power]');run=false;return {pos:Math.max(...seen.map(s=>s.size)),sh,rt,st,ow:document.documentElement.scrollWidth-innerWidth}}""")
            ok(f'the bench does not move during a full test at {vw}x{vh}', m['pos'] == 1 and m['sh'] == 0 and m['rt'] == 0 and m['st'] == 'DOWN AND LOCKED' and m['ow'] <= 0 and not E, (m, E[:2])); await c.close()
        c, pg, E, H = await ctx(b); await pg.goto(U + 'majin.html'); await W(pg, 600); bad = []
        for n in range(16):
            v = [n >> 3 & 1, n >> 2 & 1, n >> 1 & 1, n & 1]
            for k, w in zip('cabf', v):
                if await pg.get_attribute(f'[data-in={k}]', 'aria-pressed') != ('true' if w else 'false'): await pg.click(f'[data-in={k}]')
            C, A, B, F = v; want = {'blue': not C, 'gl': C and A, 'gn': C, 'gr': C and B and not F, 'red': C and (not A or not B or F)}; got = await J(pg, "Object.fromEntries([...document.querySelectorAll('[data-out]')].map(e=>[e.dataset.out,e.classList.contains('on')]))"); rows = await pg.locator('.mj-tt tr.on').count()
            if {k: bool(x) for k, x in want.items()} != got or rows != 1: bad.append((v, got, rows))
        ok('the logic explainer is right for all 16 inputs', not bad, bad); x = await pg.inner_text('.mj'); ok('what it is, why it matters, how it works, logic, designs, files, tests', all(k in x for k in ('What it is', 'Why it matters', 'How the three boards', 'Boolean logic', 'Sketches and 3D', 'Documents and files', 'Tests')))
        bad = []; ls = await J(pg, "[...new Set([...document.querySelectorAll('.mj a[href^=\"majin/\"]')].map(a=>a.href))]")
        for h in ls:
            r = await c.request.get(h); d = await r.body()
            if r.status != 200 or len(d) < 4000: bad.append((h, r.status, len(d)))
            if h.endswith('.pdf') and not d.startswith(b'%PDF'): bad.append(h)
            if h.endswith('.zip'): zipfile.ZipFile(io.BytesIO(d)).testzip()
        ok(f'all {len(ls)} files open', not bad and len(ls) >= 9, bad); await pg.locator('.mj-gal').scroll_into_view_if_needed(); await pg.locator('.mj-gal figure').last.scroll_into_view_if_needed(); await W(pg, 700); ok('six designs load', await J(pg, "[...document.querySelectorAll('.mj-gal img')].filter(i=>i.naturalWidth>200).length") == 6)
        await pg.locator('[data-3d]').scroll_into_view_if_needed(); await W(pg, 300); d0 = await J(pg, "+document.querySelector('[data-3d] canvas').dataset.drawn"); await pg.click('[data-g]'); await W(pg, 1500); d1 = await J(pg, "+document.querySelector('[data-3d] canvas').dataset.drawn"); await W(pg, 500); d2 = await J(pg, "+document.querySelector('[data-3d] canvas').dataset.drawn"); ok('the 3D model moves when asked and rests after', d1 > d0 + 3 and d2 == d1, (d0, d1, d2)); ok('no errors', not E, E[:3]); await c.close()
        await b.close()
    print(f'{sum(R)}/{len(R)} passed'); raise SystemExit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
