#!/bin/sh
# Many compressed bodies at once, in every encoding, are each what was sent.
# Run from the checkout, after building the browser: sh tests/decode.sh [browser]
BIN=${1:-build/browser}; mkdir -p build/decode; fails=0
uv run --no-project python -I tests/decode/srv.py 5217 > build/decode/srv.log 2>&1 & SP=$!
k=0; while ! grep -q ready build/decode/srv.log && [ $k -lt 60 ]; do sleep 0.5; k=$((k+1)); done
for n in 1 2 3; do
  o=$(env -u WAYLAND_DISPLAY xvfb-run -a timeout 90 $BIN --run http://127.0.0.1:5217/ 2>/dev/null | grep -o 'done bad=[0-9]* ms=[0-9]*')
  echo "run $n: $o"
  case "$o" in "done bad=0 "*) ;; *) echo "FAIL: a body was not what was sent"; fails=$((fails+1));; esac
done
kill $SP; wait $SP 2>/dev/null
[ $fails = 0 ] && echo "decode: all checks pass"
exit $fails
