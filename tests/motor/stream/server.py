#!/usr/bin/env python3
# What needs a server that answers slowly, on purpose: nothing here depends on a clock. An answer
# held at a gate goes on when the page asks for it to, so a page that has not seen the first half
# has no way of asking.
import base64, hashlib, os, socket, struct, sys, threading
gates = {}; closed = set(); lock = threading.Lock()
def gate(k):
    with lock: return gates.setdefault(k, threading.Event())
PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
def head(c, code='200 OK', ty='text/plain', extra=''):
    c.sendall(('HTTP/1.1 %s\r\nContent-Type: %s\r\nCache-Control: no-store\r\n%s\r\n' % (code, ty, extra)).encode())
def chunk(c, b):
    c.sendall(b'%x\r\n%s\r\n' % (len(b), b))
def whole(c, b, ty='text/plain', code='200 OK', extra=''):
    head(c, code, ty, 'Content-Length: %d\r\nConnection: close\r\n%s' % (len(b), extra)); c.sendall(b)
def peer_gone(c, k):
    # The page stopped it: the other end closes without our saying anything more.
    c.settimeout(20)
    try:
        while c.recv(4096): pass
    except OSError: pass
    with lock: closed.add(k)
def ws_read(c, n, buf):
    while len(buf) < n:
        d = c.recv(65536)
        if not d: raise EOFError
        buf += d
    r = bytes(buf[:n]); del buf[:n]; return r
def ws_frame(op, b, fin=True):
    h = bytes([(0x80 if fin else 0) | op])
    if len(b) < 126: h += bytes([len(b)])
    elif len(b) < 65536: h += bytes([126]) + struct.pack('>H', len(b))
    else: h += bytes([127]) + struct.pack('>Q', len(b))
    return h + b
def ws(c, hdrs, path):
    key = hdrs.get('sec-websocket-key', '')
    acc = base64.b64encode(hashlib.sha1((key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
    if 'badaccept' in path: acc = 'AAAA'
    ex = ''
    want = hdrs.get('sec-websocket-protocol', '')
    if want: ex = 'Sec-WebSocket-Protocol: %s\r\n' % want.split(',')[0].strip()
    c.sendall(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: %s\r\n%s\r\n' % (acc, ex)).encode())
    if 'badaccept' in path: return
    buf = bytearray()
    if 'badframe' in path: c.sendall(bytes([0xFF, 0])); return
    if 'badutf8' in path: c.sendall(ws_frame(1, b'\xff\xfe')); 
    if 'sayhi' in path:
        c.sendall(ws_frame(1, 'héllo'.encode(), False) + ws_frame(9, b'pp') + ws_frame(0, ' wörld'.encode()))
    said_bye = False
    if 'serverclose' in path:
        c.sendall(ws_frame(8, struct.pack('>H', 4001) + 'bye é'.encode()))
        said_bye = True
    if 'drop' in path: return
    try:
        msg = b''; mop = 0
        while True:
            h = ws_read(c, 2, buf); op = h[0] & 15; n = h[1] & 127
            if not (h[1] & 128): return
            if n == 126: n = struct.unpack('>H', ws_read(c, 2, buf))[0]
            elif n == 127: n = struct.unpack('>Q', ws_read(c, 8, buf))[0]
            m = ws_read(c, 4, buf); d = bytes(a ^ m[i & 3] for i, a in enumerate(ws_read(c, n, buf)))
            if op == 8:
                if not said_bye: c.sendall(ws_frame(8, d))
                return
            if op == 10:
                c.sendall(ws_frame(1, b'pong:' + d)); continue
            if op == 9: continue
            if op != 0: mop = op
            msg += d
            if h[0] & 128:
                c.sendall(ws_frame(mop, msg)); msg = b''
    except (EOFError, OSError): pass
def serve(c):
    f = c.makefile('rb')
    line = f.readline().decode('latin1')
    if not line: return
    method, path, _ = line.split(' ', 2)
    hdrs = {}
    while True:
        l = f.readline().decode('latin1').strip()
        if not l: break
        k, v = l.split(':', 1); hdrs[k.strip().lower()] = v.strip()
    body = f.read(int(hdrs.get('content-length', 0) or 0))
    q = path.split('?', 1)[1] if '?' in path else ''
    p = path.split('?')[0]
    if p == '/': whole(c, open(PAGE, 'rb').read(), 'text/html; charset=utf-8')
    elif p == '/x': whole(c, open(os.environ['X_PAGE'], 'rb').read(), 'text/html; charset=utf-8')
    elif p == '/ws': ws(c, hdrs, path)
    elif p == '/gate':
        # One piece, then the rest once the page has asked for it.
        head(c, extra='Transfer-Encoding: chunked\r\nConnection: close\r\n')
        chunk(c, b'first ')
        try:
            if gate(q).wait(20):
                chunk(c, b'second '); chunk(c, b'third'); c.sendall(b'0\r\n\r\n')
        except OSError: pass
        if 'watch' in q: peer_gone(c, q)
    elif p == '/gatebig':
        # Chromium keeps the first 1024 bytes of an XMLHttpRequest's answer to itself, to look at.
        head(c, extra='Transfer-Encoding: chunked\r\nConnection: close\r\n')
        chunk(c, b'f' * 2048)
        try:
            if gate(q).wait(20):
                chunk(c, b'third'); c.sendall(b'0\r\n\r\n')
        except OSError: pass
    elif p == '/held':
        # Nothing at all until released: a long poll.
        gate(q).wait(20)
        whole(c, q.encode())
    elif p == '/watch':
        # Stays open until the page lets go; says so at /closed.
        head(c, extra='Transfer-Encoding: chunked\r\nConnection: close\r\n')
        chunk(c, b'f' * 2048 if 'big' in q else b'one ')
        peer_gone(c, q)
    elif p == '/heldwatch':
        c.settimeout(20); peer_gone(c, q)
    elif p == '/closed':
        for i in range(100):
            with lock:
                if q in closed: break
            threading.Event().wait(.05)
        with lock: whole(c, b'yes' if q in closed else b'no')
    elif p == '/release':
        gate(q).set(); whole(c, b'ok')
    elif p == '/bin': whole(c, bytes(range(256)), 'application/octet-stream')
    elif p == '/latin1': whole(c, 'é'.encode('latin1'), 'text/plain; charset=iso-8859-1')
    elif p == '/empty': whole(c, b'')
    elif p == '/204': head(c, '204 No Content', extra='Connection: close\r\n')
    elif p == '/404': whole(c, b'nope', code='404 Not Found')
    elif p == '/echohead':
        whole(c, ('%s|%s|%s|%d' % (method, hdrs.get('content-type', 'none'), hdrs.get('accept', ''), len(body))).encode())
    elif p == '/big': whole(c, b'x' * 3000000)
    elif p == '/sse':
        head(c, ty='text/event-stream', extra='Transfer-Encoding: chunked\r\nConnection: close\r\n')
        chunk(c, b': comment\n\nid: 7\nretry: 50\ndata: one\ndata: two\n\nevent: named\ndata: \xc3\xa9\n\n')
        chunk(c, b'data: par')
        gate('sse' + q).wait(20)
        chunk(c, b'tial\n\n')
        chunk(c, b'data: noend')
        c.sendall(b'0\r\n\r\n')
    elif p == '/sse2':
        leid = hdrs.get('last-event-id', 'none')
        head(c, ty='text/event-stream', extra='Transfer-Encoding: chunked\r\nConnection: close\r\n')
        chunk(c, ('retry: 20\nid: a%s\ndata: leid=%s\n\n' % (leid, leid)).encode())
        c.sendall(b'0\r\n\r\n')
    elif p == '/sse204': head(c, '204 No Content', extra='Connection: close\r\n')
    elif p == '/ssetype': whole(c, b'data: x\n\n', 'text/plain')
    else: whole(c, b'?', code='404 Not Found')
def run(c):
    try: serve(c)
    except Exception: pass
    try: c.close()
    except OSError: pass
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(('127.0.0.1', int(sys.argv[1]))); s.listen(64)
while True:
    c, _ = s.accept()
    threading.Thread(target=run, args=(c,), daemon=True).start()
