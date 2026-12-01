// Small things scripts look for.
(function(G){
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
Object.defineProperty(Promise.prototype,Symbol.toStringTag,{value:"Promise",configurable:true});
var T=function(o,n){if(o&&!Object.prototype.hasOwnProperty.call(o,Symbol.toStringTag))Object.defineProperty(o,Symbol.toStringTag,{value:n,configurable:true})};
[["Map",Map],["Set",Set],["WeakMap",WeakMap],["WeakSet",WeakSet],["ArrayBuffer",ArrayBuffer],["DataView",DataView],["Symbol",Symbol],["BigInt",BigInt]].forEach(function(p){T(p[1].prototype,p[0])});
["stringify","parse"].forEach(function(n){if(!JSON[n].name)Object.defineProperty(JSON[n],"name",{value:n,configurable:true})});T(JSON,"JSON");T(Math,"Math");T(Reflect,"Reflect");if(G.Intl)T(Intl,"Intl");
T(Object.getPrototypeOf((function*(){})()),"Generator");
__classTag(Date.prototype,"Date");__classTag(Error.prototype,"Error");
// Atomics: one thread of scripts at a time here, so the operations are simply done.
var isInt=function(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)&&!(a instanceof Float32Array)&&!(a instanceof Float64Array)&&!(a instanceof Uint8ClampedArray)};
var check=function(a,i){if(!isInt(a))throw new TypeError("[object "+(a===null?"Null":typeof a==="object"?"Object":typeof a)+"] is not an integer typed array.");var x=Math.trunc(Number(i))||0;if(x<0||x>=a.length)throw new RangeError("Invalid atomic access index");return x};
var conv=function(a,v){return a instanceof BigInt64Array||a instanceof BigUint64Array?BigInt(v):Math.trunc(Number(v))||0};
var rmw=function(f){return function(a,i,v){var x=check(a,i),old=a[x];a[x]=f(old,conv(a,v));return old}};
var A={add:rmw(function(a,b){return a+b}),sub:rmw(function(a,b){return a-b}),and:rmw(function(a,b){return a&b}),or:rmw(function(a,b){return a|b}),xor:rmw(function(a,b){return a^b}),exchange:rmw(function(a,b){return b}),
compareExchange:function(a,i,e,v){var x=check(a,i),old=a[x],probe=new a.constructor(1);probe[0]=conv(a,e);if(old===probe[0])a[x]=conv(a,v);return old},
load:function(a,i){return a[check(a,i)]},store:function(a,i,v){var x=check(a,i),y=conv(a,v);a[x]=y;return y},
isLockFree:function(n){n=Number(n);return n===1||n===2||n===4||n===8},notify:function(a,i){check(a,i);return 0},
wait:function(){throw new TypeError("Atomics.wait cannot be called in this context")},waitAsync:function(a,i,v,t){var x=check(a,i);if(a[x]!==v)return{async:false,value:"not-equal"};return{async:false,value:"timed-out"}}};
var At={};for(var k in A)V(At,k,A[k]);
Object.defineProperty(At,Symbol.toStringTag,{value:"Atomics",configurable:true});
V(G,"Atomics",At);
})(globalThis);
