// What a function must still be when it is compiled only at its first call. Padded by run.sh
// past the size where a script goes into pieces.
var lines = [];
function say() { lines.push(Array.prototype.join.call(arguments, " ")); }
var counter = 0;
let shared = 10;
const fixed = "fixed";
function bump() { counter = counter + 1; return counter; /* long enough to be put off, this comment says, and more */ }
say("before", bump.name, bump.length, typeof bump, counter);
say("call", bump(), bump(), counter);
function sameTwice(a, b) { shared = shared + 1; return [a, b, arguments.length, shared, fixed].join("/") + "                                                                      "; }
var sameRef = sameTwice;
say(sameRef.name, sameRef.length, sameRef(1).trim(), sameTwice(1, 2, 3).trim());
function many(a, b, c, d, e, f, g, h) { return [a, b, c, d, e, f, g, h, arguments.length].join(",") + "                                                                             "; }
say(many(1, 2, 3, 4, 5, 6, 7, 8, 9).trim(), many.length);
say(many.apply(null, [1, 2, 3, 4, 5]).trim(), many.call(null, 1).trim());
function maker(start) {
  var n = start;
  return function counterOf(step) { n = n + (step === undefined ? 1 : step); return n; /* padding padding padding padding padding padding padding */ };
}
var ca = maker(5), cb = maker(100);
say(ca(), ca(2), cb(), ca.name, ca === cb, ca.toString === cb.toString);
function Point(x, y) { this.x = x; this.y = y; /* padding padding padding padding padding padding padding padding padding padding */ }
Point.prototype.sum = function () { return this.x + this.y; /* padding padding padding padding padding padding padding padding padding */ };
Point.origin = function () { return new Point(0, 0); /* padding padding padding padding padding padding padding padding padding padding */ };
var pp = new Point(3, 4);
say(pp.sum(), pp instanceof Point, Point.origin().sum(), pp.constructor === Point, Object.keys(Point.prototype));
class Shape {
  constructor(name) { this.name = name; /* padding padding padding padding padding padding padding padding padding padding padding */ }
  describe() { return "shape " + this.name; /* padding padding padding padding padding padding padding padding padding padding padding */ }
  static make(n) { return new this(n); /* padding padding padding padding padding padding padding padding padding padding padding padding */ }
  get upper() { return this.name.toUpperCase(); /* padding padding padding padding padding padding padding padding padding padding padding */ }
  set upper(v) { this.name = v.toLowerCase(); /* padding padding padding padding padding padding padding padding padding padding padding padding */ }
}
class Square extends Shape {
  extra = 7;
  constructor(n, side) { super(n); this.side = side; /* padding padding padding padding padding padding padding padding padding padding */ }
  describe() { return super.describe() + " side " + this.side + " extra " + this.extra; /* padding padding padding padding padding padding padding */ }
}
var sq = new Square("sq", 2);
say(sq.describe(), sq.upper, sq instanceof Shape, Square.make("m").name, Square.name, Square.length);
sq.upper = "NEW"; say(sq.name);
var obj = {
  v: 1,
  method(a) { return this.v + a; /* padding padding padding padding padding padding padding padding padding padding padding padding padding */ },
  get g() { return this.v * 2; /* padding padding padding padding padding padding padding padding padding padding padding padding padding */ },
  arrow: () => typeof this + "                                                                                                                          ",
  *gen(n) { for (var i = 0; i < n; i++) { yield i * this.v; } /* padding padding padding padding padding padding padding padding padding */ },
  async later(x) { var y = await x; return y + 1; /* padding padding padding padding padding padding padding padding padding padding padding */ },
};
say(obj.method(2), obj.g, obj.method.name, obj.arrow().trim(), Array.from(obj.gen(3)));
obj.later(41).then(function (r) { say("async", r); finish(); /* padding padding padding padding padding padding padding padding padding */ });
var fact = function self(n) { return n < 2 ? 1 : n * self(n - 1); /* padding padding padding padding padding padding padding padding padding */ };
say(fact(5), fact.name);
function defaults(a, b = a + 1, ...rest) { return [a, b, rest.length].join() + "                                                                  "; }
say(defaults(1).trim(), defaults(1, 5, 6, 7).trim(), defaults.length);
function hoisted() { return later_declared() + 1; /* padding padding padding padding padding padding padding padding padding padding padding */ }
say(hoisted());
function later_declared() { return 41; /* padding padding padding padding padding padding padding padding padding padding padding padding padding */ }
function thrower() { throw new RangeError("from a piece" + "                                                                                         ".trim()); }
try { thrower(); } catch (e) { say(e.name, e.message); }
function recursive(n) { return n === 0 ? 0 : 1 + recursive(n - 1); /* padding padding padding padding padding padding padding padding padding */ }
say(recursive(1000));
var cb2 = [3, 1, 2].sort(function (x, y) { return x - y; /* padding padding padding padding padding padding padding padding padding padding padding */ });
say(cb2, [1, 2].map(function (v) { return v * shared; /* padding padding padding padding padding padding padding padding padding padding padding */ }));
var bound = sameTwice.bind(null, "b");
say(bound("c").trim(), bound.name);
function replaced() { return "old"; /* padding padding padding padding padding padding padding padding padding padding padding padding padding padding */ }
var keep = replaced;
replaced = function () { return "new"; /* padding padding padding padding padding padding padding padding padding padding padding padding padding */ };
say(keep(), replaced());
function props() { return props.tag; /* padding padding padding padding padding padding padding padding padding padding padding padding padding padding */ }
props.tag = "set before the first call";
say(props(), props.hasOwnProperty("tag"), Object.keys(props));
new Promise(function (res) { res(1); /* padding padding padding padding padding padding padding padding padding padding padding padding padding padding */ });
setTimeout(function later() { say("timer", later.name, shared); /* padding padding padding padding padding padding padding padding padding padding */ }, 0);
var waited = 0;
function finish() {
  setTimeout(function () { lines.push("outl " + window.__outl); document.getElementById("out").textContent = lines.join("\n") + "\n"; /* padding padding padding padding padding padding */ }, 50);
}
