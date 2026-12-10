#!/bin/sh
# Connections are kept for the next request to the same origin, and <link rel=preconnect> opens
# one before anything is asked of it. Run from the checkout, after building: sh tests/pool.sh
L=build/pool; mkdir -p $L; fails=0
for mode in fast slow; do
  if [ $mode = slow ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
  rm -f $L/m$mode.log
  uv run --no-project python -I tests/pool/srv.py tests/pool 5213 0 $L/m$mode.log & SP=$!
  sleep 1
  env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 60 build/browser --run http://127.0.0.1:5213/many.html > $L/m$mode.html 2>/dev/null
  kill $SP; wait $SP 2>/dev/null
  c=$(grep -c ' conn$' $L/m$mode.log); g=$(grep -c ' get ' $L/m$mode.log)
  shown=$(grep -o 'loaded [0-9][0-9]*' $L/m$mode.html | tail -1)
  echo "$mode: $g requests over $c connections, $shown"
  if [ "$shown" != "loaded 12" ]; then echo "FAIL $mode: not every picture loaded"; fails=$((fails+1)); fi
  if [ $mode = fast ] && [ $c -gt 2 ]; then echo "FAIL: connections were not kept"; fails=$((fails+1)); fi
  if [ $mode = slow ] && [ $c -ne $g ]; then echo "FAIL: the old way kept a connection"; fails=$((fails+1)); fi

  rm -f $L/p$mode.log
  uv run --no-project python -I tests/pool/srv.py tests/pool 5213 1.5 $L/p$mode.log & S1=$!
  uv run --no-project python -I tests/pool/srv.py tests/pool 5214 0 $L/p$mode.log & S2=$!
  sleep 1
  env -u WAYLAND_DISPLAY $E xvfb-run -a timeout 60 build/browser --run http://127.0.0.1:5213/pre.html > /dev/null 2>/dev/null
  kill $S1 $S2; wait $S1 $S2 2>/dev/null
  t0=$(grep ' 5213 get /pre.html' $L/p$mode.log | head -1 | cut -d' ' -f1)
  tc=$(grep ' 5214 conn$' $L/p$mode.log | head -1 | cut -d' ' -f1)
  tg=$(grep ' 5214 get /pic.png' $L/p$mode.log | head -1 | cut -d' ' -f1)
  nc=$(grep -c ' 5214 conn$' $L/p$mode.log)
  if [ -z "$t0" ] || [ -z "$tc" ] || [ -z "$tg" ]; then echo "FAIL $mode: something was not asked for"; fails=$((fails+1)); continue; fi
  echo "$mode: other origin connected at $((tc - t0)) ms, asked at $((tg - t0)) ms, $nc connection(s)"
  if [ $mode = fast ] && [ $((tc - t0)) -ge 1000 ]; then echo "FAIL: no connection was opened ahead"; fails=$((fails+1)); fi
  if [ $mode = fast ] && [ $nc -ne 1 ]; then echo "FAIL: the opened connection was not the one used"; fails=$((fails+1)); fi
done
[ $fails = 0 ] && echo "pool: all checks pass"
exit $fails
