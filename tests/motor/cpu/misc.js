for(var __r=0;__r<3;__r++){
function* gen(n) { for (var i = 0; i < n; i++) { yield i; } }
var t = 0; for (var v of gen(1000000)) { t += v; }
for (var i = 0; i < 2000000; i++) { try { t = (t + i) | 0; if (i % 100000 == 1) throw new Error("x"); } catch (e) { t++; } }
function sum() { var s = 0; for (var i = 0; i < arguments.length; i++) { s += arguments[i]; } return s; }
for (var i = 0; i < 1000000; i++) { t = (t + sum(i, 1, 2)) | 0; }
function rest(a, ...b) { return a + b.length; } var arr = [1, 2, 3, 4];
for (var i = 0; i < 1000000; i++) { t = (t + rest(...arr)) | 0; var [p, q] = arr; var { x, y } = { x: p, y: q }; t = (t + x + y) | 0; }
var obj = {}; for (var i = 0; i < 1000; i++) { obj["k" + i] = i; } for (var r = 0; r < 300; r++) { for (var k in obj) { t = (t + obj[k]) | 0; } var ks = Object.keys(obj); t = (t + ks.length) | 0; }
var q2 = []; for (var i = 0; i < 2000000; i++) { q2.push(i); if (q2.length > 100) q2.shift(); }
var st = []; for (var i = 0; i < 5000000; i++) { st.push(i); st.pop(); }
console.log(t, q2.length);
}
