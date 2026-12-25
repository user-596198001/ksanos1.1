# executed from build.py: the public employer portfolio (portfolio.html), its four project pages (work-*.html) and the resume source for portfolio_pdf.py
# This is the only part of the site that carries a name and contact details. Change them on the next three lines.
import json as _json, subprocess as _sp
ME = 'Khalid Abdalla'
TEL, TELH, MAIL = '+1 403 1234567', 'tel:+14031234567', 'ks@596198001.xyz'
_js = open('/home/claude/ksan-src/academics.js').read()
_off = {m[0]: (m[1], float(m[2])) for m in __import__('re').findall(r"'([A-Z]{4} \d{3})': \['([^']+)', ([\d.]+)\]", _js)}
_fin = {a: float(b) for a, b in __import__('re').findall(r"'([A-Z]{4} \d{3})': '([\d.]+)'", _js[_js.index('var FINALS'):_js.index('var PLAN')])}
T1 = ['AERO 220', 'ELCM 355', 'ELCM 356', 'ELEC 214', 'ELTR 216', 'ELTR 235', 'ELTR 236', 'STDP 215', 'STDP 224']; T2 = ['AREG 250', 'DATA 310', 'DFTG 250', 'DIGI 235', 'DIGI 236', 'ELCM 250', 'ELTR 259', 'ELTR 260', 'STDP 283']
HANDS = ['ELCM 356', 'ELTR 236', 'STDP 224', 'DIGI 236', 'ELTR 260', 'STDP 283', 'DFTG 250']; THEORY = [c for c in T1 + T2 if c not in HANDS]
assert len(_fin) == 18 and set(_fin) == set(T1 + T2)
avg = lambda L: sum(_fin[c] * _off[c][1] for c in L) / sum(_off[c][1] for c in L)
AVG, AH, AT, A1, A2 = [f'{avg(L):.0f}' for L in (T1 + T2, HANDS, THEORY, T1, T2)]; CR = sum(_off[c][1] for c in T1 + T2)
print('portfolio averages', avg(T1 + T2), avg(HANDS), avg(THEORY), avg(T1), avg(T2), CR)

# ---------------------------------------------------------------- resume: one source for the tab and the PDF
RS_SUM = 'Aviation professional with airline cabin operations, crew training and safety experience since 2018, now specializing in avionics. Hands-on background in wire harness fabrication, control and indication logic, embedded systems and technical documentation. Completing the Avionics Technology diploma at SAIT toward an AME-E licence.'
RS_PROJ = [('M.A.J.I.N CB, landing gear control and warning system', 'Dec 2026', '1st place, DIGI 236 project competition, SAIT', ['Three ESP32 boards: gear hub, touch display and camera, with a checksum on every radio packet', 'Three servo-driven legs, position switches on the main gear, six-lamp indication and fault injection', 'Gear logic checked with 43 simulated tests and a 4,000-event randomised run']),
           ('ESP32 sweeping radar with Wi-Fi dashboard', 'Dec 2026', '', ['Ultrasonic sensor on a servo, zoned buzzer and a live radar page served by the board itself', 'Sweep, sensing and sound run on separate timers; box, lid and mount designed and 3D-printed']),
           ('Aircraft wiring harness', '2026', '', ['Fabricated to a wiring diagram: crimped and soldered terminations, shields, ground stud, lacing, heat shrink', 'MS3126 and D-sub connectors, 20 and 22 AWG, continuity tested']),
           ('Aircraft headset tester', '2026', '', ['Board soldering, panel wiring and final assembly to the build manual'])]
RS_EDU = [('Avionics Technology diploma', '2026 to present', 'SAIT, Calgary. Accredited by Transport Canada', [f'First year complete, {AVG}% average across 18 courses, {AH}% in labs, shop and drafting', 'Ramp-check procedures for VOR, ILS, ADF, DME and transponder', 'AutoCAD electrical drawing, including a Cessna 180 panel upgrade to a Garmin G600 display']),
          ('B.Sc. Biomedicine, coursework completed, no degree conferred', 'University of Calgary, GPA 3.92, honours', '', []), ('B.Ed. Secondary Education, coursework completed', 'Ateneo de Davao University, GPA 3.87, honours', '', [])]
RS_EXP = [('Shift Leader', 'Sep 2025 to present', 'High Tide Inc. Licensed, provincially regulated retail', ['Lead the shift: open and close, assign tasks and coach new staff', 'Follow set procedures in a regulated workplace, with ID, age and purchase-limit checks on every sale', 'Count cash and inventory, and keep accurate records that can be audited']),
          ('Client Services Officer, Taxpayer Services', 'Oct 2022 to Jun 2024', 'Canada Revenue Agency', ['Resolved 90 to 120+ inquiries a day at 95%+ accuracy', 'Coached live agents: satisfaction up 15%, escalations down 22%', "Commissioner's Award, Top Training Facilitator (2023)"]),
          ('Senior Flight Attendant, Line Support Training Assistant', 'Jun 2022 to Feb 2024', 'Lynx Air, Calgary', ['Led 300+ flights with full safety compliance (CATSA/TSA)', 'Developed onboarding and safety training that cut in-flight incidents by 25%', 'Led emergency-response simulations and kept manuals current']),
          ('Private Security Officer, Loss Prevention', 'Dec 2019 to Jul 2021', 'Vaughan Investigations, Calgary', ['Wrote case documentation and reports that supported legal proceedings']),
          ('Junior Flight Attendant', 'Nov 2018 to Mar 2020', 'WestJet mainline, Calgary', ['1,300+ hours on the Boeing 737, 767 and 787 with 95% guest satisfaction', "Owner's Moment Award, Exceptional Service (2019)"])]
RS_SIDE = [('Technical', 'Wiring diagrams, crimping, soldering, shielding and lacing. Fault finding. ESP32 firmware in Arduino C++. Digital logic. AutoCAD electrical drawing. 3D CAD and printing.'), ('Certificates', 'WHMIS, OHSA, CPR and AED, Government Reliability Clearance, RAIC eligible.'), ('Languages', 'English (native), Filipino (Tagalog, Bisaya, Maguindanaon), Arabic.')]
def rs_items(L): return ''.join(f'<div class="r-i"><h4><b>{a}' + (f'<i>{o}</i>' if o else '') + f'</b><span>{w}</span></h4>' + ('<ul>' + ''.join(f'<li>{b}</li>' for b in B) + '</ul>' if B else '') + '</div>' for a, w, o, B in L)
RESUME = f'<h2>{ME}</h2><p class="r-c"><a href="{TELH}">{TEL}</a> <a href="mailto:{MAIL}">{MAIL}</a> <span>Calgary, Alberta</span></p><p class="r-s">{RS_SUM}</p><h3>Projects</h3>{rs_items(RS_PROJ)}<h3>Education</h3>{rs_items(RS_EDU)}<h3>Experience</h3>{rs_items(RS_EXP)}<h3>Skills and certificates</h3><dl>' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in RS_SIDE) + '</dl>'
open('/tmp/resume-doc.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{ME}, resume</title><meta name="author" content="{ME}"><style>@page{{size:letter;margin:.5in}}body{{font:9pt/1.36 Helvetica,Arial,"Liberation Sans",sans-serif;color:#000;margin:0}}h2{{font-size:19pt;line-height:1.1;margin:0 0 3pt;color:#12305e}}.r-s{{margin:0 0 4pt}}.r-c{{margin:0 0 4pt}}.r-c a,.r-c span{{color:#000;text-decoration:none;margin-right:14pt}}h3{{font-size:10.5pt;color:#12305e;margin:8pt 0 3pt;padding-bottom:1.5pt;border-bottom:.8pt solid #12305e}}h4{{font-size:9pt;margin:4pt 0 0;display:flex;justify-content:space-between}}h4 span,h4 i{{font-weight:400;font-style:normal}}h4 i::before{{content:', '}}h4 b{{padding-right:12pt}}p{{margin:0}}ul{{margin:1pt 0 0;padding-left:12pt}}dl{{display:grid;grid-template-columns:66pt 1fr;gap:2pt 6pt;margin:3pt 0 0}}dt{{font-weight:700}}dd{{margin:0}}</style></head><body>{RESUME}</body></html>''')


# ---------------------------------------------------------------- shared frame. Every portfolio file sits at the top level: no folder to lose in an upload
WORKS = [('work-majin.html', 'M.A.J.I.N CB'), ('work-radar.html', 'ESP32 radar'), ('work-harness.html', 'Wiring harness'), ('work-headset.html', 'Headset tester')]
NAVP = [('profile', 'Profile'), ('projects', 'Projects'), ('capabilities', 'Capabilities'), ('training', 'Training'), ('experience', 'Experience')]
def ehead(title, desc, css, theme='dark'):
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="{theme}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0f0d0a">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <title>{title}</title>
  <link rel="icon" type="image/svg+xml" href="portfolio-icon.svg">""" + ''.join(f'\n  <link rel="stylesheet" href="{c}">' for c in css) + '\n</head>\n'
def ebar(home='', cur=''):
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="bar" data-bar><button type="button" class="menu" data-menu aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Portfolio">""" + ''.join(f'<a href="{home}#{k}"' + (' aria-current="true"' if k == cur else '') + f'>{n}</a>' for k, n in NAVP) + f"""<a href="portfolio-resume.html" target="_blank" rel="noopener">Resume</a></nav>
<a class="me" href="{home or '#top'}">{ME}</a><p class="reach"><a href="{TELH}">{TEL}</a><a href="mailto:{MAIL}">{MAIL}</a></p></header>
"""
EFOOT = f'<footer class="foot"><p>{ME}</p><p>Calgary, Alberta</p><p><a href="{TELH}">{TEL}</a></p><p><a href="mailto:{MAIL}">{MAIL}</a></p></footer>\n'
def emp(fn, title, body, css, scripts):
    i = [w[0] for w in WORKS].index(fn); nx = WORKS[(i + 1) % 4]
    h = ehead(f'{title} | {ME}', f'{title}: project record by {ME}, avionics.', ('style.css',) + css + ('portfolio.css',), 'light') + '<body class="work">\n' + ebar('portfolio.html', 'projects') + f'<main id="main" class="sheet">{body}\n<nav class="next" aria-label="More projects"><a href="portfolio.html#projects">All projects</a><a href="{nx[0]}"><span>Next project</span>{nx[1]}</a></nav></main>\n' + EFOOT + ''.join(f'<script src="{s}" defer></script>\n' for s in scripts + ('portfolio.js',)) + '</body>\n</html>\n'
    open(fn, 'w').write(h)
emp('work-majin.html', 'M.A.J.I.N CB', majin_body, ('majin.css',), ('majin.js', 'majin-page.js'))
emp('work-radar.html', 'ESP32 sweeping radar', radar_body, ('majin.css', 'radar.css', 'work.css'), ('radar-page.js', 'stl-view.js'))
emp('work-harness.html', 'Aircraft wiring harness', HAR, ('majin.css', 'work.css'), ('work.js',))
emp('work-headset.html', 'Aircraft headset tester', HST, ('majin.css', 'work.css'), ('work.js',))
open('portfolio-icon.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#14110d"/><rect x="9" y="5.500" width="14" height="21" rx="7" fill="none" stroke="#f3e6cc" stroke-width="2.400"/><path d="M11 17h10v2a5 5 0 0 1-10 0z" fill="#f0a850"/></svg>')

# ---------------------------------------------------------------- projects: one pinned picture beside four write-ups
def spec(R): return '<dl class="spec">' + ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in R) + '</dl>'
PROJ = [('work-majin.html', 'portfolio-panel.webp', 'Rendered illustration of a landing gear panel with three green lamps and a gear lever', 'M.A.J.I.N CB', 'Landing gear control, indication and warning',
         'A three-board landing gear system for an F-22 scale model. A main leg shows down and locked only after full commanded travel and confirmation from its own position switch. Any disagreement drives an unsafe warning.',
         [('Controllers', 'Three ESP32 boards, checksum on every radio packet'), ('Actuation', 'Three servos, position switches on both main legs'), ('Indication', 'Six lamps, touch display, read-only Wi-Fi page'), ('Verification', '43 simulated tests, 4,000-event randomised run'), ('Result', '1st place, DIGI 236 project competition, December 2026')], 'Operate the landing gear', 'Three greens', 'Illustration'),
        ('work-radar.html', 'portfolio-parts.webp', 'The five printed radar parts, rendered from their print files', 'ESP32 sweeping radar', 'Proximity detection with aural warning',
         'A servo-swept ultrasonic sensor with zoned aural alerts and a self-hosted Wi-Fi display. Sweep, ranging and tone run on independent timers, so a warning never waits for the sweep to finish.',
         [('Coverage', '15° to 165°, one degree every 20 ms'), ('Alert zones', '40, 20 and 10 cm, with 2 cm release margin'), ('Display', 'Live radar page served by the board, no app or router'), ('Enclosure', 'Five parts designed and 3D-printed'), ('Status', 'Verified on hardware, December 2026')], 'Run the radar', 'Printed parts', 'From the print files'),
        ('work-harness.html', 'portfolio-harness.webp', 'Rendered illustration of a laced wire bundle, a circular connector and a ground stud', 'Aircraft wiring harness', 'Fabrication from a wiring diagram',
         'A complete harness fabricated from the wiring diagram alone: contact crimping and insertion, solder terminations, shield terminations, ground stud build-up, lacing and heat shrink.',
         [('Connectors', 'MS3126 circular and D-sub'), ('Wire', '20 and 22 AWG'), ('Terminations', 'Crimp, solder cup, shield, ring terminal'), ('Reference', 'Ground stud stack per AC 43.13-1B, chapter 11'), ('Test', 'End-to-end continuity')], 'Trace a fault', 'Bundle and stud', 'Illustration'),
        ('work-headset.html', 'portfolio-tester.webp', 'Rendered illustration of a headset tester panel with a NATO jack, mic and phone jacks', 'Aircraft headset tester', 'Bench test equipment',
         'A portable tester that separates a headset fault from an aircraft audio fault before a panel is opened. Board soldering, front panel wiring and final assembly completed to the build manual.',
         [('Interfaces', 'NATO single plug, separate mic and phone jacks'), ('Wiring', '14 point-to-point connections'), ('Checks', 'Microphone and earphone circuits'), ('Scope', 'Soldering, wiring, assembly')], 'Follow the wiring', 'Front panel', 'Illustration')]
def callout(a, b): return f'<div class="tb" aria-hidden="true"><span>Subject<b>{a}</b></span><span>Basis<b>{b}</b></span></div>'
def proj(i, p):
    h, im, alt, n, s, t, S, go, c1, c2 = p
    return f"""<article data-p="{i}" id="{h[5:-5]}"><img class="inl" src="{im}" width="1620" height="1012" alt="" loading="lazy"><p class="kind">{s}</p><h3><a href="{h}">{n}</a></h3><p class="big">{t}</p>{spec(S)}<a class="go" href="{h}">{go}</a></article>"""
PIN = ''.join(f'<figure data-f="{i}"' + (' class="on"' if not i else '') + f'><img src="{p[1]}" width="1620" height="1012" alt="{p[2]}" loading="lazy">{callout(p[8], p[9])}</figure>' for i, p in enumerate(PROJ))

# ---------------------------------------------------------------- capabilities, training, experience
CAPS = [('Wire harness fabrication', 'Crimped and soldered terminations, shields, ground studs, lacing and heat shrink, worked from wiring diagrams.', [('work-harness.html', 'Wiring harness'), ('work-headset.html', 'Headset tester')], 'STDP 283'),
        ('Troubleshooting', 'Isolate, confirm, correct, record. Faults are documented with their cause and fix so the next technician starts ahead.', [('work-radar.html#fixes', 'Radar fault log'), ('work-harness.html#find', 'Fault-tracing bench')], 'ELTR 236'),
        ('Control and indication logic', 'Fail-safe indication, interlocks and disagreement warnings, specified with Boolean equations and truth tables before any code.', [('work-majin.html#logic', 'Gear logic')], 'DIGI 236'),
        ('Embedded systems', 'ESP32 firmware in Arduino C++: non-blocking timing, radio links with error checking, touch displays and self-hosted dashboards.', [('work-majin.html#code', 'Gear firmware'), ('work-radar.html#code', 'Radar firmware')], 'DIGI 236'),
        ('Avionics ramp testing', 'VOR, ILS, ADF, DME and transponder ramp-check procedures, using test sets such as the IFR 4000.', [], 'ELCM 356'),
        ('Drafting and design', 'AutoCAD electrical drawing, including a Cessna 180 panel upgrade to a Garmin G600 display. Enclosures modelled, printed and revised.', [('work-radar.html#parts', 'Printed parts in 3D')], 'DFTG 250'),
        ('Technical documentation', 'Technical documents covering purpose, wiring, logic, test results and known faults. Training manuals kept current at Lynx Air.', [('work-majin.html#files', 'Gear documents')], None),
        ('Crew and safety', 'Emergency drills, crew training and procedural discipline from airline operations, with recognition for training and for service.', [('#experience', 'Experience')], None)]
def cap(n, t, L, c): return f'<li><h3>{n}</h3><div><p>{t}</p>' + ('<p class="ev">' + ''.join(f'<a href="{h}">{x}</a>' for h, x in L) + '</p>' if L else '') + '</div>' + (f'<p class="mk"><b>{_fin[c]:.0f}%</b>{_off[c][0]}</p>' if c else '') + '</li>'
def grow(c):
    v = _fin[c]; return f'<li style="--v:{(v - 50) * 2:.2f}%"><span class="n">{_off[c][0]}<small>{c}</small></span><i class="b"></i><b>{round(v, 1):g}</b></li>'
def gset(k, cols): return f'<div class="gs" data-set="{k}"' + (' hidden' if k != 'kind' else '') + '>' + ''.join(f'<section><h3>{n}<span>{a}% average</span></h3><ol>{"".join(grow(c) for c in sorted(L, key=lambda c: -_fin[c]))}</ol></section>' for n, a, L in cols) + '</div>'
ROLES = [('2026 to present', 'Avionics Technology, SAIT', 'Transport Canada accredited diploma program. First year complete.'), ('2025 to present', 'Shift Leader, High Tide Inc.', 'Licensed, provincially regulated retail. Shift supervision, compliance checks and auditable records.'), ('2022 to 2024', 'Senior Flight Attendant and Line Support Training Assistant, Lynx Air', 'Led 300+ flights. Developed onboarding and safety training, led emergency-response simulations, kept manuals current.'), ('2022 to 2024', 'Client Services Officer, Canada Revenue Agency', "Taxpayer services at 95%+ accuracy. Commissioner's Award, Top Training Facilitator, 2023."), ('2019 to 2021', 'Private Security Officer, Vaughan Investigations', 'Loss prevention, case documentation and reports used in legal proceedings.'), ('2018 to 2020', 'Flight Attendant, WestJet', "1,300+ hours on the Boeing 737, 767 and 787. Owner's Moment Award, 2019.")]
RESPDF = 'Khalid-Abdalla-resume.pdf'
pf = f"""<body class="pf" id="top">
{ebar()}<main id="main">
<section class="flight" data-flight aria-label="Introduction">
  <div class="stage"><img class="still" src="portfolio-cabin.webp" width="1200" height="675" alt="Rendered aircraft cabin sidewall at dusk. As the page scrolls, the panel lifts away to show the wiring behind it." fetchpriority="high"><canvas data-cv aria-hidden="true"></canvas><div class="shade"></div>
    <div class="beat a" data-beat="0"><h1><span>Khalid</span> <span>Abdalla</span></h1><p class="l">Avionics and aircraft electrical systems.<br>In aviation since 2018.</p><p class="r"><span>Calgary, Alberta</span><a href="#profile" data-skip>Scroll to look behind the panel</a></p></div>
    <div class="beat b" data-beat="1" aria-hidden="true"><p>Years on this side of the panel.</p></div>
    <div class="beat c" data-beat="2"><p>Now this one.</p><a href="work-majin.html" class="go">Open M.A.J.I.N CB</a></div>
  </div>
</section>
<section class="dark" id="profile"><div class="in">
  <h2 class="state" data-res>Airline operations taught me what an aircraft has to do. Avionics is how it keeps doing it.</h2>
  <div class="two"><p>I came to maintenance from the operating side. At WestJet and Lynx Air I flew the line, trained crew and ran emergency drills in an environment where the procedure is the job. That discipline carries straight into wiring, test and documentation.</p><p>Today I work on control and indication systems, harness fabrication and embedded electronics while completing the Avionics Technology diploma at SAIT. Next is an <span class="nw">AME-E</span> licence, followed by the FAA Airframe and Powerplant certificate.</p></div>
  <dl class="nums"><div><dt>Flights led as senior crew</dt><dd>300+</dd></div><div><dt>Hours on the 737, 767 and 787</dt><dd>1,300+</dd></div><div><dt>Average in labs, shop and drafting</dt><dd>{AH}%</dd></div><div><dt>DIGI 236 project competition, 2026</dt><dd>1st</dd></div></dl>
</div></section>
<section class="draw" id="projects"><div class="pin" aria-hidden="false">{PIN}<p class="count" aria-hidden="true"><b data-n>1</b> of 4</p></div>
  <div class="col"><h2 data-res>Projects</h2>{''.join(proj(i, p) for i, p in enumerate(PROJ))}</div></section>
<section class="light" id="capabilities"><div class="in"><h2 data-res>Capabilities</h2><p class="lead">Each one is backed by finished work you can open, a graded course, or both.</p><ul class="caps">{''.join(cap(*c) for c in CAPS)}</ul></div></section>
<section class="light alt" id="training"><div class="in"><h2 data-res>Training record</h2><p class="lead">Avionics Technology, SAIT, first year. {len(_fin)} courses, {AVG}% average, {AH}% across labs, shop and drafting.</p>
  <div class="seg" role="group" aria-label="Group courses by"><button type="button" data-by="kind" aria-pressed="true">Practical and theory</button><button type="button" data-by="term" aria-pressed="false">By term</button></div>
  {gset('kind', [('Labs, shop and drafting', AH, HANDS), ('Theory', AT, THEORY)])}{gset('term', [('Spring and summer 2026', A1, T1), ('Fall 2026', A2, T2)])}
  <p class="fine">Final marks out of 100, bars drawn from 50 to 100, averages weighted by {CR:g} course credits. Self-reported; official transcript on request.</p></div></section>
<section class="dark" id="experience"><div class="in"><h2 data-res>Experience</h2><ol class="roles">{''.join(f'<li><span>{y}</span><div><h3>{r}</h3><p>{t}</p></div></li>' for y, r, t in ROLES)}</ol>
  <p class="acts"><a class="go" href="portfolio-resume.html" target="_blank" rel="noopener">View resume</a><a class="go o" href="{RESPDF}" download>Download PDF</a></p></div></section>
<section class="dark close" id="contact"><div class="in"><div class="say"><h2 data-res>Let’s talk.</h2><ul class="way"><li><a href="{TELH}">{TEL}</a><button type="button" data-copy="{TEL}">Copy</button></li><li><a href="mailto:{MAIL}">{MAIL}</a><button type="button" data-copy="{MAIL}">Copy</button></li></ul></div>
  <button type="button" class="card" data-card aria-pressed="false" aria-label="Profile card. Press to turn it over."><span class="fr"><b>{ME}</b><em>Avionics</em><i>Base<u>Calgary, Alberta</u></i><i>In aviation since<u>2018</u></i><i>Languages<u>English, Filipino, Arabic</u></i><small>Turn over</small></span><span class="bk"><b>Certificates</b><i>Safety<u>WHMIS, OHSA, CPR and AED</u></i><i>Clearance<u>Government Reliability</u></i><i>Airside pass<u>RAIC eligible</u></i><i>In progress<u><span class="nw">AME-E</span> pathway</u></i><small>Turn back</small></span></button></div></section>
</main>
{EFOOT}<script src="portfolio.js" defer></script>
</body>
</html>
"""
open('portfolio.html', 'w').write(ehead(f'{ME} | Avionics', f'{ME}: avionics and aircraft electrical systems, Calgary. Projects, capabilities, training record and resume.', ('portfolio.css',)) + pf)
open('portfolio-resume.html', 'w').write(ehead(f'Resume | {ME}', f'Resume of {ME}, avionics, Calgary.', ('portfolio.css',), 'light') + f'<body class="work res">\n{ebar("portfolio.html")}<main id="main" class="sheet"><p class="acts"><a class="go" href="{RESPDF}" download>Download PDF</a><button type="button" class="go o" data-print>Print</button><a class="back" href="portfolio.html">Back to the portfolio</a></p><article class="r">{RESUME}</article></main>\n{EFOOT}<script src="portfolio.js" defer></script>\n</body>\n</html>\n')
