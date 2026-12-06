for(var __r=0;__r<3;__r++){
var o = []; for (var i = 0; i < 20000; i++) { o.push({ id: i, name: "n" + i, tags: ["a", "b", "c"], v: { x: i * 0.5, ok: i % 2 == 0, none: null } }); }
var t = 0; for (var k = 0; k < 5; k++) { var s = JSON.stringify(o); var b = JSON.parse(s); t += s.length + b.length; }
console.log(t);
}
