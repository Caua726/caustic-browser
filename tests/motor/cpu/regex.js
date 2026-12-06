for(var __r=0;__r<3;__r++){
var text = ""; for (var i = 0; i < 20000; i++) { text += "user" + i + "@example" + (i % 7) + ".com, "; }
var c = 0; var m = text.match(/[a-z]+\d+@[a-z]+\d\.com/g); c += m.length;
var r = text.replace(/\d+/g, function (x) { return x.length; }); c += r.length;
var sp = text.split(/,\s*/); c += sp.length;
var re = /(\w+)@(\w+)\.com/; for (var i = 0; i < 20000; i++) { if (re.test(sp[i])) c++; }
console.log(c);
}
