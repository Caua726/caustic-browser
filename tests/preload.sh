#!/bin/sh
# While a page's sheet is held back, its pictures are asked for alongside it, not after it.
# Run from the checkout, after building the browser: sh tests/preload.sh
L=build/preload; mkdir -p $L; fails=0
for mode in fast slow; do
  rm -f $L/$mode.log
  uv run --no-project python -I tests/preload/srv.py tests/preload 5211 1.5 $L/$mode.log & SP=$!
  sleep 1
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 60 build/browser --run http://127.0.0.1:5211/index.html > /dev/null 2>&1
  kill $SP; wait $SP 2>/dev/null
  pic=$(grep ' /pic.png$' $L/$mode.log | head -1 | cut -d' ' -f1)
  css=$(grep ' /slow.css$' $L/$mode.log | head -1 | cut -d' ' -f1)
  lazy=$(grep -c 'lazy' $L/$mode.log)
  echo "$mode: sheet asked at ${css} ms, picture at ${pic} ms, lazy asked $lazy times"
  if [ -z "$pic" ] || [ -z "$css" ]; then echo "FAIL $mode: a request is missing"; fails=$((fails+1)); continue; fi
  if [ $mode = fast ] && [ $pic -ge 1000 ]; then echo "FAIL: the picture waited for the sheet"; fails=$((fails+1)); fi
  if [ $mode = fast ] && [ $lazy -ne 0 ]; then echo "FAIL: a lazy picture was asked for before anything was laid out"; fails=$((fails+1)); fi
  if ! grep -q ' /pic.png?2$' $L/$mode.log; then echo "FAIL $mode: the hidden picture was not asked for"; fails=$((fails+1)); fi
done
[ $fails = 0 ] && echo "preload: all checks pass"
exit $fails
