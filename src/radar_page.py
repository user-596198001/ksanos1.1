# executed from build.py: writes project-esp32-radar.html, the wiring drawing, the PDF source and the firmware zip
def _t(x, y, s, a='start', w='', z=13): return f'<text x="{x}" y="{y}" text-anchor="{a}" font-size="{z}"{" font-weight=" + chr(34) + w + chr(34) if w else ""}>{s}</text>'
def _w(d, c, w=2.4): return f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linejoin="round"/>'
def _b(x, y, w, h, t, s=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="#111" stroke-width="1.8"/>' + _t(x + w / 2, y + 22, t, 'middle', '700', 14) + (_t(x + w / 2, y + 39, s, 'middle', z=12) if s else '')
def _r(x, y, t, v=False): return f'<rect x="{x}" y="{y}" width="{18 if v else 46}" height="{46 if v else 18}" fill="#fff" stroke="#111" stroke-width="1.8"/>' + (_t(x + 26, y + 28, t, z=12) if v else _t(x + 23, y - 6, t, 'middle', z=12))
RADAR_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" font-family="Helvetica, Arial, sans-serif" fill="#111"><rect width="1000" height="560" fill="#fff"/>' + \
  _w('M60 40H950', '#c62828', 4) + _w('M60 520H950', '#111', 4) + _t(60, 30, '+5 V rail, from the bench supply', w='700') + _t(60, 545, 'GND rail, shared by everything', w='700') + \
  _b(60, 150, 170, 240, 'ESP32 DevKit', 'powered by USB') + _t(218, 215, 'GPIO27', 'end', z=12) + _t(218, 255, 'GPIO26', 'end', z=12) + _t(218, 305, 'GPIO13', 'end', z=12) + _t(218, 350, 'GPIO25', 'end', z=12) + _t(145, 380, 'GND', 'middle', z=12) + _t(72, 180 + 30, 'VIN: not', z=11) + _t(72, 224, 'connected', z=11) + _w('M145 390V520', '#111') + \
  _b(560, 80, 190, 110, 'HC-SR04', 'ultrasonic sensor') + _t(572, 143, 'Trig', z=12) + _t(572, 173, 'Echo', z=12) + _t(655, 96 + 88, 'GND', 'middle', z=11) + _t(738, 143, 'VCC', 'end', z=12) + _w('M750 139H780V40', '#c62828') + _w('M655 190V240H800V520', '#111') + \
  _w('M230 211H330V139H560', '#1565c0') + _w('M560 169H500', '#2e7d32') + _r(454, 160, 'R1 1 kΩ') + _w('M454 169H400V251H230', '#2e7d32') + '<circle cx="400" cy="251" r="4" fill="#2e7d32"/>' + _w('M400 251V304M400 320V352', '#2e7d32') + _r(391, 352, 'R2 2 kΩ', True) + _w('M400 398V427M400 445V520', '#111') + \
  _b(560, 270, 190, 70, 'SG90 servo', 'signal, 5 V, GND') + _w('M230 301H350V312H560', '#ef6c00') + _w('M750 290H840V40', '#c62828') + _w('M750 322H770V520', '#111') + \
  _w('M230 346H300V436H470', '#6a1b9a') + _r(470, 427, 'R3 1 kΩ') + _w('M516 436H560', '#6a1b9a') + '<circle cx="582" cy="436" r="24" fill="#fff" stroke="#111" stroke-width="1.8"/>' + _w('M572 420V452M560 436H572M572 430L592 418M572 442L592 454', '#111', 1.8) + _t(612, 448, 'Q1 2N2222', z=12) + _w('M592 454V520', '#111') + _w('M592 418V390H640', '#111') + _b(640, 366, 110, 48, 'Buzzer', '') + _t(695, 405, 'passive', 'middle', z=12) + _w('M750 390H900V40', '#c62828') + '</svg>'
open('radar/radar-wiring.svg', 'w').write(RADAR_SVG)
RFW = None
def _rz(name, files):
    p = 'radar/' + name
    with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED) as z:
        for s in files:
            i = zipfile.ZipInfo(f'{s}/{s}.ino', (2026, 12, 24, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, open(f'radar/{s}.ino', 'rb').read())
    return f'{max(1, round(os.path.getsize(p) / 1000))} KB'
RFW = _rz('ESP32-radar-firmware.zip', ['RADAR_wifi', 'RADAR_passive'])
RSTL = [('Radar_Enclosure_Base', 'Box', 'Holds the breadboard, with a slot for the USB cable.'), ('Radar_Enclosure_Lid', 'Lid', 'Cut-outs for the servo, and holes to let the buzzer out.'), ('Sensor_Mount_v2', 'Sensor mount', 'Version 2. The sensor loads from the back.'), ('Breadboard_Riser', 'Riser', 'Lifts the board so the USB port lines up with the hole.'), ('Servo_Screw_Washer', 'Washer', 'Goes under the servo screw.')]
RSZ = _rz2 = None
def _stlz():
    p = 'radar/ESP32-radar-3D-print-files.zip'
    with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED) as z:
        for s, _, _ in RSTL:
            i = zipfile.ZipInfo(s + '.stl', (2026, 12, 24, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, open(f'radar/{s}.stl', 'rb').read())
    return f'{round(os.path.getsize(p) / 1000)} KB'
RSZ = _stlz()
RPARTS = [('ESP32 DevKit', '1', 'Runs the program and the dashboard'), ('HC-SR04 ultrasonic sensor', '1', 'Measures distance with sound'), ('SG90 servo', '1', 'Turns the sensor left and right'), ('Passive buzzer', '1', 'Beeps'), ('2N2222 transistor', '1', 'Switches the buzzer'), ('1 kΩ resistor', '2', 'R1 in the divider, R3 on the transistor base'), ('2 kΩ resistor', '1', 'R2 in the divider'), ('Half-size breadboard and jumpers', '1 set', 'Holds and joins the parts'), ('Bench supply, 5.0 V', '1', 'Feeds the sensor, servo and buzzer'), ('3D-printed parts', '1 set', 'Box, lid, breadboard riser, sensor mount, screw washer')]
RWIRE = [('Sensor Trig', 'GPIO27'), ('Sensor Echo', 'Divider (R1, R2), middle to GPIO26'), ('Servo signal', 'GPIO13'), ('Buzzer driver', 'GPIO25 through R3 to Q1'), ('5 V rail', 'Bench supply only. VIN on the ESP32 is not connected'), ('Ground', 'All grounds joined')]
RFIX = [('The buzzer only clicked', 'It is a passive buzzer, so holding the pin on gives one click. The code now switches the pin 2,500 times a second to make the tone.'), ('The faster version went silent', 'It timed the echo with an interrupt, and the readings never arrived. It went back to pulseIn with a 12 ms limit.'), ('The sweep stopped for every beep', 'The first code waited while it beeped. Servo, sensor and buzzer now run on their own timers, so the sweep keeps moving.'), ('The servo could reset the ESP32', 'Power is split: USB for the ESP32, the bench supply for everything else, with the grounds joined.'), ('The sensor would not fit its mount', 'The round cans were in the way. Version 2 of the mount loads from the back.'), ('The USB port sat too low', 'A riser lifts the breadboard to line it up with the hole in the box.')]
RTT = [('0', '0', '0', 'Farther than 40 cm', 'Silent', 'g'), ('1', '0', '0', '20 to 40 cm', 'Slow beep', 'y'), ('1', '1', '0', '10 to 20 cm', 'Fast beep', 'o'), ('1', '1', '1', '10 cm or closer', 'Steady tone', 'r')]
rt = lambda rows: ''.join('<tr>' + f'<th>{r[0]}</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
radar_body = f'''
  <div class="mj rd" data-rd>
    <header class="mj-top"><div><h1>ESP32 sweeping radar</h1><p>Ultrasonic radar with a buzzer and its own Wi-Fi dashboard</p></div><p class="mj-won"><b>Complete</b> December 2026</p></header>
    <section class="mj-lede">
      <div><h2>What it is</h2><p>A servo sweeps an ultrasonic sensor from 15° to 165° and back, with an aural alert that quickens as a target closes. The ESP32 hosts its own Wi-Fi network and a live radar display, so any phone can monitor it with no router and no app.</p></div>
      <div><h2>Why it matters</h2><p>It applies the principle behind ground proximity warning: measure, classify the threat by zone, then alert without demanding eyes on a screen. Sweep, ranging and tone each run on their own timer, so no task can delay the warning.</p></div>
    </section>
    <nav class="mj-jump" aria-label="On this page"><a href="#sim">Try it</a><a href="#how">How it works</a><a href="#logic">The logic</a><a href="#wiring">Wiring and parts</a><a href="#parts">3D parts</a><a href="#fixes">What went wrong</a><a href="#files">Documents and files</a><a href="#tests">Tests</a><a href="#code">Firmware</a></nav>
    <section id="sim" class="rd-sim" aria-label="Virtual bench">
      <div class="rd-b"><canvas data-bench tabindex="0" aria-label="The bench from above. Drag the mug, box or hand. With the keyboard, arrow keys move an object and Enter picks the next one."></canvas>
        <div class="rd-st"><i data-buzz></i><b data-zone>Clear</b></div>
        <div class="rd-do"><button type="button" class="btn small" data-put="60">Hand at 60 cm</button><button type="button" class="btn small" data-put="30">30</button><button type="button" class="btn small" data-put="15">15</button><button type="button" class="btn small" data-put="6">6</button><button type="button" class="btn small" data-mute aria-pressed="false">Sound off</button></div></div>
      <div class="mj-card rd-ser"><h2>Serial monitor</h2><pre class="mj-serial" data-serial></pre></div>
    </section>
    <p class="mj-fine">Drag things around. The logic is ported from the firmware, with its real timings. The echoes are simulated.</p>
    <section class="mj-card rd-dash"><h2>The Wi-Fi dashboard</h2><p class="mj-fine">This is the page the ESP32 serves at 192.168.4.1, fed by the bench above.</p><iframe data-dash title="ESP32 radar dashboard" sandbox="allow-scripts allow-same-origin"></iframe></section>

    <section class="mj-sec" id="how"><h2>How it works</h2><table class="mj-spec">
      <tr><th>Sweep</th><td>1° every 20 ms, so one pass takes 3 seconds. Inside 10 cm it stops and holds on the target.</td></tr>
      <tr><th>Ping</th><td>Every 60 ms the ESP32 sends a 10 µs pulse and times the echo. Distance in cm is the time in µs divided by 58, because the sound goes there and back.</td></tr>
      <tr><th>Clean up</th><td>It uses the middle of the last three readings, so one bad echo can't set it off. A zone only lets go after you move 2 cm back out, so it doesn't chatter at the edges.</td></tr>
      <tr><th>Beep</th><td>A 2,500 Hz tone. Slow is 60 ms on and 250 ms off. Fast is 60 on and 60 off. Under 10 cm it stays on.</td></tr>
      <tr><th>Dashboard</th><td>The page asks for new data four times a second: angle, distance, zone, closest object, sweeps, pings, echo rate and time in each zone.</td></tr></table></section>

    <section class="mj-sec" id="logic"><h2>The Boolean logic</h2><p class="mj-lead">Three yes-or-no questions about one distance. Move the slider and watch which one wins.</p>
      <div class="mj-log"><div class="mj-card"><label class="rd-sl"><span>Distance <b data-cmv></b></span><input type="range" min="2" max="80" value="30" data-cm></label>
        <ul class="rd-in"><li><b data-v="f"></b><span><i>F</i> within 40 cm</span></li><li><b data-v="m"></b><span><i>M</i> within 20 cm</span></li><li><b data-v="n"></b><span><i>N</i> within 10 cm</span></li></ul></div>
        <div class="mj-card"><h3>The equations</h3><ul class="rd-eq" data-eq></ul><p class="mj-fine">A bar means NOT and a dot means AND. Anything within 10 cm is also within 20 and 40, so N turns off the slower beeps.</p></div>
        <div class="mj-card w"><h3>Truth table</h3><table class="mj-tt"><tr><th>F</th><th>M</th><th>N</th><th>Distance</th><th>Buzzer</th></tr>{''.join(f'<tr data-row="{a}{b}{c}"><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td class="{k}">{e}</td></tr>' for a, b, c, d, e, k in RTT)}</table><p class="mj-fine">The other four combinations can't happen: nothing is within 10 cm but not within 20.</p></div></div></section>

    <section class="mj-sec" id="wiring"><h2>Wiring and parts</h2><a class="rd-w" href="radar/radar-wiring.svg" target="_blank" rel="noopener"><img src="radar/radar-wiring.svg" width="1000" height="560" alt="Wiring: sensor, servo and buzzer driver on a 5 volt bench supply rail, with a divider between the sensor's echo pin and GPIO26" loading="lazy"></a>
      <p class="mj-lead rd-p">The sensor answers with 5 V, and an ESP32 pin can only take 3.3 V. Two resistors fix that: 5 V × 2 kΩ ÷ (1 kΩ + 2 kΩ) = 3.3 V.</p>
      <div class="rd-two"><table class="mj-spec">{rt(RWIRE)}</table><table class="mj-spec rd-pt">{rt(RPARTS)}</table></div></section>

    <section class="mj-sec" id="parts"><h2>The 3D-printed parts</h2><div class="st3" data-stl><canvas tabindex="0" aria-label="3D view of the chosen part. Drag to turn it, or use the arrow keys."></canvas><div>{''.join(f'<button type="button" class="btn small" data-part="{a}.stl" data-say="{c}" aria-pressed="false">{b}</button>' for a, b, c in RSTL)}</div><p data-size aria-live="polite"></p></div><p class="mj-fine">The production print files. Drag to turn them.</p></section>

    <section class="mj-sec" id="fixes"><h2>What went wrong, and the fix</h2><table class="mj-spec rd-fx">{rt(RFIX)}</table></section>

    <section class="mj-sec" id="files"><h2>Documents and files</h2><table class="mj-files">
      <tr><th scope="row"><a href="radar/ESP32-radar-technical-document.pdf" target="_blank" rel="noopener">Technical document</a><small>Purpose, parts, wiring, logic, fixes, checks and the full code.</small></th><td>PDF</td><td>RPDF</td><td><a href="radar/ESP32-radar-technical-document.pdf" download>Download</a></td></tr>
      <tr><th scope="row"><a href="radar/ESP32-radar-firmware.zip" download>Firmware, both versions</a><small>Set your own Wi-Fi password before flashing. Needs the ESP32Servo library.</small></th><td>ZIP, 2 sketches</td><td>{RFW}</td><td><a href="radar/ESP32-radar-firmware.zip" download>Download</a></td></tr>
      <tr><th scope="row"><a href="radar/ESP32-radar-3D-print-files.zip" download>3D print files</a><small>Box, lid, sensor mount, breadboard riser and washer.</small></th><td>ZIP, 5 STL files</td><td>{RSZ}</td><td><a href="radar/ESP32-radar-3D-print-files.zip" download>Download</a></td></tr>
      <tr><th scope="row"><a href="radar/radar-wiring.svg" target="_blank" rel="noopener">Wiring diagram</a><small>Every connection, with the divider and the buzzer driver.</small></th><td>SVG</td><td>{max(1, round(len(RADAR_SVG) / 1000))} KB</td><td><a href="radar/radar-wiring.svg" download>Download</a></td></tr>
      <tr><th scope="row"><a href="radar/dashboard.html" target="_blank" rel="noopener">Dashboard page</a><small>The web page stored inside the firmware. On its own it waits for a radar.</small></th><td>HTML</td><td>8 KB</td><td><a href="radar/dashboard.html" download>Download</a></td></tr></table></section>

    <section class="mj-sec" id="tests"><h2>Tests</h2><table class="mj-tests"><tr><th>Check</th><th>Result</th></tr>
      <tr><td>Buzzer and sweep on the bench, first version</td><td class="g">Working</td></tr>
      <tr><td>Wi-Fi version on the real hardware, dashboard included</td><td class="g">Working</td></tr>
      <tr><td>Beep timing, final firmware, simulated</td><td class="g">60 and 250 ms slow, 59 and 61 ms fast, 2,500 Hz tone</td></tr>
      <tr><td>Sweep while beeping, simulated</td><td class="g">21 to 22 ms between steps, so it doesn't stall</td></tr>
      <tr><td>Lock-on at 5 cm, simulated</td><td class="g">Holds, then carries on when the target leaves</td></tr>
      <tr><td>Dashboard on computer and phone widths, simulated data</td><td class="g">No errors</td></tr></table></section>
    <section class="mj-sec" id="code"><h2>Firmware</h2><p class="mj-fine">The Wi-Fi password is blanked out.</p><div class="mj-code"><div class="mj-ftabs" role="tablist" data-ftabs></div><p class="mj-fmeta" data-fmeta></p><pre data-code></pre></div></section>
  </div>
'''
# the printable technical document (rendered to PDF by radar_pdf.py)
_esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
_ov = lambda s: f'<span style="text-decoration:overline">{s}</span>'
RADAR_DOC = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>ESP32 sweeping radar: technical document</title><meta name="author" content="KSAN"><style>@page{{size:letter;margin:.5in}}body{{font:9pt/1.42 Helvetica,Arial,"Liberation Sans",sans-serif;color:#000;margin:0}}h1{{font-size:17pt;color:#12305e;margin:0 0 2pt}}h2{{font-size:11.5pt;color:#12305e;margin:12pt 0 4pt;break-after:avoid}}p{{margin:0 0 5pt}}table{{border-collapse:collapse;width:100%;margin:3pt 0 6pt}}th,td{{border:.6pt solid #777;padding:3pt 5pt;text-align:left;vertical-align:top}}tr{{break-inside:avoid}}th{{font-weight:700}}thead th{{background:#e8edf5}}img{{width:100%}}.c{{display:grid;grid-template-columns:1fr 1fr;gap:12pt}}pre{{font:6.6pt/1.3 "Liberation Mono",monospace;margin:0;white-space:pre-wrap;columns:2;column-gap:14pt}}.e{{font-size:10.5pt;line-height:1.7}}</style></head><body>
<h1>ESP32 sweeping radar</h1><p>Technical document. KSAN, December 2026.</p>
<h2>1. Purpose</h2><p>A servo turns an ultrasonic sensor from 15° to 165° and back. A buzzer beeps faster as something gets closer. The ESP32 hosts its own Wi-Fi network and a web page that shows the sweep live.</p>
<div class="c"><div><h2>2. Parts</h2><table>{rt(RPARTS)}</table></div><div><h2>3. Connections</h2><table>{rt(RWIRE)}</table><p>Echo is 5 V and an ESP32 input can take 3.3 V. The divider gives 5 V × 2 kΩ ÷ (1 kΩ + 2 kΩ) = 3.3 V. The servo draws bursts of current that can reset the ESP32, so it has its own supply.</p></div></div>
<h2>4. Wiring</h2><div style="width:78%;margin:0 auto;break-inside:avoid">{RADAR_SVG}</div>
<h2>5. How it works</h2><p>Three timers run side by side and none of them waits for the others. The servo moves 1° every 20 ms. The sensor pings every 60 ms and takes the middle of the last three readings. The buzzer follows its own on and off times. Distance in cm is the echo time in µs divided by 58. Inside 10 cm the sweep stops and holds on the target. A zone releases only after the target moves 2 cm back out.</p>
<div class="c" style="break-inside:avoid"><div><h2>6. Logic</h2><p>F is within 40 cm, M is within 20 cm, N is within 10 cm.</p><p class="e">SILENT = {_ov('F')}<br>SLOW = F · {_ov('M')}<br>FAST = M · {_ov('N')}<br>STEADY = N</p></div><div><h2>7. Truth table</h2><table><thead><tr><th>F</th><th>M</th><th>N</th><th>Distance</th><th>Buzzer</th></tr></thead>{''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e, k in RTT)}</table><p>Slow: 60 ms on, 250 ms off. Fast: 60 on, 60 off. Tone: 2,500 Hz.</p></div></div>
<h2>8. Problems and fixes</h2><table>{rt(RFIX)}</table>
<h2>9. Checks</h2><table><tr><th>On the bench</th><td>The first version sweeps and beeps. The Wi-Fi version runs on the real hardware and works correctly, dashboard included.</td></tr><tr><th>Simulated, final firmware</th><td>Slow beep 60 and 250 ms. Fast beep 59 and 61 ms. Tone 2,500 Hz. The servo steps every 21 to 22 ms while beeping. Lock-on holds at 5 cm and releases. The dashboard loads with no errors at computer and phone widths.</td></tr></table>
<h2 style="break-before:page">10. Firmware: RADAR_wifi.ino</h2><p>The dashboard page stored in the sketch is left out here to save paper. It is in the firmware download. The Wi-Fi password is blanked.</p><pre>{_esc(__import__('re').sub(r'R"rawliteral\(.*?\)rawliteral"', 'R"rawliteral( ... dashboard.html ... )rawliteral"', open('radar/RADAR_wifi.ino').read(), flags=__import__('re').S))}</pre></body></html>'''
open('/tmp/radar-doc.html', 'w').write(RADAR_DOC)
_p = 'radar/ESP32-radar-technical-document.pdf'
radar_body = radar_body.replace('RPDF', f'{round(os.path.getsize(_p) / 1000)} KB' if os.path.exists(_p) else '')
open('project-esp32-radar.html', 'w').write(page('ESP32 radar — ksan', 'Projects', 'ws/03', radar_body, css=('majin.css', 'radar.css', 'work.css'), scripts=('radar-page.js', 'stl-view.js'), main_class='pg mj-page'))
