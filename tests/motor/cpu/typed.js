for(var __r=0;__r<3;__r++){
var f = new Float64Array(100000), u = new Uint8Array(100000), n = new Int32Array(100000);
for (var i = 0; i < 100000; i++) { f[i] = i * 0.5; u[i] = i; n[i] = i * 3; }
var t = 0, d = 0; for (var r = 0; r < 100; r++) { for (var i = 0; i < 100000; i++) { d += f[i]; t = (t + u[i] + n[i]) | 0; n[i] = t; } }
console.log(t, d);
}
