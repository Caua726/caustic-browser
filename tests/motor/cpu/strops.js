for(var __r=0;__r<3;__r++){
var words = []; for (var i = 0; i < 200000; i++) { words.push("word" + (i % 1000)); }
var s = words.join(" "); var p = s.split(" "); var t = p.length;
var u = s.toUpperCase().toLowerCase(); t += u.length;
for (var i = 0; i < 300000; i++) { var w = words[i % 200000]; t += w.indexOf("d") + w.slice(1, 3).length + w.substring(2).length; if (w.startsWith("wo")) t++; if (w == "word5") t++; }
var c = ""; for (var i = 0; i < 300000; i++) { c = "" + i + ":" + (i * 2); t += c.length; }
var tpl = 0; for (var i = 0; i < 300000; i++) { tpl += `a${i}b${i + 1}c`.length; }
var rep = s.replaceAll("word", "w"); t += rep.length + tpl;
console.log(t);
}
