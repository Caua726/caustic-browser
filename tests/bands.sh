#!/bin/sh
# A page painted from its index of bands is the page painted by going through every command:
# the same pixels, at the top and scrolled. Run from the checkout after building: sh tests/bands.sh
L=$PWD/build/bands; mkdir -p $L; rm -f $L/*.png; fails=0
unset WAYLAND_DISPLAY
for mode in fast slow; do
  Xvfb :78 -screen 0 1000x700x24 >/dev/null 2>&1 & XP=$!
  sleep 0.5
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  env DISPLAY=:78 $E build/browser "file://$PWD/tests/bands/index.html" > /dev/null 2>&1 & B=$!
  sleep 4
  DISPLAY=:78 xdotool mousemove 500 400
  for s in 0 1 2 3; do
    DISPLAY=:78 import -window root $L/$mode-$s.png
    for k in 1 2 3 4 5 6 7; do DISPLAY=:78 xdotool click 5; sleep 0.15; done
    sleep 1
  done
  kill $B; wait $B 2>/dev/null; kill $XP; wait $XP 2>/dev/null
done
for s in 0 1 2 3; do
  d=$(compare -metric AE $L/fast-$s.png $L/slow-$s.png $L/diff-$s.png 2>&1 | cut -d" " -f1)
  echo "position $s: $d pixels differ"
  if [ "$d" != "0" ]; then fails=$((fails+1)); fi
done
if cmp -s $L/fast-0.png $L/fast-3.png; then echo "FAIL: the page did not scroll"; fails=$((fails+1)); fi
[ $fails = 0 ] && echo "bands: all checks pass"
exit $fails
