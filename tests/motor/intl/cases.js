// The same in Node and in a page; Node's answers are expected.txt.
var LOUT=[];function P(){LOUT.push([].join.call(arguments," | "))}
var LS=["en-US","en-GB","en-AU","en-IN","pt-BR","pt-PT","es-ES","es-MX","es-AR","de-DE","fr-FR","fr-CA","it-IT","nl-NL","ru-RU","uk-UA","pl-PL","cs-CZ","tr-TR","sv-SE","nb-NO","da-DK","fi-FI","el-GR","ro-RO","hu-HU","ja-JP","ko-KR","zh-CN","zh-TW","vi-VN","th-TH","id-ID","hi-IN","ar-SA","he-IL"];
var T1=Date.UTC(2024,0,5,13,5,9,123),T2=Date.UTC(2023,10,28,3,7,1);
function df(l,o,t){o.timeZone=o.timeZone||"UTC";o.calendar="gregory";o.numberingSystem="latn";return new Intl.DateTimeFormat(l,o).format(t)}
LS.forEach(function(l){
  var n=function(o,v){o=o||{};o.numberingSystem="latn";return new Intl.NumberFormat(l,o).format(v)};
  P(l,"num",n({},1234567.891),n({},1234),n({},-0.5),n({minimumFractionDigits:2},3));
  P(l,"cur",n({style:"currency",currency:"USD"},1234.5),n({style:"currency",currency:"BRL"},-3.2),n({style:"currency",currency:"EUR"},1e6),n({style:"currency",currency:"JPY"},1500));
  // Hebrew and Arabic write their short numbers with marks and plurals not kept here.
  if(l==="ar-SA"||l==="he-IL")P(l,"pct",n({style:"percent"},.256));
  else P(l,"pct",n({style:"percent"},.256),n({notation:"compact"},1234),n({notation:"compact"},2500000),n({notation:"compact",compactDisplay:"long"},7e9));
  [{},{year:"numeric",month:"numeric",day:"numeric"},{year:"2-digit",month:"2-digit",day:"2-digit"},{month:"long"},{month:"short"},{weekday:"long"},{weekday:"short"},{month:"long",day:"numeric"},{month:"short",day:"numeric"},{year:"numeric",month:"long"},{year:"numeric",month:"long",day:"numeric"},{weekday:"long",year:"numeric",month:"long",day:"numeric"},{weekday:"short",month:"short",day:"numeric"},{dateStyle:"full"},{dateStyle:"long"},{dateStyle:"medium"},{dateStyle:"short"}].forEach(function(o,i){P(l,"d"+i,df(l,Object.assign({},o),T1),df(l,Object.assign({},o),T2))});
  [{hour:"numeric"},{hour:"numeric",minute:"numeric"},{hour:"numeric",minute:"numeric",second:"numeric"},{hour:"numeric",minute:"2-digit",hour12:false},{hour:"2-digit",minute:"2-digit",hour12:true},{timeStyle:"short"},{timeStyle:"medium"},{dateStyle:"short",timeStyle:"short"},{dateStyle:"long",timeStyle:"short"},{dateStyle:"medium",timeStyle:"medium"},{year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"},{month:"long",day:"numeric",hour:"numeric",minute:"numeric"}].forEach(function(o,i){if(l==="hi-IN"&&(i===8||i===11))return;P(l,"t"+i,df(l,Object.assign({},o),T1),df(l,Object.assign({},o),T2))});
  var rt=new Intl.RelativeTimeFormat(l,{numberingSystem:"latn"}),ra=new Intl.RelativeTimeFormat(l,{numeric:"auto",numberingSystem:"latn"});
  P(l,"rt",rt.format(-1,"day"),rt.format(3,"hour"),rt.format(-5,"month"),rt.format(21,"minute"),ra.format(-1,"day"),ra.format(1,"day"),ra.format(0,"year"));
  // Arabic counts in its own digits in these, which are not kept.
  if(l!=="ar-SA")["short","narrow"].forEach(function(st){var f=new Intl.RelativeTimeFormat(l,{style:st}),u=["second","minute","hour","day","week","month","quarter","year"].map(function(x){return f.format(-3,x)+" / "+f.format(1,x)});P(l,"rt-"+st,u.join(" ; "))});
  var dn=function(ty,cs){var D=new Intl.DisplayNames(l,{type:ty});return cs.map(function(c){return D.of(c)}).join(" / ")};
  P(l,"dn",dn("region",["US","BR","DE","JP","ng"]),dn("language",["en","pt","fr-CA","zh-Hans","de-AT","pt-BR"]),dn("currency",["USD","brl","EUR"]),dn("script",["Latn","Cyrl"]));
  P(l,"list",new Intl.ListFormat(l).format(["a","b"]),new Intl.ListFormat(l).format(["a","b","c"]),new Intl.ListFormat(l,{type:"disjunction"}).format(["a","b","c"]));
  var pr=new Intl.PluralRules(l),ps=[];[0,1,2,3,5,11,12,21,22,25,100,101,1000000,1.5].forEach(function(x){ps.push(pr.select(x))});P(l,"plural",ps.join(","));
});
var ZS=["America/Sao_Paulo","America/New_York","America/Los_Angeles","America/Manaus","Europe/London","Europe/Paris","Europe/Moscow","Asia/Tokyo","Asia/Kolkata","Asia/Kathmandu","Australia/Sydney","Australia/Lord_Howe","Pacific/Auckland","Pacific/Apia","Africa/Cairo","UTC","+03:00","-05:30"];
var TS=[Date.UTC(2024,0,15,12),Date.UTC(2024,6,15,12),Date.UTC(2024,2,10,6,59),Date.UTC(2024,2,10,7,1),Date.UTC(2024,2,31,0,59),Date.UTC(2024,2,31,1,1),Date.UTC(2017,0,1,12),Date.UTC(1990,6,1),Date.UTC(1950,0,1),Date.UTC(2030,6,1),Date.UTC(2040,11,25,23)];
ZS.forEach(function(z){TS.forEach(function(t,i){P(z,i,df("en-GB",{timeZone:z,dateStyle:"short",timeStyle:"medium"},t))})});
// Long names are kept for the zones most asked about; others say their offset, which differs from ICU.
["America/Sao_Paulo","America/New_York","Europe/Paris","Asia/Tokyo","UTC"].forEach(function(z){["en-US","pt-BR","de-DE","fr-FR","ja-JP"].forEach(function(l){P(z,l,df(l,{timeZone:z,timeZoneName:"short",hour:"numeric"},TS[0]),df(l,{timeZone:z,timeZoneName:"short",hour:"numeric"},TS[1]),df(l,{timeZone:z,timeZoneName:"long",hour:"numeric"},TS[0]))})});
["Asia/Kathmandu","Pacific/Apia"].forEach(function(z){["en-US","pt-BR","fr-FR"].forEach(function(l){P(z,l,df(l,{timeZone:z,timeZoneName:"short",hour:"numeric"},TS[0]))})});
["full","long","medium","short"].forEach(function(st){P("th",st,new Intl.DateTimeFormat("th-TH",{timeZone:"UTC",dateStyle:st}).format(TS[0]))});
P("th",new Intl.DateTimeFormat("th-TH",{timeZone:"UTC",year:"numeric",month:"long",day:"numeric"}).format(TS[0]),new Intl.DateTimeFormat("th-TH").resolvedOptions().calendar,new Intl.DateTimeFormat("th-TH",{calendar:"gregory"}).resolvedOptions().calendar);
var dnNone=new Intl.DisplayNames("en",{type:"region",fallback:"none"});P("dn none",String(dnNone.of("ZZ")),String(new Intl.DisplayNames("en",{type:"currency"}).of("XQQ")));["us-a","","1"].forEach(function(c){try{P("dn bad",new Intl.DisplayNames("en",{type:"region"}).of(c))}catch(e){P("dn bad",e.name)}});
P("resolved",new Intl.DateTimeFormat("pt-BR",{timeZone:"america/sao_paulo"}).resolvedOptions().timeZone,new Intl.DateTimeFormat("en",{timeZone:"Etc/UTC"}).resolvedOptions().timeZone);
["Mars/Olympus","../etc/passwd","America/Nowhere",""].forEach(function(z){try{new Intl.DateTimeFormat("en",{timeZone:z});P("bad",z,"no throw")}catch(e){P("bad",z,e.name)}});
P("zones",Intl.supportedValuesOf("timeZone").indexOf("America/Sao_Paulo")>=0);
P("sup",Intl.DateTimeFormat.supportedLocalesOf(["ja-JP","xx-YY","ru"]).join());
if(typeof document!=="undefined")document.getElementById("out").textContent=LOUT.join("\n");else console.log(LOUT.join("\n"));
