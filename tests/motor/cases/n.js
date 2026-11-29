var c=["é","é","ﬁ","Å","Å","ẛ̣","한글","한글","ñandú","São Paulo","ệ","ệ","ệ","ạ̇","ạ̇","ḍ̇","Å","Ω","K","½","①","ｶﾞ","가","각","각","𝅗𝅥","̈́","क़","יִ","侮","ཱི","á̀b","େ̀ା","가̀ᆨ","ÀÉÎõü ç","x"];
var F=["NFC","NFD","NFKC","NFKD"];
function hx(s){var r=[];for(var i=0;i<s.length;i++)r.push(s.charCodeAt(i).toString(16));return r.join(" ")}
c.forEach(function(s){console.log(hx(s),"|",F.map(function(f){return hx(s.normalize(f))}).join(" | "))});
console.log("Ação é".normalize("NFD").replace(/[̀-ͯ]/g,""));
try{"a".normalize("X")}catch(e){console.log(e.name)}
console.log("abc".normalize(),"é".normalize().length);
