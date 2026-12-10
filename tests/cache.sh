#!/bin/sh
# An answer that says it stays good is not asked for again while it is; one that says not to keep
# it is. Run from the checkout, after building the browser: sh tests/cache.sh
L=build/cache; mkdir -p $L; fails=0
for mode in fast slow; do
  rm -f $L/$mode.log
  uv run --no-project python -I tests/preload/srv.py tests/cache 5212 0 $L/$mode.log & SP=$!
  sleep 1
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 60 build/browser --run http://127.0.0.1:5212/index.html > $L/$mode.html 2>/dev/null
  kill $SP; wait $SP 2>/dev/null
  fresh=$(grep -c ' /fresh.png$' $L/$mode.log)
  nostore=$(grep -c ' /nostore.png$' $L/$mode.log)
  shown=$(grep -o 'frame: [0-9][0-9x]*' $L/$mode.html | head -1)
  echo "$mode: fresh.png asked $fresh times, nostore.png $nostore times, $shown"
  if [ "$shown" != "frame: 8x8" ]; then echo "FAIL $mode: the frame did not get both pictures"; fails=$((fails+1)); fi
  if [ $nostore -ne 2 ]; then echo "FAIL $mode: what is not to be kept was not asked for twice"; fails=$((fails+1)); fi
  if [ $mode = fast ] && [ $fresh -ne 1 ]; then echo "FAIL: what stays good was asked for again"; fails=$((fails+1)); fi
  if [ $mode = slow ] && [ $fresh -ne 2 ]; then echo "FAIL: the old way asked $fresh times"; fails=$((fails+1)); fi
done
# Going back and forth: a (no cache headers) is not asked for when gone back to, nostore_b is;
# loading either again asks.
for mode in fast slow; do
  rm -f $L/h$mode.log
  uv run --no-project python -I tests/preload/srv.py tests/cache 5212 0 $L/h$mode.log & SP=$!
  sleep 1
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  env -u WAYLAND_DISPLAY $E CAUSTIC_CHECK_KEPT=1 xvfb-run -a timeout 120 build/browser --check > $L/h$mode.out 2>&1; rc=$?
  kill $SP; wait $SP 2>/dev/null
  a=$(grep -c ' /a.html$' $L/h$mode.log); b=$(grep -c ' /nostore_b.html$' $L/h$mode.log)
  echo "$mode history: a.html asked $a times, nostore_b.html $b times (check rc=$rc)"
  if [ $rc -ne 0 ]; then echo "FAIL $mode: the pages did not show"; grep FAIL $L/h$mode.out; fails=$((fails+1)); fi
  if [ $b -ne 3 ]; then echo "FAIL $mode: what is not to be kept was not asked for every time"; fails=$((fails+1)); fi
  if [ $mode = fast ] && [ $a -ne 2 ]; then echo "FAIL: going back asked again, or loading again did not"; fails=$((fails+1)); fi
  if [ $mode = slow ] && [ $a -ne 4 ]; then echo "FAIL: the old way asked $a times"; fails=$((fails+1)); fi
done
[ $fails = 0 ] && echo "cache: all checks pass"
exit $fails
