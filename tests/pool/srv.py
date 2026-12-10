# A keep-alive server that says when each connection opens and each request comes (monotonic
# milliseconds, the same clock for every process), holding anything named slow* for DELAY seconds.
import http.server, socketserver, sys, time, threading
root, port, delay, log = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
lock = threading.Lock()
def note(what):
    with lock:
        with open(log, 'a') as f: f.write('%d %d %s\n' % (time.monotonic() * 1000, port, what))
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def __init__(self, *a, **k): super().__init__(*a, directory=root, **k)
    def log_message(self, *a): pass
    def setup(self):
        super().setup()
        note('conn')
    def do_GET(self):
        note('get ' + self.path)
        if 'slow' in self.path: time.sleep(delay)
        super().do_GET()
class S(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True
S(('127.0.0.1', port), H).serve_forever()
