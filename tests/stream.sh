#!/bin/sh
# A document that comes in halves is shown and its scripts run before the second; what it ends as is
# what it is when it comes whole, and what it was read whole the old way. From the checkout.
# Those the machine has a compressor for.
X=; command -v brotli > /dev/null && X="$X part/br"; command -v zstd > /dev/null && X="$X part/zst"
BIN=${1:-build/browser}; mkdir -p build/stream; fails=0
uv run --no-project python -I tests/stream/srv.py 5227 > build/stream/srv.log & SP=$!
n=0; while ! grep -q ready build/stream/srv.log && [ $n -lt 60 ]; do sleep 0.5; n=$((n+1)); done
for u in whole/cs part/cs part part/gz whole/gz $X; do for m in fast slow; do
  case "$m $u" in "slow part"|"slow whole/cs"|fast*) ;; *) continue;; esac
  E=Y=1; [ $m = slow ] && E=CAUSTIC_SLOW=1
  o=$(env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 20 $BIN --run http://127.0.0.1:5227/$u 2>/dev/null | grep -o 'data-r="[^"]*" data-p="[^"]*"')
  f=$(grep ping build/stream/srv.log | tail -1 | cut -d' ' -f2)
  echo "$u $m: $o, first script at $f ms"
  # The order of t (a timer) and i (a picture) is nobody's to say. The old way runs d in its place.
  k=$(echo "$o" | sed 's/ t / /;s/ i / /;s/="a[0-9]* /="a /')
  w='data-r="a b x s u w d m D W " data-p="4002"'
  [ $m = slow ] && w='data-r="a b x d s u w m D W " data-p="4002"'
  [ "$k" = "$w" ] || { echo "FAIL $u $m: what it came to"; fails=$((fails+1)); }
  case "$o" in *' t '*) ;; *) echo "FAIL $u $m: no timer"; fails=$((fails+1));; esac
  if [ "${u%%/*}" = part ]; then
    [ $m = fast ] && [ "${f:-9999}" -gt 1200 ] && { echo "FAIL $u: the first script waited"; fails=$((fails+1)); }
    [ $m = slow ] && [ "${f:-0}" -lt 1400 ] && { echo "FAIL $u: the second half was not late"; fails=$((fails+1)); }
  fi
done; done
kill $SP; wait $SP 2>/dev/null
[ $fails = 0 ] && echo "stream: all checks pass"
exit $fails
