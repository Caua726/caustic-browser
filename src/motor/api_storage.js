// Storage that lasts: localStorage, IndexedDB and the Cache API, kept by the browser for each origin.
(function(G){
if(typeof EventTarget!=="function"||typeof DOMException!=="function")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var tag=function(C,n){Object.defineProperty(C.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var DE=function(m,n){return new DOMException(m,n)};
var has=typeof __storeGet==="function";
var opaque=function(){return !has||__storeGen("")<0};
var ctorErr=function(n){return function(){throw new TypeError("Illegal constructor")}};

// What lasts is text: values as JSON, with what JSON lacks marked.
var b64=function(u){var s="";for(var i=0;i<u.length;i+=4096)s+=String.fromCharCode.apply(null,u.subarray(i,i+4096));return btoa(s)};
var unb64=function(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
var ser=function(v,seen){
  if(v===undefined)return{$:"u"};
  if(v===null||typeof v==="boolean"||typeof v==="string")return v;
  if(typeof v==="number"){if(v!==v)return{$:"n",v:"NaN"};if(v===Infinity)return{$:"n",v:"Inf"};if(v===-Infinity)return{$:"n",v:"-Inf"};if(v===0&&1/v<0)return{$:"n",v:"-0"};return v}
  if(typeof v==="bigint")return{$:"b",v:String(v)};
  if(seen.has(v))return{$:"r",v:seen.get(v)};
  var id=seen.size;seen.set(v,id);
  if(v instanceof Date)return{$:"d",v:v.getTime()};
  if(v instanceof RegExp)return{$:"x",s:v.source,f:v.flags};
  if(v instanceof ArrayBuffer)return{$:"a",v:b64(new Uint8Array(v))};
  if(ArrayBuffer.isView(v))return{$:"t",c:v.constructor.name,o:v.byteOffset,n:v instanceof DataView?v.byteLength:v.length,b:ser(v.buffer,seen)};
  if(v instanceof Map){var m=[];v.forEach(function(x,k){m.push([ser(k,seen),ser(x,seen)])});return{$:"m",v:m}}
  if(v instanceof Set){var s=[];v.forEach(function(x){s.push(ser(x,seen))});return{$:"s",v:s}}
  if(v instanceof File)return{$:"F",v:b64(v._b),t:v.type,n:v.name,l:v.lastModified};
  if(v instanceof Blob)return{$:"B",v:b64(v._b),t:v.type};
  if(v instanceof Error)return{$:"e",c:v.name,m:v.message};
  if(Array.isArray(v)){var a=[];for(var i=0;i<v.length;i++)a.push(i in v?ser(v[i],seen):{$:"h"});return{$:"A",v:a}}
  var o={},ks=Object.keys(v);for(var j=0;j<ks.length;j++)o[ks[j]]=ser(v[ks[j]],seen);
  return{$:"o",v:o};
};
var de=function(x,tab){
  if(x===null||typeof x!=="object")return x;
  var r,i;
  switch(x.$){
  case"u":return undefined;
  case"n":return x.v==="NaN"?NaN:x.v==="Inf"?Infinity:x.v==="-Inf"?-Infinity:-0;
  case"b":return BigInt(x.v);
  case"r":return tab[x.v];
  case"d":r=new Date(x.v);tab.push(r);return r;
  case"x":r=new RegExp(x.s,x.f);tab.push(r);return r;
  case"a":r=unb64(x.v).buffer;tab.push(r);return r;
  case"t":i=tab.length;tab.push(null);r=new G[x.c](de(x.b,tab),x.o,x.n);tab[i]=r;return r;
  case"m":r=new Map;tab.push(r);x.v.forEach(function(p){var k=de(p[0],tab);r.set(k,de(p[1],tab))});return r;
  case"s":r=new Set;tab.push(r);x.v.forEach(function(p){r.add(de(p,tab))});return r;
  case"F":r=new File([unb64(x.v)],x.n,{type:x.t,lastModified:x.l});tab.push(r);return r;
  case"B":r=new Blob([unb64(x.v)],{type:x.t});tab.push(r);return r;
  case"e":r=new (({Error:Error,EvalError:EvalError,RangeError:RangeError,ReferenceError:ReferenceError,SyntaxError:SyntaxError,TypeError:TypeError,URIError:URIError})[x.c]||Error)(x.m);tab.push(r);return r;
  case"A":r=new Array(x.v.length);tab.push(r);for(i=0;i<x.v.length;i++){var e=x.v[i];if(!(e&&e.$==="h"))r[i]=de(e,tab)}return r;
  case"o":r={};tab.push(r);for(var k in x.v)r[k]=de(x.v[k],tab);return r;
  }
  return x;
};
var toText=function(v){return JSON.stringify(ser(v,new Map))};
var fromText=function(t){return de(JSON.parse(t),[])};

// ── localStorage and sessionStorage ──
var ST=function Storage(){throw new TypeError("Illegal constructor")};
var live=function(s){
  if(s.name&&has){
    var g=__storeGen(s.name);
    if(g!==s.gen){s.gen=g;var t=__storeGet(s.name);s.d=new Map;if(t){var o=JSON.parse(t);for(var i=0;i<o.length;i+=2)s.d.set(o[i],o[i+1])}}
  }
  return s.d;
};
var sorted=function(s){return Array.from(live(s).keys()).sort(function(a,b){return a<b?-1:a>b?1:0})};
var save=function(s){
  if(!s.name||!has)return;
  var o=[];s.d.forEach(function(v,k){o.push(k,v)});
  __storeSet(s.name,JSON.stringify(o));
  s.gen=__storeGen(s.name);
};
var size=function(s){var n=0;s.d.forEach(function(v,k){n+=v.length+k.length});return n};
var stm={
  getItem:function(k){var d=live(this._s),x=d.get(String(k));return x===undefined?null:x},
  setItem:function(k,v){var s=this._s;if(arguments.length<2)throw new TypeError("Failed to execute 'setItem' on 'Storage': 2 arguments required, but only "+arguments.length+" present.");k=String(k);v=String(v);var d=live(s),had=d.get(k),n=size(s)+v.length+k.length-(had===undefined?0:had.length+k.length);if(n>5242880)throw DE("Failed to execute 'setItem' on 'Storage': Setting the value of '"+k+"' exceeded the quota.","QuotaExceededError");if(had===v)return;d.set(k,v);save(s)},
  removeItem:function(k){var s=this._s,d=live(s);k=String(k);if(d.delete(k))save(s)},
  clear:function(){var s=this._s,d=live(s);if(d.size){d.clear();save(s)}},
  key:function(i){if(arguments.length<1)throw new TypeError("Failed to execute 'key' on 'Storage': 1 argument required, but only 0 present.");var a=sorted(this._s);i=i>>>0;return i<a.length?a[i]:null}
};
for(var k in stm)V(ST.prototype,k,stm[k]);
acc(ST.prototype,"length",function(){return live(this._s).size});
tag(ST,"Storage");V(G,"Storage",ST);
var mkStore=function(name){
  var o=Object.create(ST.prototype);V(o,"_s",{name:name,d:new Map,gen:-1});
  return new Proxy(o,{
    get:function(t,p,r){if(typeof p==="string"&&!(p in t)){var x=live(t._s).get(p);return x===undefined?undefined:x}var v=t[p];return v},
    set:function(t,p,v){if(typeof p==="symbol"||(p in ST.prototype)){t[p]=v;return true}stm.setItem.call(t,p,v);return true},
    has:function(t,p){return p in t||(typeof p==="string"&&live(t._s).has(p))},
    deleteProperty:function(t,p){if(typeof p==="string")stm.removeItem.call(t,p);return true},
    ownKeys:function(t){return sorted(t._s)},
    getOwnPropertyDescriptor:function(t,p){if(typeof p==="string"&&live(t._s).has(p))return{value:live(t._s).get(p),writable:true,enumerable:true,configurable:true};return Object.getOwnPropertyDescriptor(t,p)}
  });
};
var lsv=null,ssv=null;
Object.defineProperty(G,"localStorage",{get:function(){if(opaque())throw DE("Failed to read the 'localStorage' property from 'Window': Storage is disabled inside 'data:' URLs.","SecurityError");return lsv||(lsv=mkStore("ls"))},configurable:true,enumerable:true});
Object.defineProperty(G,"sessionStorage",{get:function(){if(opaque())throw DE("Failed to read the 'sessionStorage' property from 'Window': Storage is disabled inside 'data:' URLs.","SecurityError");return ssv||(ssv=mkStore(null))},configurable:true,enumerable:true});

// Events for what is no element: a small target of their own, under EventTarget.
var fireAll=function(path,e){
  var stop=false,sI=e.stopImmediatePropagation,sP=e.stopPropagation;
  e.stopPropagation=function(){stop=true;sP.call(e)};
  Object.defineProperty(e,"target",{value:path[0],configurable:true});
  for(var i=0;i<path.length&&!stop;i++){
    var t=path[i];
    Object.defineProperty(e,"currentTarget",{value:t,configurable:true});
    var ls=t._L&&t._L[e.type]?t._L[e.type].slice():[],imm=false;
    e.stopImmediatePropagation=function(){imm=true;stop=true;sI.call(e)};
    for(var j=0;j<ls.length&&!imm;j++){var f=ls[j];try{if(typeof f==="function")f.call(t,e);else if(f&&f.handleEvent)f.handleEvent(e)}catch(x){__reportUncaught(x)}}
  }
  return e;
};
var onProps=function(proto,events){
  events.forEach(function(n){var key="_on"+n;Object.defineProperty(proto,"on"+n,{get:function(){return this[key]===undefined?null:this[key]},set:function(f){
    var v=typeof f==="function"||(typeof f==="object"&&f)?f:null,had=this[key],self=this;V(this,key,v);
    // A handler has its place among the listeners from when it was first set.
    var m=this._L||(V(this,"_L",Object.create(null)),this._L),a=m[n]||(m[n]=[]),w=this["_w"+n];
    if(v&&!had){w=function(e){var h=self[key];if(typeof h==="function")return h.call(self,e)};V(this,"_w"+n,w);a.push(w)}
    else if(!v&&had&&w){var i=a.indexOf(w);if(i>=0)a.splice(i,1)}
  },configurable:true,enumerable:true})});
};
var ET=function(proto,events){
  Object.setPrototypeOf(proto,EventTarget.prototype);
  V(proto,"addEventListener",function(t,f){if(f===null||f===undefined)return;var m=this._L||(V(this,"_L",Object.create(null)),this._L);var a=m[t]||(m[t]=[]);if(a.indexOf(f)<0)a.push(f)});
  V(proto,"removeEventListener",function(t,f){var a=this._L&&this._L[t];if(a){var i=a.indexOf(f);if(i>=0)a.splice(i,1)}});
  V(proto,"dispatchEvent",function(e){fireAll([this],e);return !e.defaultPrevented});
  onProps(proto,events);
};
G.__miniTarget=ET;G.__miniFire=fireAll;

// ── IndexedDB ──
var cmp=function(a,b){
  var ta=keyType(a),tb=keyType(b);
  if(ta!==tb)return ta>tb?1:-1;
  if(ta===4){var n=Math.min(a.length,b.length);for(var i=0;i<n;i++){var c=cmp(a[i],b[i]);if(c)return c}return a.length===b.length?0:a.length>b.length?1:-1}
  if(ta===3){var ua=bytes(a),ub=bytes(b),m=Math.min(ua.length,ub.length);for(var j=0;j<m;j++){if(ua[j]!==ub[j])return ua[j]>ub[j]?1:-1}return ua.length===ub.length?0:ua.length>ub.length?1:-1}
  if(ta===1){a=a.getTime();b=b.getTime()}
  return a===b?0:a>b?1:-1;
};
var keyType=function(k){if(typeof k==="number")return 0;if(k instanceof Date)return 1;if(typeof k==="string")return 2;if(Array.isArray(k))return 4;return 3};
var bytes=function(b){return b instanceof ArrayBuffer?new Uint8Array(b):new Uint8Array(b.buffer,b.byteOffset,b.byteLength)};
// A value as a key, or undefined when it cannot be one.
var toKey=function(v,seen){
  if(typeof v==="number")return v===v?v:undefined;
  if(typeof v==="string")return v;
  if(v instanceof Date){var t=v.getTime();return t===t?new Date(t):undefined}
  if(v instanceof ArrayBuffer)return v.slice(0);
  if(ArrayBuffer.isView(v))return v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength);
  if(Array.isArray(v)){
    seen=seen||[];if(seen.indexOf(v)>=0)return undefined;seen.push(v);
    var r=[];for(var i=0;i<v.length;i++){if(!(i in v))return undefined;var k=toKey(v[i],seen);if(k===undefined)return undefined;r.push(k)}
    seen.pop();return r;
  }
  return undefined;
};
var keyArg=function(v,where){var k=toKey(v);if(k===undefined)throw DE("Failed to execute '"+where+"': The parameter is not a valid key.","DataError");return k};
var validPath=function(p){return p===""||p.split(".").every(function(x){return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(x)})};
var evalPath1=function(v,p){
  if(p==="")return v;
  var parts=p.split(".");
  for(var i=0;i<parts.length;i++){
    if(v===null||v===undefined)return undefined;
    if(typeof v==="string"&&parts[i]==="length")v=v.length;
    else if(Array.isArray(v)&&parts[i]==="length")v=v.length;
    else if(v instanceof Blob&&(parts[i]==="size"||parts[i]==="type"))v=v[parts[i]];
    else if(v instanceof File&&(parts[i]==="name"||parts[i]==="lastModified"))v=v[parts[i]];
    else if(typeof v==="object"&&Object.prototype.hasOwnProperty.call(v,parts[i]))v=v[parts[i]];
    else return undefined;
  }
  return v;
};
var evalPath=function(v,p){
  if(Array.isArray(p)){var r=[];for(var i=0;i<p.length;i++){var x=toKey(evalPath1(v,p[i]));if(x===undefined)return undefined;r.push(x)}return r}
  return toKey(evalPath1(v,p));
};
var injectKey=function(v,p,k){
  var parts=p.split("."),o=v;
  for(var i=0;i<parts.length-1;i++){if(!Object.prototype.hasOwnProperty.call(o,parts[i]))o[parts[i]]={};o=o[parts[i]]}
  o[parts[parts.length-1]]=k;
};
var canInject=function(v,p){
  var parts=p.split("."),o=v;
  if(o===null||typeof o!=="object")return false;
  for(var i=0;i<parts.length-1;i++){if(!Object.prototype.hasOwnProperty.call(o,parts[i]))return true;o=o[parts[i]];if(o===null||typeof o!=="object")return false}
  return true;
};

var KR=function IDBKeyRange(){throw new TypeError("Illegal constructor")};
var mkRange=function(l,u,lo,uo){var r=Object.create(KR.prototype);V(r,"_l",l);V(r,"_u",u);V(r,"_lo",!!lo);V(r,"_uo",!!uo);return r};
acc(KR.prototype,"lower",function(){return this._l});acc(KR.prototype,"upper",function(){return this._u});acc(KR.prototype,"lowerOpen",function(){return this._lo});acc(KR.prototype,"upperOpen",function(){return this._uo});
var inRange=function(r,k){
  if(r._l!==undefined){var c=cmp(k,r._l);if(c<0||(c===0&&r._lo))return false}
  if(r._u!==undefined){var d=cmp(k,r._u);if(d>0||(d===0&&r._uo))return false}
  return true;
};
V(KR.prototype,"includes",function(k){return inRange(this,keyArg(k,"includes' on 'IDBKeyRange"))});
V(KR,"only",function(k){k=keyArg(k,"only' on 'IDBKeyRange");return mkRange(k,k,false,false)});
V(KR,"lowerBound",function(k,o){return mkRange(keyArg(k,"lowerBound' on 'IDBKeyRange"),undefined,o,true)});
V(KR,"upperBound",function(k,o){return mkRange(undefined,keyArg(k,"upperBound' on 'IDBKeyRange"),true,o)});
V(KR,"bound",function(a,b,lo,uo){a=keyArg(a,"bound' on 'IDBKeyRange");b=keyArg(b,"bound' on 'IDBKeyRange");var c=cmp(a,b);if(c>0||(c===0&&(lo||uo)))throw DE("Failed to execute 'bound' on 'IDBKeyRange': The lower key is greater than the upper key.","DataError");return mkRange(a,b,lo,uo)});
tag(KR,"IDBKeyRange");V(G,"IDBKeyRange",KR);
var rangeOf=function(q,where){
  if(q===undefined||q===null)return null;
  if(q instanceof KR)return q;
  var k=toKey(q);
  if(k===undefined)throw DE("Failed to execute '"+where+"': The parameter is not a valid key.","DataError");
  return mkRange(k,k,false,false);
};
var names=function(a){var r=a.slice().sort(function(x,y){return x<y?-1:x>y?1:0});var o=Object.create(DSL.prototype);V(o,"_a",r);r.forEach(function(x,i){o[i]=x});return o};
var DSL=function DOMStringList(){throw new TypeError("Illegal constructor")};
acc(DSL.prototype,"length",function(){return this._a.length});
V(DSL.prototype,"item",function(i){i=i>>>0;return i<this._a.length?this._a[i]:null});
V(DSL.prototype,"contains",function(s){return this._a.indexOf(String(s))>=0});
V(DSL.prototype,Symbol.iterator,function(){return this._a[Symbol.iterator]()});
tag(DSL,"DOMStringList");V(G,"DOMStringList",DSL);

// The data of a database: sorted records for each store and index.
var dbs=Object.create(null),dbsLoaded=false;
var dbKey=function(n){return"idb:"+n};
var loadList=function(){
  if(dbsLoaded||!has||opaque()){dbsLoaded=true;return}
  dbsLoaded=true;
  var t=__storeGet("idbnames");
  if(t)JSON.parse(t).forEach(function(n){if(!dbs[n])dbs[n]=null});
};
var saveList=function(){if(has&&!opaque())__storeSet("idbnames",JSON.stringify(Object.keys(dbs)))};
var getDb=function(name){
  loadList();
  if(dbs[name])return dbs[name];
  if(name in dbs&&has&&!opaque()){var t=__storeGet(dbKey(name));if(t){var d=fromText(t);d.conns=[];d.queue=[];d.running=null;d.deleting=false;d.pendingOpens=[];dbs[name]=d;replay(d,t.length);return d}}
  return null;
};
var newDb=function(name){var d={name:name,version:0,stores:Object.create(null),conns:[],queue:[],running:null,pendingOpens:[]};dbs[name]=d;return d};
// A database lasts as the whole of it, written when its shape changes, and a list of what has been
// done to it since, one transaction's worth at a time, so that a write costs what it wrote and not
// what the database holds. When it is next opened the list is gone through, and if it has grown
// past the whole, the whole is written again.
var logKey=function(n){return dbKey(n)+"#log"};
var dropDb=function(n){__storeSet(dbKey(n),null);__storeSet(logKey(n),null)};
var saveDb=function(d){
  if(!has||opaque())return;
  var o={name:d.name,version:d.version,stores:d.stores};
  __storeSet(dbKey(d.name),toText(o));
  __storeSet(logKey(d.name),null);
  saveList();
};
var jot=function(t,e){if(!t._log)V(t,"_log",[]);t._log.push(e)};
var commitDb=function(d,t){
  if(!has||opaque())return;
  if(t._m==="versionchange"){saveDb(d);return}
  var l=t._log;
  if(!l||!l.length)return;
  var seen=Object.create(null),out=[];
  for(var i=0;i<l.length;i++){out.push(toText(l[i]));seen[l[i][1]]=true}
  for(var n in seen){var s=d.stores[n];if(s&&s.auto)out.push(toText(["n",n,s.next]))}
  __storeAdd(logKey(d.name),out.join("\n")+"\n");
};
var replay=function(d,whole){
  var t=__storeGet(logKey(d.name));
  if(!t)return;
  var ls=t.split("\n");
  for(var i=0;i<ls.length;i++){
    if(!ls[i])continue;
    // What a crash cut short was never finished: nothing after it can be either.
    var e;try{e=fromText(ls[i])}catch(x){break}
    var st=d.stores[e[1]];
    if(!st)continue;
    if(e[0]==="p")rawPut(st,e[2],e[3]);
    else if(e[0]==="d")rawDel(st,e[2]);
    else if(e[0]==="c"){st.recs=[];for(var m in st.idx)st.idx[m].recs=[]}
    else if(e[0]==="n")st.next=e[2];
  }
  if(t.length>1048576&&t.length>whole)saveDb(d);
};
var findAt=function(a,k){var lo=0,hi=a.length;while(lo<hi){var m=(lo+hi)>>>1;if(cmp(a[m].k,k)<0)lo=m+1;else hi=m}return lo};
var findIdx=function(a,k,p){var lo=0,hi=a.length;while(lo<hi){var m=(lo+hi)>>>1;var c=cmp(a[m].k,k);if(c===0)c=cmp(a[m].p,p);if(c<0)lo=m+1;else hi=m}return lo};
var task=function(f){setTimeout(f,0)};
var abortErr=function(){return DE("The transaction was aborted, so the request cannot be fulfilled.","AbortError")};

var RQ=function IDBRequest(){throw new TypeError("Illegal constructor")};
ET(RQ.prototype,["success","error"]);
var rq=function(src,tx,proto){var r=Object.create(proto||RQ.prototype);V(r,"_st","pending");V(r,"_r",undefined);V(r,"_e",null);V(r,"_src",src);V(r,"_tx",tx);return r};
acc(RQ.prototype,"result",function(){if(this._st==="pending")throw DE("Failed to read the 'result' property from 'IDBRequest': The request has not finished.","InvalidStateError");return this._r});
acc(RQ.prototype,"error",function(){if(this._st==="pending")throw DE("Failed to read the 'error' property from 'IDBRequest': The request has not finished.","InvalidStateError");return this._e});
acc(RQ.prototype,"source",function(){return this._src===undefined?null:this._src});
acc(RQ.prototype,"transaction",function(){return this._tx||null});
acc(RQ.prototype,"readyState",function(){return this._st});
tag(RQ,"IDBRequest");V(G,"IDBRequest",RQ);
var OR=function IDBOpenDBRequest(){throw new TypeError("Illegal constructor")};
OR.prototype=Object.create(RQ.prototype);V(OR.prototype,"constructor",OR);
onProps(OR.prototype,["blocked","upgradeneeded"]);
tag(OR,"IDBOpenDBRequest");V(G,"IDBOpenDBRequest",OR);
var VC=function IDBVersionChangeEvent(t,o){var e=new Event(t,o);Object.setPrototypeOf(e,VC.prototype);V(e,"_o",o&&o.oldVersion||0);V(e,"_n",o&&o.newVersion!==undefined?o.newVersion:null);return e};
VC.prototype=Object.create(Event.prototype);V(VC.prototype,"constructor",VC);
acc(VC.prototype,"oldVersion",function(){return this._o});acc(VC.prototype,"newVersion",function(){return this._n});
tag(VC,"IDBVersionChangeEvent");V(G,"IDBVersionChangeEvent",VC);

// Transactions run one after another in each database.
var TX=function IDBTransaction(){throw new TypeError("Illegal constructor")};
ET(TX.prototype,["complete","error","abort"]);
var txNew=function(conn,scope,mode){
  var t=Object.create(TX.prototype);
  V(t,"_c",conn);V(t,"_scope",scope);V(t,"_m",mode);V(t,"_active",true);V(t,"_state","active");V(t,"_q",[]);V(t,"_err",null);V(t,"_stores",new Map);V(t,"_undo",null);V(t,"_busy",false);V(t,"_new",[]);
  return t;
};
var undoKeep=function(t,d){
  if(t._undo||t._m==="readonly")return;
  // What every store held when the transaction first wrote.
  var u=Object.create(null);
  for(var n in d.stores){var s=d.stores[n],ix=Object.create(null);for(var i in s.idx)ix[i]={keyPath:s.idx[i].keyPath,unique:s.idx[i].unique,multi:s.idx[i].multi,recs:s.idx[i].recs.slice()};u[n]={keyPath:s.keyPath,auto:s.auto,next:s.next,recs:s.recs.slice(),idx:ix}}
  V(t,"_undo",{stores:u,version:d.version});
};
var dbOf=function(t){return t._c._d};
var txRun=function(d){
  if(d.running||!d.queue.length)return;
  var t=d.queue.shift();
  d.running=t;
  task(function(){txStep(t)});
};
var txEnd=function(t){
  var d=dbOf(t);
  t._state="finished";t._active=false;
  if(d.running===t)d.running=null;
  txRun(d);
};
var txStep=function(t){
  if(t._state==="finished")return;
  if(t._state==="aborting"){return}
  if(t._q.length){
    var one=t._q.shift();
    t._busy=true;
    var res,failed=null;
    try{res=one.run()}catch(e){if(e instanceof DOMException||e instanceof Error)failed=e;else throw e}
    t._active=true;
    var r=one.r;
    r._st="done";
    if(failed){
      r._e=failed;r._r=undefined;
      var ev=new Event("error",{bubbles:true,cancelable:true});
      fireAll([r,t,t._c],ev);
      if(!ev.defaultPrevented&&t._state!=="finished"&&t._state!=="aborting"){txAbort(t,failed);return}
    }else{
      r._r=res;r._e=null;
      fireAll([r],new Event("success"));
    }
    task(function(){t._active=false;t._busy=false;if(t._state==="active"||t._state==="committing"){t._active=false;txStep(t)}});
    return;
  }
  // Nothing left: done, once whoever was running has had the chance to ask for more.
  if(t._state==="active"||t._state==="committing"){
    t._state="finished";t._active=false;
    var d=dbOf(t);
    if(t._m!=="readonly")commitDb(d,t);
    if(t._upgrade){
      // A version change ends by finishing the open that started it.
      fireAll([t],new Event("complete"));
      if(d.running===t)d.running=null;
      t._upgrade();
      txRun(d);
      return;
    }
    fireAll([t],new Event("complete"));
    if(d.running===t)d.running=null;
    txRun(d);
  }
};
var txAbort=function(t,err){
  if(t._state==="finished"||t._state==="aborting")return;
  var d=dbOf(t);
  t._state="aborting";t._active=false;t._err=err||null;
  if(t._undo){d.stores=t._undo.stores;d.version=t._undo.version;if(t._c)t._c._ver=t._undo.version}
  var pend=t._q.splice(0);
  task(function(){
    pend.forEach(function(one){one.r._st="done";one.r._e=abortErr();one.r._r=undefined;var ev=new Event("error",{bubbles:true,cancelable:true});fireAll([one.r,t,t._c],ev)});
    t._state="finished";
    fireAll([t,t._c],new Event("abort",{bubbles:true}));
    if(d.running===t)d.running=null;
    if(t._failOpen)t._failOpen();
    txRun(d);
  });
};
var needActive=function(t,what){
  if(t._state==="finished"||t._state==="aborting")throw DE("Failed to execute '"+what+"': The transaction has finished.","TransactionInactiveError");
  if(!t._active)throw DE("Failed to execute '"+what+"': The transaction is not active.","TransactionInactiveError");
};
var post=function(t,src,run,proto){var r=rq(src,t,proto);t._q.push({r:r,run:run});if(!t._busy&&!t._kick&&dbOf(t).running===t){V(t,"_kick",true);task(function(){t._kick=false;if(!t._busy)txStep(t)})}return r};
acc(TX.prototype,"db",function(){return this._c});acc(TX.prototype,"mode",function(){return this._m});acc(TX.prototype,"error",function(){return this._err});
acc(TX.prototype,"objectStoreNames",function(){return names(this._scope)});
acc(TX.prototype,"durability",function(){return"default"});
V(TX.prototype,"objectStore",function(n){
  n=String(n);
  if(this._state==="finished"||this._state==="aborting")throw DE("Failed to execute 'objectStore' on 'IDBTransaction': The transaction has finished.","InvalidStateError");
  if(this._scope.indexOf(n)<0||!dbOf(this).stores[n])throw DE("Failed to execute 'objectStore' on 'IDBTransaction': The specified object store was not found.","NotFoundError");
  var s=this._stores.get(n);
  if(!s){s=mkStoreObj(this,n);this._stores.set(n,s)}
  return s;
});
V(TX.prototype,"abort",function(){if(this._state==="finished"||this._state==="aborting"||this._state==="committing")throw DE("Failed to execute 'abort' on 'IDBTransaction': The transaction has finished.","InvalidStateError");txAbort(this,null)});
V(TX.prototype,"commit",function(){if(this._state!=="active")throw DE("Failed to execute 'commit' on 'IDBTransaction': The transaction has finished.","InvalidStateError");if(!this._active)throw DE("Failed to execute 'commit' on 'IDBTransaction': The transaction is not active.","InvalidStateError");this._state="committing";this._active=false});
tag(TX,"IDBTransaction");V(G,"IDBTransaction",TX);

var indexAdd=function(ix,value,pk){
  var k=evalPath(value,ix.keyPath);
  var multi=ix.multi&&Array.isArray(evalPath1(value,ix.keyPath));
  var list=[];
  if(multi){var raw=evalPath1(value,ix.keyPath);raw.forEach(function(e){var x=toKey(e);if(x!==undefined&&!list.some(function(y){return cmp(x,y)===0}))list.push(x)})}
  else if(k!==undefined)list=[k];
  return list;
};
var storePut=function(t,s,value,key,noOverwrite){
  var d=dbOf(t),st=d.stores[s.name];
  undoKeep(t,d);st=d.stores[s.name];
  var at=findAt(st.recs,key);
  var exists=at<st.recs.length&&cmp(st.recs[at].k,key)===0;
  if(exists&&noOverwrite)throw DE("Key already exists in the object store.","ConstraintError");
  // Unique indexes first: nothing is changed if one refuses.
  for(var n in st.idx){
    var ix=st.idx[n];
    if(ix.unique){var ks=indexAdd(ix,value,key);for(var i=0;i<ks.length;i++){var p=findAt(ix.recs,ks[i]);while(p<ix.recs.length&&cmp(ix.recs[p].k,ks[i])===0){if(cmp(ix.recs[p].p,key)!==0)throw DE("Unable to add key to index '"+n+"': at least one key does not satisfy the uniqueness requirements.","ConstraintError");p++}}}
  }
  rawPut(st,key,value);
  jot(t,["p",s.name,key,value]);
  return key;
};
var rawPut=function(st,key,value){
  var at=findAt(st.recs,key);
  var exists=at<st.recs.length&&cmp(st.recs[at].k,key)===0;
  if(exists)removeFromIndexes(st,key);
  var rec={k:key,v:value};
  if(exists)st.recs[at]=rec;else st.recs.splice(at,0,rec);
  for(var m in st.idx){var ix2=st.idx[m],ks2=indexAdd(ix2,value,key);for(var j=0;j<ks2.length;j++){var q=findIdx(ix2.recs,ks2[j],key);ix2.recs.splice(q,0,{k:ks2[j],p:key})}}
};
var rawDel=function(st,key){
  var a=findAt(st.recs,key);
  if(a<st.recs.length&&cmp(st.recs[a].k,key)===0){removeFromIndexes(st,key);st.recs.splice(a,1)}
};
var removeFromIndexes=function(st,key){for(var n in st.idx){var ix=st.idx[n];for(var i=ix.recs.length-1;i>=0;i--)if(cmp(ix.recs[i].p,key)===0)ix.recs.splice(i,1)}};
var OS=function IDBObjectStore(){throw new TypeError("Illegal constructor")};
var mkStoreObj=function(t,n){var o=Object.create(OS.prototype);V(o,"_t",t);V(o,"name",n);V(o,"_ix",new Map);return o};
var sdata=function(o){return dbOf(o._t).stores[o.name]};
var osCheck=function(o,what){if(!sdata(o))throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': The object store has been deleted.","InvalidStateError");needActive(o._t,what+"' on 'IDBObjectStore")};
Object.defineProperty(OS.prototype,"name",{get:function(){return this._nm},configurable:true});
Object.defineProperty(OS.prototype,"keyPath",{get:function(){var k=sdata(this).keyPath;return k===undefined?null:k},configurable:true,enumerable:true});
acc(OS.prototype,"autoIncrement",function(){return sdata(this).auto});
acc(OS.prototype,"indexNames",function(){return names(Object.keys(sdata(this).idx))});
acc(OS.prototype,"transaction",function(){return this._t});
var writing=function(o,what){osCheck(o,what);if(o._t._m==="readonly")throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': The transaction is read-only.","ReadOnlyError")};
var addPut=function(o,what,value,key,noOver){
  writing(o,what);
  var st=sdata(o),keyPath=st.keyPath,v;
  try{v=__clone(value)}catch(e){throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': "+e.message.replace(/^.*?: /,""),"DataCloneError")}
  var k;
  if(keyPath!==undefined&&keyPath!==null){
    if(key!==undefined)throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': The object store uses in-line keys and the key parameter was provided.","DataError");
    k=evalPath(v,keyPath);
    if(k===undefined){
      if(evalPath1(v,keyPath)!==undefined)throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': Evaluating the object store's key path yielded a value that is not a valid key.","DataError");
      if(!st.auto)throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': Evaluating the object store's key path did not yield a value.","DataError");
      if(!canInject(v,keyPath))throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': A generated key could not be inserted into the value.","DataError");
    }
  }else if(key!==undefined){
    k=toKey(key);
    if(k===undefined)throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': The parameter is not a valid key.","DataError");
  }else if(!st.auto)throw DE("Failed to execute '"+what+"' on 'IDBObjectStore': The object store uses out-of-line keys and has no key generator and the key parameter was not provided.","DataError");
  var t=o._t,name=o.name;
  return post(t,o,function(){
    var s=dbOf(t).stores[name],use=k;
    undoKeep(t,dbOf(t));s=dbOf(t).stores[name];
    if(use===undefined){use=s.next;if(use>9007199254740992)throw DE("Key generator has reached its maximum value.","ConstraintError");s.next=use+1;if(keyPath!==undefined&&keyPath!==null)injectKey(v,keyPath,use)}
    else if(s.auto&&typeof use==="number"&&use>=s.next)s.next=Math.floor(use)+1;
    return storePut(t,{name:name},v,use,noOver);
  });
};
V(OS.prototype,"add",function(v,k){return addPut(this,"add",v,k,true)});
V(OS.prototype,"put",function(v,k){return addPut(this,"put",v,k,false)});
var slice=function(recs,range,count,keyOf,valOf){
  var r=[],i=0,n=recs.length;
  if(range&&range._l!==undefined)i=findAt(recs,range._l);
  for(;i<n;i++){
    if(range&&!inRange(range,recs[i].k)){if(range._u!==undefined&&cmp(recs[i].k,range._u)>=0)break;continue}
    r.push(valOf(recs[i]));
    if(count!==undefined&&count!==0&&r.length>=count)break;
  }
  return r;
};
V(OS.prototype,"get",function(q){if(arguments.length<1)throw new TypeError("Failed to execute 'get' on 'IDBObjectStore': 1 argument required, but only 0 present.");osCheck(this,"get");if(q===undefined)throw DE("Failed to execute 'get' on 'IDBObjectStore': No key or key range specified.","DataError");var range=rangeOf(q,"get' on 'IDBObjectStore"),o=this;return post(o._t,o,function(){var a=slice(sdata(o).recs,range,1,null,function(x){return x.v});return a.length?__clone(a[0]):undefined})});
V(OS.prototype,"getKey",function(q){if(arguments.length<1)throw new TypeError("Failed to execute 'getKey' on 'IDBObjectStore': 1 argument required, but only 0 present.");osCheck(this,"getKey");if(q===undefined)throw DE("Failed to execute 'getKey' on 'IDBObjectStore': No key or key range specified.","DataError");var range=rangeOf(q,"getKey' on 'IDBObjectStore"),o=this;return post(o._t,o,function(){var a=slice(sdata(o).recs,range,1,null,function(x){return x.k});return a.length?a[0]:undefined})});
V(OS.prototype,"getAll",function(q,c){osCheck(this,"getAll");var range=rangeOf(q,"getAll' on 'IDBObjectStore"),o=this;return post(o._t,o,function(){return slice(sdata(o).recs,range,c,null,function(x){return __clone(x.v)})})});
V(OS.prototype,"getAllKeys",function(q,c){osCheck(this,"getAllKeys");var range=rangeOf(q,"getAllKeys' on 'IDBObjectStore"),o=this;return post(o._t,o,function(){return slice(sdata(o).recs,range,c,null,function(x){return x.k})})});
V(OS.prototype,"count",function(q){osCheck(this,"count");var range=rangeOf(q,"count' on 'IDBObjectStore"),o=this;return post(o._t,o,function(){return slice(sdata(o).recs,range,undefined,null,function(){return 1}).length})});
V(OS.prototype,"delete",function(q){writing(this,"delete");if(q===undefined)throw DE("Failed to execute 'delete' on 'IDBObjectStore': No key or key range specified.","DataError");var range=rangeOf(q,"delete' on 'IDBObjectStore"),o=this,t=o._t;return post(t,o,function(){undoKeep(t,dbOf(t));var s=sdata(o);for(var i=s.recs.length-1;i>=0;i--)if(inRange(range,s.recs[i].k)){jot(t,["d",o.name,s.recs[i].k]);removeFromIndexes(s,s.recs[i].k);s.recs.splice(i,1)}return undefined})});
V(OS.prototype,"clear",function(){writing(this,"clear");var o=this,t=o._t;return post(t,o,function(){undoKeep(t,dbOf(t));var s=sdata(o);s.recs=[];for(var n in s.idx)s.idx[n].recs=[];jot(t,["c",o.name]);return undefined})});
var dirOk=function(d,what){if(d===undefined)return"next";d=String(d);if(["next","nextunique","prev","prevunique"].indexOf(d)<0)throw new TypeError("Failed to execute '"+what+"': The provided value '"+d+"' is not a valid enum value of type IDBCursorDirection.");return d};
V(OS.prototype,"openCursor",function(q,d){osCheck(this,"openCursor");d=dirOk(d,"openCursor' on 'IDBObjectStore");return openCur(this,this,rangeOf(q,"openCursor' on 'IDBObjectStore"),d,true,false)});
V(OS.prototype,"openKeyCursor",function(q,d){osCheck(this,"openKeyCursor");d=dirOk(d,"openKeyCursor' on 'IDBObjectStore");return openCur(this,this,rangeOf(q,"openKeyCursor' on 'IDBObjectStore"),d,false,false)});
V(OS.prototype,"createIndex",function(n,kp,o){
  n=String(n);
  var t=this._t;
  if(!t._upgrade)throw DE("Failed to execute 'createIndex' on 'IDBObjectStore': The database is not running a version change transaction.","InvalidStateError");
  needActive(t,"createIndex' on 'IDBObjectStore");
  var st=sdata(this);
  if(st.idx[n])throw DE("Failed to execute 'createIndex' on 'IDBObjectStore': An index with the specified name already exists.","ConstraintError");
  if(Array.isArray(kp)){if(!kp.every(function(p){return validPath(String(p))}))throw DE("Failed to execute 'createIndex' on 'IDBObjectStore': The keyPath argument contains an invalid key path.","SyntaxError");kp=kp.map(String);if(o&&o.multiEntry)throw DE("Failed to execute 'createIndex' on 'IDBObjectStore': The keyPath argument was an array and the multiEntry option is true.","InvalidAccessError")}
  else{kp=String(kp);if(!validPath(kp))throw DE("Failed to execute 'createIndex' on 'IDBObjectStore': The keyPath argument contains an invalid key path.","SyntaxError")}
  undoKeep(t,dbOf(t));st=sdata(this);
  var ix={keyPath:kp,unique:!!(o&&o.unique),multi:!!(o&&o.multiEntry),recs:[]},bad=false;
  st.recs.forEach(function(r){indexAdd(ix,r.v,r.k).forEach(function(k){var q=findIdx(ix.recs,k,r.k);if(ix.unique&&q<ix.recs.length&&cmp(ix.recs[q].k,k)===0)bad=true;else if(ix.unique&&q>0&&cmp(ix.recs[q-1].k,k)===0)bad=true;ix.recs.splice(q,0,{k:k,p:r.k})})});
  st.idx[n]=ix;
  if(bad){var er=DE("Unable to add key to index '"+n+"': at least one key does not satisfy the uniqueness requirements.","ConstraintError");task(function(){txAbort(t,er)})}
  return this.index(n);
});
V(OS.prototype,"deleteIndex",function(n){n=String(n);var t=this._t;if(!t._upgrade)throw DE("Failed to execute 'deleteIndex' on 'IDBObjectStore': The database is not running a version change transaction.","InvalidStateError");needActive(t,"deleteIndex' on 'IDBObjectStore");var st=sdata(this);if(!st.idx[n])throw DE("Failed to execute 'deleteIndex' on 'IDBObjectStore': The specified index was not found.","NotFoundError");undoKeep(t,dbOf(t));delete sdata(this).idx[n];this._ix.delete(n)});
V(OS.prototype,"index",function(n){n=String(n);var t=this._t;if(t._state==="finished"||t._state==="aborting")throw DE("Failed to execute 'index' on 'IDBObjectStore': The transaction has finished.","InvalidStateError");var st=sdata(this);if(!st.idx[n])throw DE("Failed to execute 'index' on 'IDBObjectStore': The specified index was not found.","NotFoundError");var x=this._ix.get(n);if(!x){x=Object.create(IX.prototype);V(x,"_s",this);V(x,"_nm",n);this._ix.set(n,x)}return x});
tag(OS,"IDBObjectStore");V(G,"IDBObjectStore",OS);
var IX=function IDBIndex(){throw new TypeError("Illegal constructor")};
var idata=function(x){return sdata(x._s).idx[x._nm]};
var ixCheck=function(x,what){needActive(x._s._t,what+"' on 'IDBIndex")};
acc(IX.prototype,"name",function(){return this._nm});acc(IX.prototype,"objectStore",function(){return this._s});acc(IX.prototype,"keyPath",function(){return idata(this).keyPath});acc(IX.prototype,"unique",function(){return idata(this).unique});acc(IX.prototype,"multiEntry",function(){return idata(this).multi});
var ixValue=function(x,rec){var st=sdata(x._s),a=findAt(st.recs,rec.p);return __clone(st.recs[a].v)};
V(IX.prototype,"get",function(q){ixCheck(this,"get");if(q===undefined)throw DE("Failed to execute 'get' on 'IDBIndex': No key or key range specified.","DataError");var r=rangeOf(q,"get' on 'IDBIndex"),x=this;return post(x._s._t,x,function(){var a=slice(idata(x).recs,r,1,null,function(y){return y});return a.length?ixValue(x,a[0]):undefined})});
V(IX.prototype,"getKey",function(q){ixCheck(this,"getKey");if(q===undefined)throw DE("Failed to execute 'getKey' on 'IDBIndex': No key or key range specified.","DataError");var r=rangeOf(q,"getKey' on 'IDBIndex"),x=this;return post(x._s._t,x,function(){var a=slice(idata(x).recs,r,1,null,function(y){return y.p});return a.length?a[0]:undefined})});
V(IX.prototype,"getAll",function(q,c){ixCheck(this,"getAll");var r=rangeOf(q,"getAll' on 'IDBIndex"),x=this;return post(x._s._t,x,function(){return slice(idata(x).recs,r,c,null,function(y){return ixValue(x,y)})})});
V(IX.prototype,"getAllKeys",function(q,c){ixCheck(this,"getAllKeys");var r=rangeOf(q,"getAllKeys' on 'IDBIndex"),x=this;return post(x._s._t,x,function(){return slice(idata(x).recs,r,c,null,function(y){return y.p})})});
V(IX.prototype,"count",function(q){ixCheck(this,"count");var r=rangeOf(q,"count' on 'IDBIndex"),x=this;return post(x._s._t,x,function(){return slice(idata(x).recs,r,undefined,null,function(){return 1}).length})});
V(IX.prototype,"openCursor",function(q,d){ixCheck(this,"openCursor");d=dirOk(d,"openCursor' on 'IDBIndex");return openCur(this,this._s,rangeOf(q,"openCursor' on 'IDBIndex"),d,true,true)});
V(IX.prototype,"openKeyCursor",function(q,d){ixCheck(this,"openKeyCursor");d=dirOk(d,"openKeyCursor' on 'IDBIndex");return openCur(this,this._s,rangeOf(q,"openKeyCursor' on 'IDBIndex"),d,false,true)});
tag(IX,"IDBIndex");V(G,"IDBIndex",IX);

// Cursors: where they are is a key, so changes under them do not lose the place.
var CU=function IDBCursor(){throw new TypeError("Illegal constructor")};
var CV=function IDBCursorWithValue(){throw new TypeError("Illegal constructor")};
CV.prototype=Object.create(CU.prototype);V(CV.prototype,"constructor",CV);
var curAdvance=function(c){
  var o=c._store,recs=c._isIx?idata(c._src).recs:sdata(o).recs,fw=c._d[0]==="n",uniq=c._d.indexOf("unique")>0,i,n=recs.length,found=null,lastK=c._k,lastP=c._p;
  var after=function(x){
    if(c._range&&!inRange(c._range,x.k))return false;
    if(c._want!==undefined){var w=cmp(x.k,c._want);if(fw?w<0:w>0)return false;if(c._wantP!==undefined&&w===0){var wp=cmp(x.p,c._wantP);if(fw?wp<0:wp>0)return false}}
    if(lastK===undefined)return true;
    var e=cmp(x.k,lastK);
    if(c._isIx&&!uniq&&e===0){var d=cmp(x.p,lastP);return fw?d>0:d<0}
    return fw?e>0:e<0;
  };
  if(fw){for(i=0;i<n;i++)if(after(recs[i])){found=recs[i];break}}
  else{
    for(i=n-1;i>=0;i--)if(after(recs[i])){found=recs[i];break}
    // Of equal keys, the first in order is the one a unique walk backwards stops on.
    if(found&&uniq&&c._isIx){var at=i;while(at>0&&cmp(recs[at-1].k,found.k)===0)at--;found=recs[at]}
  }
  c._want=undefined;c._wantP=undefined;
  if(!found){c._k=undefined;c._p=undefined;c._gotv=false;c._rec=null;return false}
  c._k=found.k;c._p=c._isIx?found.p:found.k;c._rec=found;c._gotv=false;
  return true;
};
var openCur=function(src,store,range,dir,withV,isIx){
  var c=Object.create(withV?CV.prototype:CU.prototype);
  V(c,"_src",src);V(c,"_store",store);V(c,"_range",range);V(c,"_d",dir);V(c,"_isIx",isIx);V(c,"_k",undefined);V(c,"_p",undefined);V(c,"_rec",null);V(c,"_withV",withV);V(c,"_gotv",false);V(c,"_want",undefined);V(c,"_wantP",undefined);V(c,"_go",false);
  var t=store._t;
  var r=post(t,src,function(){return curAdvance(c)?c:null});
  V(c,"_req",r);
  return r;
};
acc(CU.prototype,"source",function(){return this._src});acc(CU.prototype,"direction",function(){return this._d});acc(CU.prototype,"request",function(){return this._req});
acc(CU.prototype,"key",function(){return this._k});acc(CU.prototype,"primaryKey",function(){return this._p});
acc(CV.prototype,"value",function(){if(!this._rec)return undefined;if(!this._gotv){V(this,"_v",this._isIx?ixValue(this._src,this._rec):__clone(this._rec.v));this._gotv=true}return this._v});
var curCheck=function(c,what){var t=c._store._t;needActive(t,what+"' on 'IDBCursor");if(c._go)throw DE("Failed to execute '"+what+"' on 'IDBCursor': The cursor is being iterated or has iterated past its end.","InvalidStateError");if(!c._rec)throw DE("Failed to execute '"+what+"' on 'IDBCursor': The cursor is being iterated or has iterated past its end.","InvalidStateError")};
var curAgain=function(c){
  c._go=true;
  var t=c._store._t,r=c._req;
  r._st="pending";
  t._q.push({r:r,run:function(){c._go=false;return curAdvance(c)?c:null}});
};
V(CU.prototype,"continue",function(k){
  curCheck(this,"continue");
  if(k!==undefined){var w=keyArg(k,"continue' on 'IDBCursor");var e=cmp(w,this._k);if(this._d[0]==="n"?e<=0:e>=0)throw DE("Failed to execute 'continue' on 'IDBCursor': The parameter is "+(this._d[0]==="n"?"less":"greater")+" than or equal to this cursor's position.","DataError");this._want=w}
  curAgain(this);
});
V(CU.prototype,"continuePrimaryKey",function(k,p){
  curCheck(this,"continuePrimaryKey");
  if(!this._isIx)throw DE("Failed to execute 'continuePrimaryKey' on 'IDBCursor': The cursor's source is not an index.","InvalidAccessError");
  this._want=keyArg(k,"continuePrimaryKey' on 'IDBCursor");this._wantP=keyArg(p,"continuePrimaryKey' on 'IDBCursor");curAgain(this);
});
V(CU.prototype,"advance",function(n){
  n=n>>>0;
  if(n===0)throw new TypeError("Failed to execute 'advance' on 'IDBCursor': A count argument with value 0 (zero) was supplied, must be greater than 0.");
  curCheck(this,"advance");
  var c=this,t=c._store._t,r=c._req;
  c._go=true;r._st="pending";
  t._q.push({r:r,run:function(){c._go=false;for(var i=0;i<n;i++)if(!curAdvance(c))return null;return c}});
});
V(CU.prototype,"update",function(v){
  var c=this,o=c._store;
  needActive(o._t,"update' on 'IDBCursor");
  if(o._t._m==="readonly")throw DE("Failed to execute 'update' on 'IDBCursor': The record may not be updated inside a read-only transaction.","ReadOnlyError");
  if(c._go||!c._rec||!c._withV)throw DE("Failed to execute 'update' on 'IDBCursor': The cursor is being iterated or has iterated past its end.","InvalidStateError");
  var x;try{x=__clone(v)}catch(e){throw DE("Failed to execute 'update' on 'IDBCursor': "+e.message.replace(/^.*?: /,""),"DataCloneError")}
  var st=sdata(o),pk=c._p;
  if(st.keyPath!==undefined&&st.keyPath!==null){var k=evalPath(x,st.keyPath);if(k===undefined||cmp(k,pk)!==0)throw DE("Failed to execute 'update' on 'IDBCursor': The effective object store of this cursor uses in-line keys and evaluating the key path of the value parameter results in a different value than the cursor's effective key.","DataError")}
  var t=o._t;
  return post(t,c,function(){return storePut(t,{name:o.name},x,pk,false)});
});
V(CU.prototype,"delete",function(){
  var c=this,o=c._store;
  needActive(o._t,"delete' on 'IDBCursor");
  if(o._t._m==="readonly")throw DE("Failed to execute 'delete' on 'IDBCursor': The record may not be deleted inside a read-only transaction.","ReadOnlyError");
  if(c._go||!c._rec||!c._withV)throw DE("Failed to execute 'delete' on 'IDBCursor': The cursor is being iterated or has iterated past its end.","InvalidStateError");
  var t=o._t,pk=c._p;
  return post(t,c,function(){undoKeep(t,dbOf(t));var s=sdata(o),a=findAt(s.recs,pk);if(a<s.recs.length&&cmp(s.recs[a].k,pk)===0){removeFromIndexes(s,pk);s.recs.splice(a,1);jot(t,["d",o.name,pk])}return undefined});
});
tag(CU,"IDBCursor");V(G,"IDBCursor",CU);tag(CV,"IDBCursorWithValue");V(G,"IDBCursorWithValue",CV);

var DB=function IDBDatabase(){throw new TypeError("Illegal constructor")};
ET(DB.prototype,["abort","close","error","versionchange"]);
var mkConn=function(d){var c=Object.create(DB.prototype);V(c,"_d",d);V(c,"_ver",d.version);V(c,"_closed",false);V(c,"_up",null);d.conns.push(c);return c};
acc(DB.prototype,"name",function(){return this._d.name});acc(DB.prototype,"version",function(){return this._ver});
acc(DB.prototype,"objectStoreNames",function(){return names(Object.keys(this._d.stores))});
V(DB.prototype,"createObjectStore",function(n,o){
  if(arguments.length<1)throw new TypeError("Failed to execute 'createObjectStore' on 'IDBDatabase': 1 argument required, but only 0 present.");
  n=String(n);
  var t=this._up;
  if(!t)throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': The database is not running a version change transaction.","InvalidStateError");
  needActive(t,"createObjectStore' on 'IDBDatabase");
  var kp=o&&o.keyPath;if(kp===null)kp=undefined;
  if(kp!==undefined){if(Array.isArray(kp)){if(o.autoIncrement&&true)throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': The autoIncrement option was set but the keyPath option was empty or an array.","InvalidAccessError");if(!kp.every(function(p){return validPath(String(p))}))throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': The keyPath option is not a valid key path.","SyntaxError");kp=kp.map(String)}else{kp=String(kp);if(!validPath(kp))throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': The keyPath option is not a valid key path.","SyntaxError");if(o.autoIncrement&&kp==="")throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': The autoIncrement option was set but the keyPath option was empty or an array.","InvalidAccessError")}}
  if(this._d.stores[n])throw DE("Failed to execute 'createObjectStore' on 'IDBDatabase': An object store with the specified name already exists.","ConstraintError");
  undoKeep(t,this._d);
  this._d.stores[n]={keyPath:kp,auto:!!(o&&o.autoIncrement),next:1,recs:[],idx:Object.create(null)};
  if(t._scope.indexOf(n)<0)t._scope.push(n);
  return t.objectStore(n);
});
V(DB.prototype,"deleteObjectStore",function(n){n=String(n);var t=this._up;if(!t)throw DE("Failed to execute 'deleteObjectStore' on 'IDBDatabase': The database is not running a version change transaction.","InvalidStateError");needActive(t,"deleteObjectStore' on 'IDBDatabase");if(!this._d.stores[n])throw DE("Failed to execute 'deleteObjectStore' on 'IDBDatabase': The specified object store was not found.","NotFoundError");undoKeep(t,this._d);delete this._d.stores[n];t._stores.delete(n);var i=t._scope.indexOf(n);if(i>=0)t._scope.splice(i,1)});
V(DB.prototype,"transaction",function(s,m,o){
  if(arguments.length<1)throw new TypeError("Failed to execute 'transaction' on 'IDBDatabase': 1 argument required, but only 0 present.");
  if(this._closed)throw DE("Failed to execute 'transaction' on 'IDBDatabase': The database connection is closing.","InvalidStateError");
  if(this._up&&this._up._state!=="finished")throw DE("Failed to execute 'transaction' on 'IDBDatabase': A version change transaction is running.","InvalidStateError");
  var list=(typeof s==="object"&&s&&typeof s[Symbol.iterator]==="function")?Array.from(s,String):[String(s)];
  var uniq=list.filter(function(x,i){return list.indexOf(x)===i});
  for(var i=0;i<uniq.length;i++)if(!this._d.stores[uniq[i]])throw DE("Failed to execute 'transaction' on 'IDBDatabase': One of the specified object stores was not found.","NotFoundError");
  if(!uniq.length)throw DE("Failed to execute 'transaction' on 'IDBDatabase': The storeNames parameter was empty.","InvalidAccessError");
  m=m===undefined?"readonly":String(m);
  if(m!=="readonly"&&m!=="readwrite"){if(m==="versionchange")throw new TypeError("Failed to execute 'transaction' on 'IDBDatabase': The provided value 'versionchange' is not a valid enum value of type IDBTransactionMode.");throw new TypeError("Failed to execute 'transaction' on 'IDBDatabase': The provided value '"+m+"' is not a valid enum value of type IDBTransactionMode.")}
  var t=txNew(this,uniq,m),d=this._d;
  d.queue.push(t);
  task(function(){t._active=false;txRun(d)});
  return t;
});
V(DB.prototype,"close",function(){if(this._closed)return;this._closed=true;var a=this._d.conns,i=a.indexOf(this);if(i>=0)a.splice(i,1);runOpens(this._d)});
tag(DB,"IDBDatabase");V(G,"IDBDatabase",DB);

var runOpens=function(d){
  var w=d.pendingOpens;
  if(!w||!w.length)return;
  if(d.conns.length)return;
  d.pendingOpens=[];
  w.forEach(function(f){f()});
};
var doOpen=function(name,ver,r){
  var d=getDb(name)||newDb(name),old=d.version;
  var want=ver===undefined?(old||1):ver;
  if(want<old){r._st="done";r._e=DE("The requested version ("+want+") is less than the existing version ("+old+").","VersionError");r._r=undefined;fireAll([r],new Event("error",{bubbles:true,cancelable:true}));return}
  var finish=function(c){r._st="done";r._r=c;r._e=null;r._tx=null;fireAll([r],new Event("success"))};
  if(want===old){finish(mkConn(d));return}
  var go=function(){
    var c=mkConn(d),t=txNew(c,Object.keys(d.stores),"versionchange");
    c._up=t;
    undoKeep(t,d);
    d.version=want;c._ver=want;
    V(t,"_upgrade",function(){c._up=null;task(function(){finish(c)})});
    V(t,"_failOpen",function(){c._up=null;c._closed=true;var a=d.conns,i=a.indexOf(c);if(i>=0)a.splice(i,1);if(old===0){delete dbs[name];if(has&&!opaque())dropDb(name),saveList()}r._st="done";r._r=undefined;r._e=DE("Version change transaction was aborted in upgradeneeded event handler.","AbortError");r._tx=null;fireAll([r],new Event("error",{bubbles:true,cancelable:true}))});
    r._tx=t;r._r=c;r._st="done";
    d.queue.unshift(t);
    d.running=null;
    fireAll([r],new VC("upgradeneeded",{oldVersion:old,newVersion:want}));
    r._st="done";
    txRun(d);
  };
  if(d.conns.length){
    // Others are told to close first; whoever does not holds this up, and it says so.
    d.conns.slice().forEach(function(x){fireAll([x],new VC("versionchange",{oldVersion:old,newVersion:want}))});
    if(d.conns.length){fireAll([r],new VC("blocked",{oldVersion:old,newVersion:want}));d.pendingOpens.push(go);return}
  }
  go();
};
var ff=function IDBFactory(){throw new TypeError("Illegal constructor")};
V(ff.prototype,"open",function(n,v){
  if(arguments.length<1)throw new TypeError("Failed to execute 'open' on 'IDBFactory': 1 argument required, but only 0 present.");
  if(opaque())throw DE("Failed to execute 'open' on 'IDBFactory': access to the Indexed Database API is denied in this context.","SecurityError");
  n=String(n);
  if(v!==undefined){v=Math.trunc(Number(v));if(v===0)throw new TypeError("Failed to execute 'open' on 'IDBFactory': The version provided must not be 0.");if(!(v>=1&&v<=9007199254740991))throw new TypeError("Failed to execute 'open' on 'IDBFactory': Value is outside the 'unsigned long long' value range.")}
  var r=rq(null,null,OR.prototype);
  task(function(){doOpen(n,v,r)});
  return r;
});
V(ff.prototype,"deleteDatabase",function(n){
  if(arguments.length<1)throw new TypeError("Failed to execute 'deleteDatabase' on 'IDBFactory': 1 argument required, but only 0 present.");
  if(opaque())throw DE("Failed to execute 'deleteDatabase' on 'IDBFactory': access to the Indexed Database API is denied in this context.","SecurityError");
  n=String(n);
  var r=rq(null,null,OR.prototype);
  task(function(){
    var d=getDb(n),old=d?d.version:0;
    var go=function(){delete dbs[n];if(has&&!opaque()){dropDb(n);saveList()}r._st="done";r._r=undefined;fireAll([r],new VC("success",{oldVersion:old,newVersion:null}))};
    if(d&&d.conns.length){d.conns.slice().forEach(function(x){fireAll([x],new VC("versionchange",{oldVersion:old,newVersion:null}))});if(d.conns.length){fireAll([r],new VC("blocked",{oldVersion:old,newVersion:null}));d.pendingOpens.push(go);return}}
    go();
  });
  return r;
});
V(ff.prototype,"cmp",function(a,b){if(arguments.length<2)throw new TypeError("Failed to execute 'cmp' on 'IDBFactory': 2 arguments required, but only "+arguments.length+" present.");return cmp(keyArg(a,"cmp' on 'IDBFactory"),keyArg(b,"cmp' on 'IDBFactory"))});
V(ff.prototype,"databases",function(){loadList();return new Promise(function(ok){task(function(){ok(Object.keys(dbs).map(function(n){var d=getDb(n);return{name:n,version:d?d.version:0}}).filter(function(x){return x.version>0}).sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:0}))})})});
tag(ff,"IDBFactory");V(G,"IDBFactory",ff);
var idb=Object.create(ff.prototype);
Object.defineProperty(G,"indexedDB",{get:function(){return idb},configurable:true,enumerable:true});

// ── The Cache API ──
var cachesLoaded=false,boxes=new Map;
var cbKey=function(n){return"cache:"+n};
var loadBoxes=function(){
  if(cachesLoaded)return;
  cachesLoaded=true;
  if(!has||opaque())return;
  var t=__storeGet("cachenames");
  if(t)JSON.parse(t).forEach(function(n){boxes.set(n,null)});
};
var boxOf=function(n){
  var b=boxes.get(n);
  if(b)return b;
  if(has&&!opaque()){var t=__storeGet(cbKey(n));if(t){b=fromText(t);boxes.set(n,b);return b}}
  b={items:[]};boxes.set(n,b);return b;
};
var saveNames=function(){if(has&&!opaque())__storeSet("cachenames",JSON.stringify(Array.from(boxes.keys())))};
// A cache's list is text; what each response holds is a piece of its own, as it came, read only when
// it is asked for.
var bodyKey=function(n,id){return cbKey(n)+"#"+id};
var saveBox=function(n,b){
  if(!has||opaque())return;
  b.items.forEach(function(it){
    if(it.body&&it.body.length&&it.bid===undefined){
      b.nextId=(b.nextId||0)+1;
      it.bid=b.nextId;
      __storeBytes(bodyKey(n,it.bid),it.body,1);
      delete it.body;
    }
  });
  __storeSet(cbKey(n),toText(b));
  saveNames();
};
var bodyOf=function(n,it){
  if(it.bid===undefined)return it.body;
  var k=bodyKey(n,it.bid),len=__storeBytes(k);
  if(len<0)return new Uint8Array(0);
  var u=new Uint8Array(len);
  __storeBytes(k,u);
  return u;
};
var dropBodies=function(n,gone){if(has&&!opaque())gone.forEach(function(it){if(it.bid!==undefined)__storeSet(bodyKey(n,it.bid),null)})};
var noHash=function(u){var i=u.indexOf("#");return i<0?u:u.slice(0,i)};
var reqOf=function(r,where){if(r instanceof Request)return r;return new Request(r)};
var matches=function(it,q,o){
  o=o||{};
  var a=noHash(it.url),b=noHash(q.url);
  if(o.ignoreSearch){a=a.split("?")[0];b=b.split("?")[0]}
  if(a!==b)return false;
  if(!o.ignoreMethod&&q.method!=="GET")return false;
  if(!o.ignoreVary&&it.vary){
    for(var i=0;i<it.vary.length;i++){var h=it.vary[i];if(h==="*")return false;var x=q.headers.get(h),y=it.reqHeaders[h]===undefined?null:it.reqHeaders[h];if(x!==y)return false}
  }
  return true;
};
var respOf=function(n,it){
  var r=new Response(it.status===204||it.status===205||it.status===304||it.status===101?null:bodyOf(n,it),{status:it.status===0?200:it.status,statusText:it.statusText,headers:it.headers});
  Object.defineProperty(r,"_u",{value:it.respUrl||"",writable:true,configurable:true});
  Object.defineProperty(r,"_ty",{value:it.type||"default",writable:true,configurable:true});
  return r;
};
var CA=function Cache(){throw new TypeError("Illegal constructor")};
var putOne=function(c,q,resp,bodyU){
  var box=boxOf(c._n);
  var hs=[];resp.headers.forEach(function(v,k){hs.push([k,v])});
  var rh={};q.headers.forEach(function(v,k){rh[k]=v});
  var vary=(resp.headers.get("vary")||"").split(",").map(function(x){return x.trim().toLowerCase()}).filter(Boolean);
  dropBodies(c._n,box.items.filter(function(it){return matches(it,q,{ignoreVary:false})}));
  box.items=box.items.filter(function(it){return !matches(it,q,{ignoreVary:false})});
  box.items.push({respUrl:resp.url,url:noHash(q.url),method:"GET",reqHeaders:rh,vary:vary,status:resp.status,statusText:resp.statusText,headers:hs,body:bodyU,type:resp.type});
  saveBox(c._n,box);
};
var checkPut=function(q,resp,where){
  if(!/^https?:/.test(q.url))throw new TypeError("Failed to execute '"+where+"' on 'Cache': Request scheme '"+q.url.split(":")[0]+"' is unsupported");
  if(q.method!=="GET")throw new TypeError("Failed to execute '"+where+"' on 'Cache': Request method '"+q.method+"' is unsupported");
  if(resp.status===206)throw new TypeError("Failed to execute '"+where+"' on 'Cache': Partial response (status code 206) is unsupported");
  if((resp.headers.get("vary")||"").split(",").some(function(x){return x.trim()==="*"}))throw new TypeError("Failed to execute '"+where+"' on 'Cache': Vary header contains *");
  if(resp.bodyUsed)throw new TypeError("Failed to execute '"+where+"' on 'Cache': Response body is already used");
};
V(CA.prototype,"put",function(q,resp){
  var c=this;
  return new Promise(function(ok,no){
    if(!(resp instanceof Response))throw new TypeError("Failed to execute 'put' on 'Cache': parameter 2 is not of type 'Response'.");
    q=reqOf(q);
    checkPut(q,resp,"put");
    resp.arrayBuffer().then(function(b){putOne(c,q,resp,new Uint8Array(b));ok(undefined)},no);
  });
});
V(CA.prototype,"add",function(q){var c=this;return new Promise(function(ok,no){q=reqOf(q);if(!/^https?:/.test(q.url))throw new TypeError("Failed to execute 'add' on 'Cache': Request scheme '"+q.url.split(":")[0]+"' is unsupported");if(q.method!=="GET")throw new TypeError("Failed to execute 'add' on 'Cache': Request method '"+q.method+"' is unsupported");fetch(q).then(function(r){if(!r.ok)throw new TypeError("Failed to execute 'add' on 'Cache': Request failed");checkPut(q,r,"add");return r.arrayBuffer().then(function(b){putOne(c,q,r,new Uint8Array(b));ok(undefined)})}).catch(no)})});
V(CA.prototype,"addAll",function(list){var c=this;return Promise.all(Array.from(list,function(x){return c.add(x)})).then(function(){})});
V(CA.prototype,"match",function(q,o){var c=this;return new Promise(function(ok){q=reqOf(q);var b=boxOf(c._n),it=b.items.filter(function(x){return matches(x,q,o)})[0];ok(it?respOf(c._n,it):undefined)})});
V(CA.prototype,"matchAll",function(q,o){var c=this,rs=function(it){return respOf(c._n,it)};return new Promise(function(ok){var b=boxOf(c._n);if(q===undefined){ok(b.items.map(rs));return}q=reqOf(q);ok(b.items.filter(function(x){return matches(x,q,o)}).map(rs))})});
V(CA.prototype,"delete",function(q,o){var c=this;return new Promise(function(ok){q=reqOf(q);var b=boxOf(c._n),n=b.items.length;dropBodies(c._n,b.items.filter(function(x){return matches(x,q,o)}));b.items=b.items.filter(function(x){return !matches(x,q,o)});if(b.items.length!==n)saveBox(c._n,b);ok(b.items.length!==n)})});
V(CA.prototype,"keys",function(q,o){var c=this;return new Promise(function(ok){var b=boxOf(c._n),a=b.items;if(q!==undefined){q=reqOf(q);a=a.filter(function(x){return matches(x,q,o)})}ok(a.map(function(x){return new Request(x.url,{headers:x.reqHeaders})}))})});
tag(CA,"Cache");V(G,"Cache",CA);
var was_box=function(n){return boxes.has(n)?boxOf(n).items:[]};
var CS=function CacheStorage(){throw new TypeError("Illegal constructor")};
var mkCache=function(n){var c=Object.create(CA.prototype);V(c,"_n",n);return c};
V(CS.prototype,"open",function(n){if(arguments.length<1)return Promise.reject(new TypeError("Failed to execute 'open' on 'CacheStorage': 1 argument required, but only 0 present."));n=String(n);loadBoxes();return new Promise(function(ok){if(!boxes.has(n)){boxes.set(n,{items:[]});saveNames()}ok(mkCache(n))})});
V(CS.prototype,"has",function(n){n=String(n);loadBoxes();return Promise.resolve(boxes.has(n))});
V(CS.prototype,"delete",function(n){n=String(n);loadBoxes();var gone=was_box(n),was=boxes.delete(n);if(was&&has&&!opaque()){dropBodies(n,gone);__storeSet(cbKey(n),null);saveNames()}return Promise.resolve(was)});
V(CS.prototype,"keys",function(){loadBoxes();return Promise.resolve(Array.from(boxes.keys()))});
V(CS.prototype,"match",function(q,o){loadBoxes();var ns=o&&o.cacheName!==undefined?[String(o.cacheName)]:Array.from(boxes.keys());return new Promise(function(ok){q=reqOf(q);for(var i=0;i<ns.length;i++){if(!boxes.has(ns[i]))continue;var b=boxOf(ns[i]),it=b.items.filter(function(x){return matches(x,q,o)})[0];if(it){ok(respOf(ns[i],it));return}}ok(undefined)})});
tag(CS,"CacheStorage");V(G,"CacheStorage",CS);
var cstore=Object.create(CS.prototype);
Object.defineProperty(G,"caches",{get:function(){if(typeof location==="object"&&!G.isSecureContext)return undefined;return cstore},configurable:true,enumerable:true});
})(globalThis);
