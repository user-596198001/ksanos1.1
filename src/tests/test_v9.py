"""KSAN 9 tests: shell, looks, sign-in dashboard, RuneScape tracker (Wise Old Man is simulated), garage.
Serve the site folder on port 8765, then:  python3 test_v9.py"""
import asyncio, json
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; R = []; NOW = '2026-12-23T04:00:00.000Z'
def ok(n, c, x=''): R.append(bool(c)); print('ok  ' if c else 'FAIL', n, '' if c else x)
SK = ['attack','defence','strength','hitpoints','ranged','prayer','magic','cooking','woodcutting','fletching','fishing','firemaking','crafting','smithing','mining','herblore','agility','thieving','slayer','farming','runecrafting','hunter','construction','sailing']
def snap():
    s = {k: dict(metric=k, experience=2000000, rank=1000, level=80) for k in SK}; s['agility'].update(experience=1100000, level=73); s['woodcutting'].update(experience=2300000, level=81)
    s['overall'] = dict(metric='overall', experience=54000000, rank=1200000, level=1900); return s
def gained():
    d = {k: dict(metric=k, experience=dict(gained=0, start=1, end=1), level=dict(gained=0)) for k in SK}
    d['woodcutting'] = dict(experience=dict(gained=300000, start=2000000, end=2300000), level=dict(gained=1)); d['attack'] = dict(experience=dict(gained=281055, start=-1, end=281055), level=dict(gained=59))
    d['overall'] = dict(experience=dict(gained=300000, start=1, end=2), level=dict(gained=1)); return dict(startsAt=NOW, endsAt=NOW, data=dict(skills=d))
async def ctx(b, wom=None, init='', **k):
    c = await b.new_context(viewport=k.pop('viewport', {'width': 1440, 'height': 900}), service_workers='block', **k); hits = []
    await c.add_init_script("try{if(top===self&&!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');sessionStorage.setItem('archive-auth','1');sessionStorage.setItem('ksan.booted','1');localStorage.setItem('ksan.v6.welcome','1');" + init + "}}catch(e){}")
    async def rt(r):
        u = r.request.url
        if 'localhost' in u: return await r.continue_()
        if 'wiseoldman' in u and wom:
            hits.append(r.request.method + ' ' + u); H = {'access-control-allow-origin': '*'}
            if wom == 429: return await r.fulfill(status=429, headers=H, body='{}')
            if 'timeline' in u: j = [dict(value=54000000, rank=1, date=NOW), dict(value=53000000, rank=1, date='2026-12-01T00:00:00Z')]
            elif 'gained' in u: j = gained()
            else: j = dict(username='777keiks', type='regular', build='def1', combatLevel=78, ehp=117, ehb=0, updatedAt=NOW, latestSnapshot=dict(data=dict(skills=snap(), bosses=dict(wintertodt=dict(kills=9), zulrah=dict(kills=0)))))
            return await r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps(j))
        await r.abort()
    await c.route('**/*', rt); pg = await c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e))); return c, pg, E, hits
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); W = lambda pg, t=500: pg.wait_for_timeout(t)
        # ---- shell; an existing v8 user's settings and data survive
        c, pg, E, _ = await ctx(b, init="localStorage.setItem('archive-theme','light');localStorage.setItem('ksan.settings',JSON.stringify({v3:true,v6:1,wallpaper:'dots',accent:'orange',plane:true,clock24:false,units:'imperial',dockApps:['notes','chess']}));localStorage.setItem('ksan.garage.saved',JSON.stringify({m2:1200}));localStorage.setItem('ksan.cat',JSON.stringify({name:'Mochi',joy:50,food:50,nrg:80,t:Date.now(),pets:3}));")
        await pg.goto(U + 'os.html'); await W(pg, 1500); S = await pg.evaluate("KSANStore.read('ksan.settings')")
        ok('no plane in the page, styles or settings', await pg.locator('.plane,[data-plane]').count() == 0 and 'plane' not in S)
        ok('a v8 user keeps clock, units and pinned apps', S['clock24'] is False and S['units'] == 'imperial' and S['dockApps'] == ['notes', 'chess'], S)
        ok('one bar: the top bar is gone and its buttons are in the tray', not await pg.locator('.topbar').is_visible() and await pg.locator('.tb-tray [data-search], .tb-tray [data-bell], .tb-tray [data-look], .tb-clock').count() == 4)
        ok('signing in lands on Home with no windows open', await pg.locator('.os-home .db').is_visible() and await pg.locator('.os-win:visible').count() == 0)
        ok('dark for everyone by default, once', await pg.evaluate("[document.documentElement.dataset.theme,localStorage.getItem('ksan.v9')].join()") == 'dark,2'); ok('no icons on the desktop', not await pg.locator('.os-icons').is_visible()); ok('Home groups Today, School and projects, Life', await pg.locator('.db-col > h3').all_inner_texts() == ['Today', 'School and projects', 'Life'])
        await pg.evaluate("KSAN_CORE.openApp('files')&&0"); await W(pg); ok('apps open full screen', await pg.evaluate("document.querySelector('.os-win[data-app=files]').offsetWidth===innerWidth")); await pg.reload(); await W(pg, 1300); ok('a reload keeps the app you were in', await pg.locator('.os-win[data-app=files]').is_visible()); await pg.evaluate("KSAN_CORE.closeWin('files')"); await W(pg, 400)
        n = await pg.evaluate("[document.documentElement.dataset.theme,getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),document.documentElement.dataset.wall]"); ok('Night is graphite and orange', n == ['dark', '#ff6a26', 'carbon'], n)
        await pg.click('[data-look]'); await W(pg, 200); n = await pg.evaluate("[document.documentElement.dataset.theme,document.documentElement.dataset.wall]"); ok('Day is the foothills', n == ['light', 'foothills'], n)
        await pg.click('[data-look]'); await W(pg, 200)
        await pg.evaluate("KSAN_CORE.openApp('files')&&0"); await W(pg); await pg.evaluate("KSAN_CORE.openApp('notes')&&0"); await W(pg)
        B = await pg.evaluate("[...document.querySelectorAll('.os-win.is-front .win-ctrl button')].map(b=>[b.getBoundingClientRect().left,b.getAttribute('aria-label').split(' ')[0]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join()"); x = await pg.locator('.os-win.is-front .win-ctrl').bounding_box(); y = await pg.locator('.os-win.is-front').bounding_box(); ok('window buttons are on the left: close, minimise, maximise', B == 'Close,Minimize,Maximize' and x['x'] - y['x'] < 30, B)
        await pg.click('.dock-item[data-open=command]'); await W(pg, 300); ok('Home puts every window away and closes none', await pg.locator('.os-win:visible').count() == 0 and await pg.locator('.os-win').count() == 2)
        await pg.click('.task[data-task=files]'); await pg.click('.task[data-task=notes]'); await W(pg, 300)
        await pg.click('.task[data-task=notes]'); await W(pg, 300); ok('the front window\'s taskbar button minimises it', not await pg.locator('.os-win[data-app=notes]').is_visible()); await pg.click('.task[data-task=notes]'); await W(pg, 300); ok('and restores it', await pg.locator('.os-win[data-app=notes]').is_visible())
        await pg.click('[data-launch]'); await pg.keyboard.type('calcu'); await W(pg, 200); await pg.keyboard.press('Enter'); await W(pg); ok('Start search opens an app with Enter', await pg.locator('.os-win.is-front[data-app=calculator]').count() == 1)
        x = await pg.locator('.os-win.is-front .win-bar').bounding_box(); await pg.mouse.move(x['x'] + 90, x['y'] + 12); await pg.mouse.down(); await pg.mouse.move(x['x'] + 190, x['y'] + 82, steps=6); await pg.mouse.up(); await W(pg, 200)
        g = await pg.evaluate("(()=>{const w=document.querySelector('.os-win.is-front'),r=w._glass.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top)]})()"); ok('window glass stays lined up with the wallpaper after a drag', all(abs(v) <= 2 for v in g), g)
        await pg.evaluate("KSAN_CORE.openApp('settings')&&0"); await W(pg); await pg.click('[data-s=desktop]'); await pg.click('[data-seg=shell][data-val=dock]'); await W(pg, 300); ok('the floating dock can be switched on', await pg.locator('.os > .dock').is_visible()); await pg.click('[data-seg=shell][data-val=bar]'); await W(pg, 300); ok('and off', await pg.locator('.taskbar > .dock').count() == 1)
        # ---- Lounge
        for th in ('dark', 'light'):
            await pg.evaluate("t=>localStorage.setItem('archive-theme',t)", th); await pg.goto(U + 'apps/casino/index.html?embed=1'); await W(pg, 700); n = await pg.evaluate("[document.documentElement.dataset.theme,getComputedStyle(document.querySelector('h1')).fontFamily.includes('Geist'),document.documentElement.innerHTML.includes('Cormorant')]"); ok('the Lounge follows ' + th + ' and uses KSAN type', n == [th, True, False], n)
        await pg.goto(U + 'apps/casino/index.html?embed=1#pet'); await W(pg, 700); ok('Byte is gone from the Lounge', 'Byte' not in await pg.inner_text('body') and await pg.locator('[data-nav=pet]').count() == 0)
        ok('no script errors in the shell', not E, E); await c.close()
        # ---- avionics career
        c, pg, E, _ = await ctx(b, init="sessionStorage.setItem('ksan.dash','1');"); await pg.goto(U + 'os.html'); await W(pg, 1300); await pg.evaluate("KSAN_CORE.openApp('career')&&0"); await W(pg, 900)
        T = await pg.inner_text('.cr'); ok('career: the route, with 30 months to go', '30 months' in T and 'Lowest mark so far' in T and await pg.locator('.cr input[type=checkbox]').count() == 0, T[:200])
        async def log(h, civ, spec, signed, wo='bench'):
            f = '[data-lf] '; await pg.fill(f + '[name=h]', str(h)); await pg.fill(f + '[name=type]', 'Test type'); await pg.fill(f + '[name=reg]', 'c-test'); await pg.select_option(f + '[name=ata]', '34'); await pg.select_option(f + '[name=task]', 'DME check'); await pg.fill(f + '[name=wo]', wo)
            await pg.set_checked(f + '[name=civil]', civ); await pg.set_checked(f + '[name=spec]', spec); await pg.set_checked(f + '[name=ok]', signed); await pg.click(f + '.btn.primary'); await W(pg, 120)
        await pg.click('[data-ct=log]'); await log(15, True, True, False); z = await pg.inner_text('.cr-sum'); ok('an entry adds hours', '15.0 hours' in z, z)
        await log(15, False, False, True, '=SUM(A1)'); z = await pg.inner_text('.cr-sum'); ok('military and non-avionics hours only count to the total', '30.0 hours' in z and z.count('15.0') == 2, z)
        async with pg.expect_download() as dl: await pg.click('[data-csv]')
        csv = open(await (await dl.value).path(), encoding='utf-8-sig').read(); ok('CSV export has both entries and no live formulas', csv.count('C-TEST') == 2 and '"\'=SUM(A1)"' in csv, csv)
        await pg.locator('[data-le]').first.click(); await W(pg, 150); await pg.fill('[data-lf] [name=h]', '5'); await pg.click('[data-lf] .btn.primary'); await W(pg, 150); ok('editing changes the entry instead of adding one', await pg.locator('.cr-t tbody tr').count() == 2)
        await pg.click('[data-ct=exams]'); q = '[data-ef=REGS] '; await pg.fill(q + '[name=d]', '2026-01-31'); await pg.fill(q + '[name=s]', '60'); await pg.click(q + 'button'); await W(pg, 100); ok('first fail: 30-day wait', '2026-03-02' in await pg.inner_text('.cr-exs')); await pg.fill(q + '[name=d]', '2026-04-10'); await pg.fill(q + '[name=s]', '69'); await pg.click(q + 'button'); await W(pg, 100); ok('second fail: six months', '2026-10-10' in await pg.inner_text('.cr-exs')); await pg.fill(q + '[name=d]', '2026-11-01'); await pg.fill(q + '[name=s]', '70'); await pg.click(q + 'button'); await W(pg, 100); ok('70 passes', 'Passed' in await pg.inner_text('.cr-exs'))
        await pg.click('[data-ct=study]'); ok('the study guide lists topics', await pg.locator('.cr-guide li').count() > 15)
        # ---- resume
        await pg.evaluate("KSAN_CORE.openApp('resume')&&0"); await W(pg, 900); T = await pg.inner_text('.os-win[data-app=resume]'); ok('one resume, no placeholders, no name or contact details', 'M.A.J.I.N CB' in T and 'first-call resolution by 18%' in T and not any(x in T.lower() for x in ('your headline', '20xx', '@', '403)')), T[:200])
        await pg.evaluate("KSANStore.write('ksan.resume.v2',{title:'Mine',tagline:'x',sections:[],side:[]})"); await pg.evaluate("KSAN_CORE.closeWin('resume')"); await W(pg, 300); await pg.evaluate("KSAN_CORE.openApp('resume')&&0"); await W(pg, 700); a = 'Mine' in await pg.inner_text('.cv'); await pg.click('[data-cvnew]'); await W(pg, 200); ok('an edited resume is offered the update and kept', a and 'Avionics Technology student' in await pg.inner_text('.cv') and await pg.evaluate("KSANStore.read('ksan.resume.v2.old').title") == 'Mine'); ok('no script errors in career or resume', not E, E); await c.close()
        # ---- phone
        c, pg, E, _ = await ctx(b, viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); await pg.goto(U + 'os.html'); await W(pg, 1500); await pg.evaluate("KSAN_CORE.openApp('career')&&0"); await W(pg, 700); w = await pg.evaluate("[innerWidth,document.querySelector('.os-win.is-front').offsetWidth,document.documentElement.scrollWidth]"); ok('phone: windows fill the screen, nothing scrolls sideways', w[1] == w[0] and w[2] <= w[0], w)
        await pg.goto(U + 'garage.html?embed=1'); await W(pg, 1000); w = await pg.evaluate("[innerWidth,document.documentElement.scrollWidth]"); ok('phone: the garage fits', w[1] <= w[0], w); ok('phone: no script errors', not E, E); await c.close(); await b.close()
        print('passed', sum(R), 'of', len(R))
asyncio.run(main())
