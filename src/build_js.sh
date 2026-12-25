#!/bin/sh
# Rebuild the site scripts from the readable sources in this folder.
# If terser is installed (npm i -g terser) the output is minified.
cd "$(dirname "$0")"
OUT=${OUT:-..}
cat os.1.js os.2.js os.3.js os.3b.js os.3c.js os.5.js os.6.js os.7.js os.7b.js os.4.js os.8.js os.10.js os.10c.js os.11.js os.12.js os.13.js os.14.js os.15.js os.16.js os.17.js os.9.js > "$OUT/os.js"
cat term.1.js term.2.js term.3.js term.3b.js term.3c.js term.4.js > "$OUT/terminal.js"
cp store.js chess.js games.js garage.js journal.js majin.js majin-page.js klinux-dojo.js klinux-avdojo.js admin.js entrance.js flightdeck.js shop.js gaming.js osrs.js home.js home-gl.js avatar.js projects.js check.js work.js stl-view.js portfolio.js radar-page.js garage-gl.js photo-worker.js emulators.js car-sketch.js academics.js academics-page.js counter.js range-counter.js klinux.js tv.js "$OUT/"
TERSER=${TERSER:-$(command -v terser)}
if [ -n "$TERSER" ]; then
  for f in store.js os.js terminal.js chess.js games.js garage.js journal.js majin.js majin-page.js klinux-dojo.js klinux-avdojo.js admin.js entrance.js flightdeck.js shop.js gaming.js osrs.js home.js home-gl.js avatar.js projects.js check.js work.js stl-view.js portfolio.js radar-page.js garage-gl.js car-sketch.js academics.js counter.js range-counter.js klinux.js tv.js; do
    "$TERSER" "$OUT/$f" -c passes=2 -m --comments '/^!/' -o "$OUT/$f.min" && mv "$OUT/$f.min" "$OUT/$f"
  done
  echo "built and minified"
else
  echo "built (install terser to minify)"
fi
# stylesheets: readable copies live in css/, minified copies are written to the site
CSSO=${CSSO:-$(node -e "try{console.log(require.resolve('csso').replace(/\/lib\/.*$|\/cjs\/.*$/,''))}catch(e){}" 2>/dev/null)}
if [ -n "$CSSO" ]; then CSSO="$CSSO" OUT="$OUT" node mincss.js; else cp css/*.css "$OUT/"; echo "css copied (npm i csso to minify)"; fi
