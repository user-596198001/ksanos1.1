# API and event contracts

## KSANStore (store.js, every page)
| Call | Contract |
|---|---|
| `read(key)` | Value or null. Damaged JSON is copied to `ksan.quarantine.<time>.<key>` first |
| `write(key, value)` | `true` if on disk. `false` if not: the value stays readable in this tab, the user is told, and it is retried |
| `io(key[, value])` | read or write |
| `scoped(prefix)` | An `io` limited to a prefix (KLinux uses `ksan.lx.`) |
| `remove(key)`, `keys()`, `pending()`, `quarantined()`, `secrets()` | |
| `dump()` / `replace(map, all)` | Everything except secrets / all-or-nothing restore |
| `pack(extra)` / `unpack(text)` | Backup format 4, below |

Don't call `localStorage` directly for KSAN data.

## Backup format 4
```
{ "app": "KSAN OS", "format": 4, "exported": ISO time, "sha256": hash of JSON.stringify(data),
  "data": { "ksan.*": "raw JSON text" }, "files": [{ path, url }], "photos": [{ car, t, url }] }
```
`unpack` also reads v2 exports, v3–v7 OS exports and v4–v7 Admin exports.

## Registering an app
```
app({ id, title, file, icon, w, h, cat, keys, render: function (body, arg) {}, onArg: function (body, arg) {}, onClose: function () {} })
```
Inside `render`: use `lifetime(body, 'tasks', redraw)` for events, `{ signal: body._signal }` for document listeners, and `body._off.push(fn)` for anything else to release. Escape saved text with `esc()`.

## KSAN_CORE (also reachable from embedded pages as parent.KSAN_CORE)
`openApp closeWin openPage apps` · `data` (snapshot, snapshots, restore, exportAll, importAll, wipe) · `fs` · `idb` · `tasks rem clip log activity search fin garage proj contacts habits journal` · `notify ask confirm ui` · `layout qs` · `selfTest`

## Events (`on(name, fn)` returns an unsubscribe function)
| Group | Names |
|---|---|
| Data | tasks notes events counts reminders projects garage ebank finance academics activity clip vfs recent snaps; each collection emits its own key (`ksan.contacts`, `ksan.habits`, `ksan.journal`) |
| Shell | windows ws widgets settings notifs crash |
| Live | wx music clock focus |

Events carry no payload guarantee: subscribers re-read the state they need.
