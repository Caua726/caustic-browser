"""Names for the browser's functions, in <executable>.syms, for crash reports.

    uv run --no-project tools/symbols.py build/browser .caustic/objs

caustic-ld writes no symbol table into an executable linked against a shared library, which
the browser is (X11). The objects it was linked from still have theirs, in caustic-mk's cache:
each function's code is found in the executable by its bytes, the places the linker filled in
left out, and named at the address it landed on. Functions are looked for one by one, as the
linker lays them out with padding of its own between them; first just after the one before
it in the same object, where they usually are, then anywhere.

Output: "caustic-browser symbols <size of the executable>", then "<hex address> <hex length>
<name>" a line, by address. src/base/crash.cst reads it, and only if the size is still the executable's.
"""

import os
import struct
import sys

# Bytes each relocation type fills in: 64, PC32, PLT32, GOTPCREL, 32, 32S, PC64, GOTPCRELX, REX_GOTPCRELX.
R_SIZES = {1: 8, 2: 4, 4: 4, 9: 4, 10: 4, 11: 4, 24: 8, 41: 4, 42: 4}
HEAD = 512      # bytes of a function compared; enough to tell functions apart
NEAR = 256      # how far past the previous function the next one is looked for first
PAD = b"\x90\xcc"


def text_segment(exe):
    e_phoff, = struct.unpack_from("<Q", exe, 32)
    e_phnum, = struct.unpack_from("<H", exe, 56)
    for k in range(e_phnum):
        kind, flags, off, vaddr, _, filesz = struct.unpack_from("<IIQQQQ", exe, e_phoff + k * 56)
        if kind == 1 and flags & 1:
            return vaddr, exe[off:off + filesz]
    sys.exit("symbols: no code segment in the executable")


def read_object(path):
    """(text, masked, [(offset, name)] by offset), or None."""
    b = open(path, "rb").read()
    if b[:4] != b"\x7fELF":
        return None
    e_shoff, = struct.unpack_from("<Q", b, 40)
    e_shnum, e_shstrndx = struct.unpack_from("<HH", b, 60)
    # name, type, flags, addr, offset, size, link, info, align, entsize
    secs = [struct.unpack_from("<IIQQQQIIQQ", b, e_shoff + i * 64) for i in range(e_shnum)]

    def name_at(table, off):
        start = table[4] + off
        return b[start:b.index(b"\0", start)].decode()

    names = [name_at(secs[e_shstrndx], s[0]) for s in secs]
    if ".text" not in names:
        return None
    ti = names.index(".text")
    text = b[secs[ti][4]:secs[ti][4] + secs[ti][5]]
    masked = bytearray(len(text))
    syms = {}
    for s in secs:
        if s[1] == 4 and s[7] == ti:  # SHT_RELA for .text
            for r in range(s[5] // 24):
                off, info, _ = struct.unpack_from("<QQq", b, s[4] + r * 24)
                for j in range(R_SIZES.get(info & 0xffffffff, 4)):
                    if off + j < len(masked):
                        masked[off + j] = 1
        if s[1] == 2:  # SHT_SYMTAB
            strtab = secs[s[6]]
            for k in range(s[5] // 24):
                st_name, st_info, _, st_shndx, st_value, _ = struct.unpack_from("<IBBHQQ", b, s[4] + k * 24)
                if st_shndx == ti and st_info & 15 in (0, 2) and st_name:
                    n = name_at(strtab, st_name)
                    if n and not n.startswith(".L"):
                        syms.setdefault(st_value, n)
    return text, masked, sorted(syms.items())


def pieces(text, masked, a, b):
    """The stretches of [a, b) the linker did not touch, offsets from a."""
    out, i = [], a
    while i < b:
        if masked[i]:
            i += 1
            continue
        j = i
        while j < b and not masked[j]:
            j += 1
        out.append((i - a, j - a))
        i = j
    return out


def functions(obj):
    """(name, head bytes, its untouched pieces, anchor (start, end), length) for each function."""
    text, masked, syms = obj
    out = []
    for i, (start, name) in enumerate(syms):
        end = syms[i + 1][0] if i + 1 < len(syms) else len(text)
        while end > start and text[end - 1] in PAD:
            end -= 1
        length = end - start
        end = min(end, start + HEAD)
        ps = pieces(text, masked, start, end)
        if not ps:
            continue
        a, b = max(ps, key=lambda p: p[1] - p[0])
        if b - a < 8:
            continue
        out.append((name, text[start:end], ps, (a, min(b, a + 64)), length))
    return out


def fits(code, at, head, ps):
    return at >= 0 and at + len(head) <= len(code) and all(code[at + s:at + e] == head[s:e] for s, e in ps)


def place(code, fn, hint):
    """Where fn is in code: first in [hint, hint + NEAR), then anywhere it is the only fit."""
    _, head, ps, (a, b), _ = fn
    anchor = head[a:b]
    if hint is not None:
        at = code.find(anchor, hint + a, hint + NEAR + b)
        while at >= 0:
            if fits(code, at - a, head, ps):
                return at - a
            at = code.find(anchor, at + 1, hint + NEAR + b)
    found = None
    at = code.find(anchor)
    while at >= 0:
        if fits(code, at - a, head, ps):
            if found is not None:
                return None     # more than one fit: no name rather than a wrong one
            found = at - a
        at = code.find(anchor, at + 1)
    return found


def place_object(code, obj, out):
    """Name what of obj is in code; how many functions were found."""
    hint, n = None, 0
    for fn in functions(obj):
        at = place(code, fn, hint)
        if at is None:
            continue
        out.setdefault(at, (fn[4], pretty(fn[0])))
        hint = at + fn[4]
        n += 1
    return n


def pretty(n):
    """_<module path>_cst_<name> -> "<name> (<module>)", the path from the project or deps on."""
    i = n.rfind("_cst_")
    if not n.startswith("_") or i < 0:
        return n
    mod = n[1:i].lstrip("_")
    for cut in ("_caustic_browser_", "_deps_"):
        j = mod.rfind(cut)
        if j >= 0:
            mod = mod[j + len(cut):]
            break
    return f"{n[i + 5:]} ({mod})"


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: symbols.py EXECUTABLE OBJECT-CACHE")
    exe_path, cache = sys.argv[1], sys.argv[2]
    exe = open(exe_path, "rb").read()
    vaddr, code = text_segment(exe)
    dirs = [os.path.join(cache, d) for d in os.listdir(cache) if os.path.isdir(os.path.join(cache, d))]

    def objects(d):
        return [o for f in sorted(os.listdir(d)) if f.endswith(".o") and (o := read_object(os.path.join(d, f)))]

    # One directory per set of flags: the one this executable came from is the one whose
    # objects are in it.
    def score(d):
        return sum(place_object(code, o, {}) for o in objects(d)[:8])

    best = max(dirs, key=score, default=None)
    out = {}
    total = sum(place_object(code, o, out) for o in objects(best)) if best else 0
    if total == 0:
        sys.exit("symbols: none of the cached objects is in this executable")
    with open(exe_path + ".syms", "w") as f:
        f.write(f"caustic-browser symbols {len(exe)}\n")
        for a in sorted(out):
            f.write(f"{vaddr + a:x} {out[a][0]:x} {out[a][1]}\n")
    print(f"symbols: {len(out)} functions named -> {exe_path}.syms")


main()
