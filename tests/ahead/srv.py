# Scripts with loops after a slow one; each page's text is its own (argv 2), so nothing is cached.
import http.server, sys, time
R = int(sys.argv[2])
def fn(k): return "".join("function f%d_%d(a){var s=0;for(var i=0;i<a;i++){s+=i*%d;if(s>1000)s-=%d}return s}\n" % (k, j, j + 3 + R, j + 7) for j in range(25))
Q = {1: fn(1) + "add('b');", 2: fn(2) + "add(typeof f1_1);document.write('<p id=w>'+f2_1(9)+'</p>');add(document.getElementById('w')?'w':'!');", 3: "for(;;", 4: fn(4) + "add(document.getElementById('w')?'d':'!');for(var i=0;i<2;i++)add(document.currentScript.src.slice(-5,-3));"}
PAGE = b"""<!doctype html><body><script>L="";T=performance.now();function add(c){L+=c+" "}add("a")</script><script src="/slow.js"></script>
<script src="/q1.js"></script><script src="/q2.js"></script><script src="/q3.js"></script><script src="/q4.js"></script>
<script>add("e");document.body.setAttribute("data-r",L);document.body.setAttribute("data-t",Math.round(performance.now()-T-4000))</script></body>"""
class S(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        t, b = "text/javascript", b""
        if self.path == "/": t, b = "text/html", PAGE
        elif self.path == "/slow.js": time.sleep(4); b = b"add('S');"
        elif self.path.startswith("/q"): b = Q[int(self.path[2])].encode()
        self.send_response(200); self.send_header("Content-Type", t); self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
print("ready", flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), S).serve_forever()
