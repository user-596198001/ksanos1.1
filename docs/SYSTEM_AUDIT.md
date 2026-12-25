# System audit: v7, 21 December 2026

Method: read the source, then ran scripted browser checks against v7. "Measured" means a script reproduced it.

## Critical defects
| # | Defect | Evidence | Status in v8 |
|---|---|---|---|
| 1 | A damaged record was silently replaced by defaults, destroying the original | Measured: truncated `ksan.tasks`, added a task, original gone | Fixed: set aside, user told |
| 2 | With storage full, edits were lost with no message | Measured | Fixed: kept in the tab, user told, retried, included in backups |
| 3 | One app's error escaped into the shell and left a broken window | Measured | Fixed: contained, reloadable |
| 4 | Closed apps were never released: `lifetime()` had no unsubscribe | Measured: 26 of 47 apps; worst 586 DOM nodes per open | Fixed; one small remainder (KNOWN_ISSUES 6) |
| 5 | Two backup formats that couldn't read each other. Admin's never restored photos | Read | Fixed: one format, checksum, both old ones still import |
| 6 | A failed restore could leave data half-replaced | Read | Fixed: all or nothing |
| 7 | Backups included a stored API key in plain text | Read | Fixed: left out |
| 8 | No Content Security Policy | Read | Fixed: all pages |

## Smaller findings
- Two animation loops ran forever on an idle desktop (120 frames a second between them). Fixed.
- Five apps were defined twice and two retired apps still shipped (24 KB of source). Removed.
- Settings for theme, accent and desktop icons did nothing after v7. Accent works again; the other two are gone.
- The radar kept its live connection open after its window closed. Fixed.
- `404.html` was a hand-kept copy that had drifted. Now generated.
- Two test scripts had been failing unnoticed since v6. Repaired.

## Strongest parts, preserved
The virtual file system shared by Files, Editor and Terminal; the service layer in os.5.js; the terminal; consistent escaping of saved data (tested with injected HTML); the static, dependency-free build.

## Preserve / refactor / rebuild / remove / introduce
| | |
|---|---|
| Preserve | Service layer, file system, terminal, window manager, site pages |
| Refactor | Record storage to IndexedDB; os.js split by app |
| Rebuild | Text Editor into a code editor |
| Remove (needs the owner's yes) | Overlaps: two garages, two journals |
| Introduce | Encrypted vault, automation engine, multi-tab safety |
