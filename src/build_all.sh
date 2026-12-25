#!/bin/sh
# Full build: scripts and styles, pages, security policy, offline cache.   sh build_all.sh [site folder]
set -e
cd "$(dirname "$0")"
export OUT="${1:-${OUT:-..}}"
sh build_js.sh && python3 build.py && cp "$OUT/not_found.html" "$OUT/404.html" && python3 csp.py "$OUT" && python3 stamp.py "$OUT" && python3 make_sw.py "$OUT"
