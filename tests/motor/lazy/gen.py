# tests/motor/lazy/gen.py <to>: the page, its script padded with functions nothing ever calls.
import sys, os, shutil
here = os.path.dirname(os.path.abspath(__file__))
to = sys.argv[1]
os.makedirs(to, exist_ok=True)
shutil.copy(os.path.join(here, 'index.html'), to)
pad = ''.join('function never%d(a, b) { var s = "never %d"; for (var i = 0; i < a; i++) { s = s + b; } return s.length + %d; /* padding padding padding padding padding */ }\n' % (i, i, i) for i in range(3000))
open(os.path.join(to, 'big.js'), 'w').write(open(os.path.join(here, 'body.js')).read() + pad)
