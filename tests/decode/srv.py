# /: a page that fetches 48 bodies at once; /b?i: the i-th, under gzip, br, zstd or deflate in turn.
import http.server, subprocess, sys, zlib, gzip
def body(i): return ("".join("%d:%d;" % (i, (k * 7919 + i * 104729) % 1000003) for k in range(60000))).encode()
def pack(i):
    b, e = body(i), ["gzip", "br", "zstd", "deflate"][i % 4]
    if e == "gzip": return e, gzip.compress(b, 5)
    if e == "deflate": return e, zlib.compress(b, 5)
    c = ["brotli", "-c", "-q", "5"] if e == "br" else ["zstd", "-c", "-q", "-5"]
    return e, subprocess.run(c, input=b, stdout=subprocess.PIPE).stdout
PACKED = [pack(i) for i in range(24)]
def h(b):
    x = 0
    for c in b: x = (x * 31 + c) & 0xffffff
    return x
WANT = [h(body(i)) for i in range(24)]
PAGE = ("""<!doctype html><pre id="out"></pre><script>
var W = %s, t0 = performance.now(), left = 48, bad = 0;
function one(i) { fetch("/b?" + (i %% 24) + "&" + i).then(function (r) { return r.text(); }).then(function (t) {
  var x = 0, k; for (k = 0; k < t.length; k++) x = (x * 31 + t.charCodeAt(k)) & 0xffffff;
  if (x !== W[i %% 24]) bad++; }, function () { bad++; }).then(function () {
  if (--left === 0) document.getElementById("out").textContent = "done bad=" + bad + " ms=" + Math.round(performance.now() - t0); }); }
for (var i = 0; i < 48; i++) one(i);
</script>""" % WANT).encode()
class S(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def do_GET(self):
        enc, b = None, PAGE
        if self.path.startswith("/b?"): enc, b = PACKED[int(self.path[3:].split("&")[0])]
        self.send_response(200); self.send_header("Content-Type", "text/html" if enc is None else "text/plain")
        if enc: self.send_header("Content-Encoding", enc)
        self.send_header("Cache-Control", "no-store"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
print("ready", flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), S).serve_forever()
