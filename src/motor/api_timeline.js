// Web Animations: effects over time, written into the cascade above what a page's rules say.
(function(G){
if(typeof __shadow!=="function"||typeof Element!=="function"||typeof document!=="object")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true})};
var H=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var tag=function(C,n){Object.defineProperty(C.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var Illegal=function(){return new TypeError("Illegal constructor")};
var doc=document,now=function(){return performance.now()};
var DE=function(m,n){return new DOMException(m,n)};
// Easing.
var bez=function(x1,y1,x2,y2){
  var cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  var fx=function(t){return((ax*t+bx)*t+cx)*t},fy=function(t){return((ay*t+by)*t+cy)*t},dx=function(t){return(3*ax*t+2*bx)*t+cx};
  return function(p){
    if(p<=0)return x1>0?(y1/x1)*p:(x2>0&&y1===0&&x1===0?(y2/x2)*p:0);
    if(p>=1)return x2<1?1+((y2-1)/(x2-1))*(p-1):(y1===1&&x2===1&&x1<1?1+((y1-1)/(x1-1))*(p-1):1);
    var t=p,i,x,d;
    for(i=0;i<8;i++){x=fx(t)-p;if(Math.abs(x)<1e-7)return fy(t);d=dx(t);if(Math.abs(d)<1e-6)break;t-=x/d}
    var lo=0,hi=1;t=p;
    while(lo<hi){x=fx(t);if(Math.abs(x-p)<1e-7)break;if(p>x)lo=t;else hi=t;t=(hi-lo)/2+lo;if(hi-lo<1e-9)break}
    return fy(t)}};
var steps=function(n,pos){return function(p,before){var c=Math.floor(p*n);if(pos==="start"||pos==="jump-start"||pos==="jump-both")c+=1;if(before&&(pos==="start"||pos==="jump-start"||pos==="jump-both")&&Math.floor(p*n)===p*n)c-=1;if(p<0&&c<0)c=0;var j=pos==="jump-none"?n-1:pos==="jump-both"?n+1:n;if(p>1&&c>j)c=j;return c/j}};
var named={linear:function(p){return p},ease:bez(.25,.1,.25,1),"ease-in":bez(.42,0,1,1),"ease-out":bez(0,0,.58,1),"ease-in-out":bez(.42,0,.58,1),"step-start":steps(1,"start"),"step-end":steps(1,"end")};
var easeOf=function(s,who){
  var t=String(s).trim(),f=named[t],m;
  if(f)return{f:f,t:t};
  if((m=/^cubic-bezier\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^)]+)\)$/.exec(t))){var a=+m[1],b=+m[2],c=+m[3],d=+m[4];if(a>=0&&a<=1&&c>=0&&c<=1&&isFinite(b)&&isFinite(d))return{f:bez(a,b,c,d),t:"cubic-bezier("+a+", "+b+", "+c+", "+d+")"}}
  if((m=/^steps\(\s*(\d+)\s*(?:,\s*([a-z-]+)\s*)?\)$/.exec(t))){var n=+m[1],pos=m[2]||"end";if(n>0&&["start","end","jump-start","jump-end","jump-none","jump-both"].indexOf(pos)>=0&&!(pos==="jump-none"&&n<2))return{f:steps(n,pos),t:m[2]&&pos!=="end"?"steps("+n+", "+pos+")":"steps("+n+")"}}
  throw new TypeError("Failed to execute '"+who+"': '"+t+"' is not a valid value for easing");
};
// Values between values.
var cssName=function(k){if(k==="cssFloat")return "float";if(k==="cssOffset")return "offset";return k.replace(/[A-Z]/g,function(c){return "-"+c.toLowerCase()})};
var NUM=/[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g;
var tpl=function(s){var nums=[],parts=[],at=0,m;NUM.lastIndex=0;while((m=NUM.exec(s))){var ch=m.index?s.charCodeAt(m.index-1):0;if((ch>=65&&ch<=90)||(ch>=97&&ch<=122)||ch===35||ch===95||ch===45&&m.index>1&&/[a-z]/i.test(s[m.index-2]))continue;parts.push(s.slice(at,m.index));nums.push(+m[0]);at=m.index+m[0].length}parts.push(s.slice(at));return{p:parts,n:nums}};
var colorNames={transparent:[0,0,0,0],black:[0,0,0,1],white:[255,255,255,1],red:[255,0,0,1],green:[0,128,0,1],blue:[0,0,255,1],yellow:[255,255,0,1],orange:[255,165,0,1],purple:[128,0,128,1],gray:[128,128,128,1],grey:[128,128,128,1],pink:[255,192,203,1],lime:[0,255,0,1],aqua:[0,255,255,1],cyan:[0,255,255,1],fuchsia:[255,0,255,1],magenta:[255,0,255,1],navy:[0,0,128,1],teal:[0,128,128,1],olive:[128,128,0,1],maroon:[128,0,0,1],silver:[192,192,192,1]};
var colorOf=function(s){
  s=s.trim().toLowerCase();var m;
  if(colorNames[s])return colorNames[s];
  if((m=/^#([0-9a-f]{3,8})$/.exec(s))){var h=m[1];if(h.length===3||h.length===4)h=h.replace(/./g,"$&$&");if(h.length===6||h.length===8)return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1]}
  if((m=/^rgba?\(\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)(?:[\s,/]+([-\d.]+%?))?\s*\)$/.exec(s))){var al=m[4]===undefined?1:m[4].slice(-1)==="%"?parseFloat(m[4])/100:+m[4];return[+m[1],+m[2],+m[3],al]}
  return null};
var mixColor=function(a,b,p){
  var al=a[3]+(b[3]-a[3])*p,cl=function(v){return Math.max(0,Math.min(255,Math.round(v)))};
  if(al<=0)return "rgba(0, 0, 0, 0)";
  var c=function(i){return cl((a[i]*a[3]+(b[i]*b[3]-a[i]*a[3])*p)/al)};
  al=Math.min(1,al);
  return al>=1?"rgb("+c(0)+", "+c(1)+", "+c(2)+")":"rgba("+c(0)+", "+c(1)+", "+c(2)+", "+Math.round(al*1000)/1000+")"};
var identity=function(f){return /^scale/.test(f)?"1":/^matrix/.test(f)?"1,0,0,1,0,0":"0"};
var fnList=function(s){var o=[],re=/([a-zA-Z0-9]+)\(([^)]*)\)/g,m;while((m=re.exec(s)))o.push({f:m[1],a:m[2]});return o};
var mixTransform=function(a,b,p){
  if(a==="none"&&b==="none")return "none";
  var la=a==="none"?[]:fnList(a),lb=b==="none"?[]:fnList(b),n=Math.max(la.length,lb.length),o=[],i;
  for(i=0;i<n;i++){
    var x=la[i]||{f:lb[i].f,a:lb[i].a.split(",").map(function(v){return identity(lb[i].f)}).join(",")},y=lb[i]||{f:la[i].f,a:la[i].a.split(",").map(function(v){return identity(la[i].f)}).join(",")};
    if(x.f!==y.f)return p<.5?a:b;
    var r=mix(x.a,y.a,p,"");if(r===null)return p<.5?a:b;
    o.push(x.f+"("+r+")");
  }
  return o.join(" ")};
var mix=function(a,b,p,prop){
  if(p===0)return a;if(p===1)return b;
  if(prop==="transform")return mixTransform(a,b,p);
  if(prop==="visibility")return p>0&&p<1?(a==="visible"||b==="visible"?"visible":a):p<=0?a:b;
  if(a===b)return a;
  var ca=colorOf(a),cb=colorOf(b);
  if(ca&&cb)return mixColor(ca,cb,p);
  var x=tpl(a),y=tpl(b),i,o="";
  if(x.n.length===0||x.n.length!==y.n.length)return prop===""?null:(p<.5?a:b);
  for(i=0;i<x.p.length;i++){
    if(x.p[i]!==y.p[i]){
      // 0 and 0px are the same; other units cross by calc().
      var ua=x.p[i],ub=y.p[i];
      if(i>0&&ua===""&&x.n[i-1]===0&&/^[a-z%]/i.test(ub)&&ub.indexOf(" ")<0){x.p[i]=ub;continue}
      if(i>0&&ub===""&&y.n[i-1]===0&&/^[a-z%]/i.test(ua)&&ua.indexOf(" ")<0){y.p[i]=ua;continue}
      if(x.n.length===1&&/^(?:[a-z]+|%)$/i.test(ua)&&/^(?:[a-z]+|%)$/i.test(ub)&&x.p[0]===""&&y.p[0]==="")return "calc("+(x.n[0]*(1-p))+ua+" + "+(y.n[0]*p)+ub+")";
      return prop===""?null:(p<.5?a:b);
    }
  }
  for(i=0;i<x.n.length;i++){var v=x.n[i]+(y.n[i]-x.n[i])*p;o+=x.p[i]+Math.round(v*1e5)/1e5}
  return o+x.p[x.n.length]};
var addOn=function(base,v,prop){
  if(prop==="transform")return base==="none"?v:v==="none"?base:base+" "+v;
  var x=tpl(base),y=tpl(v);
  if(x.n.length!==y.n.length||x.n.length===0)return v;
  var o="";for(var i=0;i<x.n.length;i++)o+=x.p[i]+(x.n[i]+y.n[i]);return o+x.p[x.n.length]};
// Effects.
var numOr=function(v,d){return v===undefined?d:+v};
var FILLS=["none","forwards","backwards","both","auto"],DIRS=["normal","reverse","alternate","alternate-reverse"];
var timingFrom=function(o,who){
  var t={delay:0,endDelay:0,fill:"auto",iterationStart:0,iterations:1,duration:"auto",direction:"normal",easing:"linear",_e:named.linear};
  if(typeof o==="number"){if(isNaN(o)||o<0)throw new TypeError("Failed to execute '"+who+"': Invalid duration");t.duration=o;return t}
  if(o===undefined||o===null)return t;
  if(typeof o!=="object")throw new TypeError("Failed to execute '"+who+"': The provided value is not of type 'KeyframeAnimationOptions'.");
  setTiming(t,o,who);return t};
var setTiming=function(t,o,who){
  if(o.delay!==undefined){if(!isFinite(+o.delay))throw new TypeError("Failed to execute '"+who+"': delay must be finite");t.delay=+o.delay}
  if(o.endDelay!==undefined){if(!isFinite(+o.endDelay))throw new TypeError("Failed to execute '"+who+"': endDelay must be finite");t.endDelay=+o.endDelay}
  if(o.fill!==undefined){if(FILLS.indexOf(String(o.fill))<0)throw new TypeError("Failed to execute '"+who+"': The provided value '"+o.fill+"' is not a valid enum value of type FillMode.");t.fill=String(o.fill)}
  if(o.iterationStart!==undefined){var s=+o.iterationStart;if(!(s>=0)||!isFinite(s))throw new TypeError("Failed to execute '"+who+"': iterationStart must be non-negative");t.iterationStart=s}
  if(o.iterations!==undefined){var i=+o.iterations;if(!(i>=0))throw new TypeError("Failed to execute '"+who+"': iterationCount must be non-negative");t.iterations=i}
  if(o.duration!==undefined){var d=o.duration;if(typeof d==="string"){if(d!=="auto")throw new TypeError("Failed to execute '"+who+"': Invalid duration");}else{d=+d;if(!(d>=0))throw new TypeError("Failed to execute '"+who+"': Invalid duration")}t.duration=d}
  if(o.direction!==undefined){if(DIRS.indexOf(String(o.direction))<0)throw new TypeError("Failed to execute '"+who+"': The provided value '"+o.direction+"' is not a valid enum value of type PlaybackDirection.");t.direction=String(o.direction)}
  if(o.easing!==undefined){var e=easeOf(o.easing,who);t.easing=e.t;t._e=e.f}
};
var reserved={offset:1,easing:1,composite:1,computedOffset:1};
var readFrames=function(kf,who){
  if(kf===null||kf===undefined)return[];
  if(typeof kf!=="object")throw new TypeError("Failed to execute '"+who+"': The provided value is not of type '(sequence<object> or object)'.");
  var fr=[],i;
  if(typeof kf[Symbol.iterator]==="function"){
    Array.from(kf).forEach(function(f){
      if(f===null||typeof f!=="object")throw new TypeError("Failed to execute '"+who+"': Keyframes must be objects, or null or undefined");
      var e={offset:f.offset===undefined||f.offset===null?null:+f.offset,easing:f.easing===undefined?"linear":String(f.easing),composite:f.composite===undefined||f.composite===null?"auto":String(f.composite),props:{}};
      Object.keys(f).forEach(function(k){if(!reserved[k])e.props[k]=String(f[k])});
      fr.push(e)});
  } else {
    var keys=Object.keys(kf).filter(function(k){return !reserved[k]}),n=0,arr=function(v){return Array.isArray(v)?v:[v]};
    keys.forEach(function(k){n=Math.max(n,arr(kf[k]).length)});
    // Each property's values are spread on their own; frames at the same place are kept apart.
    keys.forEach(function(k){var a=arr(kf[k]);a.forEach(function(v,j){fr.push({offset:a.length===1?1:j/(a.length-1),easing:"linear",composite:"auto",props:(function(){var p={};p[k]=String(v);return p})(),_a:1})})});
    var ofs=kf.offset===undefined?null:arr(kf.offset),eas=kf.easing===undefined?null:arr(kf.easing);
    fr.sort(function(x,y){return x.offset-y.offset});
    var merged=[];fr.forEach(function(f){var l=merged[merged.length-1];if(l&&l.offset===f.offset)Object.assign(l.props,f.props);else merged.push(f)});
    fr=merged;
    if(ofs)fr.forEach(function(f,j){if(ofs[j]!==undefined&&ofs[j]!==null){f.offset=+ofs[j];f._a=0}});
    if(eas)fr.forEach(function(f,j){if(j<eas.length)f.easing=String(eas[j]);else if(eas.length)f.easing=String(eas[eas.length-1])});
    if(kf.composite!==undefined)fr.forEach(function(f){f.composite=String(kf.composite)});
  }
  var last=-Infinity;
  fr.forEach(function(f){if(f.offset!==null){if(!(f.offset>=0&&f.offset<=1))throw new TypeError("Failed to execute '"+who+"': Offsets must be null or in the range [0,1].");if(f.offset<last)throw new TypeError("Failed to execute '"+who+"': Offsets must be monotonically non-decreasing.");last=f.offset}f._e=easeOf(f.easing,who);f.easing=f._e.t;f._e=f._e.f});
  // Without an offset: spaced evenly between those that have one.
  var cp=fr.map(function(f){return f.offset});
  if(cp.length){if(cp[0]===null)cp[0]=0;if(cp.length>1&&cp[cp.length-1]===null)cp[cp.length-1]=1;else if(cp.length===1&&fr[0].offset===null)cp[0]=1}
  for(i=1;i<cp.length;i++){if(cp[i]===null){var j=i;while(cp[j]===null)j++;for(var k=i;k<j;k++)cp[k]=cp[i-1]+(cp[j]-cp[i-1])*(k-i+1)/(j-i+1);i=j}}
  fr.forEach(function(f,x){f.computed=cp[x];if(f._a)f.offset=null});
  return fr};
var AE=function AnimationEffect(){throw Illegal()};
tag(AE,"AnimationEffect");
var KE=function KeyframeEffect(target,frames,options){
  if(!new.target)throw new TypeError("Failed to construct 'KeyframeEffect': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  var who="Failed to construct 'KeyframeEffect'".replace("Failed to construct ","").replace(/'/g,"");
  if(target instanceof KE){var src=target;H(this,"_el",src._el);H(this,"_fr",src._fr);H(this,"_t",Object.assign({},src._t));H(this,"_co",src._co);H(this,"_an",null);H(this,"_ps",src._ps);return}
  if(arguments.length<2)throw new TypeError("Failed to construct 'KeyframeEffect': 2 arguments required, but only "+arguments.length+" present.");
  if(target!==null&&!(target instanceof Element))throw new TypeError("Failed to construct 'KeyframeEffect': parameter 1 is not of type 'Element'.");
  H(this,"_el",target);H(this,"_fr",readFrames(frames,who));H(this,"_t",timingFrom(options,who));H(this,"_an",null);
  H(this,"_co",options&&typeof options==="object"&&options.composite!==undefined?String(options.composite):"replace");
  H(this,"_ps",options&&typeof options==="object"&&options.pseudoElement?String(options.pseudoElement):null);
};
KE.prototype=Object.create(AE.prototype);H(KE.prototype,"constructor",KE);tag(KE,"KeyframeEffect");
Object.setPrototypeOf(KE,AE);
var activeDur=function(t){var d=t.duration==="auto"?0:t.duration;if(d===0||t.iterations===0)return 0;return d*t.iterations};
var endOf=function(t){return Math.max(t.delay+activeDur(t)+t.endDelay,0)};
var calc=function(fx,local){
  var t=fx._t,d=t.duration==="auto"?0:t.duration,ad=activeDur(t),end=endOf(t);
  var r={delay:t.delay,endDelay:t.endDelay,fill:t.fill==="auto"?"none":t.fill,iterationStart:t.iterationStart,iterations:t.iterations,duration:d,direction:t.direction,easing:t.easing,activeDuration:ad,endTime:end,localTime:local,progress:null,currentIteration:null,phase:"idle"};
  if(local===null)return r;
  var before=Math.max(Math.min(t.delay,end),0),activeEnd=Math.max(Math.min(t.delay+ad,end),0),rate=fx._an?fx._an._rate:1;
  var ph;
  if(local<before||(rate<0&&local===before))ph="before";
  else if(local>activeEnd||(rate>=0&&local===activeEnd))ph="after";
  else ph="active";
  r.phase=ph;
  var fill=r.fill,at;
  if(ph==="active")at=local-t.delay;
  else if(ph==="before"){if(fill==="backwards"||fill==="both")at=Math.max(local-t.delay,0);else return r}
  else{if(fill==="forwards"||fill==="both")at=Math.max(Math.min(local-t.delay,ad),0);else return r}
  var ov;
  if(d===0)ov=ph==="before"?t.iterationStart:t.iterationStart+t.iterations;
  else ov=at/d+t.iterationStart;
  var sp;
  if(!isFinite(ov))sp=t.iterationStart%1;else sp=ov%1;
  if(sp===0&&(ph==="active"||ph==="after")&&t.iterations!==0&&(at===ad||d===0)&&ov!==t.iterationStart)sp=1;
  var it;
  if(ph==="after"&&!isFinite(t.iterations))it=Infinity;
  else if(sp===1)it=Math.floor(ov)-1;else it=Math.floor(ov);
  if(t.iterations===0){it=Math.floor(t.iterationStart);sp=t.iterationStart%1}
  var dir=t.direction==="normal"?1:t.direction==="reverse"?0:t.direction==="alternate"?(it%2===0?1:0):(it%2===0?0:1);
  var p=dir?sp:1-sp;
  r.currentIteration=it;
  r.progress=t._e(p,ph==="before"||(it===Math.floor(t.iterationStart)&&ph==="before"));
  return r};
var localTime=function(fx){return fx._an?fx._an.currentTime:null};
H(AE.prototype,"getTiming",function(){var t=this._t;return{delay:t.delay,direction:t.direction,duration:t.duration,easing:t.easing,endDelay:t.endDelay,fill:t.fill,iterationStart:t.iterationStart,iterations:t.iterations}});
H(AE.prototype,"getComputedTiming",function(){var r=calc(this,localTime(this)),o={};["delay","direction","duration","easing","endDelay","fill","iterationStart","iterations","activeDuration","currentIteration","endTime","localTime","progress"].forEach(function(k){o[k]=r[k]});return o});
H(AE.prototype,"updateTiming",function(o){if(o!==undefined)setTiming(this._t,o,"updateTiming");if(this._an){upd(this._an,true)}});
acc(KE.prototype,"target",function(){return this._el},function(v){if(v!==null&&!(v instanceof Element))throw new TypeError("Failed to set the 'target' property on 'KeyframeEffect': Failed to convert value to 'Element'.");var old=this._el;this._el=v;if(old)paint(old);if(this._an)upd(this._an,true)});
acc(KE.prototype,"composite",function(){return this._co},function(v){this._co=String(v);if(this._an)upd(this._an,true)});
acc(KE.prototype,"pseudoElement",function(){return this._ps},function(v){this._ps=v===null?null:String(v)});
H(KE.prototype,"getKeyframes",function(){return this._fr.map(function(f){var o={offset:f.offset,easing:f.easing,composite:f.composite};Object.keys(f.props).sort().forEach(function(k){o[k]=f.props[k]});o.computedOffset=f.computed;return o})});
H(KE.prototype,"setKeyframes",function(k){this._fr=readFrames(k,"setKeyframes");if(this._an)upd(this._an,true)});
// The value of a property at a progress.
var valueAt=function(fx,prop,p,base){
  var name=cssName(prop),own=fx._fr.filter(function(f){return prop in f.props});
  var comp=function(f){return f.composite==="auto"?fx._co:f.composite};
  var val=function(f){var v=f.props[prop];if(comp(f)==="add"||comp(f)==="accumulate")return addOn(base(),v,name);return v};
  if(!own.length)return null;
  // Missing ends are what the property would have been.
  var fr=own.map(function(f){return{o:f.computed,e:f._e,f:f}});
  if(fr[0].o!==0)fr.unshift({o:0,e:named.linear,b:1});
  if(fr[fr.length-1].o!==1)fr.push({o:1,e:named.linear,b:1});
  var at=function(x){return x.b?base():val(x.f)};
  var a,b;
  if(p<0&&fr.length>1&&fr[1].o===0){var c=fr.filter(function(x){return x.o===0});return at(c[0])}
  if(p>=1&&fr.filter(function(x){return x.o===1}).length>1&&p>1){var c1=fr.filter(function(x){return x.o===1});return at(c1[c1.length-1])}
  var i=0;
  if(p>=1&&p<=1){var ones=fr.filter(function(x){return x.o===1});return at(ones[ones.length-1])}
  while(i<fr.length-2&&fr[i+1].o<=p)i++;
  a=fr[i];b=fr[i+1];
  var q=b.o===a.o?0:(p-a.o)/(b.o-a.o);
  q=a.e(q);
  var va=at(a),vb=at(b);
  if(va===null||vb===null||va===undefined||vb===undefined)return null;
  return mix(va,vb,q,name)};
// All running over a element, oldest first, make its one overlay.
var live=[],seq=0,painting=new Set;
var paint=function(el){
  var mine=live.filter(function(a){return a._fx&&a._fx._el===el&&a.playState!=="idle"&&!a._gone&&a._fx._ps===null}).sort(function(x,y){return x._seq-y._seq}),out=Object.create(null),bases=Object.create(null);
  // What is underneath is asked of the page once, with nothing of this on top.
  var hadBase=false,base=function(prop){return function(){var nm=cssName(prop);if(nm in out)return out[nm];if(!(prop in bases)){if(!hadBase){hadBase=true;__shadow(14,el,"")}var cs=getComputedStyle(el),v=cs[prop];if(v===undefined||v==="")v=null;bases[prop]=v}return bases[prop]}};
  mine.forEach(function(a){
    var r=calc(a._fx,a.currentTime);
    if(r.progress===null)return;
    var seen={};
    a._fx._fr.forEach(function(f){Object.keys(f.props).forEach(function(k){
      if(seen[k])return;seen[k]=1;
      if(/^(display|transition|animation)/.test(cssName(k)))return;
      var v=valueAt(a._fx,k,r.progress,base(k));
      if(v!==null&&v!==undefined)out[cssName(k)]=v})});
  });
  var text="";for(var k in out)text+=k+":"+out[k]+";";
  if(el._ov!==text||hadBase){H(el,"_ov",text);__shadow(14,el,text)}
  return out};
var ticking=false,tick=function(){
  ticking=false;
  var t=doc.timeline.currentTime;
  live.slice().forEach(function(a){if(a._pend)settlePending(a,t);if(!a._gone)upd(a,false)});
  removeReplaced();
  // One that came to its end since it was looked at above has told nobody yet.
  if(live.some(function(a){return a._pend||a.playState==="running"||a.playState==="finished"&&!a._was}))schedule();
};
var schedule=function(){if(!ticking){ticking=true;requestAnimationFrame(tick)}};
var removeReplaced=function(){
  var byEl=new Map;
  live.forEach(function(a){if(a._fx&&a._fx._el&&a._rs==="active")(byEl.get(a._fx._el)||byEl.set(a._fx._el,[]).get(a._fx._el)).push(a)});
  byEl.forEach(function(l){
    l.sort(function(x,y){return x._seq-y._seq});
    var covered={};
    for(var i=l.length-1;i>=0;i--){
      var a=l[i],ps={},all=true;
      if(a.playState!=="finished"||a._ht===null&&a._st===null){all=false}
      var r=calc(a._fx,a.currentTime);
      a._fx._fr.forEach(function(f){Object.keys(f.props).forEach(function(k){ps[k]=1;if(!covered[k])all=false})});
      var replaceable=a.playState==="finished"&&r.fill!=="none"&&r.progress!==null;
      if(all&&replaceable&&Object.keys(ps).length){a._rs="removed";a._gone=true;var i2=live.indexOf(a);if(i2>=0)live.splice(i2,1);paint(a._fx._el);queueEv(a,"remove")}
      if(replaceable)for(var k in ps)covered[k]=1;
    }
  });
};
var Ev=function AnimationPlaybackEvent(t,o){
  if(!new.target)throw new TypeError("Failed to construct 'AnimationPlaybackEvent': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  var e=new Event(t,o);Object.setPrototypeOf(e,new.target.prototype);o=o||{};H(e,"_c",o.currentTime===undefined?null:o.currentTime);H(e,"_tl",o.timelineTime===undefined?null:o.timelineTime);return e};
Ev.prototype=Object.create(Event.prototype);H(Ev.prototype,"constructor",Ev);tag(Ev,"AnimationPlaybackEvent");
acc(Ev.prototype,"currentTime",function(){return this._c});acc(Ev.prototype,"timelineTime",function(){return this._tl});
H(G,"AnimationPlaybackEvent",Ev);
var queueEv=function(a,type){var ct=a.currentTime,tt=doc.timeline.currentTime;setTimeout(function(){G.__miniFire([a],new Ev(type,{currentTime:type==="cancel"?null:ct,timelineTime:tt}))},0)};
var newFinished=function(a){H(a,"_fp",null);H(a,"_fok",null);H(a,"_fno",null);H(a,"_fdone",false)};
var theFinished=function(a){if(!a._fp){var p=new Promise(function(ok,no){a._fok=ok;a._fno=no});p.catch(function(){});a._fp=p;if(a._fdone)a._fok(a)}return a._fp};
var newReady=function(a){var p=new Promise(function(ok,no){a._rok=ok;a._rno=no});p.catch(function(){});a._rp=p};
var effectEnd=function(a){return a._fx?endOf(a._fx._t):0};
var cur=function(a){
  if(a._ht!==null)return a._ht;
  var tl=a._tl?a._tl.currentTime:null;
  if(tl===null||a._st===null)return null;
  return (tl-a._st)*a._rate};
// Whether it has run past its end, and what follows from that.
var upd=function(a,forced){
  if(a._gone)return;
  var c=cur(a),e=effectEnd(a),done=false;
  if(c!==null&&a._st!==null&&!a._pend){
    if(a._rate>0&&c>=e){a._ht=a._prevhold!==null&&a._prevhold>e&&!forced?a._prevhold:e;a._ht=forced&&c>e?c:e;if(forced&&c>e)a._ht=c}
    else if(a._rate<0&&c<=0){a._ht=forced&&c<0?c:0}
    else if(a._rate!==0&&a._ht!==null&&a._hf){a._st=a._tl?a._tl.currentTime-a._ht/a._rate:null;a._ht=null;a._hf=false}
    if((a._rate>0&&c>=e)||(a._rate<0&&c<=0)){a._hf=true}
    done=(a._rate>0&&cur(a)>=e)||(a._rate<0&&cur(a)<=0);
  } else if(c!==null&&a._st===null&&!a._pend&&a._hf){done=(a._rate>0&&c>=e)||(a._rate<0&&c<=0)}
  if(done&&!a._was&&!a._pend){
    a._was=true;
    if(a._fok){a._fok(a)}else a._fdone=true;
    H(a,"_fdone",true);
    queueEv(a,"finish");
  } else if(!done&&a._was){
    a._was=false;newFinished(a);
  }
  if(a._fx&&a._fx._el)paint(a._fx._el);
};
var settlePending=function(a,t){
  if(a._pend==="play"){
    if(a._ht!==null&&a._rate!==0){a._st=t-a._ht/a._rate;a._ht=null}
    else if(a._st!==null&&a._prate!==undefined&&a._prate!==null){var rd=cur(a);a._rate=a._prate;a._prate=null;if(a._rate===0)a._ht=rd;else a._st=t-rd/a._rate}
    else if(a._st===null&&a._rate===0){}
    if(a._prate!==undefined&&a._prate!==null){a._rate=a._prate;a._prate=null}
  } else if(a._pend==="pause"){
    if(a._st!==null&&a._ht===null)a._ht=(t-a._st)*a._rate;
    if(a._prate!==undefined&&a._prate!==null){a._rate=a._prate;a._prate=null}
    a._st=null;
  }
  a._pend=null;a._hf=false;
  if(a._rok)a._rok(a);
};
var Anim=function Animation(effect,timeline){
  if(!new.target)throw new TypeError("Failed to construct 'Animation': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(effect!==undefined&&effect!==null&&!(effect instanceof AE))throw new TypeError("Failed to construct 'Animation': parameter 1 is not of type 'AnimationEffect'.");
  H(this,"_fx",null);H(this,"_tl",timeline===undefined?doc.timeline:timeline);H(this,"_st",null);H(this,"_ht",null);H(this,"_rate",1);H(this,"_pend",null);H(this,"_hf",false);H(this,"_prate",null);H(this,"_prevhold",null);
  H(this,"_rs","active");H(this,"_id","");H(this,"_seq",++seq);H(this,"_gone",false);H(this,"_was",false);H(this,"_rok",null);H(this,"_rno",null);H(this,"_rp",null);
  newFinished(this);newReady(this);this._rok(this);
  if(effect)setEffect(this,effect);
  live.push(this);
};
var setEffect=function(a,fx){
  if(a._fx){a._fx._an=null;if(a._fx._el)paint(a._fx._el)}
  if(fx&&fx._an){var o=fx._an;o._fx=null;upd(o,false)}
  a._fx=fx||null;if(fx)fx._an=a;
};
G.__miniTarget(Anim.prototype,["finish","cancel","remove"]);
tag(Anim,"Animation");
acc(Anim.prototype,"id",function(){return this._id},function(v){this._id=String(v)});
acc(Anim.prototype,"effect",function(){return this._fx},function(v){if(v!==null&&!(v instanceof AE))throw new TypeError("Failed to set the 'effect' property on 'Animation': Failed to convert value to 'AnimationEffect'.");setEffect(this,v);upd(this,false)});
acc(Anim.prototype,"timeline",function(){return this._tl},function(v){this._tl=v;upd(this,false)});
acc(Anim.prototype,"startTime",function(){return this._st},function(v){
  var was=cur(this);
  if(v===null||v===undefined){this._st=null;this._ht=was}
  else{v=+v;this._st=v;this._ht=null}
  this._pend=null;this._hf=false;
  if(this._rok)this._rok(this);
  upd(this,true);});
acc(Anim.prototype,"currentTime",function(){return cur(this)},function(v){
  if(v===null||v===undefined){if(this._st!==null||this._ht!==null||this._pend)throw new TypeError("Failed to set the 'currentTime' property on 'Animation': currentTime may not be changed from resolved to unresolved");return}
  v=+v;
  var tl=this._tl?this._tl.currentTime:null;
  if(this._ht!==null||this._st===null||tl===null||this._rate===0)this._ht=v;
  else this._st=tl-v/this._rate;
  this._hf=false;
  if(this._pend==="pause"){this._ht=v;this._st=null;this._pend=null;if(this._rok)this._rok(this)}
  if(this._tl===null)this._st=null;
  upd(this,true);});
acc(Anim.prototype,"playbackRate",function(){return this._rate},function(v){v=+v;var c=cur(this);this._prate=null;this._rate=v;if(c!==null)this.currentTime=c});
acc(Anim.prototype,"pending",function(){return !!this._pend});
acc(Anim.prototype,"replaceState",function(){return this._rs});
acc(Anim.prototype,"playState",function(){
  var c=cur(this);
  if(c===null&&!this._pend)return "idle";
  if(this._pend==="pause"||(this._st===null&&!this._pend))return "paused";
  var e=effectEnd(this);
  if(!this._pend||this._pend==="play"){
    if(c!==null&&!this._pend&&((this._rate>0&&c>=e)||(this._rate<0&&c<=0)))return "finished";
  }
  return "running";});
acc(Anim.prototype,"ready",function(){return this._rp});
acc(Anim.prototype,"finished",function(){return theFinished(this)});
H(Anim.prototype,"play",function(){
  var c=cur(this),e=effectEnd(this),r=this._prate!==null?this._prate:this._rate,seek=null;
  if(r>0&&(c===null||c<0||c>=e))seek=0;
  else if(r<0&&(c===null||c<=0||c>e)){if(e===Infinity)throw DE("Failed to execute 'play' on 'Animation': Cannot play reversed Animation with infinite target effect end.","InvalidStateError");seek=e}
  else if(r===0&&c===null)seek=0;
  var had=!!this._pend;
  if(seek!==null){this._st=null;this._ht=seek}
  else if(this._ht===null&&!this._pend&&this._st===null)this._ht=c;
  if(this._ht===null&&this._st!==null&&!this._pend&&this._prate===null&&seek===null)return;
  if(this._pend==="pause"&&this._ht===null&&this._st!==null&&!seek){}
  this._hf=false;
  if(!had)newReady(this);
  this._pend="play";
  if(this._was){this._was=false;newFinished(this)}
  if(live.indexOf(this)<0&&!this._gone)live.push(this);
  upd(this,false);schedule();});
H(Anim.prototype,"pause",function(){
  if(this._pend==="pause"||(this._st===null&&this._ht!==null&&!this._pend))return;
  var c=cur(this);
  if(c===null){if(this._rate>=0)this._ht=0;else{var e=effectEnd(this);if(e===Infinity)throw DE("Failed to execute 'pause' on 'Animation': Cannot pause reversed Animation with infinite target effect end.","InvalidStateError");this._ht=e}this._st=null}
  var had=!!this._pend;
  if(!had)newReady(this);
  this._pend="pause";
  if(this._was){this._was=false;newFinished(this)}
  upd(this,false);schedule();});
H(Anim.prototype,"finish",function(){
  var r=this._prate!==null?this._prate:this._rate,e=effectEnd(this);
  if(r===0)throw DE("Failed to execute 'finish' on 'Animation': Cannot finish Animation with a playbackRate of 0.","InvalidStateError");
  if(r>0&&e===Infinity)throw DE("Failed to execute 'finish' on 'Animation': Cannot finish Animation with an infinite target effect end.","InvalidStateError");
  if(this._prate!==null){this._rate=this._prate;this._prate=null}
  var limit=r>0?e:0,tl=this._tl?this._tl.currentTime:null;
  this._ht=limit;
  if(this._st===null&&tl!==null){this._st=tl-limit/r}
  else if(tl!==null)this._st=tl-limit/r;
  this._ht=null;
  if(this._pend==="pause"&&this._st!==null)this._ht=null;
  if(this._pend){this._pend=null;if(this._rok)this._rok(this)}
  this._hf=false;
  upd(this,false);schedule();});
H(Anim.prototype,"cancel",function(){
  var was=this.playState!=="idle";
  if(was){
    if(this._pend&&this._rno){var r=this._rno;this._pend=null;r(DE("The user aborted a request.","AbortError"));newReady(this);this._rok(this)}
    if(this._fno&&this._fp&&!this._fdone){this._fno(DE("The user aborted a request.","AbortError"))}
    newFinished(this);this._was=false;
    queueEv(this,"cancel");
  }
  this._st=null;this._ht=null;this._pend=null;
  if(this._fx&&this._fx._el)paint(this._fx._el);
  var i=live.indexOf(this);if(i>=0)live.splice(i,1);});
H(Anim.prototype,"reverse",function(){
  var r=this._prate!==null?this._prate:this._rate,was=this._prate;
  if(this._tl===null||this._tl.currentTime===null)throw DE("Failed to execute 'reverse' on 'Animation': Cannot reverse an animation with no active timeline","InvalidStateError");
  this._rate=this._rate;this._prate=-r;
  try{this.play()}catch(e){this._prate=was;throw e}});
H(Anim.prototype,"updatePlaybackRate",function(v){this._prate=+v;if(!this._pend&&this.playState==="finished"||this.playState==="idle"){var c=cur(this);this._rate=this._prate;this._prate=null;if(c!==null&&this._st!==null&&this._rate!==0)this._st=this._tl.currentTime-c/this._rate;else if(this._rate===0&&c!==null)this._ht=c;upd(this,true)}else if(!this._pend){this._pend="play";newReady(this);schedule()}});
H(Anim.prototype,"persist",function(){this._rs="persisted";this._gone=false;if(live.indexOf(this)<0)live.push(this);upd(this,false)});
H(Anim.prototype,"commitStyles",function(){
  var fx=this._fx;if(!fx||!fx._el)return;
  var el=fx._el;
  if(!el.isConnected)throw DE("Failed to execute 'commitStyles' on 'Animation': Target element is not rendered.","InvalidStateError");
  var r=calc(fx,cur(this));if(r.progress===null)return;
  var seen={};
  fx._fr.forEach(function(f){Object.keys(f.props).forEach(function(k){if(seen[k])return;seen[k]=1;var v=valueAt(fx,k,r.progress,function(){var c=getComputedStyle(el)[k];return c===undefined?null:c});if(v!==null&&v!==undefined)el.style.setProperty(cssName(k),v)})})});
var Timeline=function AnimationTimeline(){throw Illegal()};
tag(Timeline,"AnimationTimeline");
acc(Timeline.prototype,"currentTime",function(){return now()-(this._o||0)});
var DT=function DocumentTimeline(o){
  if(!new.target)throw new TypeError("Failed to construct 'DocumentTimeline': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  H(this,"_o",o&&o.originTime!==undefined?+o.originTime:0)};
DT.prototype=Object.create(Timeline.prototype);H(DT.prototype,"constructor",DT);tag(DT,"DocumentTimeline");Object.setPrototypeOf(DT,Timeline);
var mainTl=new DT;
acc(Document.prototype,"timeline",function(){return mainTl});
H(G,"AnimationEffect",AE);H(G,"KeyframeEffect",KE);H(G,"Animation",Anim);H(G,"AnimationTimeline",Timeline);H(G,"DocumentTimeline",DT);
V(Element.prototype,"animate",function(kf,o){
  if(arguments.length<1)throw new TypeError("Failed to execute 'animate' on 'Element': 1 argument required, but only 0 present.");
  var fx=new KE(this,kf,o);
  var tl=o&&typeof o==="object"&&o.timeline!==undefined?o.timeline:doc.timeline,a=new Anim(fx,tl);
  if(o&&typeof o==="object"&&o.id!==undefined)a._id=String(o.id);
  if(tl!==null)a.play();
  return a});
var relevant=function(a){if(a._gone||!a._fx)return false;var s=a.playState;if(s==="idle")return false;if(s!=="finished")return true;var r=calc(a._fx,a.currentTime);return r.progress!==null};
V(Element.prototype,"getAnimations",function(o){var me=this,sub=o&&o.subtree;return live.filter(function(a){if(!relevant(a))return false;var t=a._fx._el;if(!t)return false;return t===me||(sub&&me.contains(t))}).sort(function(x,y){return x._seq-y._seq})});
V(Document.prototype,"getAnimations",function(){return live.filter(function(a){return relevant(a)&&a._fx._el&&a._fx._el.isConnected}).sort(function(x,y){return x._seq-y._seq})});
if(typeof ShadowRoot==="function")V(ShadowRoot.prototype,"getAnimations",function(){var me=this;return live.filter(function(a){return relevant(a)&&a._fx._el&&a._fx._el.getRootNode()===me})});
})(globalThis);
