# A server that holds anything named slow* for DELAY seconds, and says when each request came.
# fresh* says it stays good ten minutes, nostore* that it is not to be kept.
import http.server, socketserver, sys, time, os, threading
root, port, delay, log = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
t0 = [None]
lock = threading.Lock()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=root, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        if 'fresh' in self.path: self.send_header('Cache-Control', 'public, max-age=600')
        if 'nostore' in self.path: self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_GET(self):
        now = time.monotonic()
        with lock:
            if t0[0] is None: t0[0] = now
            with open(log, 'a') as f: f.write('%d %s\n' % ((now - t0[0]) * 1000, self.path))
        if 'slow' in self.path: time.sleep(delay)
        super().do_GET()
class S(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True
S(('127.0.0.1', port), H).serve_forever()
