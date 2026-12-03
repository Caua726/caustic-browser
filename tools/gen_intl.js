// tools/gen_intl.js: writes src/motor/api_intldata.js, what the page's Intl knows about each language,
// asked of Node's ICU the way a page would ask. Run it with `node tools/gen_intl.js`.
const LOCALES=["en","en-GB","en-AU","en-CA","en-IN","pt","pt-PT","es","es-MX","es-419","es-AR","de","fr","fr-CA","it","nl","ru","uk","pl","cs","sk","tr","sv","nb","da","fi","el","ro","hu","bg","hr","sr","ca","ja","ko","zh","zh-TW","vi","th","id","ms","hi","bn","ar","ar-SA","he","fa"];
const D=Date.UTC(2024,0,5,3,6,9), UTC="UTC";
const months=Array.from({length:12},(_,i)=>Date.UTC(2024,i,15,12));
const days=Array.from({length:7},(_,i)=>Date.UTC(2024,0,7+i,12));
const f=(l,o)=>new Intl.DateTimeFormat(l,Object.assign({timeZone:UTC,calendar:"gregory",numberingSystem:"latn"},o));
const part=(l,o,t,when)=>f(l,o).formatToParts(when).filter(p=>p.type===t).map(p=>p.value).join("");
const AZ="ABCDEFGHIJKLMNOPQRSTUVWXYZ",az=AZ.toLowerCase();
const pairs=c=>{const o=[];for(const a of c)for(const b of c)o.push(a+b);return o};
const REGIONS=pairs(AZ).filter(c=>{const v=new Intl.DisplayNames("en",{type:"region",fallback:"none"}).of(c);return v&&v!==c});
const LANGS=pairs(az).filter(c=>{const v=new Intl.DisplayNames("en",{type:"language",fallback:"none"}).of(c);return v&&v!==c}).concat(["en-US","en-GB","en-AU","en-CA","pt-BR","pt-PT","es-ES","es-MX","es-419","fr-CA","fr-CH","de-AT","de-CH","zh-Hans","zh-Hant","fil","haw","yue"]);
const CURS=["USD","EUR","BRL","JPY","GBP","CNY","INR","RUB","KRW","MXN","ARS","CLP","COP","PEN","UYU","CAD","AUD","NZD","CHF","SEK","NOK","DKK","PLN","CZK","HUF","TRY","ZAR","ILS","SAR","AED","EGP","THB","VND","IDR","MYR","PHP","SGD","HKD","TWD","UAH","RON","BGN","NGN","KES","PKR","BDT","BTC"];
const SCRIPTS=["Latn","Cyrl","Arab","Hans","Hant","Grek","Hebr","Deva","Jpan","Kore","Thai","Hira","Kana","Hang"];
function table(l){
  const r={};
  const N=new Intl.NumberFormat(l,{numberingSystem:"latn"});
  const np=N.formatToParts(1234567.5);
  r.d=np.find(p=>p.type==="decimal").value;
  const g=np.find(p=>p.type==="group");r.g=g?g.value:"";
  const ints=np.filter(p=>p.type==="integer").map(p=>p.value);
  if(ints.length>2&&ints[1].length!==3)r.gp=ints[1].length;
  if(new Intl.NumberFormat(l,{numberingSystem:"latn"}).format(1234).match(/^\d{4}/))r.mg=2;
  {const ps=new Intl.NumberFormat(l,{numberingSystem:"latn"}).formatToParts(-1);r.mi=ps.slice(0,ps.findIndex(p=>p.type==="integer")).map(p=>p.value).join("")}
  const pc=new Intl.NumberFormat(l,{style:"percent",numberingSystem:"latn"}).formatToParts(.5);
  r.ps=pc.find(p=>p.type==="percentSign").value;
  const pi=pc.findIndex(p=>p.type==="percentSign"),ii=pc.findIndex(p=>p.type==="integer");
  r.pb=pi<ii?1:0;const pl=pc.find(p=>p.type==="literal");r.pl=pl?pl.value:"";
  const cc=new Intl.NumberFormat(l,{style:"currency",currency:"USD",numberingSystem:"latn"}).formatToParts(1.5);
  const ci=cc.findIndex(p=>p.type==="currency"),ci2=cc.findIndex(p=>p.type==="integer");
  r.cb=ci<ci2?1:0;const cl=cc.find(p=>p.type==="literal");r.cl=cl?cl.value:"";
  // A price, as what comes in what order: text, %c the currency, %n the number, %s the minus sign.
  const ctpl=v=>{let o="",inN=false;for(const p of new Intl.NumberFormat(l,{style:"currency",currency:"USD",numberingSystem:"latn"}).formatToParts(v)){if(p.type==="currency"){o+="\u0001"}else if(p.type==="minusSign"){o+="\u0003"}else if(p.type==="literal"){o+=p.value}else if(!inN){o+="\u0002";inN=true}}return o};
  r.cT=[ctpl(1234.5),ctpl(-1234.5)];
  r.cM=new Intl.NumberFormat(l,{style:"currency",currency:"USD",numberingSystem:"latn"}).formatToParts(-1).find(p=>p.type==="minusSign").value;
  r.cs={};
  for(const c of ["USD","EUR","GBP","JPY","BRL","CNY","INR","KRW","MXN","CAD","AUD","RUB","CHF"])
    r.cs[c]=new Intl.NumberFormat(l,{style:"currency",currency:c,numberingSystem:"latn"}).formatToParts(1).find(p=>p.type==="currency").value;
  // Compact: for each power of ten, what is divided by and what is written.
  r.ct={};
  for(const disp of ["short","long"]){
    const t=[];
    for(let k=3;k<=14;k++){
      const ps=new Intl.NumberFormat(l,{notation:"compact",compactDisplay:disp,numberingSystem:"latn",useGrouping:false,maximumFractionDigits:0}).formatToParts(10**k);
      const c=ps.find(p=>p.type==="compact");
      if(!c)continue;
      const lit=ps.find(p=>p.type==="literal");
      const v=Number(ps.filter(p=>p.type==="integer").map(p=>p.value).join(""));
      const before=ps.findIndex(p=>p.type==="compact")<ps.findIndex(p=>p.type==="integer");
      const div=Math.round(Math.log10(10**k/v));
      const p7=new Intl.NumberFormat(l,{notation:"compact",compactDisplay:disp,numberingSystem:"latn",useGrouping:false,maximumFractionDigits:0}).formatToParts(7*10**div).find(p=>p.type==="compact");
      t.push([k,div,c.value,lit?lit.value:"",before?1:0,p7?p7.value:c.value]);
    }
    r.ct[disp[0]]=t;
  }
  r.m=months.map(t=>part(l,{month:"long",day:"numeric"},"month",t));
  r.ml=months.map(t=>part(l,{month:"long"},"month",t));
  r.my=months.map(t=>part(l,{month:"long",year:"numeric"},"month",t));
  r.s=months.map(t=>part(l,{month:"short",day:"numeric"},"month",t));
  r.sl=months.map(t=>part(l,{month:"short"},"month",t));
  r.n=months.map(t=>part(l,{month:"narrow"},"month",t));
  r.w=days.map(t=>part(l,{weekday:"long"},"weekday",t));
  r.ws=days.map(t=>part(l,{weekday:"short"},"weekday",t));
  r.w2=days.map(t=>part(l,{weekday:"long",year:"numeric",month:"long",day:"numeric"},"weekday",t));
  r.ws2=days.map(t=>part(l,{weekday:"short",month:"short",day:"numeric"},"weekday",t));
  r.wn=days.map(t=>part(l,{weekday:"narrow"},"weekday",t));
  r.ap=[part(l,{hour:"numeric",hour12:true},"dayPeriod",Date.UTC(2024,0,5,9)),part(l,{hour:"numeric",hour12:true},"dayPeriod",Date.UTC(2024,0,5,15))];
  const rop=new Intl.DateTimeFormat(l).resolvedOptions();
  if(rop.calendar==="buddhist")r.yo=543;
  const hcd=new Intl.DateTimeFormat(l,{hour:"numeric"}).resolvedOptions();
  r.h12=(hcd.hourCycle==="h12"||hcd.hourCycle==="h11")?1:0;
  const tok=(ps,o)=>ps.map(p=>{
    const v=p.value;
    switch(p.type){
      case "literal":return "'"+v.replace(/'/g,"''")+"'";
      case "era":return "G";
      case "year":return v.length<=2?"yy":"y";
      case "month":
        if(/^\d+$/.test(v))return v.length>1?"MM":"M";
        if(o.month==="short")return v===r.s[0]?"S":"T";
        if(v===r.m[0])return "L";
        return v===r.ml[0]?"Q":"R";
      case "day":return v.length>1?"dd":"d";
      case "weekday":
        if(o.weekday==="short")return v===r.ws[5]?"e":"f";
        return v===r.w[5]?"E":"F";
      case "hour":return v.length>1?(o.__h12?"hh":"HH"):(o.__h12?"h":"H");
      case "minute":return v.length>1?"mm":"n";
      case "second":return v.length>1?"ss":"c";
      case "dayPeriod":return "a";
      case "timeZoneName":return "z";
      case "era":return "G";
      default:return "'"+v+"'";
    }
  }).join("");
  // Dates: every mix of the fields a page may ask for.
  r.p={};
  for(const w of ["","e","E"])for(const y of ["","y"])for(const M of ["","M","S","L"])for(const d of ["","d"]){
    const key=w+y+M+d;
    if(!key)continue;
    const o={};
    if(w)o.weekday=w==="e"?"short":"long";
    if(y)o.year="numeric";
    if(M)o.month=M==="M"?"numeric":M==="S"?"short":"long";
    if(d)o.day="numeric";
    r.p[key]=tok(f(l,o).formatToParts(D),o);
  }
  const time=(h12,o)=>{const q=Object.assign({hour12:!!h12,__h12:h12},o);const pass=Object.assign({},q);delete pass.__h12;return tok(f(l,pass).formatToParts(D),q)};
  r.t={};
  for(const h of [0,1]){
    r.t[h]={hm2:time(h,{hour:"numeric",minute:"2-digit"}),h:time(h,{hour:"numeric"}),hm:time(h,{hour:"numeric",minute:"numeric"}),hms:time(h,{hour:"numeric",minute:"numeric",second:"numeric"})};
  }
  r.t2={ms:tok(f(l,{minute:"numeric",second:"numeric"}).formatToParts(D),{}).replace(/\bn\b/,"mm")};
  // What goes between a date and a time.
  // Without what the date ends with by itself, which the pattern for the date already has.
  const tail=ps=>{const e=ps[ps.length-1];return e.type==="literal"?e.value:""};
  const cut=(g,t)=>t&&g.startsWith(t)?g.slice(t.length):g;
  // Where the time comes first, as in Vietnamese: \u0001, what opens it, \u0001, what closes it.
  const isD=p=>p.type==="year"||p.type==="month"||p.type==="day"||p.type==="weekday";
  const first=(ps,i)=>{const d=ps.findIndex(isD);if(i>d)return null;const lit=ps[d-1];return "\u0001"+(i>0&&ps[i-1].type==="literal"?ps[i-1].value:"")+"\u0001"+(lit&&lit.type==="literal"?lit.value:"")};
  const glue=o=>{const ps=f(l,Object.assign({hour:"numeric",minute:"numeric",hourCycle:"h23"},o)).formatToParts(D);const i=ps.findIndex(p=>p.type==="hour");const fi=first(ps,i);if(fi)return fi;return i>0&&ps[i-1].type==="literal"?cut(ps[i-1].value,tail(f(l,o).formatToParts(D))):""};
  r.gn=glue({year:"numeric",month:"numeric",day:"numeric"});
  r.gs=glue({year:"numeric",month:"short",day:"numeric"});
  r.gl=glue({year:"numeric",month:"long",day:"numeric"});
  const sg=s=>{const ps=f(l,{dateStyle:s,timeStyle:"short"}).formatToParts(D);const i=ps.findIndex(p=>p.type==="hour"||p.type==="dayPeriod");const fi=first(ps,i);if(fi)return fi;return i>0&&ps[i-1].type==="literal"?cut(ps[i-1].value,tail(f(l,{dateStyle:s}).formatToParts(D))):""};
  r.sg={};r.ds={};r.ts={};
  // A calendar of its own by default: its era, its patterns for the styles.
  const era=q=>new Intl.DateTimeFormat(l,Object.assign({timeZone:UTC,numberingSystem:"latn",era:"short",year:"numeric"},q)).formatToParts(D).find(p=>p.type==="era").value;
  if(r.yo){r.er=[era({calendar:"gregory"}),era({})];r.dd={};for(const s of ["full","long","medium","short"])r.dd[s[0]]=tok(new Intl.DateTimeFormat(l,{timeZone:UTC,numberingSystem:"latn",dateStyle:s}).formatToParts(D),{month:s==="medium"?"short":"long"})}
  // A day cut in more than morning and afternoon.
  {const q=[];for(let h=0;h<24;h++){const dpp=f(l,{timeStyle:"short"}).formatToParts(Date.UTC(2024,0,15,h)).find(p=>p.type==="dayPeriod");q.push(dpp?dpp.value:"")}if(new Set(q).size>2)r.dp=q}
  for(const s of ["full","long","medium","short"]){
    r.sg[s[0]]=sg(s);
    const ms=s==="medium"||s==="short"?"short":"long";
    r.ds[s[0]]=tok(f(l,{dateStyle:s}).formatToParts(D),{month:s==="medium"?"short":"long"});
    for(const h of [0,1]){
      const q={timeStyle:s,hour12:!!h};
      r.ts[s[0]+h]=tok(f(l,q).formatToParts(D),{__h12:h});
    }
  }
  // A zone with no name here: how an offset is written, and what UTC is called.
  r.zo=part(l,{timeZone:"Etc/GMT+3",timeZoneName:"short"},"timeZoneName",D);
  r.zn={};
  for(const z of ["America/Sao_Paulo","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Mexico_City","America/Argentina/Buenos_Aires","Europe/London","Europe/Lisbon","Europe/Paris","Europe/Berlin","Europe/Moscow","Asia/Tokyo","Asia/Shanghai","Asia/Kolkata","Australia/Sydney"]){
    const w=Date.UTC(2024,0,15,12),u=Date.UTC(2024,6,15,12);
    const q=(t,n)=>part(l,{timeZone:z,timeZoneName:n},"timeZoneName",t);
    r.zn[z]=[q(w,"short"),q(u,"short"),q(w,"long"),q(u,"long")];
  }
  r.zu=part(l,{timeZoneName:"short"},"timeZoneName",D);
  r.zl=part(l,{timeZone:"Etc/GMT+3",timeZoneName:"long"},"timeZoneName",D);
  r.zul=part(l,{timeZoneName:"long"},"timeZoneName",D);
  // Lists.
  const lp=(type,a)=>new Intl.ListFormat(l,{type}).formatToParts(a).filter(p=>p.type==="literal").map(p=>p.value);
  r.li={c2:lp("conjunction",["a","b"])[0],c:lp("conjunction",["a","b","c"]),d2:lp("disjunction",["a","b"])[0],d:lp("disjunction",["a","b","c"]),u2:lp("unit",["a","b"])[0],u:lp("unit",["a","b","c"])};
  // Relative time, for the forms a plural takes here.
  const PR=new Intl.PluralRules(l);
  const reps={};
  for(let n=0;n<120;n++){const c=PR.select(n);if(!(c in reps))reps[c]=n}
  if(!("other" in reps))reps.other=1.5;
  r.rt={};
  const rtOf=style=>{
    const RT=new Intl.RelativeTimeFormat(l,{style,numeric:"always",numberingSystem:"latn"});
    const RA=new Intl.RelativeTimeFormat(l,{style,numeric:"auto",numberingSystem:"latn"});
    const T={};
    for(const u of ["second","minute","hour","day","week","month","quarter","year"]){
      const e={p:{},f:{},a:{}};
      for(const c in reps){
        const n=reps[c];
        const sub=(s)=>{const ns=new Intl.NumberFormat(l,{numberingSystem:"latn"}).format(n);return s.replace(ns,"{0}")};
        e.p[c]=sub(RT.format(-n,u));e.f[c]=sub(RT.format(n,u));
      }
      for(const v of [-1,0,1]){const s=RA.format(v,u),t=RT.format(v,u);if(s!==t)e.a[v]=s}
      T[u]=e;
    }
    return T;
  };
  r.rt=rtOf("long");
  // Short and narrow: only the units written differently from long.
  r.rs={};
  for(const st of ["short","narrow"]){const T=rtOf(st),K={};for(const u in T)if(JSON.stringify(T[u])!==JSON.stringify(r.rt[u]))K[u]=T[u];r.rs[st]=K}
  // Names of things, as this language calls them.
  const names=(type,codes)=>{const D=new Intl.DisplayNames(l,{type,fallback:"none"}),o={};for(const c of codes){let v;try{v=D.of(c)}catch(e){}if(v&&v!==c)o[c]=v}return o};
  r.dn={r:names("region",REGIONS),l:names("language",LANGS),c:names("currency",CURS),s:names("script",SCRIPTS)};
  return r;
}
const out={};
for(const l of LOCALES)out[l]=JSON.stringify(table(l));
const zones=Intl.supportedValuesOf("timeZone");
let s="// Written by tools/gen_intl.js from ICU "+process.versions.icu+". Each language is read only when asked for.\n";
s+="var __intlTab="+JSON.stringify(out)+";\n";
s+="var __intlZones="+JSON.stringify(zones.join(" "))+";\n";
require("fs").writeFileSync("src/motor/api_intldata.js",s);
console.log(LOCALES.length,"locales",s.length,"bytes");
