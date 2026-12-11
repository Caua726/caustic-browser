#!/bin/sh
# Scripts that wait for a slow one before them are compiled meanwhile, and run as they would have:
# in order, one that does not parse by itself, one that writes into the document. From the checkout.
BIN=${1:-build/browser}; mkdir -p build/ahead; fails=0; R=$(date +%s)
before=$(ls build/motor/cache/*.claim 2>/dev/null | wc -l)
# The runtime itself compiled first, if it must be.
env -u WAYLAND_DISPLAY xvfb-run -a timeout 90 $BIN --run file://$PWD/tests/write/ext/page.html > /dev/null 2>&1
for m in fast slow; do for k in 1 2; do
  uv run --no-project python -I tests/ahead/srv.py 5225 $((R % 100000 * 4 + k + ${#m})) > build/ahead/srv.log & SP=$!
  n=0; while ! grep -q ready build/ahead/srv.log && [ $n -lt 60 ]; do sleep 0.5; n=$((n+1)); done
  E=X=1; [ $m = slow ] && E=CAUSTIC_SLOW=1
  o=$(env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 90 $BIN --run http://127.0.0.1:5225/ 2>/dev/null | grep -o 'data-r="[^"]*" data-t="[^"]*"')
  kill $SP; wait $SP 2>/dev/null
  echo "$m: $o"
  case "$o" in 'data-r="a S b function w d q4 q4 e "'*) ;; *) echo "FAIL $m: what they did"; fails=$((fails+1));; esac
done; done
after=$(ls build/motor/cache/*.claim 2>/dev/null | wc -l)
[ $after -gt $before ] && { echo "FAIL: $((after-before)) claims left"; fails=$((fails+1)); }
[ $fails = 0 ] && echo "ahead: all checks pass"
exit $fails
