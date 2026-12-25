# KSAN changelog

v13.0 (Dec 24, 2026) — new portfolio, Home and sign-in
- Portfolio rebuilt as one scrolling page. It opens in an aircraft cabin; the
  sidewall lifts away as you scroll and the view moves in to the wiring.
  Written in a professional voice, with phone and email at the top.
- Its pictures, typeface and resume sit beside the page instead of in a folder,
  because the folders of 12.1 never reached the live site.
- Resume opens in its own tab (portfolio-resume.html) and downloads as a PDF.
- Home: folds of lit silk, a 14,000-point hologram, drifting dust, type to
  find anything, and a Time of day colour theme.
- Sign-in: a line of light that moves as you type, jars on a wrong password
  and opens onto Home.
- Pages dissolve into each other where the browser supports it.
- check.html names any file missing after an upload. ksan.py previews, checks
  and builds the site with plain Python.
- Scripts and styles carry a version, so old and new files can't mix.

v12.1 (Dec 24, 2026) — employer portfolio and two projects
- portfolio.html: a public page linked from the sign-in. Overview, projects,
  grades, skills and resume, each with its own address (portfolio.html#grades).
  The resume downloads as a one-page PDF.
- It carries a name. The rest of the site still doesn't. No address, phone or
  email; add a contact in ksan-config.js if you want one.
- work-*.html: public copies of all four project pages, so employers can use
  the benches without signing in.
- New projects: aircraft wiring harness (find the fault with a meter) and
  aircraft headset tester (follow all 14 connections).
- ESP32 radar: Wi-Fi version confirmed on the real hardware. The five printed
  parts are on the page in 3D and as downloads.

v12.0 (Dec 24, 2026) — enthusiast build
- Sign-in: a login prompt. Name, password, nothing else.
- Home: a console-style cross menu over a WebGL scene. 9,000 points rebuild
  into an aircraft, circuit board, car, book, controller, turbine and globe.
  Six colour themes, optional sound, gamepad support, a short start-up. The
  airport weather and traffic cards are gone.
- Career opens on Academics. MAJIN CB moved into Projects. The licence route
  and study topics are plain guides now; the ticks and meters are gone.
- ESP32 radar is complete, with its own page: a bench you can drag things
  around on, the firmware's real dashboard, logic, wiring, fixes, a technical
  document and both sketches.
- Garage: every car redrawn from measurements with computed reflections. A
  service log for oil, brakes, tires and more, shared with Garage log. Dream
  cars replaced by two covered bays that open when a target is bought.
- Journal: a leather book with its own lock. Pages turn, and each entry gets a
  painting made from its date, hour, moon phase and words.
- Gaming: a dashboard of blades with a 3D avatar to dress, an icon for every
  game and a RuneScape widget. The Lounge lobby is now its Tables blade.
- KSAN TV moved to Tools, with KLinux, the terminal and KSAN OS.
- Fonts are stored on the site. No page needs an outside server to load.
- Removed: project-majin-cb.html (majin.html covers it), the welcome box.
- Saved data for removed features is left in the browser, untouched.

v11.0 (Dec 24, 2026) — six tabs
- Sign-in: white text on black. Build, one line about KSAN, two fields. The
  power-on check, setup tabs, map, weather and start-page choice are gone.
- Home is new: five places with a live line and direct links each, airport
  weather, dates ahead, live traffic, an avionics frequency reference and the
  ask box. No checklists. It no longer loads the app bundle.
- Career now holds Licence, Resume, Academics, MAJIN CB and Projects.
- The built-in apps moved from home.html#name to app.html#name.
- Garage: fits one screen. The room, lights, wet floor and reflections are
  drawn in WebGL. Studio, Dusk and Rain. Start, rev and a rev counter with a
  synthesized note. Compare any two cars. Job lists removed. Photos are shrunk
  in a worker.
- MAJIN CB: the bench no longer moves or flickers during a test. New: what it
  is, why it matters, how the boards work, the logic step by step with a live
  truth table, three sketches, a 3D model redrawn from the airframe sketch, and
  a files section with the technical document, firmware and drawings.
- Journal: one box and a list.
- Gaming: tracker for KEIKSY, then the Lounge, chess, arcade, TV and emulators.
  Removed: Marcel, the milestone list and the old tracker app.
- Links are fetched when pointed at, so pages open faster.
- Removed files: desktop.html, linux.html (old forwards) and post.html.
- Saved data for removed features is left in the browser, untouched.

v10.0 (Dec 23, 2026) — tabs
- Ten flat tabs along the top of every page, as in v1 to v3, with a thin status
  strip at the bottom. The footer, grouped menus and page kickers are gone.
- home.html: a dashboard with an assistant, live traffic, decoded airport
  weather, to-dos, licence, school, cars, RuneScape and builds. Every built-in
  app is a plain page under the tabs (home.html#tasks). No desktop, no windows.
- Tools: every tool on one page, in groups, with a search box.
- Assistant: rules over your own data. Not an AI model; sends nothing anywhere.
- Sign-in is a black and white setup utility after a short power-on check. The
  old terminal and runway are gone. Choose the page you start on there.
- RuneScape opens on the 1 Defence build: milestones, what is safe, what is not.
  Goals moved into milestones; saved goals still show.
- MAJIN CB: the bench is laid out like the real one, with aircraft left,
  controller (U2 and U3) in the middle and U1 on the right, joined by its
  cables. Repeated and decorative sections removed.
- Lounge: 1337 name removed. A boot animation, then four sliding blades.
- Top priority (ksan-config.js) is now the Civic, since M.A.J.I.N CB is done.
- KSAN OS is unchanged and still opens from Tools.

v9.1 (Dec 21, 2026) — home
- No desktop to manage: Home is a page with your day on it, and apps open full
  screen. Small tools float. Desktop icons and the widget rail are off
  (Settings → Home and windows brings the rail back).
- Window buttons are round and on the left: close, minimise, maximise.
- Dark everywhere by default, KSAN TV included. The switch still works.
- Avionics career: route to the AME-E licence, an experience logbook with
  Appendix B task coverage, CSV and print, study topics for REGS, AV and SPE,
  and exam attempts with rewrite dates.
- One resume, rebuilt from the owner's documents. The Resume app no longer
  shows placeholders. An edited copy is offered the update, never replaced.
  Dec 22: Shift Leader duties reworded around procedures, checks and records.
- The sign-in terminal lists its commands: open, calc, ohm, conv, time and more.
- Removed: Byte, and feeding Marcel. Their saved data is left alone.

v9.0 (Dec 21, 2026) — crystal
- New look: glass windows, a taskbar with Start menu, pinned apps, window
  buttons, workspaces and tray, desktop icons, four painted wallpapers.
  The floating dock is still there (Settings → Desktop).
- Day and Night. Night is the first KSAN OS look: graphite, dot grid, orange.
- The Dashboard opens after signing in: Today, School and projects, Life.
- RuneScape tracker for 777keiks (Wise Old Man): skills panel, gains, goals,
  history. Works from a dated copy when the service can't be reached.
- Garage rebuilt as a bay: classes and stats from the listed figures, build
  plan as upgrades, savings as unlock progress, keyboard control.
- M2 replaced by the 2027 M2 M xDrive. Its paint, photos and savings carry over.
- Gaming hub: Marcel, more ways to play with him, and an emulator shelf.
- 1337© Lounge follows Day and Night and uses the KSAN typeface.
- Removed: the paper plane.
- Smoother: see PERFORMANCE_REPORT.md.

v8.0 (Dec 21, 2026) — reliability core
- Storage service: damaged records are set aside instead of overwritten; a
  full disk is reported and nothing typed is lost while the tab is open.
- Apps are fully released when closed, and an app that fails shows a
  Reload button instead of breaking the desktop.
- One backup format with a checksum. Files and garage photos are included
  and restored. API keys are left out. Older backups still import.
- Content Security Policy on every page.
- System Health app with a live self-test.
- Windows reopen where you left them (Settings → Desktop to turn off).
- Accent colours work again. Removed settings that did nothing.
- The desktop is idle when you are: 120 animation frames a second to 0.
- Terminal: ping is limited to KSAN's own services by the security policy;
  the theme command is gone (there is one theme).

v7.0 (Dec 20, 2026) — graphite glass
- New look everywhere: charcoal desktop, smoked-glass windows (14 px radius,
  hairline borders, soft inner highlight), one amber accent. Dark only.
- RocketDock-style launcher: centred glass shelf, glossy tiles with
  reflections, icons grow toward the cursor, bounce on launch, amber lights
  under running apps; open apps that aren't pinned appear after a divider.
- Calmer desktop: no desktop icons and no taskbar (the dock does both); the
  widget rail starts with Agenda, Tasks and Countdown.
- Removed: the demo/tour, guest mode, the assistant, achievements and the
  electronics tools (Electronics Lab: resistor/Ohm calculators).
- Amber terminal on the sign-in screen to match.

v6.0 (Dec 19, 2026) — one OS
- Signing in now lands you in KSAN OS, and everything lives there: every
  page of the site opens as a window (Portfolio, MAJIN CB, Garage, Logbook,
  Shopping list, Gaming hub, Admin, Tour, KLinux), next to the OS's own apps.
- Pages inside windows drop their own top bar and taskbar (?embed=1), so
  there is never a window inside a window. Links between pages open the
  right app instead of navigating away.
- Visiting any page directly while signed in opens the OS with that page in
  its window (os.html#app=…). Guests still get the lite guest home.
- One organisation everywhere: Work · Life · Play · Systems (+ Tools). The
  Start menu, dock and desktop follow it; the dock and desktop are curated.
- First-run welcome card that explains the four groups and offers MAJIN CB.
- Signing in skips the OS boot animation (one intro, not two).
- Renamed for clarity: Projects hub (OS), Portfolio (write-ups), Garage
  (photos and builds) vs Garage log (service records), Logbook (published
  journal) vs Private journal (OS).

v5.0 (Dec 18, 2026) — redesigned
- New entrance: an approach-lights runway splash, then a short sign-in card
  and a bare terminal beside it. The terminal gives no hints.
- New navigation: Home plus four menus (Work, Life, Play, Systems) and a
  "Go to…" palette on every page (Ctrl K or /). On phones the Go to… button
  is the menu.
- New Home: big clock and greeting, top priority, every destination grouped,
  academics and garage snapshots, recent activity.
- Academics redesigned: Flight plan (GPA, runway progress to 63 credits,
  term lanes coloured by grade) and a Planner (target GPA, what-if marks).
  ELCM 250 recorded at 86.
- KLinux hacker edition: phosphor-green dark look, two dojos. The Avionics
  Dojo has 35 challenges: electrical, digital logic in overbar notation,
  ARINC 429, data buses, air data, radio, wiring & harness, AME-E regs. The
  Cyber Dojo adds avionics tracks: ARINC 429 forensics with a bus capture
  and an a429 analyzer, onboard networks, DO-326A and the security domains.
  ksh sort now supports -t and -k.
- Shopping list (shop.html): priorities, prices, links, totals, export/import.
- Gaming hub (gaming.html, work in progress): a grey, medium-haired cat who
  answers to commands.
- KSAN TV opens on a featured channel: Raw Stride Minitage #1 and #2,
  autoplaying muted (tap for sound).
- "1337© Lounge" wordmark: bold 1337, bold © superscript.
- Removed: the five skins (back to light and dark only) and the old splash.

v4.0 (Dec 17, 2026) — smoother, deeper, and open to guests
- Speed: windows in KSAN OS and KLinux now move on the graphics chip
  (transform, one update per frame) instead of re-laying out the page on
  every mouse event. KLinux no longer runs a frame loop while idle, reads
  its file system from memory instead of re-parsing it, and only redraws
  the editor gutter when the line count changes. Measured before/after
  numbers are in KLINUX-AUDIT.md (dragging a window: 121 layouts to 2;
  typing in a long file: about 94% less script time).
- Skins: five looks from the palette button in the top bar (Meadow,
  Blade, Gel, Chisel, Ribbon), each a nod to classic desktop or console
  software, drawn from scratch with no logos.
- Guest sign-in: a Guest button on the sign-in screen opens a lite
  session with the games (chess, arcade, lounge), the projects and the
  MAJIN CB showcase. Everything else sends a guest back to guest.html.
- Admin console (admin.html, on the desktop launcher): inspect, edit,
  download or delete anything KSAN stores in this browser; export and
  import full backups (optionally with garage photos); refresh the
  offline cache; factory reset. Local only: there is no server.
- MAJIN CB: 1st place. A gold card on Projects, a rewritten project page
  with the upgrade build, and majin.html: a virtual copy of the firmware
  logic (gear lever, faults, BIT, the handheld menu UI, the phone
  dashboard and a serial monitor) plus the real source, with Wi-Fi
  passwords redacted.
- ESP32 radar: now "ESP32 sweeping radar + Wi-Fi dashboard".
- Civic audio & wiring project removed (delete project-civic-audio.html
  from the repository if it is still there).
- Journal: add, edit and delete entries in the page, with undo; "Publish
  file" downloads journal-data.js to commit.
- Academics: official SAIT course names and credits, final grades
  imported, a fuller overview (GPA ring, credits toward 63, term trend,
  letter mix, subject areas, ranking), compact grade rows, deadlines
  removed, study tools as an icon list with the counter lab inside it,
  and a Resume tab you can edit and print.
- Garage: redesigned. Rotating photo carousel per car (photos you add are
  kept on this device), build plan, savings log, paint shop, and a 2017+
  Audi A3 sedan in Next up.
- KLinux Dojo: a new app with 34 challenges in 10 tracks (Linux, Bash,
  Python with real tests, C, Git, debugging, networking, permissions,
  secure coding, blue team). New ksh commands: git (lab repo), ufw
  (simulated), dojo.
- Chess: settings for animation speed, board theme, custom square
  colours, piece style, coordinates and highlights; a flip button on the
  board (or F); the coach's best line is clickable and can be played out.
- Lounge: renamed "1337(c) Gambling Lounge". Tongits, Mahjong and
  Dominoes (vs bots or pass and play), Byte (a real-time pocket pet),
  a console-style blade lobby, and a wallet drawer that adds chips
  instantly.
- Demo page updated for all of the above.

v3.4 (Dec 9, 2026) — High Limit Room and a new demo page
- New "High Limit Room" tab in the top bar (apps/casino/), also in KSAN OS
  as an app, on the desktop quick-launch strip and on the splash screen.
  Five tables share one play-chip bankroll per player (10,000 to start,
  refill any time). Chips have no cash value.
  - Blackjack: five seats (you, extra players on this device, or basic-
    strategy bots), 6 decks, 3 to 2, dealer hits soft 17, no hole card
    (original bets only lose to a dealer blackjack), double after split,
    split to four hands, surrender. Lucky Lucky side bet: suited 777 200,
    suited 678 100, 777 50, 678 25, suited 21 15, 21 3, 20 and 19 pay 2;
    its exact return (96.05% on six decks) is calculated in the page.
  - EZ Baccarat: no commission, Dragon 7 (40 to 1) and Panda 8 (25 to 1)
    side bets, 8 decks, bead plate and big road. Exact returns are
    calculated by enumerating every card combination.
  - Roulette: European (0) or American (0/00) wheel, every inside and
    outside bet including splits, streets, corners, six lines and the
    American top line; hot/cold numbers with a reminder that spins are
    independent.
  - Flight Deck Slots: 3 reels, 5 lines, original symbols; 96.50% return,
    checked over all 15,625 stop combinations.
  - Plinko: 8, 12 or 16 rows, low/medium/high risk; each board's return is
    calculated from the binomial odds and shown before you play.
- Provably fair: every result comes from HMAC-SHA256(server seed, client
  seed:nonce:n). The SHA-256 hash of the server seed is shown before any
  bet; revealing the seed lets the Fairness drawer recompute past rounds.
  Unbiased sampling (rejection) and Fisher-Yates shuffles. A chi-square
  test over 7,400 draws was consistent with a fair wheel.
- Statistics (your return vs the theoretical return, histograms against
  the expected odds), a leaderboard of players on this device, sound
  effects (synthesised, with a mute switch) and reduced-motion support.
- Demo page rewritten as a dark product page covering everything: windows
  and workspaces, search, planning tools, aviation and electronics tools,
  Academics, the assistant, KSAN TV, backups, all 42 apps, KLinux, Garage,
  the live terminal, chess with a coach and a live evaluation bar, the High
  Limit Room with a working commit/reveal demo and a table of calculated
  returns, installing for offline use, privacy and tech specs.
- Offline cache now includes the casino files.

v3.3 (Dec 9, 2026) — KLinux, chess analysis, garage showroom, range counter
- Chess: a Stockfish 18 evaluation bar beside the board updates after
  every move. You can step back through earlier moves (◀ ▶, arrow keys,
  or click a move) while the game stays live. New time controls: 1, 3|2,
  5, 10 and 10|5 minutes, now also against the bot. New original piece
  set in a chunky, shaded style. A coach panel on the right explains the
  engine's best move in an attacking, Tal-inspired voice, grades your
  moves (brilliant to blunder), warns about undefended pieces and can draw
  the best-move arrow. With an API key saved in the KSAN assistant it can
  also answer questions through Claude.
- KLinux (replaces the tiling "Linux" page; linux.html now redirects): a
  GNOME/Ubuntu-style desktop with floating windows (drag, snap to halves,
  maximise, minimise, resize), dock, Activities overview, app grid,
  calendar, quick settings (brightness, night light, dark style, lab VPN),
  lock screen and working apps: Terminal, Files, Text Editor, Settings,
  System Monitor, Calculator, Web, Netmap and CTF. Files, the editor and
  the terminal share one file system. Artwork and branding are original.
- Garage: redesigned as a night-time showroom (racing-game style): car
  select rail, turntable, HUD panel with power/torque bars taken from the
  data, savings and road-ready meters, a paint shop (P) and keyboard
  shortcuts. Car drawings were rebuilt from each model's real dimensions so
  the shapes match the actual cars. Dream collection trimmed to the BMW M2
  and Porsche 911 Carrera S; the widebody labels were removed.
- Academics: the DIGI 235 any-range counter (74112 x2, 74LS20, 7447) is
  now part of the Counter lab, restyled for KSAN, next to the MOD-N counter.
- Desktop page: quick-launch strip and an even grid of windows with equal
  row heights; new school and garage snapshot windows.
- Splash: module list, live telemetry, a heading rose that follows the
  pointer, version chips and a feature ticker.
- Faster: every stylesheet is minified at build time (readable copies in
  src/css); the 7 MB chess engine loads only when chess opens and is cached
  for offline use after that.

v3.2 (Dec 8, 2026) — Academics, Linux, assistant, KSAN TV
- OS desktop: icons sit in one tight, fixed grid (2 columns on desktop,
  3 on short screens, 4-up on phones). The centre priority card is gone;
  the priority still lives in the widget rail and on the lock screen.
  The terminal no longer opens at startup (turn it back on in Settings).
- Assistant on the home screen: an "Ask KSAN" bar under the clock. Local
  mode works offline and acts on your data: add tasks (with dates like
  "friday"), reminders, expenses, notes, school deadlines; answers "what's
  due", GPA and per-course grades; opens apps; searches. Optional Claude
  mode uses your own Anthropic API key, stored only in this browser, with
  the same actions as tools. No AI is built in without a key.
- Academics (top tab + OS app, shared data): Year > term > course with
  credits, weighted assessments or a final %, SAIT letter grades and grade
  points, term / year / cumulative GPA, "average needed" to reach each
  letter, notes, deadlines (also on the OS calendar and in search), a
  study-tools hub, export/import. Courses are pre-filled; grades are blank
  for you to enter. Credits default to 3: check them against your transcript.
- Counter lab (inside Academics): MOD-N ripple counter on 2x 74LS112 + 74LS20.
  Up (decode N -> CLR) or down (decode 1111 -> load N-1), live schematic,
  ripple animation, LEDs + 7-segment, timing diagram, state table,
  breadboard wiring list and pinouts.
- Linux (top tab, linux.html): "blackbox", a keyboard-first tiling desktop
  (master/stack, mono, grid; 6 workspaces; dmenu-style launcher; status bar)
  with terminals, htop, netmap, a CTF board, scratch pad and rain. The lab
  network 10.13.37.0/24 and every host in it are simulated in the page.
  Its files are kept separately (ksan.lx.*) from KSAN OS.
- KSAN TV (tv.html + OS app): a 2005-style video site for your own uploads:
  upload with thumbnail, channel page, watch page with a retro player,
  views, star rating, comments, favourites, related videos, search,
  categories. Videos are stored in this browser (IndexedDB), not on a server.
- Terminal: api.extend hook so a page can add commands.

v3.1 (Dec 8, 2026) — garage sketches, games, a shorter demo
- Garage: every vehicle now has its own drawn side profile (car-sketch.js),
  tuned per car: stance, roofline, wheels, brakes, widebody flares, the
  911's wing. Owned cars are drawn in their paint colour; target cars are
  blueprints until you buy them. Used in the showroom, the Garage app
  (fleet view, vehicle headers, compare table) and the demo.
- Chess (Chess app + public chess.html): full rules (castling, en passant,
  promotion, check, mate, stalemate, 50-move, repetition, insufficient
  material), verified against standard move-count tests. Four bot levels
  that think in a background worker so the board never stutters. Play the
  bot, a friend on the same device, a friend by link (turn by turn, no
  sign-in needed), or live over a direct peer-to-peer connection (no server).
  Drag or click, move animation, undo, hint, flip, clocks, PGN export.
- Arcade: Stack, 2048, Mines, Snake and Final Approach (fly the glide slope
  using the PAPI and grease the landing). Best scores are saved, keyboard
  and touch controls work, and games pause when hidden. Seven new achievements.
- Demo page cut down to four sections: hero, garage sketches, live terminal, play.
- Speed: os.js and terminal.js are minified (about 25% smaller); games load
  only when opened; the file system tree is cached instead of rebuilt on
  every lookup.
- Motion: soft transitions when switching tabs and sections, staggered
  Start menu, wheels that roll in, badge pop, pressed-button feedback. All
  of it switches off with Reduce motion.

v3.0 (Dec 8, 2026) — KSAN OS 3
Foundation
- New system layer (KSAN core): versioned data schema with an automatic,
  non-destructive migration from v2; daily IndexedDB snapshots plus one
  before every upgrade, import and restore; full export/import (with
  imported files); storage monitoring; one activity timeline; a universal
  search index; Do Not Disturb and per-app mute; clipboard history;
  in-system dialogs instead of browser pop-ups.
- One virtual file system shared by Files, Text Editor, Document Viewer,
  Photos, Archive Manager and the terminal. Imported files (images, PDFs,
  zips…) are stored in IndexedDB. Deleting goes to a restorable Trash.
Desktop
- Start menu (Alt Space) with categories, recent apps and search across
  everything; quick settings panel (Ctrl Alt Q); dock badges; dock on the
  left or bottom with auto-hide; custom keyboard shortcuts; saved window
  layouts per workspace; drop files on the desktop to save them;
  dark-first look with translucency, font, text-size and corner options.
- New widgets: Today, Money, Garage, Habits.
Apps (13 new, 5 rebuilt; 35 in total)
- New: Tasks & Reminders, Calculator (standard, scientific, programmer),
  Clock (world, alarms, stopwatch, timer), Contacts (vCard export),
  System Monitor, Activity Centre, Text Editor, Document Viewer, Photos,
  Archive Manager (zip/unzip), Habit Tracker, Journal (private),
  Aviation Study Centre (spaced-repetition flashcards), Finance.
- Rebuilt: Dashboard (was Command Center), Files, Garage (vehicle profiles,
  maintenance schedules and history, modifications, parts, costs,
  acquisition tracking, comparison), Projects (kanban, list, timeline,
  milestones, dependencies, budgets, notes, files, parts lists, activity),
  Settings (10 sections).
Integration
- Logging a service updates the vehicle, its schedule, Finance and the
  timeline; parts and mods post their cost once; project expenses count
  toward budgets; tasks, reminders, milestones, maintenance and bills
  appear on the Calendar; recurring bills post themselves when due.
Terminal
- ksh now uses the shared file system. New commands: task, fin, maint,
  proj, contacts, habit, journal, lookup, backup, activity, clip, xdg-open;
  `remind` now survives a reload; `open <file>` opens the right app.

v2.3 (Dec 8, 2026) — installable app
- KSAN installs as a desktop/phone app from Chrome, Edge or Safari, with
  its own icon and window, and works offline (manifest + service worker).
- Shortcuts on the app icon: KSAN OS, Garage, Demo.

v2.2 (Dec 8, 2026) — terminal 2.2 + demo page
- Terminal starts blank: no banner, just a prompt. Press F1 (or the
  "commands" button) for a searchable command list: click to insert,
  double-click to run.
- Terminal tabs (up to 8): + button, Alt+T new, Alt+W close, Alt+1-9.
- About 45 new commands (183 in total): cut, sed, tr, seq, diff, json,
  jq, base64, xxd, morse, repeat, watch, time, every, jobs, bookmark, du,
  series/parallel, RC, reactance, resonance, AWG, dB, ADC, servo, PWM,
  wind correction, ETA, fuel, TAS, Mach, runway wind, passgen, entropy,
  ipcalc, port, caesar/rot13, colour, clock, Game of Life.
- New demo.html: a product showcase of KSAN OS with a live, sandboxed
  terminal (sample data, nothing saved). Linked from the "Demo" button
  on the sign-in screen; no sign-in needed.
- Terminal styles moved into term.css (shared by os.html and demo.html).
- Garage: targets now have a full write-up and a stage-by-stage build
  plan showing what each car will sit at (C300: Stage 2, ~290 hp;
  320i: Stage 2, ~250 hp; estimates from published tuner figures).
  New dream cars: BMW M2 Widebody (G87) and Porsche 911 Widebody (992),
  with a new coupe drawing.

v2.1 (Dec 6, 2026) — terminal
- KSAN OS now opens straight to the terminal.
- New ksh 2.0 engine (terminal.js): pipes, redirects (> >>), && || ;,
  variables, aliases, history (!!, !n, Ctrl+R), tab completion, scripts,
  globbing, "did you mean", clickable output, 4 colour themes, text size,
  a built-in editor, and a virtual file system (/home, /apps, /etc, /proc,
  /var/log, /tmp) built from your site data with your own files saved.
- 136 commands across shell, system, files, text, productivity, data,
  engineering, aviation, network and fun. Highlights: METAR decoder,
  crosswind, density altitude, ISA, unit converter, phonetic speller,
  squawk codes, ATA reference, truth tables with overbars, calculator,
  Ohm's law, voltage divider, LED resistor, resistor colour code both
  ways, base conversion, SHA-256, gear-project pin map, ASCII radar sweep,
  live top, timers, reminders, agenda, todo, notes, garage, projects.
- eBank: a hidden budget and accounts window that opens only from the
  terminal (`ebank`). Cards (last 4 digits), balances, credit use, monthly
  budget, spending log and an income calendar.


v2 (Dec 6, 2026)
- Entrance: new splash before the sign-in. Radar sweep, range rings, HUD
  corners with live UTC, boot log, scrambling KSAN wordmark, pointer
  crosshair. Press Enter or click to reach the sign-in.
- Sign-in works on plain http:// too (fallback hashing).
- Top priority: new panel on the desktop and the OS desktop, also on the
  lock screen and in the terminal. Set it in ksan-config.js.
- Garage: Operational / Non-operational / Targets / Dream tabs. Added the
  1998 Camry LE (operational), Civic (down: alternator) and 2009 328i
  (down: valve cover gasket, steering rack) with locations. Short-term
  targets: C300 W205 and 320i F30 2.0T with cream/white interior. Vehicle
  data moved to garage-data.js.
- Projects: portable AC removed; Civic audio & wiring marked complete;
  new ESP32 sweeping radar project with a live simulated scope.
- Resume: placeholder rows ready to fill in.
- KSAN OS:
  · 4 workspaces (taskbar switcher, Ctrl Alt arrows / 1-4, move windows)
  · window snapping to left / right / full with a preview
  · overview of all windows (F3), Alt+` window switcher
  · title-bar menu, lock screen (+ optional idle lock), boot sequence
  · launcher with all apps, keyboard-shortcut sheet (?)
  · new apps: Radar (simulated or live via WebSocket), Bench (resistor
    colour code, Ohm's law, voltage divider, LED resistor), Focus timer,
    Sketch pad, Garage status board
  · palette now finds projects and vehicles; new terminal commands
    (garage, priority, ws, lock, overview)
- GitHub Pages ready: 404.html, .nojekyll, README with setup steps.

v1 (Dec 2026)

Identity
- Rebranded to KSAN everywhere; no personal name in any title, metadata,
  prompt or app. Original sign-in entrance kept as the first page.
- Favicon drawn from the existing brand mark; page titles keep the original
  lowercase "page — ksan" form. Descriptions, Open Graph tags, theme colour.
- robots.txt and noindex kept, since this is a private archive.

Site-wide
- Skip-to-content link on every page, focus styles, semantic headings.
- Fonts load through <link> instead of a blocking CSS @import.
- Styles and scripts split per page (garage.*, os.*), so other pages load less.
- Accent colour and reduced-motion choices apply on every page.
- Sign-in: input length limits and an empty-field message.

Projects
- Three real write-ups (M.A.J.I.N CB, portable AC, Civic audio) built only
  from known facts, with phase trackers and progress bars. Gear system block
  diagram drawn as SVG. post.html is now a clean template.
- Journal sample entries clearly labelled as samples.

Garage
- Smaller, better-proportioned window with Owned / Targets / Dream tabs.
- Targets and dream cars render as locked silhouettes with lock or star
  badges, "not owned" labels, priority, timeline, price and progress bars.
- Detail window per vehicle (keyboard accessible, Esc to close).
- Log savings per target; reaching the target plays an unlock animation.
- Specs: C300 W205, 340i F30, M340i G20 (targets); C63 S W205 and
  E63 S W213 (dream). All marked as example targets until confirmed.

KSAN OS
- New window manager: launch animation from the dock, drag, resize,
  maximize, minimize to taskbar, remembered positions, cascade.
- 17 apps: Command Center, Planner, Projects Hub (+ per-project windows),
  Knowledge Library, Analytics, Aviation Center (ATA reference, ISA
  calculator, unit converter, phonetic speller, live gear-warning logic),
  Developer Terminal, Media Gallery (lightbox), Goals & Achievements,
  System Settings, Files, Quick Notes, Music (original ambient tracks
  synthesized live), About, Resume, Readme, Contact (when an email is set).
- Widgets: analog/digital clock with UTC, weather (Open-Meteo), system
  status (real frame rate, windows, memory, storage, network), tasks,
  countdown, maxims, now playing, recently used, quick note. Toggle and
  reorder them in Settings, in Command Center or by dragging.
- Command palette (Ctrl K), desktop context menu, notification centre with
  toasts, 14 achievements, wallpapers (6), accent colours (5), theme, motion.
- All personal data stays in the visitor's browser; export and reset in
  Settings.

Checked
- Every page loaded signed in and signed out; no JavaScript errors.
- All internal links resolve. Every app opened and closed; terminal,
  palette, context menu, notifications, garage tabs, detail window,
  savings log and unlock tested. Desktop and phone widths.
- No personal-name references in any file.
