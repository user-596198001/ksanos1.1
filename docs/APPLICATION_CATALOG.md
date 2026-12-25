# Application catalogue (v12)

Built-in apps open as app.html#id, or as windows in KSAN OS. "Page" apps show a site page in a window; the rest are native.

## Work
| App | id | Kind |
|---|---|---|
| Avionics career | `career` | Native |
| Academics | `academics` | Native |
| Ask (the assistant) | `ask` | Native, app.html only |
| Analytics | `analytics` | Native |
| Aviation Centre | `aviation` | Native |
| Aviation Study Centre | `study` | Native |
| Calendar | `planner` | Native |
| Dashboard | `command` | Native |
| ESP32 Radar | `radar` | Native |
| Focus | `focus` | Native |
| Goals | `goals` | Native |
| MAJIN CB | `majin` | Page |
| Portfolio | `portfolio` | Page |
| Projects hub | `projects` | Native |
| Resume | `resume` | Native |
| Tasks & Reminders | `tasks` | Native |
| Technical Library | `library` | Native |

## Life
| App | id | Kind |
|---|---|---|
| Contacts | `contacts` | Native |
| Finance | `finance` | Native |
| Garage | `garagev` | Page |
| Garage log | `garage` | Native |
| Habit Tracker | `habits` | Native |
| Logbook | `logbook` | Page |
| Media Gallery | `gallery` | Native |
| Music | `music` | Native |
| Photos | `photos` | Native |
| Private journal | `journal` | Native |
| Quick Notes | `notes` | Native |
| Shopping list | `shop` | Page |

## Play
| App | id | Kind |
|---|---|---|
| Lounge | `casino` | Page |
| Arcade | `arcade` | Native |
| Chess | `chess` | Native |
| Gaming (with the RuneScape tracker) | `gaming` | Page |
| KSAN TV | `tv` | Native |
| Sketch | `sketch` | Native |

## Systems
| App | id | Kind |
|---|---|---|
| Activity Centre | `activity` | Native |
| Admin | `admin` | Page |
| Archive Manager | `archive` | Native |
| Files | `files` | Native |
| KLinux | `linux` | Page |
| Settings | `settings` | Native |
| System Health | `health` | Native |
| System Monitor | `sysmon` | Native |
| Terminal | `terminal` | Native |

## Tools
| App | id | Kind |
|---|---|---|
| Calculator | `calculator` | Native |
| Clock | `clock` | Native |
| Document Viewer | `viewer` | Native |
| Text Editor | `editor` | Native |

## About
| App | id | Kind |
|---|---|---|
| About | `about` | Native |
| Readme | `readme` | Native |

## Against the requested catalogue
| Requested | State |
|---|---|
| File manager, settings, system monitor (with processes = open apps), notifications, clipboard history, search | Present |
| Storage manager | Settings → Storage |
| Terminal with several sessions, Markdown viewer, docs library | Present |
| Notes, calendar, tasks, calculator, dashboard, focus timer | Present |
| Security dashboard, audit log | System Health; Activity Centre |
| Code editor / IDE, JSON explorer, API tester, database browser, log viewer | Not built. Editor is plain text. Milestone 4 |
| Git interface | Practice repository in the KLinux dojo only |
| Secrets manager, permission manager | Not built. Milestone 2 |
| Workflow automation | Not built. Milestone 5 |
| Network monitor, connection viewer, vulnerability scanner | Won't build: a web page can't see these |

## Where things open (v10)
Every native app is also a page: `app.html#<id>`, or `app.html#<id>/<tab>` for one with tabs. The Tools page (`app.html#tools`) lists them all; the groups are in `src/os.16.js`.
