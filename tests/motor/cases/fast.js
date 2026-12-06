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
