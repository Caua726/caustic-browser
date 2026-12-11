import sys,re
f=lambda p:re.sub(r'\s+',' ',re.sub(r'^<!doctype html>','',open(p).read().strip(),flags=re.I)).strip()
a,b=f(sys.argv[1]),f(sys.argv[2])
if a==b and len(a)>200: print("write: same as Chromium"); sys.exit(0)
i=next((k for k in range(min(len(a),len(b))) if a[k]!=b[k]),0)
print("FAIL at",i,"of",len(a),len(b)); print(" us ",a[max(0,i-60):i+120]); print(" it ",b[max(0,i-60):i+120]); sys.exit(1)
