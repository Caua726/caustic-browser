# /: scripts inline, slow (1.5 s), quick, missing, inline; each adds its letter, and tells the server.
import http.server, sys, time
T0 = [0.0]
PAGE = b"""<!doctype html><body><script>window.L="";function add(c){L+=c;fetch("/ran?"+c)}
document.addEventListener("DOMContentLoaded",function(){add("D")});window.onload=function(){add("W");document.body.setAttribute("data-r",L)};
add("a")</script><script src="/slow.js"></script><script src="/quick.js"></script><script src="/none.js"></script>
<script>add(document.currentScript.previousElementSibling.getAttribute("src")==="/none.js"?"e":"?")</script><p>x</p></body>"""
class S(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def do_GET(self):
        code, ty, b = 200, "text/javascript", b""
        if self.path == "/": T0[0] = time.time(); ty, b = "text/html", PAGE
        elif self.path == "/slow.js": time.sleep(1.5); b = b"add('b');var fromSlow=1;"
        elif self.path == "/quick.js": b = b"add(typeof fromSlow==='undefined'?'!':'c');"
        elif self.path.startswith("/ran?"): print("%s %d" % (self.path[5:], (time.time() - T0[0]) * 1000), flush=True)
        else: code = 404
        self.send_response(code); self.send_header("Content-Type", ty); self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
print("ready", flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), S).serve_forever()
