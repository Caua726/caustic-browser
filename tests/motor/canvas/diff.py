# Ours against Chromium's. How a blend rounds is not the same to the last bit: numbers may differ by a little.
import re,sys
a=open(sys.argv[1]).read().strip().split('\n'); b=open(sys.argv[2]).read().strip().split('\n')
num=re.compile(r'\d+')
bad=0
da={l.split(':')[0]:l for l in a}; db={l.split(':')[0]:l for l in b}
for k in db:
    x=da.get(k); y=db[k]
    if x==y: continue
    ok=False
    if x is not None and num.sub('#',x)==num.sub('#',y):
        ok=all(abs(int(p)-int(q))<=int(sys.argv[3]) for p,q in zip(num.findall(x),num.findall(y)))
    if not ok: bad+=1; print('OURS',x); print('CHROMIUM',y)
sys.exit(1 if bad else 0)
