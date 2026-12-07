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
// JSON for plain data, and what must not be taken for it.
console.log(JSON.stringify({ a: 1, b: "x\"y\n\t\\\u0001é", c: [1, 2.5, null, undefined, () => 1, true, -0, NaN, Infinity, 1e21, 1.5e-7], d: { e: undefined, f() { }, g: null }, 2: "two", 1: "one", "": 0 }));
console.log(JSON.stringify([]), JSON.stringify({}), JSON.stringify(null), JSON.stringify("s"), JSON.stringify(5), JSON.stringify(undefined), JSON.stringify(() => 1), JSON.stringify(Symbol()), JSON.stringify(new Date(0)), JSON.stringify(new Number(3)), JSON.stringify(new String("q")), JSON.stringify(Object(true)));
console.log(JSON.stringify({ toJSON() { return { r: 1 }; } }), JSON.stringify({ get g() { return 2; } }), JSON.stringify([, 1]), JSON.stringify({ x: [{ toJSON() { return 7; } }] }), JSON.stringify({ a: 1 }, null, 2), JSON.stringify({ a: 1, b: 2 }, ["a"]), JSON.stringify("😀"), JSON.stringify("\ud83d"), JSON.stringify(Object.create({ inh: 1 })), JSON.stringify(new Map()), JSON.stringify(new (class K { constructor() { this.v = 1; } })()));
try { JSON.stringify(1n); } catch (e) { console.log(e.name); } try { var cyc = {}; cyc.c = cyc; JSON.stringify(cyc); } catch (e) { console.log(e.name); }
Number.prototype.toJSON = function () { return "n"; }; console.log(JSON.stringify([1])); delete Number.prototype.toJSON;
var jp = JSON.parse('{"a":[1,2.5,-3,1e3,-0,0.5,true,false,null,"s\\n\\"\\\\\\/\\u0041é"],"b":{"c":{}},"d":[],"a2":1,"a2":2,"3":"x","1":"y"}'); console.log(JSON.stringify(jp), Object.is(jp.a[4], -0), Object.keys(jp).join());
for (var bad of ['', '{', '[1,]', '{"a":1,}', '01', '1.', '.5', '+1', 'tru', '"a', "'a'", '{a:1}', '[1 2]', '1 2', 'nul', '"\\x"', '-', '1e', ' ']) { try { JSON.parse(bad); console.log("ok", bad); } catch (e) { console.log(e.name); } }
console.log(JSON.parse(' [ 1 , { "x" : [ ] } ] ')[1].x.length, JSON.parse('"\\ud83d\\ude00"').length, JSON.parse('{"__proto__":1}').__proto__, JSON.parse('[1]', function (k, v) { return v; })[0], JSON.parse(5), JSON.parse("123456789012"), JSON.parse("1234567890"));
// Sorting, shifting, and lists of numbers.
console.log([3, 1, 2].sort().join(), [10, 9, 1].sort().join(), [10, 9, 1].sort((a, b) => a - b).join(), [3, undefined, 1, null, "b", "a"].sort().join(), ["b", undefined, "a"].sort((x, y) => (x < y ? -1 : 1)).length, [, 2, , 1].sort().length, [{ k: 1, v: "a" }, { k: 0, v: "b" }, { k: 1, v: "c" }, { k: 0, v: "d" }].sort((p, q) => p.k - q.k).map(o => o.v).join(""), [2, 1].sort(undefined).join(), ["é", "z", "a", "\u{1F600}"].sort().join());
try { [1, 2].sort(5); console.log("no"); } catch (e) { console.log(e.name); } var ss = [3, 2, 1]; ss.sort((a, b) => { ss.length = 1; return a - b; }); console.log(ss.length);
var sh = [1, 2, 3]; console.log(sh.shift(), sh.length, sh.join()); sh.push(4, 5, 6, 7, 8, 9, 10); console.log(sh.shift(), sh.join()); sh.unshift(0); console.log(sh.join(), [].shift()); for (var w2 = 0; w2 < 1000; w2++) { sh.push(w2); sh.shift(); } console.log(sh.length, sh[0], sh.indexOf(999), sh.slice(-1)[0]);
function tarr(a, n) { var d = 0, t = 0; for (var i = 0; i < n; i++) { d += a[i]; t = (t + a[i]) | 0; a[i] = t; } return [d, t]; }
console.log(tarr(new Float64Array([1.5, 2.5]), 2), tarr(new Int32Array([1, 2]), 2), tarr(new Uint8Array([200, 100]), 2), tarr(new Int8Array([100, 100]), 2), tarr(new Uint8ClampedArray([200, 100]), 2), tarr(new Float32Array([0.5, 0.25]), 2), tarr(new Uint32Array([4294967295, 1]), 2), tarr(new Int16Array(2), 2), tarr([1, 2], 2), tarr([1.5, "x"], 2), tarr(new Float64Array(1), 3), tarr([], 1));
try { console.log(tarr(new BigInt64Array(2), 1)); } catch (e) { console.log(e.name); } var ow = new Int32Array(1); function wr(a, i, v) { for (var k = 0; k < 1; k++) { a[i] = v * 2; } return a[0]; } console.log(wr(ow, 0, 1.5), wr(ow, 5, 1), wr(ow, -1, 1), wr(new Float64Array(1), 0, NaN), wr({}, 0, 1)); var fz = Object.freeze([1]); console.log(wr(fz, 0, 9), fz[0]);
// Typed arrays in loops at the top of a script.
var ta1 = new Float64Array(3), ta2 = new Int32Array(3), ta3 = new Uint8Array(2), ts1 = 0, ts2 = 0; for (var ti = 0; ti < 3; ti++) { ta1[ti] = ti * 0.5; ta2[ti] = ti * 3; ta3[ti] = ti + 254; ts1 += ta1[ti]; ts2 = (ts2 + ta2[ti] + ta3[ti]) | 0; } console.log(ts1, ts2, ta1.join(), ta2.join(), ta3.join());
var tb1 = [1, 2], tsum = 0; for (var tj = 0; tj < 3; tj++) { tsum += tb1[tj]; tb1[tj] = tsum; } console.log(tsum, tb1.join());
var tc1 = new Float64Array(1), tcs = 0; for (var tk = 0; tk < 2; tk++) { tcs = tcs + tc1[tk]; } console.log(tcs, tk); var tc2 = new Int32Array(1), tct = 5; for (var tl = 0; tl < 2; tl++) { tct = tc2[tl] | 0; } console.log(tct);
var tbig = new BigInt64Array(1), tbs = 0; try { for (var tm = 0; tm < 1; tm++) { tbs = tbs + tbig[tm] * 1; } } catch (e) { console.log(e.name); }
function fzw() { var z = Object.freeze([1, 2]); var i = 0; z[i] = 9; i = 5; var w = new Int8Array(1); w[i] = 3; i = 0; w[i] = 300; return [z[0], w[0], w[5]]; } console.log(fzw());
// push and pop as they are, and when they are not; arguments only read, and otherwise.
var ap = []; console.log(ap.push(1), ap.push(2), ap.pop(), ap.length, [].pop(), [,].pop(), Object.freeze([1]).length); for (var api = 0; api < 100; api++) { ap.push(api); } console.log(ap.length, ap[100]);
try { Object.freeze([1]).push(2); } catch (e) { console.log(e.name); } try { Object.freeze([1]).pop(); } catch (e) { console.log(e.name); }
var fake = { length: 1, 0: "a", push: Array.prototype.push, pop: Array.prototype.pop }; console.log(fake.push("b"), fake.length, fake.pop(), fake.length); var own = [1]; own.push = function (v) { return "mine" + v; }; console.log(own.push(2), own.length); class Sub extends Array { push(v) { return super.push(v * 2); } } var sb = new Sub(); sb.push(2); console.log(sb[0], sb.length); var saved = Array.prototype.push; Array.prototype.push = function () { return "patched"; }; console.log([].push(1)); Array.prototype.push = saved; var hl = [1, , 3]; hl.pop(); console.log(hl.pop(), hl.length); console.log([1, 2].push(), [1, 2].push(3, 4));
function a1() { return arguments.length; } function a2() { return arguments[1]; } function a3(x) { x = 9; return arguments[0]; } function a4() { return arguments; } function a5() { arguments[0] = 7; return arguments[0]; } function a6() { return Array.prototype.slice.call(arguments).length; } function a7() { var s = 0; for (var i = 0; i < arguments.length; i++) { s += arguments[i]; } return s; } function a8() { return arguments["length"] + typeof arguments[9]; } function a9() { return (() => arguments[0])(); } function a10() { return arguments[-1]; } function a11() { return arguments[5]; }
console.log(a1(), a1(1, 2, 3, 4, 5, 6), a2(1, 2), a2(1), a4(1).length, a5(1), a6(1, 2), a7(1, 2, 3, 4, 5, 6), a8(), a9(3), a10(1), a11(1, 2, 3, 4, 5, 6), Object.prototype.toString.call(a4()));
// Regular expressions, greedy and giving back.
console.log("aaab".match(/a*ab/)[0], "aaa".match(/a*a/)[0], "xyz".match(/a*/)[0].length, "éééa".match(/é*a/)[0], "éé".match(/é*é/)[0], "😀😀x".match(/[😀]*x/u)[0], "😀😀".match(/.*😀/)[0].length, "ab\ncd".match(/.*/)[0], "ab\ncd".match(/[^]*/)[0].length, "ab\ncd".match(/.*/s)[0].length, "aXbXc".match(/.*X/)[0], "aXbXc".match(/.*?X/)[0], "abc".match(/[a-c]*c/)[0], "123abc".match(/\d+[a-z]+/)[0], "foo bar".match(/\w+$/)[0], "foo".match(/^\w*/)[0], "AAA".match(/a*/i)[0], "AAb".match(/[a]*b/i)[0], "abcabc".replace(/b*c/g, "-"), "a1b22c333".match(/\d+/g).join(), "aaa".match(/(a*)(a*)/).slice(1).join("|"), "aab".match(/(a*)b\1/) === null, "xaxb".match(/(?:x[a-z])*/)[0], /a*/.exec("").index, "abc".split(/b*/).join("|"), "".match(/\d*/)[0].length, "zzz".search(/a|z/), "zzz".search(/q/), "Zz".match(/z+/i)[0], /^$/.test(""), /\bfoo\b/.test("a foo b"), /(?=a)a*/.exec("aa")[0], /(?<=x)a*/.exec("xaa")[0], "a,b; c".split(/[,;]\s*/).join("|"), "éa".match(/[^a]*/)[0], "日本語a".match(/\W*/)[0].length);
var reg = /a*b/g; console.log(reg.exec("aab").index, reg.lastIndex, reg.exec("aab"), reg.lastIndex); var stk = /a*/y; stk.lastIndex = 1; console.log(stk.exec("baa")[0]); console.log("x".repeat(3).replace(/x*/g, "y"), "abc".replace(/z*/g, "-"));
// Generators in a for-of, with everything that can happen to one, and spread.
function* gn1() { yield 1; yield 2; return 3; } var gs = []; for (var gv of gn1()) gs.push(gv); console.log(gs.join()); function* gn2() { try { yield 1; yield 2; } finally { gs.push("closed"); } } for (var gv of gn2()) { break; } console.log(gs.join()); function* gn3() { yield 1; throw new Error("in"); } try { for (var gv of gn3()) { } } catch (e) { console.log(e.message); } function* gn4() { for (var x of gn1()) { yield x * 2; } yield* gn1(); } console.log([...gn4()].join()); var gni = gn1(); gni.next(); for (var gv of gni) { console.log(gv); } console.log(gni.next().done, JSON.stringify(gni.next())); var gw = gn1(); gw.next = function () { return { done: true }; }; for (var gv of gw) { console.log("no"); } function* gn5() { var r = yield 1; yield r; } var gn5i = gn5(); gn5i.next(); console.log(gn5i.next(7).value, [...[1, , 3]].length, Math.max(...[1, 2, 3]), [...[], ...[1], ..."ab"].join(), ((a, ...b) => b.length)(...[1, 2, 3]));
// Objects written out, the same one many times; a call with one spread of anything.
function lits(i) { return { a: i, b: "s" + i, c: function () { return 1; }, d: [i], e: { f: i } }; } var l1 = lits(1), l2 = lits(2); console.log(JSON.stringify(l1), JSON.stringify(l2), l1.c.name, Object.keys(l2).join(), l2.e.f); l2.z = 1; delete l1.a; console.log(JSON.stringify(lits(3)), Object.keys(l1).join(), Object.keys(l2).join());
function lit2(k) { var o = { x: k, y: k, x2: k, y2: k, x3: k, y3: k }; o.more = 1; return o; } console.log(JSON.stringify(lit2(1)), JSON.stringify(lit2(2))); var dupl = { a: 1, a: 2 }; console.log(dupl.a, Object.keys({ 1: 1, b: 2 }).join(), { "x-y": 1 }["x-y"], ({ __proto__: null }).toString, ({ get: 1, set: 2 }).set, { async: 1 }.async);
Object.defineProperty(Object.prototype, "setme", { set(v) { console.log("setter", v); }, configurable: true }); for (var lp = 0; lp < 2; lp++) { var lso = { setme: lp }; console.log(Object.keys(lso).length); } delete Object.prototype.setme;
function sp1() { return arguments.length; } var spa = [1, 2, 3, 4, 5, 6]; console.log(sp1(...spa), sp1(...[]), sp1(..."abc"), sp1(...new Set([1, 2])), sp1(0, ...spa), sp1(...spa, 7), [].concat(...[[1], [2]]).length, Math.min(...spa)); try { sp1(...5); } catch (e) { console.log(e.name); } spa.mx = function (...a) { return a.length; }; console.log(spa.mx(...spa));
// A global remembered in a loop at the top of a script, and every way it can change behind that.
var tg1 = 0, tg2 = 0, tgs = []; function tgw() { tg1 = tg1 + 10; } for (var tgi = 0; tgi < 3; tgi++) { tg1 = tg1 + 1; tgw(); tgs.push(tg1); globalThis.tg1 = tg1 + 100; tgs.push(tg1); globalThis["tg1"] = tg1 + 1000; tgs.push(tg1); } console.log(tgs.join());
function* tgg() { tg2 = 5; yield 1; tg2 = 6; yield 2; } var tgr = []; for (var tgv of tgg()) { tgr.push(tg2); tg2 = tg2 * 2; tgr.push(tg2); } console.log(tgr.join());
var tgt = 0, tgl = []; for (var tgi = 0; tgi < 3; tgi++) { try { tgt = tgi + 1; if (tgi == 1) { tgt = 50; throw 1; } tgt = tgt + 1; } catch (e) { tgl.push("c" + tgt); tgt = tgt + 1; } finally { tgl.push("f" + tgt); tgt = tgt + 2; } tgl.push(tgt); } console.log(tgl.join());
var tgf = 0, tgfl = []; for (var tgi = 0; tgi < 2; tgi++) { try { try { tgf = 7; throw 2; } finally { tgfl.push(tgf); tgf = 8; } } catch (e) { tgfl.push(tgf); } } console.log(tgfl.join());
Object.defineProperty(globalThis, "tga", { get() { return tgac++; }, set(v) { tgac = v * 2; }, configurable: true }); var tgac = 1, tgal = []; for (var tgi = 0; tgi < 3; tgi++) { tgal.push(tga); tga = tgi; tgal.push(tga); } delete globalThis.tga; console.log(tgal.join());
var tgro = []; Object.defineProperty(globalThis, "tgc", { value: 3, writable: false, configurable: true }); for (var tgi = 0; tgi < 2; tgi++) { tgc = 9; tgro.push(tgc); undefined = 4; NaN = 1; tgro.push(undefined, NaN); } console.log(tgro.join());
tgd = 1; var tgdl = []; for (var tgi = 0; tgi < 2; tgi++) { tgdl.push(typeof tgd); if (tgi == 0) { tgdl.push(delete globalThis.tgd); } try { tgdl.push(tgd); } catch (e) { tgdl.push(e.name); } } console.log(tgdl.join());
var tge = 1, tgel = []; for (var tgi = 0; tgi < 3; tgi++) { tge = tge + 1; eval("tge = tge * 10"); tgel.push(tge); (0, eval)("tge = tge + 1"); tgel.push(tge); } console.log(tgel.join());
var tgo = { get q() { tgh = 40; return 1; }, set q(v) { tgh = v; }, valueOf() { tgh = 41; return 2; } }, tgh = 0, tghl = []; for (var tgi = 0; tgi < 2; tgi++) { tgh = 1; tgo.q; tghl.push(tgh); tgh = 2; tgo.q = 42; tghl.push(tgh); tgh = 3; +tgo; tghl.push(tgh); tgh = 4; [1, 2].map(function () { tgh = 43; }); tghl.push(tgh); tgh = 5; new (function () { tgh = 44; })(); tghl.push(tgh); } console.log(tghl.join());
var tgy = 1, tgyl = []; for (var tgi = 0; tgi < 3; tgi++) { var [tgy, tgz = tgy] = [tgi * 2]; tgyl.push(tgy, tgz); ({ tgy } = { tgy: tgi + 7 }); tgyl.push(tgy); for (tgy of [100, 200]) { tgyl.push(tgy); } for (tgy in { k: 1 }) { tgyl.push(tgy); } tgy++; tgyl.push(tgy); tgy += "x"; tgyl.push(tgy); } console.log(tgyl.join());
var tgn = 0, tgnl = []; for (var tgi = 0; tgi < 2; tgi++) { for (tgn = 0; tgn < 1000; tgn++) { } tgnl.push(tgn); tgn = tgn + 1; tgnl.push(tgn); } console.log(tgnl.join());
var tgx = 0, tgxl = []; for (var tgi = 0; tgi < 2; tgi++) { tgxl.push(tgx + (tgx = tgi + 3) + tgx); tgxl.push((tgx++) + tgx); } console.log(tgxl.join());
// Room for what a constructor made before, and what it has not made yet.
function Hn(n) { for (var i = 0; i < n; i++) { this["k" + i] = i; } } var hns = []; for (var i of [1, 3, 8, 40, 2, 40, 0]) { var ho = new Hn(i); ho.extra = i; hns.push(Object.keys(ho).length, ho.extra, ho["k" + (i - 1)]); } console.log(hns.join());
class Ha { constructor() { this.a = 1; } } class Hb extends Ha { constructor() { super(); this.b = 2; this.c = 3; this.d = 4; this.e = 5; this.f = 6; this.g = 7; this.h = 8; } } var hbs = []; for (var i = 0; i < 3; i++) { hbs.push(JSON.stringify(new Hb()), JSON.stringify(new Ha())); } console.log(hbs.join());
function Hr() { this.a = 1; return { other: 2 }; } console.log(JSON.stringify(new Hr()), JSON.stringify(new Hr())); Hr.prototype = { m: 1 }; function Hq() { this.z = 1; } Hq.prototype = { m: 5 }; var hq1 = new Hq(); Hq.prototype = { m: 6 }; var hq2 = new Hq(); console.log(hq1.m, hq2.m, hq1.z, hq2.z);
class Hs extends Object { constructor() { super(); this.q = 1; } get w() { return super.toString === Object.prototype.toString; } } console.log(new Hs().w, new Hs().q); class Hp extends Array { constructor() { super(); this.tag = 1; } sum() { return super.push(1, 2); } } var hp = new Hp(); console.log(hp.sum(), hp.length, hp.tag, hp instanceof Hp);
// Lists that hold their elements inside, shifted to nothing and growing again.
var ss1 = [1, 2, 3, 4]; ss1.shift(); ss1.shift(); ss1.shift(); ss1.shift(); ss1.push(9); ss1.push(8); console.log(ss1.join(), ss1.length); var ss2 = []; for (var i = 0; i < 40; i++) { ss2.push(i); ss2.shift(); } ss2.push(1); console.log(ss2.join()); var ss3 = [1]; ss3.shift(); ss3[3] = 1; console.log(ss3.length, ss3[3]); var ss4 = [5, 6, 7]; ss4.length = 0; ss4.push(1, 2, 3, 4, 5, 6, 7, 8, 9, 10); console.log(ss4.join());
function rs(a, ...b) { return b; } console.log(rs().length, rs(1).length, rs(1, 2).join(), rs(1, 2, 3, 4, 5, 6, 7, 8).join(), rs(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).join()); var rsk = rs(1, 2, 3); rsk.push(4, 5, 6, 7, 8, 9, 10); console.log(rsk.join());
// Text: lengths known without looking, numbers written out.
var n2s = [0, 7, 10, 99, 100, -1, -10, 2147483647, -2147483648, 2147483648, 4294967296, 1e15].map(function (x) { return "" + x; }); console.log(n2s.join(), (2147483647 | 0) + "", (-2147483648 | 0) + ""); var ulg = "aé😀b".repeat(3); console.log(ulg.length, (ulg + "x").length, ("x" + ulg).length, (ulg + ulg).length, ("12345678é" + "12345678😀").length, "12345678".length, "1234567890123456é".length); var uhi = "😀".charAt(0), ulo = "😀".charAt(1); console.log((uhi + ulo).length, (uhi + ulo) === "😀", ("a" + uhi + ulo + "b").length); var ubd = ""; for (var i = 0; i < 400; i++) { ubd += i % 3 == 0 ? "é" : "a"; } console.log(ubd.length, (ubd + "😀").length, (1 + "a").length, ("a" + 1).length, ("é" + -5).length, (5 + "é").length);
// Calls leave a remembered global alone unless something in them wrote it, by any of the ways there are.
tq = 0; var tql = []; function tqn() { return 1; } function tqs() { tq = tq + 2; } function* tqg() { tq = 50; yield 1; } class Tqc { constructor() { tq = 60; } get g() { tq = 70; return 0; } static s() { tq = 80; } } function Tloop() { for (var i = 0; i < 2; i++) { tq = tq + 3; } } var tqa = (x) => { tq = x; };
for (var tqi = 0; tqi < 2; tqi++) { tq = 1; tqn(); tql.push(tq); tqs(); tql.push(tq); Object.assign(globalThis, { tq: 11 }); tql.push(tq); Reflect.set(globalThis, "tq", 12); tql.push(tq); Object.defineProperty(globalThis, "tq", { value: 13, writable: true, enumerable: true, configurable: true }); tql.push(tq); new Function("tq = 14")(); tql.push(tq); (0, eval)("var tq = 15"); tql.push(tq); tqg().next(); tql.push(tq); new Tqc(); tql.push(tq); new Tqc().g; tql.push(tq); Tqc.s(); tql.push(tq); Tloop(); tql.push(tq); tqa(90); tql.push(tq); tqa.call(null, 91); tql.push(tq); tqa.apply(null, [92]); tql.push(tq); tqa.bind(null, 93)(); tql.push(tq); [94].forEach(tqa); tql.push(tq); [1].map(() => tqa(95)); tql.push(tq); tqa(...[96]); tql.push(tq); globalThis.tq = 97; tql.push(tq); this.tq = 98; tql.push(tq); var tqw = globalThis; tqw.tq++; tql.push(tq); tqw["tq"] += 1; tql.push(tq); tql.push(delete tqw.nothing); ({ tq: tqw.tq } = { tq: 101 }); tql.push(tq); try { (function () { tq = 102; throw 0; })(); } catch (e) { tql.push(tq); } } console.log(tql.join());
var { length: pl1 } = [1, 2], { length: pl2 } = "abc", { 0: pz, 1: po } = [7, 8], { toFixed: ptf } = 1, { __proto__: ppr } = []; console.log(pl1, pl2, pz, po, typeof ptf, ppr === Array.prototype); var pg = { get a() { return 5; } }, { a: pga, b: pgb = 6, ...prest } = pg; console.log(pga, pgb, JSON.stringify(prest)); try { var { q1 } = null; } catch (e) { console.log(e.name); } function pfn({ a, b: { c } }, [d, e] = [1, 2]) { return a + c + d + e; } console.log(pfn({ a: 1, b: { c: 2 } }), pfn({ a: 1, b: { c: 2 } }, [3, 4])); for (var { pk } of [{ pk: 1 }, { pk: 2 }, new (class { get pk() { return 3; } })()]) { console.log(pk); }
console.log([1, , 3].map(x => x * 2).length, 1 in [1, , 3].map(x => x), [1, 2, 3, 4, 5, 6].filter(x => x > 1).join(), [1, 2, 3].map(function () { return this.k; }, { k: 4 }).join(), [].map(x => x).length, [].filter(x => x).length);
// A getter that turns itself into a value leaves no shape behind that says otherwise.
function selfG() { var o = {}; Object.defineProperty(o, "st", { get: function () { Object.defineProperty(this, "st", { value: "val", writable: true, configurable: true }); return "val"; }, configurable: true }); return o; }
function readSt(o) { return o.st; } var sg1 = selfG(), sg2 = selfG(); console.log(readSt(sg1), readSt(sg1), typeof readSt(sg2), readSt(sg2));
function PS() {} PS.prototype = "not an object"; var ps = new PS(); console.log(Object.getPrototypeOf(ps) === Object.prototype, typeof ps.toString);
// What a script can tell about the engine from its errors and its prototypes.
(function(){
  var msg=function(c){try{return "ok "+eval(c)}catch(e){return e.name+": "+e.message}};
  console.log(msg("x='"));console.log(msg("("));console.log(msg("}"));console.log(msg("a b"));console.log(msg("return"));console.log(msg("break"));console.log(msg("/"));
  console.log(msg("(1).toString(99)"));console.log(msg("1 in 1"));console.log(msg("'x'.repeat(-1)"));
  var ts=Object.prototype.toString;console.log(ts.call(String.prototype),ts.call(Number.prototype),ts.call(Boolean.prototype),ts.call(Array.prototype),Array.isArray(Array.prototype),String.prototype.length);
  console.log(/'/.test("'"),(/"/).source);
})();
// A proxy up the prototype chain answers reads, writes and 'in', with the first object as receiver.
(function(){
  var out=[],real={};Object.defineProperty(real,"acc",{set(v){out.push("setter "+(this===real))},get(){return 9},configurable:true});
  var px=new Proxy(real,{get(k,b,r){out.push("get "+String(b)+" "+(r===o));return k[b]},set(k,b,w,r){out.push("set "+b+" "+(r===o));k[b]=w;return true},has(k,b){out.push("has "+String(b));return b in k}});
  var o=Object.create(px);
  o.x=1;o.acc=2;out.push(Object.getOwnPropertyNames(o).length+" "+real.x);
  out.push(o.y+" "+o.acc+" "+("zz" in o));
  class C{constructor(){this.f=5}}function B(){}B.prototype=px;Reflect.construct(C,[],B);out.push(real.f);
  console.log(out.join("|"));
})();
