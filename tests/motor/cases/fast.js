// Globals a loop holds in locals, and what must stop it.
var g1 = 0; for (var gi = 0; gi < 1000; gi++) { g1 = (g1 ^ (gi & 255)) + 1 | 0; } console.log(g1, gi);
var d1 = 0.5; for (var di = 0; di < 10; di++) { d1 = d1 * 2; } console.log(d1, di);
var big = 2147483647; for (var bi = 0; bi < 3; bi++) { big = big + 1; } console.log(big);
var neg = 0; for (var ni = 0; ni < 2; ni++) { neg = neg * -1; } console.log(Object.is(neg, 0), 1 / neg);
var str = "a"; for (var si = 0; si < 3; si++) { str = str + 1; } console.log(str);
var und; for (var ui = 0; ui < 2; ui++) { und = und + 1; } console.log(und);
Object.defineProperty(globalThis, "acc", { get() { console.log("get"); return 1; }, set(v) { console.log("set", v); }, configurable: true });
for (var ai = 0; ai < 2; ai++) { acc = acc + 1; }
var ro = 5; Object.defineProperty(globalThis, "ro", { writable: false }); for (var ri = 0; ri < 2; ri++) { ro = ro + 1; } console.log(ro);
var wh = 0; while (wh < 5) { wh += 2; } console.log(wh);
var nested = 0; for (var o1 = 0; o1 < 3; o1++) { for (var o2 = 0; o2 < 3; o2++) { nested += o1 * o2; } } console.log(nested, o1, o2);
var cond = 0; for (var ci = 0; ci < 6; ci++) { if (ci % 2 == 0) { cond += ci; } else { cond -= 1; } } console.log(cond);
var div = 1; for (var dv = 0; dv < 3; dv++) { div = div / 2; } console.log(div);
var shift = 1; for (var sh = 0; sh < 40; sh++) { shift = shift << 1; } console.log(shift);
var ush = -1; for (var us = 0; us < 2; us++) { ush = ush >>> 1; } console.log(ush);
// A name a let comes to hide, and a global deleted.
var hid = 1; function rhid() { return hid; } console.log(rhid()); hid = 2; console.log(rhid());
gone = 3; function rgone() { try { return gone; } catch (e) { return e.name; } } console.log(rgone()); delete globalThis.gone; console.log(rgone());
// Numbers either way they are kept, in every operation with a fast path.
var v = [1, 1.5, -0, 0, NaN, Infinity, -Infinity, 2147483647, -2147483648, 4294967296, "2", null, undefined, true];
var o = []; for (var a of v) { for (var b of v) { o.push(a + b, a - b, a * b, a / b, a < b, a <= b, a > b, a >= b, a === b); } }
console.log(o.map(x => Object.is(x, -0) ? "-0" : String(x)).join(","));
// Shapes: one place meeting many, on the object, one step up and two.
class A { m() { return "A"; } } class B extends A { } class C extends B { } class D extends C { m() { return "D"; } }
var objs = [new A, new B, new C, new D, { m() { return "lit"; } }, { x: 1, m() { return "lit2"; } }, { x: 1, y: 2, m() { return "lit3"; } }, { x: 1, y: 2, z: 3, m() { return "lit4"; } }, { get m() { return () => "getter"; } }];
var r = ""; for (var k = 0; k < 3; k++) for (var ob of objs) r += ob.m() + " "; console.log(r);
A.prototype.m = function () { return "A2"; }; r = ""; for (var ob of objs) r += ob.m() + " "; console.log(r);
B.prototype.m = function () { return "B2"; }; r = ""; for (var ob of objs) r += ob.m() + " "; console.log(r);
delete B.prototype.m; r = ""; for (var ob of objs) r += ob.m() + " "; console.log(r);
Object.setPrototypeOf(C.prototype, { m() { return "swapped"; } }); r = ""; for (var ob of objs) r += ob.m() + " "; console.log(r);
function setx(o, v) { o.x = v; } var s1 = { x: 0 }, s2 = { y: 0, x: 0 }, s3 = {}, s4 = Object.freeze({ x: 9 }), s5 = { set x(q) { this.got = q; } };
for (var w of [s1, s2, s3, s4, s5, s1, s2, s3, s4, s5]) setx(w, 7); console.log(JSON.stringify([s1, s2, s3, s4]), s5.got);
// new, and prototype changed under it.
function F() { this.a = 1; } F.prototype.who = function () { return "one"; }; console.log(new F().who());
F.prototype = { who() { return "two"; } }; console.log(new F().who());
function G() { return { other: 1 }; } console.log(new G().other);
var pxy = new Proxy(function () { }, { get(t, n) { return n === "prototype" ? { viaProxy: 1 } : t[n]; } }); console.log(new pxy().viaProxy);
// Literals bigger than the room they were given.
var lit = { a: 1 }; lit.b = 2; lit.c = 3; lit.d = 4; lit.e = 5; lit.f = 6; lit.g = 7; lit.h = 8; console.log(JSON.stringify(lit));
var empty = {}; for (var e = 0; e < 40; e++) empty["k" + e] = e; console.log(Object.keys(empty).length, empty.k39);
// Calls: not a function, too deep, this.
try { var nf = 1; nf(); } catch (e) { console.log(e.name); }
function deep(n) { return deep(n + 1) + 1; } try { deep(0); } catch (e) { console.log(e.name); }
var deepa = function () { return [1].map(deepa); }; try { deepa(); } catch (e) { console.log(e.name); }
function sloppy() { return this === globalThis; } function strict() { "use strict"; return this; } console.log(sloppy(), strict());
function args() { return arguments.length; } console.log(args(), args(1), args(1, 2, 3, 4, 5, 6));
console.log([3, 1, 2].sort((p, q) => p - q).join(), Math.max(1, 2), "x".repeat(2));
// Worth collecting: the sizes kept apart, and what is swept when it is wanted.
function mk(d) { return d == 0 ? { l: null, r: null } : { l: mk(d - 1), r: mk(d - 1) }; }
function ck(t) { return t.l === null ? 1 : 1 + ck(t.l) + ck(t.r); }
var keep = mk(14), tot = 0; for (var z = 0; z < 6; z++) { tot += ck(mk(16)); var sa = []; for (var y = 0; y < 2000; y++) sa.push({ a: y, b: [y], c: "s" + y }); tot += sa.length; }
console.log(tot, ck(keep));
// Math.sqrt taken for granted, until it is not.
function msq(v) { var d = 0, e = 0; for (var i = 0; i < 3; i++) { d = v * v; e = d * Math.sqrt(d); if (i == 1) { Math.sqrt = function (q) { return 7; }; } } return e; }
var keepSqrt = Math.sqrt; console.log(msq(2)); Math.sqrt = keepSqrt; console.log(msq(2)); Math.sqrt = keepSqrt;
function msq2(o, v) { var d = 0, e = 0; for (var i = 0; i < 3; i++) { d = v * o.k; e = d * Math.sqrt(d); o.step(i); } return e; }
console.log(msq2({ k: 2, step(i) { if (i == 0) { Math.sqrt = () => 5; } } }, 2)); Math.sqrt = keepSqrt;
var P1 = { x: 1.5, y: 2.5 }, P2 = { x: 3.5, y: 4.5 };
function run2(a, b) { var d = 0, e = 0; for (var i = 0; i < 2; i++) { d = a.x - b.x; e = a.y - b.y; a.x -= d * 2; b.x += e * 2; a.y += d; b.y -= e; } return d + e; }
console.log(run2(P1, P2), JSON.stringify(P1), JSON.stringify(P2), run2(P1, P1), JSON.stringify(P1));
console.log(run2({ x: 1, y: "2" }, { x: 3, y: 4 }), run2({ x: 1, get y() { return 9; }, set y(q) { console.log("sety", q); } }, { x: 3, y: 4 }));
var FR = Object.freeze({ x: 1, y: 2 }); console.log(run2(FR, { x: 3, y: 4 }), JSON.stringify(FR));
var BI = { x: 3n, y: 1n }; try { console.log(run2(BI, { x: 1n, y: 1n })); } catch (e) { console.log(e.name); }
function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) { s = s + a[i]; } return s; } console.log(sum([1, 2, 3]), sum([1.5, 2]), sum(["a", 1]), sum([1, , 2]), sum([NaN, 1]), Object.is(sum([-0]), 0));
function negr(o) { var r = 0; for (var i = 0; i < 1; i++) { r = o.v * -1; } return r; } console.log(Object.is(negr({ v: 0 }), -0), negr({ v: 2 }), negr({ v: "3" }), negr({}));
function fld(o, n) { for (var i = 0; i < n; i++) { o.c += 1; } return o.c; } console.log(fld({ c: 0 }, 3), fld({ c: 0.5 }, 3), fld({ c: "s" }, 2), fld({}, 1), [1, 2][fld({ c: 0 }, 1)]);
// What a run keeps of an object, with the object changed under it.
function grow(o) { var d = 0, e = 0; for (var i = 0; i < 40; i++) { d = o.x * 2; e = o.y * 2; o.x = d + 1; o.y = e + 1; if (i == 3) { o["k" + i] = 1; o.a1 = 1; o.a2 = 2; o.a3 = 3; o.a4 = 4; o.a5 = 5; o.a6 = 6; o.a7 = 7; o.a8 = 8; delete o.x; o.x = 1; } if (i == 20) { Object.defineProperty(o, "y", { get() { return 2; }, set(v) { }, configurable: true }); } } return [d, e, o.x]; } console.log(grow({ x: 1, y: 1 }));
var gcount = 0; Object.defineProperty(globalThis, "gacc", { get() { gcount++; return 2; }, configurable: true }); var gplain = 3;
function globals() { var d = 0; for (var i = 0; i < 5; i++) { d = d + gacc * gplain; if (i == 2) { gplain = 10; } } return d; } console.log(globals(), gcount);
function viaCall(o) { var d = 0; for (var i = 0; i < 4; i++) { d = o.x * 2; bump(o); } return d; } function bump(o) { o.x = o.x + 1; o["n" + o.x] = 1; } console.log(viaCall({ x: 1 }));
// A run over whole numbers, and over a mix.
function run3(a, b) { var d = 0, e = 0; for (var i = 0; i < 2; i++) { d = a.x - b.x; e = a.y * b.y; a.x = d + 1; b.y = e - 1; a.y += d; } return [d, e, a.x, a.y, b.x, b.y]; }
console.log(run3({ x: 5, y: 7 }, { x: 2, y: 3 }), run3({ x: 5.5, y: 7 }, { x: 2, y: 3.5 }), run3({ x: 2147483647, y: 65536 }, { x: -1, y: 65536 }), run3({ x: NaN, y: Infinity }, { x: 0, y: -0 }));
