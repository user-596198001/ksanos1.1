# KSAN architecture (v12)

KSAN is a static site: HTML, CSS and plain JavaScript on GitHub Pages. There is no backend. Everything personal lives in the browser that made it.

## Layers

```
 pages      index (sign-in) ─ home.html ─ app.html (built-in apps as pages) ─ site pages ─ os.html (the old desktop)
              │
 apps         │  48 apps, registered with app({ id, title, icon, render, … })
              │
 shell        │  window manager · taskbar or dock · Start menu · palette · widgets · workspaces · session restore
              │
 services     │  KSAN_CORE: fs · data · tasks · rem · clip · log · search · notify · fin · garage · proj
              │  event bus: on(name, fn) → unsubscribe, emit(name, data)
              │
 storage      └  store.js (KSANStore) → localStorage records        IndexedDB → files, snapshots, photos, video
```

| Source (src/) | Holds |
|---|---|
| store.js | Storage service. Loaded first on every page. See API_AND_EVENT_CONTRACTS.md |
| os.1–2.js | Utilities, event bus, settings, window manager, app lifecycle, music, weather |
| os.3–3c, 6, 7, 7b, 10.js | Apps |
| os.5.js | KSAN_CORE services, snapshots, backup and restore |
| os.4, 8, 12.js | Widgets, search palette, dock and launcher, quick settings, lock |
| os.11.js | Site pages as apps; the Work / Life / Play / Systems grouping |
| os.13.js | System Health, self-test, session restore, Dashboard after sign-in |
| osrs.js | RuneScape tracker on gaming.html (Wise Old Man) |
| os.10c.js | Avionics career: licence rules, logbook (`ksan.avlog`), study, exams |
| os.15.js | Home page, full-screen apps (`ksan.full` remembers your choice per app) |
| os.16.js | app.html only: apps as pages, hash routes, the Tools page, the Career row |
| os.17.js | app.html only: the assistant (`KSAN_CORE.ask`) |
| home.js, home-gl.js | home.html: the cross menu, and its WebGL scene (ribbons, morphing point cloud). Does not load os.js |
| car-sketch.js | Car pictures: outlines in millimetres, shaded per pixel on a canvas (`KSANCarArt`) |
| journal.js | The locked book, page layout and generated paintings |
| gaming.js, avatar.js | The blades dashboard and the 3D avatar |
| radar-page.js, radar_page.py, radar_pdf.py | Radar project page, its simulator, and the PDF |
| projects.js | The two moving pictures on projects.html |
| portfolio.html, portfolio-resume.html, portfolio.js, portfolio.css | Public portfolio. Self-contained: no folders, typeface inside the stylesheet, loads neither script.js nor the offline cache |
| portfolio-flight.bin | The opening: count, sizes, then 64 WebP frames. portfolio.js decodes a few around the scroll position and blends neighbours |
| check.html, check.js, files.json, stamp.py | Upload check, and the version stamps on scripts and styles |
| ksan.py | Serve, check (folder or live address) and build |
| work-*.html | Public copies of the four project pages in portfolio dress. Same bodies as the signed-in pages |
| work.js, stl-view.js | Harness meter and headset wiring; 3D viewer for the radar's STL files |
| work_pages.py, portfolio_page.py, portfolio_pdf.py | Build the pages above and the resume PDF |
| garage.js, garage-gl.js | The garage page, and its WebGL room (one fragment shader; draws only on change, lowers its own resolution if slow) |
| photo-worker.js | Shrinks photos off the main thread |
| majin-page.js | The MAJIN 3D model (WebGL, on demand) and the logic explainer |
| flightdeck.js | Airport weather (METAR decoder) and the live traffic map |
| os.14.js | v9 shell: taskbar, tray, Start menu, show desktop, icon hues |
| css/crystal.css | v9 desktop styles; colour tokens for every page are in css/style.css |
| walls.py | Draws the wallpapers at build time |
| term.*.js | The ksh terminal |
| klinux*.js | KLinux and its two dojos |
| csp.py, make_sw.py | Security policy and offline cache, generated at build time |

## Life of an app window
1. `openApp(id)` creates the window and an `AbortController`, then calls `render(body, arg)` inside a crash boundary.
2. The app subscribes with `lifetime(body, event, fn)`, or passes `{ signal: body._signal }` to document-level listeners. Anything else goes in `body._off`.
3. `closeWin(id)` runs every release function, aborts the signal, unloads iframes, removes the window and focuses the next one.
4. If `render` throws, only that window shows the error, with **Reload app**. The error is stored in `ksan.crashes`.

## Decisions
- **Window glass doesn't blur live.** Each window holds a copy of a small,
  already-blurred wallpaper and slides it the opposite way as the window moves,
  so the glass lines up with the desktop and the compositor does all the work.
  The cost: you see the wallpaper through a window, not the window behind it.
  Menus do blur live, because they are small and brief.
| Decision | Why | Cost |
|---|---|---|
| Keep plain JS, no framework | It works, starts in about 130 ms and has no dependencies to audit | Large source files; no types |
| localStorage for records | Synchronous and simple; the apps are built on it | About 5 MB, now reported when full |
| One bundle (os.js) | Offline start, no loader | 371 KB (minified) parsed at start |
| Policy in a meta tag | GitHub Pages can't send headers | No frame-ancestors |

## Build
`sh src/build_all.sh <site folder>` runs everything in order. Needs Python 3; terser and csso are optional (minifying).

---
# Earlier notes (v3–v7)
## KSAN: architecture (v4)

KSAN is a static site. There is no server, framework or build step on the host.
`os.html` loads one script bundle (`os.js`) that runs the whole operating system
in the browser, plus `terminal.js` for the shell.

## Files

| File | Role |
|---|---|
| `os.html` | Shell markup: top bar, desktop layer, dock, palette, notification panel |
| `os.js` | The OS: window manager, apps, widgets, shell, core layer (generated, see below) |
| `terminal.js` | ksh: parser, pipes/redirects, 200+ commands, editor, tabs |
| `os.css`, `term.css`, `os3.css` | Base OS styles, terminal styles, KSAN 3 design layer |
| `os-data.js`, `garage-data.js`, `ksan-config.js` | Content you edit on GitHub |
| `sw.js`, `manifest.webmanifest` | Offline cache and installable-app metadata |
| `car-sketch.js` | Parametric vehicle drawings used by the showroom, Garage app and demo |
| `chess.js` | Chess engine (also runs in a Web Worker) and board UI; `chess.html` is the public page |
| `games.js`, `games.css` | Arcade; loaded only when the Arcade or Chess app opens |

`os.js` is assembled from source parts, in this order:

| Part | Contents |
|---|---|
| `os.1` | Helpers, settings, icons, notifications, achievements |
| `os.2` | Window manager, workspaces, snapping, shared task/note/event stores, music, weather |
| `os.3`, `os.3b`, `os.3c` | v2 apps (Library, Aviation, Terminal host, Radar, Bench, Focus, Sketch, eBank…) |
| `os.5` | **KSAN core**: data layer, VFS, activity, search, reminders, finance, garage, projects |
| `os.6` | Everyday apps: Tasks, Calculator, Clock, Contacts, Monitor, Activity, Editor, Viewer, Photos, Archive, Habits, Journal, Study |
| `os.7` | Major apps: Files, Finance, Garage, Projects, Settings, Dashboard |
| `os.7b` | Lazy loader (`K.load`) plus the Chess and Arcade apps |
| `os.4` | Desktop shell: widgets, palette, context menu, dock, keyboard, lock, launcher, boot |
| `os.8` | KSAN 3 shell upgrades: Start menu, quick settings, search, shortcuts, layouts, new widgets |

Everything runs inside one closure, so apps share helpers directly. The core is
also exposed as `window.KSAN_CORE` and is handed to ksh as `api.K`.

## Core services (`K`)

- **`K.data`**: schema version (3), migration from v2 (additive only), snapshots in
  IndexedDB (daily, before upgrade/import/restore/erase, last 12 kept), export,
  import (v2 and v3 formats), wipe, storage estimate.
- **`K.fs`**: virtual file system. Generated read-only views (`~/projects`,
  `~/garage`, `~/library`, `/apps`, `/proc`, `/var/log`) are rebuilt from live
  data. Your files live under `/home/operator` (text in `ksan.vfs`, binary
  files in IndexedDB). It supports read, write, mkdir, move, copy, trash/restore,
  import and an opener registry that picks the app for each file type. Files and
  ksh use the same tree, so a file written in one shows up in the other.
- **`K.log`**: the activity timeline (Activity Centre, Dashboard, `/var/log/ksan.log`).
- **`K.search`**: registry of searchers (tasks, reminders, notes, contacts, journal,
  expenses, services, project tasks, files). It feeds the command palette, Start and `lookup`.
- **`K.tasks`, `K.rem`, `K.clock`**: tasks with due dates and priorities;
  reminders and alarms, checked every 15 seconds.
- **`K.fin`**: one ledger shared with the terminal-only eBank. Expenses can link to
  a vehicle or project. The ledger also handles budgets with warnings, recurring
  bills that post once when due, savings goals and income schedules.
- **`K.garage`**: overlay on `garage-data.js`: profile, odometer, maintenance plans
  (due by km or months), service history, mods, parts, photos, acquisition costs
  and cost of ownership. Targets stay locked until marked acquired.
- **`K.proj`**: overlay on `os-data.js` projects plus your own: milestones, tasks with
  status, priority, due date and dependencies, budget, notes, parts, activity.
- **`K.contacts`, `K.habits`, `K.journal`**: simple collections.
- **`allEvents()`**: the calendar feed. It merges events, task due dates, reminders,
  milestones, maintenance due dates and bills.

Apps never write each other's storage directly. They call the core, and the core
emits events (`tasks`, `finance`, `garage`, `projects`, `vfs`, `activity`…) that
apps, widgets, badges and ksh listen to.

## Storage keys

All records live in `localStorage` under `ksan.*` (about 5 MB available).
Settings → Storage shows the breakdown per app. IndexedDB database `ksan`
holds `blobs` (imported files) and `snaps` (snapshots).

## Security and honesty

- The sign-in is a client-side gate, not protection. Data stays on the device.
- Nothing leaves the browser except the optional Open-Meteo weather lookup.
- ksh is a simulated shell over KSAN data. It has no access to the computer
  beyond what the browser allows (downloads, file pickers, the clipboard on request).

## Performance notes

- `os.js`, `terminal.js`, `chess.js`, `games.js` and `car-sketch.js` are minified copies of `src/`.
- Games load on first open. The chess bot searches in a Web Worker.
- The VFS tree is cached and rebuilt only after a change event (or every 4 s for live `/proc` views).

## Rebuilding `os.js` (only if you edit the source parts)

```
sh src/build_js.sh      # rebuilds os.js, terminal.js and the game files (minified if terser is installed)
python3 src/make_sw.py  # refreshes the offline cache list in sw.js
```


## v3.2 additions
| File | Role |
|---|---|
| academics.js / academics.css / academics.html | `KSANAcademics(host, ctx)`; data in `ksan.academics`; `.summary()` / `.ensure()` for other modules |
| counter.js | `KSANCounter(host)`, loaded by Academics on demand |
| assistant.js | `KSANAssistant(host, ctx)`, OS-only; settings in `ksan.assistant` |
| tv.js / tv.css / tv.html | `KSANTV(host, ctx)`; IndexedDB `ksan-tv` (meta + blobs); channel prefs in `ksan.tv` |
| linux.html / linux.js / linux.css | standalone tiling environment; storage prefixed `ksan.lx.` |
| src/os.10.js | registers academics, tv, assistant, linux apps; desk/dock; ask bar; calendar + search hooks; `os.html#app=<id>&arg=<x>` deep links |


## v3.3 additions
| File | Role |
|---|---|
| klinux.html / klinux.js / klinux.css | KLinux desktop; storage prefixed `ksan.lx.`; `window.KLinux` test hooks |
| engine/stockfish-18-lite-single.{js,wasm} | Stockfish 18 lite (GPLv3, see engine/Copying.txt), loaded lazily by chess.js in a worker |
| range-counter.js | `KSANRangeCounter(host)`, the DIGI 235 any-range counter |
| desktop.js | desktop.html school and garage snapshots |
| src/css/ + src/mincss.js | readable stylesheets, minified into the root by build_js.sh |

## v3.4 additions
| File | Role |
|---|---|
| apps/casino/index.html | High Limit Room shell (gated like the other pages; `?embed=1` hides the site bar for the OS window) |
| apps/casino/casino.js | `KC.fair` (commit/reveal RNG), `KC.cards` (shoes, Fisher-Yates), lobby, routing, drawers |
| apps/casino/components/*.js | wallet (`ksan.casino.wallet`), betting (chips, bet books), animations + sound, statistics (`ksan.casino.stats`), leaderboard |
| apps/casino/games/*.js | blackjack, baccarat, roulette, slots, plinko; each calls `KC.register(id, { mount })` and adds a verifier to `KC.fair.verifiers` |
| apps/casino/assets/ | original SVG icons and textures, synthesised WAV sounds |

Casino storage keys: `ksan.casino.wallet`, `ksan.casino.fair`, `ksan.casino.stats`, `ksan.casino.mute`, `ksan.casino.rou`.
The casino files are plain (not minified) and are served as-is; `src/make_sw.py` adds everything under `apps/` to the offline cache.


## v4.0 additions
| File | Role |
|---|---|
| guest.html / guest.js / guest.css | Lite home for `sessionStorage['archive-auth'] === 'guest'`. Every gated page's head script lets a guest stay only on guest, projects, project-majin-cb, project-esp32-radar and majin (built by `src/extra_pages.py`) |
| admin.html / admin.js / admin.css | Local console: storage browser and editor, backup export/import (`kind: "ksan-backup"`), publish guide, service-worker cache reset |
| majin.html / majin.js / majin.css / majin/ | MAJIN CB virtual copy (U1 hub logic port, U2 canvas UI, dashboard iframe with a `/status` shim) and redacted firmware |
| journal.js / journal-data.js | Journal editor; local copy in `ksan.journal.page`, published entries in `window.JOURNAL` |
| garage.js | Garage v4; photos in IndexedDB `ksan-garage` / `photos` (index `car`) |
| klinux-dojo.js | `window.KLDojo`: challenges, seeded `~/dojo` files, Pyodide worker runner, ksh commands; progress in `ksan.lx.dojo` |
| apps/casino/games/{tongits,mahjong,dominoes}.js | Head-to-head games |
| src/extra_pages.py | Writes guest.html and admin.html, then rewrites every page's guard and adds the skin loader (idempotent) |
| src/klbench.py | KLinux before/after benchmark (Playwright + DevTools counters) |

Sign-in states (all client-side, a door rather than a lock): `'1'` = admin, `'guest'` = lite.

## v5.0 additions
| File | Role |
|---|---|
| entrance.js / entrance.css | Runway splash, sign-in card, hidden-command terminal (uses `window.KSANAuth` from script.js) |
| home.css | Home hub layout; nav menus and the Go to… palette live in style.css + script.js (`[data-goto]`) |
| shop.html / shop.js / shop.css | Shopping list, key `ksan.shop` |
| gaming.html / gaming.js / gaming.css | Gaming hub WIP and the cat, key `ksan.cat` |
| klinux-dojo.js | Dojo engine (`KLDojoMake`) + Cyber Dojo (`ksan.lx.dojo`) |
| klinux-avdojo.js | Avionics Dojo (`ksan.lx.avdojo`), files in `~/avdojo` |

## v6.0: one OS
| File | Role |
|---|---|
| src/os.11.js | Page apps (iframes with ?embed=1), Work/Life/Play/Systems grouping, curated dock/desktop, welcome card, `KSAN_CORE.openPage(url)` |
| style.css (v6 block) | `html[data-embed]` hides the site chrome inside OS windows |
| src/extra_pages.py | Head guard: sets `data-embed`, and sends signed-in direct visits to `os.html#app=…` |

## v10: one codebase, two shells
`home.html` and `os.html` load the same `os.js`. `<html data-solo>` on home.html sets `SOLO`, which skips session restore and the desktop, and turns `openApp` into page navigation. Pages with their own file (Garage, Projects and so on) are linked, not framed.
