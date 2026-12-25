# Roadmap

Ordered by what protects or unlocks the most. A milestone ships only when its tests pass.

| # | Milestone | Why here | Done when |
|---|---|---|---|
| 1 ✓ | Reliability core (v8) | Everything else stands on data being safe | 48 core tests pass |
| 2 | Encrypted vault | The only real privacy boundary a static site can have: AES-GCM with a key derived from a passphrase. Holds secrets, then chosen records | Data unreadable without the passphrase; lock clears the key |
| 3 | Records in IndexedDB + multi-tab safety | Removes the 5 MB limit; stops two tabs overwriting each other | Migration keeps a rollback snapshot; two-tab test passes |
| 4 | Developer workspace | Real code editor (highlighting, tabs, find and replace, run Python in the existing sandbox), JSON explorer, snippets | Edit, run and save a file without leaving it |
| 5 | Automation engine | Event and schedule triggers, conditions, dry run, log, undo | Rules survive reload; every run is logged |
| 6 | Keyboard and screen-reader pass | Not audited yet | Every app usable by keyboard; automated checks clean |
| 7 | Split os.js by app | Start-up is already quick, so this waits | Measured improvement, or dropped |

## Won't build (a web page can't do these honestly)
Host processes, host network connections, port scanning, real file integrity of the computer. A browser page has no access to them, so an app claiming to show them would be a mock-up.
