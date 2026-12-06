for(var __r=0;__r<3;__r++){
var a = []; var x = 12345; for (var i = 0; i < 300000; i++) { x = (x * 1103515245 + 12345) & 2147483647; a.push(x); }
var b = a.slice().sort(function (p, q) { return p - q; });
var c = a.slice(0, 100000).map(String).sort();
console.log(b[1000], c[1000]);
}
