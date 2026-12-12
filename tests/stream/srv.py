# Documents that come in two halves, the second late: plain, and compressed. And /whole, at once.
import gzip, http.server, subprocess, sys, time
PAD = b"".join(b"<p class=f>filler %d <b>text</b> that takes room</p>\n" % (i * 7919) for i in range(int(sys.argv[2]) if len(sys.argv) > 2 else 4000))
HEAD = b"""<!doctype html><html><head><meta charset=utf-8><title>one</title><style>.f{color:rgb(1,2,3)}</style><script>L="";T0=performance.timeOrigin;function add(c){L+=c+" "}add("a"+document.querySelectorAll("p").length)</script></head><body>
<script>add("b");new Image().src="/ping";setTimeout(function(){add("t")},0)</script><script src=/x.js></script><script src=/d.js defer></script>"""
TAIL = b"""<style>.g{color:rgb(9,8,7)}</style><p class=g id=g>\xc3\xa9nd</p><img src=/i.png onload="add('i')"><script>add(getComputedStyle(g).color=="rgb(9, 8, 7)"?"s":"!s");add(document.getElementById("g").textContent=="\xc3\xa9nd"?"u":"!u");document.write("<p id=w>w</p>");add(document.getElementById("w")?"w":"!w")</script><script type=module>add("m")</script>
<script>addEventListener("DOMContentLoaded",function(){add("D")});addEventListener("load",function(){add("W");document.body.setAttribute("data-r",L);document.body.setAttribute("data-p",document.querySelectorAll("p").length);})</script></body></html>"""
DOC = HEAD + PAD + TAIL
PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360606060000000050001a5f645400000000049454e44ae426082")
class S(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.path
        self.close_connection = True
        def head(t, n=None, enc=None):
            self.send_response(200); self.send_header("Content-Type", t); self.send_header("Connection", "close"); self.send_header("Cache-Control", "no-store")
            if n is not None: self.send_header("Content-Length", str(n))
            if enc: self.send_header("Content-Encoding", enc)
            self.end_headers()
        if p == "/x.js": b = b"add('x')"; head("text/javascript", len(b)); self.wfile.write(b); return
        if p == "/d.js": b = b"add('d')"; head("text/javascript", len(b)); self.wfile.write(b); return
        if p == "/i.png": head("image/png", len(PNG)); self.wfile.write(PNG); return
        if p == "/ping": print("ping", round((time.time() - S.t0) * 1000), flush=True); head("image/png", len(PNG)); self.wfile.write(PNG); return
        if p == "/favicon.ico": head("image/png", 0); return
        S.t0 = time.time()
        enc, b = None, DOC
        if p.endswith("gz"): enc, b = "gzip", gzip.compress(DOC)
        if p.endswith("br"): enc, b = "br", subprocess.run(["brotli", "-c"], input=DOC, capture_output=True, check=True).stdout
        if p.endswith("zst"): enc, b = "zstd", subprocess.run(["zstd", "-c", "-q"], input=DOC, capture_output=True, check=True).stdout
        cut = len(b) if p.startswith("/whole") else len(b) * 3 // 4
        head("text/html; charset=utf-8" if "cs" in p else "text/html", len(b), enc)
        self.wfile.write(b[:cut]); self.wfile.flush()
        if cut < len(b): time.sleep(1.5); self.wfile.write(b[cut:])
print("ready", flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), S).serve_forever()
