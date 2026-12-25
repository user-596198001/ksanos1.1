# Known issues

| # | Issue | Impact | Plan |
|---|---|---|---|
| 1 | The sign-in password is on the most-guessed list until the owner changes it | Anyone can sign in | HOW-TO-UPDATE.txt; Health shows a red mark until then |
| 2 | Local data is not encrypted; the lock screen opens with any key | Anyone at the unlocked computer can read it | Milestone 2 |
| 3 | KSAN open in two tabs: the last one to save wins | Edits in the other tab can be lost | Milestone 3. Use one tab |
| 4 | Snapshots hold records only, not files or photos | A snapshot won't bring back a deleted photo | Export with files |
| 5 | KSAN TV uploads aren't in any backup | Lost if browser data is cleared | Keep the originals |
| 6 | Chess keeps about 98 nodes each time it is opened | Negligible | Open |
| 7 | KLinux has its own file system, separate from Files | A file saved in one isn't in the other | Undecided |
| 8 | Terminal `ping` only reaches KSAN's own services | Lost ability to ping any site | Deliberate; says so when blocked |
| 9 | Overlapping apps: Garage and Garage log, Logbook and Private journal | Confusing | Needs the owner's choice before merging data |
| 10 | Accessibility has not been audited | Unknown | Milestone 6 |
| 11 | The live connection to Wise Old Man was tested with simulated answers only | If the service refuses browser requests, the tracker stays on its dated copy and says so | Check on the live site |
| 12 | Glass shows the wallpaper, not windows behind it | Cosmetic | Deliberate, for speed |
| 13 | The AME-E rules in Avionics career were read in December 2026 | They can change | Check the linked Transport Canada pages before applying |
| 14 | The logbook lives in one browser | Lost if site data is cleared | Export a backup or the CSV; the signed paper log is the real record |
| 15 | The free ADS-B services do not let another site read their data | KSAN frames their public map instead of drawing its own | If one map is blank, use the button for the other, or the Flightradar24 link |
| 16 | The weather comes from VATSIM's copy of the real METARs | No forecast (TAF); estimates are not for flight | Use an official briefing for anything real |
| 17 | The assistant matches phrases | It will not understand everything | Type help for examples |
| 18 | The MAJIN 3D model is redrawn from the airframe sketch, with heights by eye | It is not the original CAD | Replace it if the original STL files are added |
| 19 | WebGL was tested on a software renderer only | Speed on real graphics cards is expected to be better but was not measured | Check on the live site |
| 20 | The garage needs a screen at least 821 px wide to show everything at once | On a phone the details panel scrolls; the page does not | Deliberate |
| 21 | The journal lock hides entries but does not encrypt them | Someone at the unlocked computer can read them from browser storage | Encryption is possible; losing the password would then lose the entries |
| 22 | Cars are side views drawn from approximate measurements | Close, not exact; no badges by design | Adjust CARS in src/car-sketch.js |
| 23 | portfolio.html shows a real name and grades to anyone with the link | By design. noindex asks search engines to stay away but can't make them | Rename or remove the page to take it down |
| 24 | Harness and headset pictures are rendered illustrations | The captions say so | Swap in photos, see HOW-TO-UPDATE |
