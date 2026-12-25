# Security model

## What is protected, and from whom
| Threat | Defence | Limit |
|---|---|---|
| Script injected through saved data, an imported backup or a link | Output escaping, plus a policy that only runs KSAN's own scripts (pinned by hash); no eval | Inline styles are allowed |
| Data sent to an unknown site | connect-src lists each allowed service | os.html allows ws:/wss: so the ESP32 radar can connect to an address you type. KLinux's Web app can open any https page in a frame |
| Damaged or tampered backup | SHA-256 checked before import; only `ksan.*` text records accepted; restore is all or nothing | A checksum catches damage and careless edits. Someone could edit a file and recompute it |
| Secrets leaking in backups | `ksan.assistant` is excluded from exports and snapshots | Still stored unencrypted in the browser |
| Third-party code | None in the desktop. Stockfish is self-hosted. Pyodide loads from jsDelivr at a pinned version, in a worker | Pyodide is not hash-checked |

## What is NOT protected
- **Sign-in is a curtain, not a lock.** The check runs in the browser and can be skipped by anyone who opens developer tools. The lock screen opens with any key.
- **Everything in the repository is public**, sign-in or not.
- **Local data is not encrypted.** Anyone using the same browser profile can read it. Milestone 2 addresses this.
- **Clickjacking.** Blocking other sites from framing KSAN needs a header GitHub Pages can't send.

Not applicable without a server: CSRF, session theft, API authorisation.

## Adding an outside service
Add its exact host to `src/csp.py`, for the page that needs it only. The terminal's `ping` command reports when the policy blocks a host.

## Outside services added in v9
KSAN OS may contact `api.wiseoldman.net` (the RuneScape tracker). Requests carry the RuneScape name, no cookies
and no referrer. Replies are reduced to numbers and known skill or boss names before they are stored or shown.
