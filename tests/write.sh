#!/bin/sh
# document.write goes where the script is: the document it makes is the one Chromium makes
# (tests/write/*.chromium, from chromium --dump-dom). From the checkout: sh tests/write.sh [browser]
BIN=${1:-build/browser}; mkdir -p build/write; fails=0
for mode in X CAUSTIC_SLOW; do for f in page ext; do
  p=tests/write/page.html; [ $f = ext ] && p=tests/write/ext/page.html
  env -u WAYLAND_DISPLAY $mode=1 xvfb-run -a timeout 90 $BIN --run file://$PWD/$p > build/write/$f.html 2>/dev/null
  uv run --no-project python -I tests/write/same.py build/write/$f.html tests/write/$f.chromium || fails=$((fails+1))
done; done
[ $fails = 0 ] && echo "write: all checks pass"
exit $fails
