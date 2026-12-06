for(var __r=0;__r<3;__r++){
var m = new Map(); for (var i = 0; i < 200000; i++) { m.set(i, i * 2); }
var t = 0; for (var i = 0; i < 200000; i++) { t = (t + m.get(i)) & 65535; }
var s = new Set(); for (var i = 0; i < 200000; i++) { s.add("k" + (i % 5000)); }
var n = new Map(); for (var i = 0; i < 100000; i++) { var k = "s" + (i % 1000); n.set(k, (n.get(k) || 0) + 1); }
m.forEach(function (v, k) { t = (t + v) & 65535; });
console.log(t, s.size, n.size);
}
