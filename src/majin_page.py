# executed from build.py: writes majin.html (the virtual M.A.J.I.N CB)
import os, zipfile
OV = lambda s: f'<span class="ov">{s}</span>'
def pin(g, n, k): return f'<li data-pin="{k}"><i></i><b>GPIO{g}</b><span>{n}</span><em></em></li>'
def _zip(name, files):
    p = 'majin/' + name
    with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED) as z:
        for src, arc in files:
            i = zipfile.ZipInfo(arc, (2026, 12, 24, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, open('majin/' + src, 'rb').read())
    return f'{os.path.getsize(p) // 1000} KB'
FW = _zip('MAJIN-CB-firmware.zip', [(n + '.ino', n + '/' + n + '.ino') for n in ('MAJIN_U1_hub', 'MAJIN_U2_UI_v7', 'MAJIN_U3_cam')])
SK = _zip('MAJIN-CB-sketches.zip', [(n, n) for n in ('sketch-airframe.png', 'sketch-controller.png', 'sketch-breadboard.png')])
majin_body = f'''
  <div class="mj" data-mj>
    <header class="mj-top"><div><h1>M.A.J.I.N CB</h1><p>Monitoring &amp; Actuation Joint Interface Control Board</p></div><p class="mj-won"><b>1st place</b> DIGI 236, SAIT, December 2026</p></header>

    <section class="mj-lede">
      <div><h2>What it is</h2><p>A landing gear control, indication and warning system on an F-22 scale model. Three servos drive the legs from a single lever. Six lamps, a touch display and a Wi-Fi page report the gear as up, in transit, down and locked, or unsafe.</p></div>
      <div><h2>Why it matters</h2><p>A crew can't see the wheels, so indication has to be earned. A main leg shows green only after full commanded travel and confirmation from its own position switch. Any missing switch or active fault flashes red. Displays may report the gear, but only one board has authority to move it.</p></div>
    </section>
    <nav class="mj-jump" aria-label="On this page"><a href="#sim">Try it</a><a href="#how">How it works</a><a href="#logic">The logic</a><a href="#design">Sketches and 3D</a><a href="#files">Documents and files</a><a href="#tests">Tests</a><a href="#code">Firmware</a></nav>
    <section class="mj-bench" id="sim" aria-label="Virtual bench" data-bench>
      <svg class="mj-wires" data-wires aria-hidden="true"></svg>
      <div class="mj-air" aria-label="Aircraft" data-air>
        <h2>Aircraft</h2>
        <svg viewBox="0 0 360 250" class="mj-jet" role="img" aria-label="Front view of the F-22 model with nose, left and right gear">
          <defs><linearGradient id="mjb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b8794"/><stop offset="1" stop-color="#3a424d"/></linearGradient><linearGradient id="mjg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c98a"/><stop offset="1" stop-color="#8a5a24"/></linearGradient></defs>
          <path d="M104 92 82 34l12-2 26 56zM256 92l22-58-12-2-26 56z" fill="#5a6470" stroke="#98a4b1" stroke-width="1"/>
          <path d="M8 112 112 98h136l104 14-104 10H112z" fill="url(#mjb)" stroke="#98a4b1" stroke-width="1"/>
          <path d="M112 96 146 78h68l34 18 4 24-34 20h-76l-34-20z" fill="url(#mjb)" stroke="#98a4b1" stroke-width="1.2"/>
          <path d="M116 100l28-10v36l-24-8zM244 100l-28-10v36l24-8z" fill="#14171b" stroke="#6b7582"/>
          <path d="M156 80q24-34 48 0l-6 16h-36z" fill="url(#mjg)" stroke="#d8b27a" stroke-width="1"/>
          <path d="M150 98h60l-12 34h-36z" fill="#4b5561" stroke="#98a4b1" stroke-width="1"/>
          <g data-leg="n" style="transform-origin:180px 130px"><path d="M177 128h6v64h-6z" fill="#cfd6de"/><rect x="172" y="188" width="16" height="26" rx="6" fill="#101215" stroke="#78828e" stroke-width="2"/></g>
          <g data-leg="l" style="transform-origin:128px 126px"><path d="M125 124h6v66h-6z" fill="#cfd6de"/><rect x="117" y="184" width="18" height="30" rx="6" fill="#101215" stroke="#78828e" stroke-width="2"/></g>
          <g data-leg="r" style="transform-origin:232px 126px"><path d="M229 124h6v66h-6z" fill="#cfd6de"/><rect x="225" y="184" width="18" height="30" rx="6" fill="#101215" stroke="#78828e" stroke-width="2"/></g>
          <circle cx="108" cy="130" r="5" class="mj-ms" data-swa/><circle cx="252" cy="130" r="5" class="mj-ms" data-swb/><text x="88" y="134" class="mj-lbl">A</text><text x="264" y="134" class="mj-lbl">B</text>
          <path d="M20 216h320" stroke="#4a515b" stroke-width="2"/>
          <text x="128" y="236" class="mj-lbl" text-anchor="middle">LEFT</text><text x="180" y="236" class="mj-lbl" text-anchor="middle">NOSE</text><text x="232" y="236" class="mj-lbl" text-anchor="middle">RIGHT</text>
        </svg>
        <div class="mj-state" data-state>GEAR UP</div>
        <dl class="mj-angs"><div><dt>Left M1</dt><dd data-ang="1"></dd></div><div><dt>Nose M3</dt><dd data-ang="0"></dd></div><div><dt>Right M2</dt><dd data-ang="2"></dd></div></dl>
        <p class="mj-port" data-port="air">J3, 7 wires to U1</p>
      </div>
      <div class="mj-con" aria-label="M.A.J.I.N CB desk controller" data-con>
        <h2>M.A.J.I.N CB controller</h2>
        <div class="mj-lid">
          <figure class="mj-u2"><canvas data-u2 width="640" height="480" tabindex="0" aria-label="U2 touch screen. Click to tap; arrow keys and Enter also work."></canvas><figcaption><b>U2</b> touch screen, on the front</figcaption></figure>
          <figure class="mj-u3"><canvas data-u3 width="480" height="352" aria-label="Drawn view of what the U3 camera sees: the underside and three legs"></canvas><figcaption><b>U3</b> camera, on the back</figcaption></figure>
        </div>
        <div class="mj-hinge" aria-hidden="true"></div>
        <div class="mj-panel">
          <div class="mj-lamps">
            <span class="mj-lamp g" data-lamp="gl"><i></i>Left</span><span class="mj-lamp g" data-lamp="gn"><i></i>Nose</span><span class="mj-lamp g" data-lamp="gr"><i></i>Right</span>
            <span class="mj-lamp b" data-lamp="blue"><i></i>Up</span><span class="mj-lamp y" data-lamp="yellow"><i></i>Transit</span><span class="mj-lamp r" data-lamp="red"><i></i>Unsafe</span>
          </div>
          <button type="button" class="mj-lever" data-sw="lever" aria-pressed="false" aria-label="Gear lever, down when pressed"><em>UP</em><i></i><em>DOWN</em><span>Gear</span></button>
          <button type="button" class="mj-tog" data-sw="power" aria-pressed="true"><i></i><span>S3 power</span></button>
          <button type="button" class="mj-tog red" data-sw="fault" aria-pressed="false"><i></i><span>Fault</span></button>
        </div>
        <p class="mj-port" data-port="con">J1 and J2, 10 wires to U1</p>
      </div>
      <div class="mj-hub" aria-label="U1 hub" data-hub>
        <h2>U1 hub</h2>
        <div class="mj-board" aria-hidden="true"><i class="usb"></i><b>ESP32-WROOM-32</b><i class="led" data-led></i></div>
        <p class="mj-pc">USB to the PC. The only board that moves the gear.</p>
        <h3>Aircraft</h3><ul class="mj-pins">{pin(5,'switch A','a')}{pin(14,'switch B','b')}{pin(13,'M1 left','m1')}{pin(19,'M2 right','m2')}{pin(23,'M3 nose','m3')}</ul>
        <h3>Controller</h3><ul class="mj-pins">{pin(16,'S3 power','s3')}{pin(21,'fault','f')}{pin(4,'lever','lv')}{pin(18,'nose lamp','gn')}{pin(25,'left lamp','gl')}{pin(22,'right lamp','gr')}{pin(32,'red lamp','red')}{pin(27,'yellow lamp','yellow')}{pin(26,'blue lamp','blue')}</ul>
      </div>
    </section>
    <div class="mj-do"><button type="button" class="btn" data-reboot>Reboot U1</button><button type="button" class="btn" data-mute aria-pressed="false">Sound off</button><button type="button" class="btn" data-sw="jam" aria-pressed="false">Jam switch A</button><p>Pull the lever. Then inject a fault, or turn S3 off and try EXTEND on the screen. The logic is U1's own firmware logic, ported to this page.</p></div>

    <div class="mj-out">
      <section class="mj-card"><h2>U1 serial monitor</h2><pre class="mj-serial" data-serial></pre></section>
      <section class="mj-card"><h2>Phone dashboard</h2><p class="mj-fine">The real page from the firmware, fed by this bench.</p><div class="mj-phone"><iframe data-dash title="Read-only phone dashboard" sandbox="allow-scripts allow-same-origin"></iframe></div></section>
    </div>

    <section class="mj-sec" id="how"><h2>How the three boards work together</h2>
      <table class="mj-spec">
        <tr><th>U1, the hub</th><td>The only board that can move the gear. It reads the lever, the power and fault switches and the two leg switches, then drives three servos and six lamps. It steps the servos 1° every 5 ms, so a full travel takes 0.45 seconds.</td></tr>
        <tr><th>U2, the screen</th><td>Shows the state U1 sends it ten times a second over ESP-NOW radio, with a checksum on every packet. It can ask for gear up or down. U1 checks the request and may refuse it.</td></tr>
        <tr><th>U3, the camera</th><td>Streams a view of the legs over Wi-Fi, so there's a picture to compare with the lamps.</td></tr>
        <tr><th>Phone page</th><td>Served by U1. Read only, by design.</td></tr>
        <tr><th>Power</th><td>U1 runs from the PC. The servos have their own 5 V supply and share only ground with U1, so a stalled servo can't reset the board. U2 and U3 run from a power bank.</td></tr>
      </table></section>

    <section class="mj-sec" id="logic" data-logic><h2>The Boolean logic</h2>
      <p class="mj-lead">Every lamp comes from four yes-or-no signals. Press them and follow the red lamp through.</p>
      <div class="mj-log">
        <div class="mj-card">
          <div class="mj-in"><button type="button" data-in="c"><b>1</b><span><i>C</i> gear is commanded down</span></button><button type="button" data-in="a"><b>1</b><span><i>A</i> left leg presses its switch</span></button><button type="button" data-in="b"><b>1</b><span><i>B</i> right leg presses its switch</span></button><button type="button" data-in="f"><b>0</b><span><i>F</i> a fault is active</span></button></div>
          <div class="mj-ol" aria-label="Lamps"><span class="mj-lamp b" data-out="blue"><i></i>Up</span><span class="mj-lamp g" data-out="gl"><i></i>Left</span><span class="mj-lamp g" data-out="gn"><i></i>Nose</span><span class="mj-lamp g" data-out="gr"><i></i>Right</span><span class="mj-lamp r" data-out="red"><i></i>Unsafe</span></div>
          <p class="mj-say" data-say aria-live="polite"></p>
        </div>
        <div class="mj-card"><h3>Red, step by step</h3>
          <ol class="mj-steps"><li>Safe means A <b>and</b> B <b>and</b> no fault.<span data-w1></span></li><li>Turn that around: not safe.<span data-w2></span></li><li>Only warn if the gear was told to come down.<span data-w3></span></li></ol></div>
        <div class="mj-card"><h3>The equations</h3>
          <p class="mj-eq">BLUE = {OV('C')}<br>LEFT GREEN = C · A<br>NOSE GREEN = C<br>RIGHT GREEN = C · B · {OV('F')}<br>RED = C · {OV('A · B · ' + OV('F'))}</p>
          <p class="mj-fine">By De Morgan's theorem the red lamp is also C · ({OV('A')} + {OV('B')} + F): any one missing condition is enough. A bar means NOT, a dot means AND, a plus means OR. The nose leg has no switch, so its green only follows the command.</p></div>
        <div class="mj-card"><h3>Truth table</h3><table class="mj-tt"><tr><th>C</th><th>A</th><th>B</th><th>F</th><th>Result</th></tr>{''.join('<tr data-row=' + chr(34) + r + chr(34) + '>' + ''.join('<td>' + x + '</td>' for x in r) + '<td class=' + chr(34) + k + chr(34) + '>' + n + '</td></tr>' for r, k, n in (('0XXX','b','Up'),('10XX','r','Unsafe'),('110X','r','Unsafe'),('1111','r','Unsafe'),('1110','g','Down and locked')))}</table><p class="mj-fine">X means it doesn't matter. Press a row to load it.</p></div>
      </div>
      <p class="mj-fine">Yellow is separate: it flashes while the legs are moving, and the other lamps wait until they stop.</p></section>

    <section class="mj-sec" id="design"><h2>Sketches and 3D</h2>
      <div class="mj-3d" data-3d><canvas tabindex="0" aria-label="3D model of the F-22. Drag to turn it, or use the arrow keys."></canvas><div class="mj-3b"><button type="button" class="btn small" data-v="quarter">Side</button><button type="button" class="btn small" data-v="top">Top</button><button type="button" class="btn small" data-v="under">Underneath</button><button type="button" class="btn small" data-v="front">Front</button><button type="button" class="btn small" data-g aria-pressed="false">Gear up</button><button type="button" class="btn small" data-x aria-pressed="false">Take it apart</button></div></div>
      <p class="mj-fine">Drag to turn it. Redrawn for this page from the airframe sketch: the plan shape and the three-piece split are measured from it, the heights are by eye. Servos are blue.</p>
      <div class="mj-gal">
        <figure class="w"><a href="majin/sketch-airframe.png" target="_blank" rel="noopener"><img src="majin/sketch-airframe.png" width="1440" height="660" alt="Sketch of the F-22 airframe in three sections with servo bays and peg joints" loading="lazy" decoding="async"></a><figcaption>Airframe: three printed sections on pegs</figcaption></figure>
        <figure><a href="majin/sketch-controller.png" target="_blank" rel="noopener"><img src="majin/sketch-controller.png" width="828" height="660" alt="Sketch of the first controller box with a switch, four LEDs and a buzzer" loading="lazy" decoding="async"></a><figcaption>First controller: a switch, four LEDs, a buzzer</figcaption></figure>
        <figure class="f"><a href="majin/sketch-breadboard.png" target="_blank" rel="noopener"><img src="majin/sketch-breadboard.png" width="2304" height="594" alt="Sketch of the breadboard hub with plug-in cables to the controller and the model" loading="lazy" decoding="async"></a><figcaption>Breadboard hub, with plugs so the controller and the model come apart</figcaption></figure>
        <figure class="f"><a href="majin/wiring-v8.jpg" target="_blank" rel="noopener"><img src="majin/wiring-v8.jpg" width="1800" height="1776" alt="Wiring diagram v8: U1 hub, desk controller, aircraft cable and radio links" loading="lazy" decoding="async"></a><figcaption>Final wiring, v8</figcaption></figure>
        <figure class="h"><a href="majin/circuit-v1.jpg" target="_blank" rel="noopener"><img src="majin/circuit-v1.jpg" alt="Circuit drawing of the first version" loading="lazy" decoding="async"></a><figcaption>First circuit: one ESP32, two servos, fixed nose leg</figcaption></figure>
        <figure class="h"><a href="majin/logic-v1.png" target="_blank" rel="noopener"><img src="majin/logic-v1.png" alt="Lamp logic of the first version drawn as gates" loading="lazy" decoding="async"></a><figcaption>First lamp logic, drawn as gates</figcaption></figure>
      </div></section>

    <section class="mj-sec" id="files"><h2>Documents and files</h2>
      <table class="mj-files">
        <tr><th scope="row"><a href="majin/MAJIN-CB-technical-document.pdf" target="_blank" rel="noopener">Technical document</a><small>Design, parts, wiring, logic, code and test record. Public copy with personal details removed.</small></th><td>PDF, 46 pages</td><td>1.2 MB</td><td><a href="majin/MAJIN-CB-technical-document.pdf" download>Download</a></td></tr>
        <tr><th scope="row"><a href="majin/MAJIN-CB-firmware.zip" download>Firmware, all three boards</a><small>Set your own Wi-Fi name and password before flashing. The originals are blanked.</small></th><td>ZIP, 3 sketches</td><td>{FW}</td><td><a href="majin/MAJIN-CB-firmware.zip" download>Download</a></td></tr>
        <tr><th scope="row"><a href="majin/wiring-v8.jpg" target="_blank" rel="noopener">Wiring diagram, v8</a><small>Every pin on U1, the controller cable, the aircraft cable and the supplies.</small></th><td>JPEG</td><td>431 KB</td><td><a href="majin/wiring-v8.jpg" download>Download</a></td></tr>
        <tr><th scope="row"><a href="majin/MAJIN-CB-sketches.zip" download>Design sketches</a><small>Airframe, controller and breadboard hub.</small></th><td>ZIP, 3 images</td><td>{SK}</td><td><a href="majin/MAJIN-CB-sketches.zip" download>Download</a></td></tr>
        <tr><th scope="row"><a href="majin/circuit-v1.jpg" target="_blank" rel="noopener">First version: circuit and logic</a><small>What was submitted before the upgrade.</small></th><td>JPEG, PNG</td><td>140 KB</td><td><a href="majin/circuit-v1.jpg" download>Circuit</a> <a href="majin/logic-v1.png" download>Logic</a></td></tr>
      </table></section>

    <section class="mj-sec" id="tests"><h2>Tests</h2><table class="mj-tests"><tr><th>Check</th><th>Result</th></tr>
        <tr><td>U1 logic: state machine, lamps, angles, fault, standby, requests, trim, CRC, dashboard JSON</td><td class="g">43 simulated checks pass, 4,000 random events, no lamp-rule violation</td></tr>
        <tr><td>U2 logic: interface, link timeout, requests, sounds, self-test</td><td class="g">61 simulated checks pass</td></tr>
        <tr><td>Compile (Arduino IDE 2.3.8, ESP32 core 3.3.11)</td><td class="g">1,168,340 bytes, 89% of flash</td></tr>
        <tr><td>Bench: gear drop, servo direction, lamp check</td><td class="g">Working after the red/blue pin correction</td></tr>
        <tr><td>Camera feed on U2 at the competition</td><td class="y">Didn't come through on the day; the rest of the system carried the demo</td></tr></table></section>

    <section class="mj-sec" id="code"><h2>Firmware</h2><p class="mj-fine">All three boards, with Wi-Fi passwords blanked out.</p>
      <div class="mj-code"><div class="mj-ftabs" role="tablist" data-ftabs></div><p class="mj-fmeta" data-fmeta></p><pre data-code></pre></div></section>
  </div>
'''
open('majin.html', 'w').write(page('M.A.J.I.N CB — ksan', 'Projects', 'ws/03', majin_body, css=('majin.css',), scripts=('majin.js', 'majin-page.js'), main_class='pg mj-page'))
