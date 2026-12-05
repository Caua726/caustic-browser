#!/bin/bash
# The engine against what Node printed, then the DOM suite against what Chromium printed.
# Run from the checkout, after `caustic-mk build browser`. Display :88 is private.
cd "$(dirname "$0")/../.."; O=build/motor/test; mkdir -p $O
# What scripts keep goes here, not in the profile of whoever runs this.
export CAUSTIC_PROFILE="$PWD/$O/profile"; rm -rf "$CAUSTIC_PROFILE"
caustic -q -O1 tools/motor_tojs.cst -o build/motor/tojs 2>/dev/null || exit 1
caustic -q -O1 tests/motor/srv.cst -o build/motor/srv 2>/dev/null || exit 1
MAIN='fn main() as i32 { js_main(cast(*i64, 0)); while (1 == 1) { let is i64 as w = js_next_timer(); if (w < 0) { break; } if (w > 0) { let is [2]i64 as ts; ts[0] = w / 1000; ts[1] = (w % 1000) * 1000000; syscall(35, &ts, 0); } js_tick(); } return 0; }'
fails=0
for c in a b g features h n y u z; do
  build/motor/tojs tests/motor/cases/$c.js > $O/$c.gen || { echo "$c: not translated"; fails=$((fails+1)); continue; }
  { cat build/motor/rt.cst $O/$c.gen; echo "$MAIN"; } > $O/$c.cst
  caustic -q -O1 $O/$c.cst -o $O/$c 2>/dev/null
  if timeout 60 $O/$c 2>&1 | diff -q - tests/motor/cases/$c.expected >/dev/null; then echo "$c: same as Node"; else echo "$c: DIFFERS"; fails=$((fails+1)); fi
done
Xvfb :88 -screen 0 1280x800x24 >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/dom 5196 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5196/ > $O/dom.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/dom.html" > $O/dom.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1]).read(),re.S)
print(html.unescape(m.group(1)) if m else 'NO RESULT')
P
if diff -q $O/dom.txt tests/motor/dom/expected.txt >/dev/null; then echo "dom: same as Chromium"; else echo "dom: DIFFERS"; diff $O/dom.txt tests/motor/dom/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
# Then eval, the global scope, Date, cookies and location, against Chromium in UTC.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/eval 5198 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5198/ > $O/eval.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/eval.html" > $O/eval.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/eval.txt tests/motor/eval/expected.txt >/dev/null; then echo "eval: same as Chromium"; else echo "eval: DIFFERS"; diff $O/eval.txt tests/motor/eval/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
# Then workers and what scripts ask of frames, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/worker 5192 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 40 build/browser --run http://127.0.0.1:5192/ > $O/worker.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/worker.html" > $O/worker.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1]).read(),re.S)
print(html.unescape(m.group(1)) if m else 'NO RESULT')
P
if diff -q $O/worker.txt tests/motor/worker/expected.txt >/dev/null; then echo "worker: same as Chromium"; else echo "worker: DIFFERS"; diff $O/worker.txt tests/motor/worker/expected.txt | head -10 | cut -c1-200; fails=$((fails+1)); fi
# Then frames, on two origins, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/frame 5193 & SP=$!
build/motor/srv tests/motor/frame 5194 & SQ=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 70 build/browser --run http://127.0.0.1:5193/ > $O/frame.html 2>/dev/null
kill $SP $SQ $XP 2>/dev/null
uv run --no-project python - "$O/frame.html" > $O/frame.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/frame.txt tests/motor/frame/expected.txt >/dev/null; then echo "frame: same as Chromium"; else echo "frame: DIFFERS"; diff $O/frame.txt tests/motor/frame/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
# Custom elements, what observes the tree, templates and the classes around them, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/ce 5190 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5190/ > $O/ce.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/ce.html" > $O/ce.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/ce.txt tests/motor/ce/expected.txt >/dev/null; then echo "ce: same as Chromium"; else echo "ce: differs"; fails=$((fails+1)); fi
# What a script may ask for and read: two origins, a server that says who may, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
uv run --no-project python tests/motor/net/server.py 5197 5198 tests/motor/net & SP=$!
sleep 0.7
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5197/ > $O/net.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/net.html" > $O/net.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/net.txt tests/motor/net/expected.txt >/dev/null; then echo "net: same as Chromium"; else echo "net: differs"; fails=$((fails+1)); diff $O/net.txt tests/motor/net/expected.txt | cut -c1-200 | head -20; fi
# What comes over time: an answer read as it arrives, stopped halfway; a request that blocks the
# script; EventSource; WebSocket. Against Chromium, with a server that waits to be told.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
uv run --no-project python tests/motor/stream/server.py 5199 & SP=$!
sleep 0.7
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 90 build/browser --run http://127.0.0.1:5199/ > $O/stream.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/stream.html" > $O/stream.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/stream.txt tests/motor/stream/expected.txt >/dev/null; then echo "stream: same as Chromium"; else echo "stream: differs"; fails=$((fails+1)); diff $O/stream.txt tests/motor/stream/expected.txt | cut -c1-200 | head -20; fi
# HTTP/2 and TLS, with certificates made here, which is why they are looked at by hand and not against Chromium.
K=$O/h2k; mkdir -p $K
if [ ! -s $K/all.pem ]; then
  openssl req -x509 -newkey rsa:2048 -nodes -keyout $K/k.pem -out $K/c.pem -days 3650 -subj /CN=rsa -addext subjectAltName=DNS:localhost 2>/dev/null
  openssl ecparam -name prime256v1 -genkey -noout -out $K/ek.pem 2>/dev/null
  openssl req -x509 -new -key $K/ek.pem -out $K/ec.pem -days 3650 -subj /CN=ec256 -addext subjectAltName=DNS:localhost 2>/dev/null
  openssl ecparam -name secp384r1 -genkey -noout -out $K/ek3.pem 2>/dev/null
  openssl req -x509 -new -key $K/ek3.pem -out $K/ec3.pem -days 3650 -sha384 -subj /CN=ec384 -addext subjectAltName=DNS:localhost 2>/dev/null
  cat $K/c.pem $K/ec.pem $K/ec3.pem > $K/all.pem
fi
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
node tests/motor/h2/server.js $K 2>/dev/null & SP=$!
sleep 0.7
env -u WAYLAND_DISPLAY DISPLAY=:88 SSL_CERT_FILE=$K/all.pem timeout 80 build/browser --run https://localhost:8443/ > $O/h2.html 2>/dev/null
kill $SP 2>/dev/null
uv run --no-project python - "$O/h2.html" > $O/h2.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="o">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/h2.txt tests/motor/h2/expected.txt >/dev/null; then echo "h2: as expected"; else echo "h2: differs"; fails=$((fails+1)); diff $O/h2.txt tests/motor/h2/expected.txt | head -10; fi
env -u WAYLAND_DISPLAY DISPLAY=:88 bash tests/motor/h2/tls.sh $K > $O/tls.txt 2>/dev/null
kill $XP 2>/dev/null
if diff -q $O/tls.txt tests/motor/h2/tls_expected.txt >/dev/null; then echo "tls: as expected"; else echo "tls: differs"; fails=$((fails+1)); diff $O/tls.txt tests/motor/h2/tls_expected.txt | head -10; fi
# Intl: every language and zone against what Node's ICU says, which is where the tables came from.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/intl 5186 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5186/ > $O/intl.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/intl.html" > $O/intl.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/intl.txt tests/motor/intl/expected.txt >/dev/null; then echo "intl: same as Node"; else echo "intl: differs, $(diff $O/intl.txt tests/motor/intl/expected.txt | grep -c '^<') lines"; fails=$((fails+1)); fi
# Modules, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/mod 5196 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5196/ > $O/mod.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/mod.html" > $O/mod.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/mod.txt tests/motor/mod/expected.txt >/dev/null; then echo "mod: same as Chromium"; else echo "mod: DIFFERS"; diff $O/mod.txt tests/motor/mod/expected.txt | head -20; fails=$((fails+1)); fi
# A canvas's 2D context, against Chromium, a few values apart at most for how a blend rounds.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/canvas 5198 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5198/ > $O/canvas.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/canvas.html" > $O/canvas.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if uv run --no-project python tests/motor/canvas/diff.py $O/canvas.txt tests/motor/canvas/expected.txt 4 > $O/canvas.diff; then echo "canvas: same as Chromium"; else echo "canvas: DIFFERS"; head -20 $O/canvas.diff; fails=$((fails+1)); fi
# What lasts from one visit to the next, on one clean profile, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/lasting 5199 & SP=$!
sleep 0.5
rm -rf $O/lasting-profile; : > $O/lasting.txt
for v in 1 2; do
env -u WAYLAND_DISPLAY DISPLAY=:88 CAUSTIC_PROFILE=$PWD/$O/lasting-profile timeout 80 build/browser --run "http://127.0.0.1:5199/?$v" > $O/lasting.html 2>/dev/null
uv run --no-project python - "$O/lasting.html" >> $O/lasting.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
done
kill $SP $XP 2>/dev/null
sleep 0.5
if diff -q $O/lasting.txt tests/motor/lasting/expected.txt >/dev/null; then echo "lasting: same as Chromium"; else echo "lasting: DIFFERS"; diff $O/lasting.txt tests/motor/lasting/expected.txt | head -20; fails=$((fails+1)); fi
# What pages take for granted, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/more 5197 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5197/ > $O/more.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/more.html" > $O/more.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/more.txt tests/motor/more/expected.txt >/dev/null; then echo "more: same as Chromium"; else echo "more: DIFFERS"; diff $O/more.txt tests/motor/more/expected.txt | head -20; fails=$((fails+1)); fi
# Shadow trees: styles, slots, events across them, layout through them.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/shadow 5187 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5187/ > $O/shadow.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/shadow.html" > $O/shadow.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/shadow.txt tests/motor/shadow/expected.txt >/dev/null; then echo "shadow: same as Chromium"; else echo "shadow: differs"; fails=$((fails+1)); diff $O/shadow.txt tests/motor/shadow/expected.txt | cut -c1-200 | head -20; fi
# Web Animations: what they compute, what they say and when, against Chromium.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/waapi 5188 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5188/ > $O/waapi.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/waapi.html" > $O/waapi.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/waapi.txt tests/motor/waapi/expected.txt >/dev/null; then echo "waapi: same as Chromium"; else echo "waapi: differs"; fails=$((fails+1)); diff $O/waapi.txt tests/motor/waapi/expected.txt | cut -c1-200 | head -20; fi
# Transitions written in style="", through restyles that free what the style said.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
# Then a script big enough to be compiled a piece at a time, against Chromium.
uv run --no-project python tests/motor/lazy/gen.py $O/lazy
build/motor/srv $O/lazy 5189 & SP=$!
sleep 0.3
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5189/ > $O/lazy.html 2>/dev/null
kill $SP 2>/dev/null
uv run --no-project python - "$O/lazy.html" > $O/lazy.txt <<'P'
import re,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print((m.group(1) if m else 'NO OUT').replace('&amp;','&').replace('&lt;','<').replace('&gt;','>'),end='')
P
if diff -q $O/lazy.txt tests/motor/lazy/expected.txt >/dev/null; then echo "lazy: same as Chromium"; else echo "lazy: differs"; fails=$((fails+1)); fi
# Storage, streams, Blob and what scripts keep, against Chromium in real time.
build/motor/srv tests/motor/api 5186 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 80 build/browser --run http://127.0.0.1:5186/ > $O/api.html 2>/dev/null
kill $SP 2>/dev/null
uv run --no-project python - "$O/api.html" > $O/api.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/api.txt tests/motor/api/expected.txt >/dev/null; then echo "api: same as Chromium"; else echo "api: differs"; fails=$((fails+1)); fi
build/motor/srv tests/motor/anim 5191 & SP=$!
sleep 0.5
# In a window, because frames are what touch a transition. Still alive when time is up.
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 25 build/browser http://127.0.0.1:5191/ > /dev/null 2>&1; rc=$?
kill $SP $XP 2>/dev/null
if [ $rc -eq 124 ]; then echo "anim: survives"; else echo "anim: rc=$rc"; fails=$((fails+1)); fi
exit $fails
