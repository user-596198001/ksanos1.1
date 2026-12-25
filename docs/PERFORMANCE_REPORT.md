# Performance report: v8 → v9

Same script (`smooth.py`), same machine, no graphics card, 1440 × 900, four windows
open. Median time per frame over two runs each; lower is better, 16.7 ms is 60 a second.

| Action | v8 | v9 |
|---|---|---|
| Dragging a window | 100 ms | 33 ms |
| Moving along the launcher | 100 ms | 16.7 ms |
| Opening four apps | 117 ms | 33 ms |
| Page layouts while moving along the launcher | 281 | 3 |

Style work during a drag went up (about 25 ms to about 75 ms in total over the drag):
each window now has a glass layer. It is more than repaid by the frames above.
Not measured: a real phone, or a computer with a graphics card.

# Performance report: v7 → v8

Headless Chromium on a 2-core machine, 1440×900. Compare the ratios, not the absolute times.

| Measure | v7 | v8 |
|---|---|---|
| Idle animation frames per second | 120 | 0 |
| Event listeners added by 4 more open/close rounds of the built-in apps | 2,082 | 38 |
| DOM nodes added by the same | 12,961 | 643 |
| Script time in the first 1.2 s (median of 5) | 58 ms | 31 ms |
| Page ready (median of 5) | 134 ms | 131 ms (no real change) |
| Download, uncompressed | 741 KB | 739 KB |

Causes fixed: `lifetime()` never unsubscribed; the frame-rate sampler and the paper plane ran when nothing needed them; the terminal, radar and chess engine kept references to closed windows.

Remaining: chess keeps about 98 nodes per open. os.js is one 371 KB file; start-up is quick enough that splitting it is low priority.

KLinux's own measurements are in `KLINUX-AUDIT.md`.
