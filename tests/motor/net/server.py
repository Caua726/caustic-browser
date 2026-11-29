#!/usr/bin/env python3
# Two origins, for what a script may ask of one from the other. /e answers with what it was asked and
# with whichever permissions its query names.
import json, sys, threading, os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

PORTS = [int(sys.argv[1]), int(sys.argv[2])]
ROOT = sys.argv[3]
options = []
lock = threading.Lock()

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def handle_one_request(self):
        try: super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True
    def reply(self, code, body, head=()):
        if isinstance(body, str): body = body.encode()
        self.send_response(code)
        for k, v in head: self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD": self.wfile.write(body)
    def cors(self, q):
        out = []
        g = lambda k: q.get(k, [None])[0]
        if g("acao") == "o": out.append(("Access-Control-Allow-Origin", self.headers.get("Origin", "")))
        elif g("acao"): out.append(("Access-Control-Allow-Origin", g("acao")))
        if g("acac"): out.append(("Access-Control-Allow-Credentials", "true"))
        if g("aceh"): out.append(("Access-Control-Expose-Headers", g("aceh")))
        return out
    def handle_any(self):
        u = urlparse(self.path); q = parse_qs(u.query)
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n).decode("latin1") if n else ""
        if u.path == "/" and self.command == "GET":
            return self.reply(200, open(os.path.join(ROOT, "index.html"), "rb").read(), [("Content-Type", "text/html; charset=utf-8")])
        if u.path == "/log":
            with lock:
                t = json.dumps(options); options.clear()
            return self.reply(200, t, [("Content-Type", "application/json")])
        if self.command == "OPTIONS":
            with lock:
                options.append([self.headers.get("Origin"), self.headers.get("Access-Control-Request-Method"), self.headers.get("Access-Control-Request-Headers"), self.headers.get("Cookie")])
            h = self.cors(q)
            if q.get("acam"): h.append(("Access-Control-Allow-Methods", q["acam"][0]))
            if q.get("acah"): h.append(("Access-Control-Allow-Headers", q["acah"][0]))
            return self.reply(204, b"", h)
        if u.path == "/setc":
            return self.reply(200, "ok", [("Set-Cookie", "k=v; Path=/"), ("Content-Type", "text/plain")] + self.cors(q))
        if u.path == "/bin":
            return self.reply(200, bytes(range(256)), [("Content-Type", "application/octet-stream")] + self.cors(q))
        if u.path == "/redir":
            return self.reply(302, b"", [("Location", q["to"][0])] + self.cors(q))
        if u.path == "/status":
            c = int(q["c"][0])
            return self.reply(c, b"", self.cors(q)) if c in (204, 304) else self.reply(c, "s", [("Content-Type", "text/plain")] + self.cors(q))
        g = self.headers.get
        e = {"m": self.command, "o": g("Origin"), "c": g("Cookie"), "x": g("X-Custom"), "ct": g("Content-Type"), "b": body,
             "h": g("Host") and "host", "sec": g("Sec-X"), "mode": g("Sec-Fetch-Mode"), "ua": g("X-Ua"), "acc": g("Accept"), "al": g("Accept-Language") and "al"}
        head = [("Content-Type", "application/json"), ("X-Secret", "s"), ("X-Exposed", "e"), ("Cache-Control", "no-store"), ("Set-Cookie", "hidden=1; Path=/zz")] + self.cors(q)
        self.reply(200, json.dumps(e), head)
    do_GET = do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_HEAD = handle_any

for p in PORTS[1:]:
    threading.Thread(target=ThreadingHTTPServer(("127.0.0.1", p), H).serve_forever, daemon=True).start()
ThreadingHTTPServer(("127.0.0.1", PORTS[0]), H).serve_forever()
