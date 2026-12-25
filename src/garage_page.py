# executed from build.py: writes garage.html (v11: one screen, WebGL showroom)
garage_body = '''
    <section class="gx" aria-labelledby="gx-h" data-gv>
      <div class="gx-stage">
        <canvas class="gx-gl" data-gl aria-hidden="true"></canvas>
        <header class="gx-title"><h1 id="gx-h" data-name></h1><p data-trim></p><p class="gx-state" data-state></p></header>
        <div class="gx-media" data-media><div class="gx-slides" data-slides></div>
          <button type="button" class="gx-go prev" data-step="-1" aria-label="Previous car">&lsaquo;</button><button type="button" class="gx-go next" data-step="1" aria-label="Next car">&rsaquo;</button></div>
        <div class="gx-ctl">
          <canvas class="gx-tach" data-tach width="264" height="264" role="img" aria-label="Rev counter"></canvas>
          <div class="gx-btns"><button type="button" class="gx-start" data-start aria-pressed="false">Start</button><button type="button" data-rev disabled>Rev</button><button type="button" data-lamp aria-pressed="false">Lights</button><span class="gx-moods" role="group" aria-label="Room"><button type="button" data-mood="0">Studio</button><button type="button" data-mood="1">Dusk</button><button type="button" data-mood="2">Rain</button></span></div>
          <p class="gx-say" data-say role="status"></p>
        </div>
        <div class="gx-pics" data-pics hidden><button type="button" data-sl="-1" aria-label="Previous picture">&lsaquo;</button><span data-dots></span><button type="button" data-sl="1" aria-label="Next picture">&rsaquo;</button></div>
      </div>
      <aside class="gx-panel" aria-label="Details"><div class="gx-tabs" role="tablist" aria-label="Car details" data-tabs></div><div class="gx-pane" data-pane role="tabpanel" tabindex="0"></div></aside>
      <nav class="gx-strip" aria-label="Vehicles"><div class="gx-filter" role="tablist" aria-label="Show"><button type="button" role="tab" data-f="all">All</button><button type="button" role="tab" data-f="owned">Owned</button><button type="button" role="tab" data-f="target">Next up</button></div><div class="gx-cars" data-gv-list></div></nav>
    </section>
  <!-- Vehicles are listed in garage-data.js -->
'''
open('garage.html', 'w').write(page('garage — ksan', 'Garage', 'ws/04', garage_body, css=('garage.css',), scripts=('garage-data.js', 'car-sketch.js', 'garage-gl.js', 'garage.js'), main_class='pg gx-page'))
