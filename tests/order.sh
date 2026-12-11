#!/bin/sh
# Scripts run in the document's order, each as soon as what is before it has run: the first does
# not wait for a slow one after it. Run from the checkout, after building: sh tests/order.sh [browser]
BIN=${1:-build/browser}; L=build/order; mkdir -p $L; fails=0
for mode in fast slow; do
  uv run --no-project python -I tests/order/srv.py 5219 > $L/$mode.log 2>&1 & SP=$!
  k=0; while ! grep -q ready $L/$mode.log && [ $k -lt 60 ]; do sleep 0.5; k=$((k+1)); done
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  r=$(env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 60 $BIN --run http://127.0.0.1:5219/ 2>/dev/null | grep -o 'data-r="[^"]*"')
  a=$(grep '^a ' $L/$mode.log | cut -d' ' -f2)
  echo "$mode: $r, first ran at $a ms"
  [ "$r" = 'data-r="abceDW"' ] || { echo "FAIL $mode: order"; fails=$((fails+1)); }
  if [ $mode = fast ] && [ "${a:-9999}" -ge 1200 ]; then echo "FAIL: the first waited for the slow one"; fails=$((fails+1)); fi
  if [ $mode = fast ]; then
    # defer after those in turn and before DOMContentLoaded; async when it comes, without holding
    # any of them; load after all; neither writes into the document.
    r=$(env -u WAYLAND_DISPLAY xvfb-run -a timeout 60 $BIN --run http://127.0.0.1:5219/two 2>/dev/null | grep -o 'data-r="[^"]*"')
    echo "async and defer: $r"
    [ "$r" = 'data-r="aqc1d12DkbW"' ] || { echo "FAIL async and defer"; fails=$((fails+1)); }
  fi
  kill $SP; wait $SP 2>/dev/null
done
[ $fails = 0 ] && echo "order: all checks pass"
exit $fails
