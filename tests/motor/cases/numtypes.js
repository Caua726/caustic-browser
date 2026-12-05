// Numbers the compiler proves and keeps unboxed: every edge where that could differ from JS.
var out = [];
function p(x) { out.push(Object.is(x, -0) ? "-0" : String(x)); }
(function () { // int32 wrap, shifts, bit ops
  var a = 2147483647; a = (a + 1) | 0; p(a);
  var b = -2147483648; b = b >> 1; p(b); var c = -1; c = c >>> 0; p(c); var d = -1; d = d >>> 28; p(d);
  var e = 1; e = e << 31; p(e); var f = 1; f = f << 32; p(f); var g = 5; g = g >> 33; p(g);
  var h = 4294967296.5; h = h | 0; p(h); var i = -4294967297.5; i = i | 0; p(i);
  var j = 1e21; j = j | 0; p(j); var k = 0 / 0; k = k | 0; p(k); var l = 1 / 0; l = l | 0; p(l);
  var m = 7; m = ~m; p(m); var n = 2147483648; n = ~n; p(n); var o = 3.9; o = o ^ 1; p(o);
})();
(function () { // -0, NaN, comparisons
  var z = 0; z = -z; p(z); var y = 0; y = y * -1; p(y); var x = -5; x = x % 5; p(x);
  var w = 5; w = w % -3; p(w); var v = -5.5; v = v % 2; p(v); var u = 5; u = u % 0; p(u);
  var n = 0 / 0; p(n < 1); p(n > 1); p(n <= 1); p(n >= 1); p(n == n); p(n != n); p(n === n); p(n !== n);
  if (!(n < 1)) p("not<"); if (!(n >= 1)) p("not>="); var c = 0; while (!(n > c)) { c++; if (c > 2) break; } p(c);
  var a = 0; var b = -0; p(a == b); p(1 / a); var e = -1; e = e * 0; p(e); var d = 1 / e; p(d);
  var q = 1; q = q / 3; p(q); var r = 0.1; r = r + 0.2; p(r); var s = 5e-324; s = s / 2; p(s);
})();
(function () { // counters past int32, as the double they are
  var i = 2147483640; for (var k = 0; k < 20; k++) { i++; } p(i); p(i | 0);
  var j = -2147483640; for (k = 0; k < 20; k++) { j -= 2; } p(j);
  var big = 2147483647; big = big + 2147483647; p(big); big = big * 4; p(big);
  var t = 3000000; t = t * 3000000; p(t); var u = 94906267; u = u * 94906267; p(u); p(u % 10);
  var a = 123456789; var b = a * 1024; p(b); var c = a * 16777216; p(c); var d = a * 16777216 * 16; p(d);
  var e = 0; e = e * 5; p(e); var f = -3; f = f * 0; p(f);
  var w = 4294967295; w = w + 1; p(w); var pre = 1; var r1 = pre++ + ++pre; p(r1); p(pre);
  var m = 5; var r2 = m-- - --m; p(r2); p(m);
})();
(function () { // not numbers after all: stays right
  var s = 1; s = s + "x"; p(s); var n; p(n); n = 1; p(n);
  var a = 0; if (out.length > 1e9) { a = "str"; } p(a + 1);
  var b = 1; b += "2"; p(b); var c = "3"; c = c * 2; p(c); var d = "8"; d = d >> 1; p(d); var e = "1"; e = +e; p(e + 1);
  var f = { valueOf: function () { return 7; } }; var g = f * 2; p(g); var h = f | 0; p(h); var i = f + 1; p(i);
  var j = null; var k = j + 1; p(k); var l = undefined; var o = l * 2; p(o); var q = true; q = q + 1; p(q);
  try { var big = 1n; var r = big * 2; p(r); } catch (x) { p(x.name); }
  try { var bg = 1n; var r2 = bg | 0; p(r2); } catch (x) { p(x.name); }
  var bb = 5n; var bc = bb * 2n; p(bc); var bd = 7n; bd = bd | 1n; p(bd); var be = 2n; be = -be; p(be);
})();
(function () { // first use not first assignment; every path
  function f(c) { if (c) { var x = 1; } return x; } p(f(true)); p(f(false));
  function g() { var r = y; var y = 1; return r; } p(g());
  function h(c) { for (var i = 0; i < 2; i++) { if (i == 1) { p(w); } var w = 3; } } h();
  function k(n) { while (n > 0) { var t = n; n--; } return t; } p(k(0)); p(k(2));
  function sw(c) { switch (c) { case 1: var v = 2; break; case 2: return v; } return v; } p(sw(1)); p(sw(2));
  function lb(c) { a: { if (c) break a; var q = 1; } return q; } p(lb(true)); p(lb(false));
  function pa(a) { var a; return a; } p(pa(5)); function pb(a) { var a = 1; return a + 1; } p(pb(9));
  function fh() { var o = 1; function o2() { return o; } o = 2; return o2(); } p(fh());
  function ar() { var a = 1; var b = [a, a + 1]; var i = 0; b[i] = 5; b[i + 1]++; return b.join(); } p(ar());
  function ty() { var a = 1; var b = 0.5; return typeof a + typeof b + typeof (a + b); } p(ty());
  function cl() { var c = 0; var inc = () => { c = c + "a"; }; inc(); return c; } p(cl());
  function de() { var a = 1; var b = 2; [a, b] = [b, "z"]; return a + b; } p(de());
  function fo() { var a = 0; for (a of [1, "s"]) { } return a; } p(fo()); function fi() { var a = 0; for (a in { k: 1 }) { } return a; } p(fi());
  function lo() { var a = 1; a ||= "x"; var b = 0; b ||= "y"; var c = 1; c &&= 2; return a + b + c; } p(lo());
  function le() { let a = 1; { let a = 2.5; a = a + 1; p(a); } a = a + 1; return a; } p(le());
  function co() { const a = 1; try { a = 2; } catch (e) { return e.name; } } p(co());
  function st(n) { var s = 0; for (var i = 0; i < n; i++) { s += i; } return s; } p(st(100000)); p(st("3"));
  function* ge() { var i = 0; while (i < 2) { var x = i * 1.5; yield x; i++; } } p([...ge()].join());
  async function as() { var a = 1; await 0; a = a + 0.5; return a; } as().then(function (v) { out.push("async " + v); show(); });
})();
var gv = 1; gv = gv + 1; p(gv); function gr() { gv = gv + 1; return gv; } p(gr()); p(typeof nope); gx1 = 5; p(gx1); delete globalThis.gx1; p(typeof gx1);
try { p(gx1); } catch (e) { p(e.name); }
for (var q = 0; q < 3; q++) { if (q == 1) { globalThis.gs = 1; } if (q == 2) { p(gs); Object.defineProperty(globalThis, "gs", { get: function () { return 9; }, set: function (v) { p("set" + v); }, configurable: true }); p(gs); gs = 4; p(gs); } }
var ro = 1; Object.defineProperty(globalThis, "ro", { writable: false }); function wr() { ro = 2; return ro; } p(wr()); p(wr());
function rl() { return lx; } try { rl(); } catch (e) { p(e.name); } let lx = 1; p(rl()); function setl() { lx = 2; } setl(); p(rl());
var sh = 1; function rs() { return sh; } p(rs()); p(rs()); globalThis.sh = 2; p(rs());
function show() { console.log(out.join("\n")); }
