# Testing

`src/tests/test_core.py` is the gate for a release. It serves as the regression, security, persistence and recovery suite.

```
pip install playwright && playwright install chromium
python3 -m http.server 8765        # in the site folder
python3 src/tests/test_core.py
```

## v12.1
`src/tests/test_v13.py` covers the portfolio's tabs, averages, resume PDF, public access without signing in, the
harness meter against every fault it can set, the headset wire list, the 3D parts and phone width.

## v12 result: v12 suite 86 of 86, core 48 of 48, plus the MAJIN, v10 and v9 suites
`src/tests/test_v12.py` covers the prompt, Home by key and wheel, every place it links to, the Career row, the
radar zones and 2 cm hold against the firmware's rules, the garage at six screen sizes, the service log, the
covered bays, the journal lock, paging, painting and undo, all 14 games, the avatar, running without WebGL, and
phone width in both themes.

## v11 result: core 48 of 48, v11 suite 71 of 71, v10 suite 48 of 48, v9 suite 39 of 39
`src/tests/test_v11.py` covers the sign-in, every link on Home, the Career row, the garage at six screen
sizes (nothing to scroll, car inside the stage), the engine, compare, savings, photos, both pages with
WebGL switched off, the journal, the tracker, all 16 inputs of the MAJIN logic, every MAJIN file, phone width in
both themes and the signed-out guard. The bench test samples eight boxes on every frame through a whole
power-up test: v10 gave two positions, a layout shift of 0.27 and 72 cable redraws; v11 gives one position,
zero shift and no redraws. The v9 and v10 suites lost the checks for screens that v11 replaced.

## v10 result: core 48 of 48, v10 suite 71 of 71, v9 suite 59 of 59
`src/tests/test_v10.py` covers the sign-in screen, tabs, Home, 20 assistant questions, every tool as a page,
the RuneScape build, the MAJIN bench, the Lounge, phone width in both themes and the sign-in guard. The
traffic map and weather are simulated in tests. The v9 suite lost seven checks for screens v10 replaced.

## v9.1 result: core 48 of 48, v9 suite 66 of 66
`src/tests/test_v9.py` covers the shell, Day and Night, the sign-in Dashboard, the RuneScape tracker
(with simulated Wise Old Man answers), the garage, the gaming hub, the Lounge and phone layout. Older
scripts also pass: 44 app checks, 19 system checks, 17 game checks. The core restore test now starts
without the automatic Dashboard, which the v9 suite tests instead.

## v8 result: 48 of 48
| Area | Checks |
|---|---|
| Storage | Damaged record kept, told, not duplicated; storage full reported, value kept, exported, saved later |
| Backup | Secret left out; checksum; files and photos restored in an empty browser; repeat import; tampering refused; old formats; oversize restore rolls back |
| Lifecycle | Crash contained, recovered, recorded; focus moves on; all 48 apps open with content and no errors |
| Session | Windows return after reload; clean start after a failed one |
| Security | Injected script, eval, unlisted site and script in saved data all blocked; 18 pages run clean under the policy; signed-out visitors sent to the entrance |

Also run for v8: 63 earlier desktop checks, 17 chess and arcade checks (including a live two-player link), and scripted runs of the Lounge, MAJIN CB, garage, KLinux, both dojos and page layouts.

## Not covered
Firefox, Safari and real phones; screen readers and full keyboard use; two tabs at once; unit tests of individual functions; YouTube and web fonts (blocked where the tests ran).
