#!/bin/sh
# Patterns that go back a long way (past where failed places start being remembered) give what
# Node gives. node.txt is what Node v24 said; the browser is asked the same in a page.
cd "$(dirname "$0")/../.."; O=build/regex; mkdir -p $O
{ printf '%s\n' '<!doctype html><body><pre id="out"></pre><script>'; cat tests/regex/cases.js
  printf '%s\n' 'document.getElementById("out").textContent = out.join("\n");</script></body>'; } > $O/page.html
env -u WAYLAND_DISPLAY xvfb-run -a timeout 120 build/browser --run "file://$PWD/$O/page.html" > $O/out.html 2>/dev/null
python3 -c "import re,html,sys;m=re.search(r'<pre id=\"out\">(.*?)</pre>',open(sys.argv[1],errors='replace').read(),re.S);print(html.unescape(m.group(1)) if m else 'NO RESULT')" $O/out.html > $O/out.txt
if diff -q $O/out.txt tests/regex/node.txt >/dev/null; then echo "regex: same as Node"; else echo "regex: DIFFERS"; diff $O/out.txt tests/regex/node.txt; exit 1; fi
