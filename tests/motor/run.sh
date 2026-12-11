#!/bin/bash
# The quick suite: pages against what Chromium or Node said, in seconds. Anything slower is not here.
# Run from the checkout, after `caustic-mk build browser`. Display :88 is private.
cd "$(dirname "$0")/../.."; O=build/motor/test; mkdir -p $O
# What scripts keep goes here, not in the profile of whoever runs this.
export CAUSTIC_PROFILE="$PWD/$O/profile"; rm -rf "$CAUSTIC_PROFILE"
caustic -q -O1 tests/motor/srv.cst -o build/motor/srv 2>/dev/null || exit 1
fails=0
# What it is compared with was written in UTC.
export TZ=UTC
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
# What plays: <video>, <audio> and MediaSource, against what the spec says of a small file. No sound.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/media 5177 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY CAUSTIC_NO_AUDIO=1 DISPLAY=:88 timeout 40 build/browser --run http://127.0.0.1:5177/ > $O/media.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/media.html" > $O/media.txt <<'P2'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)) if m else 'NO RESULT')
P2
if diff -q $O/media.txt tests/motor/media/expected.txt >/dev/null; then echo "media: as the spec says"; else echo "media: DIFFERS"; diff $O/media.txt tests/motor/media/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
# WebAssembly, every number instruction over its edge cases and the API around it, against Node.
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/wasm 5173 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 40 build/browser --run http://127.0.0.1:5173/ > $O/wasm.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/wasm.html" > $O/wasm.txt <<'P2'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)) if m else 'NO RESULT')
P2
if diff -q $O/wasm.txt tests/motor/wasm/expected.txt >/dev/null; then echo "wasm: same as Node"; else echo "wasm: DIFFERS"; diff $O/wasm.txt tests/motor/wasm/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
# The same with every function compiled to native code the first time it is called (S25).
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv tests/motor/wasm 5173 & SP=$!
sleep 0.5
env -u WAYLAND_DISPLAY DISPLAY=:88 CAUSTIC_WASM_TIER=now timeout 300 build/browser --run http://127.0.0.1:5173/ > $O/wasm_native.html 2>/dev/null
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/wasm_native.html" > $O/wasm_native.txt <<'P2'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)) if m else 'NO RESULT')
P2
if diff -q $O/wasm_native.txt tests/motor/wasm/expected.txt >/dev/null; then echo "wasm native: same as Node"; else echo "wasm native: DIFFERS"; diff $O/wasm_native.txt tests/motor/wasm/expected.txt | head -10 | cut -c1-160; fails=$((fails+1)); fi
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
# Then a script big enough to be compiled a piece at a time, against Chromium.
uv run --no-project python tests/motor/lazy/gen.py $O/lazy
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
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
kill $SP $XP 2>/dev/null
uv run --no-project python - "$O/api.html" > $O/api.txt <<'P'
import re,html,sys
m=re.search(r'<pre id="out">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S)
print(html.unescape(m.group(1)).strip() if m else 'NO RESULT')
P
if diff -q $O/api.txt tests/motor/api/expected.txt >/dev/null; then echo "api: same as Chromium"; else echo "api: differs"; fails=$((fails+1)); fi
# Numbers the compiler keeps unboxed, at every edge where that could differ from JS. What it should say
# came from QuickJS, which runs it as a script.
mkdir -p $O/numtypes
{ echo '<!doctype html><title>n</title><script>'; cat tests/motor/cases/numtypes.js; echo '</script>'; } > $O/numtypes/index.html
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv $O/numtypes 5185 & SP=$!
sleep 0.3
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 40 build/browser --run http://127.0.0.1:5185/ 2>/dev/null | head -n $(wc -l < tests/motor/cases/numtypes.expected) > $O/numtypes.txt
kill $SP $XP 2>/dev/null
if diff -q $O/numtypes.txt tests/motor/cases/numtypes.expected >/dev/null; then echo "numtypes: same as QuickJS"; else echo "numtypes: differs"; fails=$((fails+1)); fi
# What the fast paths assume, at every place where assuming it would be wrong. What it should say came
# from QuickJS and Node, which agree.
mkdir -p $O/fast; sleep 1
{ echo '<!doctype html><title>n</title><script>'; cat tests/motor/cases/fast.js; echo '</script>'; } > $O/fast/index.html
Xvfb :88 -screen 0 1280x800x24 -nolisten tcp >/dev/null 2>&1 & XP=$!
build/motor/srv $O/fast 5184 & SP=$!
sleep 0.3
env -u WAYLAND_DISPLAY DISPLAY=:88 timeout 40 build/browser --run http://127.0.0.1:5184/ 2>/dev/null | head -n $(wc -l < tests/motor/cases/fast.expected) > $O/fast.txt
kill $SP $XP 2>/dev/null
if diff -q $O/fast.txt tests/motor/cases/fast.expected >/dev/null; then echo "fast: same as QuickJS"; else echo "fast: DIFFERS"; diff $O/fast.txt tests/motor/cases/fast.expected | head -10 | cut -c1-160; fails=$((fails+1)); fi
exit $fails
