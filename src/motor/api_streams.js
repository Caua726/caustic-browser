// Copies of values by the structured clone rules, Blob and File over real bytes, and the Streams
// standard. Everything here is a page's ordinary JavaScript on top of the engine.
(function(G){
if(typeof DOMException!=="function")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var tag=function(C,n){Object.defineProperty(C.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var DE=function(m,n){return new DOMException(m,n)};
var NC=function(what){throw DE("Failed to execute 'structuredClone' on 'Window': "+what+" could not be cloned.","DataCloneError")};
var errs={Error:Error,EvalError:EvalError,RangeError:RangeError,ReferenceError:ReferenceError,SyntaxError:SyntaxError,TypeError:TypeError,URIError:URIError};
var TA=Object.getPrototypeOf(Uint8Array);
var clone=function(v,seen,moved){
  if(typeof v==="function")NC(String(v));
  if(typeof v==="symbol")NC(String(v));
  if(v===null||typeof v!=="object")return v;
  if(seen.has(v))return seen.get(v);
  var r,kind=Object.prototype.toString.call(v);
  if(v instanceof Date){r=new Date(v.getTime());seen.set(v,r);return r}
  if(v instanceof RegExp){r=new RegExp(v.source,v.flags);seen.set(v,r);return r}
  if(kind==="[object Boolean]"){r=new Boolean(v.valueOf());seen.set(v,r);return r}
  if(kind==="[object Number]"){r=new Number(v.valueOf());seen.set(v,r);return r}
  if(kind==="[object String]"){r=new String(v.valueOf());seen.set(v,r);return r}
  if(kind==="[object BigInt]"){r=Object(v.valueOf());seen.set(v,r);return r}
  if(v instanceof ArrayBuffer){r=moved&&moved.indexOf(v)>=0?v:v.slice(0);seen.set(v,r);return r}
  if(ArrayBuffer.isView(v)){var b=clone(v.buffer,seen,moved);r=v instanceof DataView?new DataView(b,v.byteOffset,v.byteLength):new v.constructor(b,v.byteOffset,v.length);seen.set(v,r);return r}
  if(v instanceof Map){r=new Map;seen.set(v,r);v.forEach(function(x,k){r.set(clone(k,seen,moved),clone(x,seen,moved))});return r}
  if(v instanceof Set){r=new Set;seen.set(v,r);v.forEach(function(x){r.add(clone(x,seen,moved))});return r}
  if(v instanceof Blob){r=v instanceof File?new File([v],v.name,{type:v.type,lastModified:v.lastModified}):new Blob([v],{type:v.type});seen.set(v,r);return r}
  if(v instanceof Error){var C=errs[v.name]||Error;r=Object.create(C.prototype);seen.set(v,r);V(r,"message",String(v.message===undefined?"":v.message));V(r,"stack",v.stack);if("cause"in v)V(r,"cause",clone(v.cause,seen,moved));return r}
  if(v instanceof DOMException){r=new DOMException(v.message,v.name);seen.set(v,r);return r}
  if(Array.isArray(v)){r=new Array(v.length);seen.set(v,r)}
  else{
    if(typeof Node==="function"&&v instanceof Node)NC(v.constructor.name+" object");
    if(kind!=="[object Object]"&&!(kind==="[object Arguments]"))NC("#<"+(v.constructor&&v.constructor.name||"Object")+">");
    if(v instanceof WeakMap||v instanceof WeakSet||v instanceof Promise)NC("#<"+v.constructor.name+">");
    r={};seen.set(v,r);
  }
  var ks=Object.keys(v);
  for(var i=0;i<ks.length;i++)r[ks[i]]=clone(v[ks[i]],seen,moved);
  return r;
};
G.structuredClone=function structuredClone(v,o){
  if(arguments.length<1)throw new TypeError("Failed to execute 'structuredClone' on 'Window': 1 argument required, but only 0 present.");
  return clone(v,new Map,o&&o.transfer);
};
G.__clone=function(v){return clone(v,new Map)};

// Bytes of whatever a Blob is made of.
var bytesOfPart=function(x,native){
  if(x instanceof Blob)return x._b;
  if(x instanceof ArrayBuffer)return new Uint8Array(x);
  if(ArrayBuffer.isView(x))return new Uint8Array(x.buffer,x.byteOffset,x.byteLength);
  var s=String(x);
  if(native==="native")s=s.replace(/\r\n|\r|\n/g,"\n");
  return new Uint8Array(__utf8Bytes(s));
};
var Blob=function Blob(parts,o){
  if(!new.target)throw new TypeError("Failed to construct 'Blob': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(parts!==undefined&&parts!==null&&(typeof parts!=="object"&&typeof parts!=="function"))throw new TypeError("Failed to construct 'Blob': The provided value cannot be converted to a sequence.");
  if(parts!==undefined&&parts!==null&&typeof parts[Symbol.iterator]!=="function")throw new TypeError("Failed to construct 'Blob': The object must have a callable @@iterator property.");
  var all=[],n=0;
  if(parts)for(var p of parts){var b=bytesOfPart(p,o&&o.endings);all.push(b);n+=b.length}
  var u=new Uint8Array(n),at=0;
  for(var i=0;i<all.length;i++){u.set(all[i],at);at+=all[i].length}
  V(this,"_b",u);
  var t=o&&o.type!==undefined?String(o.type):"";
  V(this,"_ty",/^[\x20-\x7e]*$/.test(t)?t.toLowerCase():"");
};
acc(Blob.prototype,"size",function(){return this._b.length});
acc(Blob.prototype,"type",function(){return this._ty});
Object.defineProperty(Blob.prototype,"_t",{get:function(){return __utf8Text(this._b)},configurable:true});
V(Blob.prototype,"text",function(){return Promise.resolve(new TextDecoder().decode(this._b))});
V(Blob.prototype,"arrayBuffer",function(){var b=this._b;return Promise.resolve(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))});
V(Blob.prototype,"bytes",function(){return Promise.resolve(this._b.slice())});
V(Blob.prototype,"slice",function(a,b,t){var n=this._b.length,rel=function(v,d){v=v===undefined?d:Math.trunc(Number(v))||0;return v<0?Math.max(n+v,0):Math.min(v,n)},s=rel(a,0),e=rel(b,n);var r=new Blob([],{type:t===undefined?"":t});V(r,"_b",this._b.subarray(s,Math.max(s,e)));return r});
V(Blob.prototype,"stream",function(){var b=this._b;return new ReadableStream({type:"bytes",start:function(c){if(b.length)c.enqueue(b.slice());c.close()}})});
tag(Blob,"Blob");
V(G,"Blob",Blob);
var File=function File(parts,name,o){
  if(!new.target)throw new TypeError("Failed to construct 'File': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(arguments.length<2)throw new TypeError("Failed to construct 'File': 2 arguments required, but only "+arguments.length+" present.");
  var b=new Blob(parts,o);V(this,"_b",b._b);V(this,"_ty",b._ty);V(this,"_nm",String(name));V(this,"_lm",o&&o.lastModified!==undefined?Number(o.lastModified):Date.now());
};
File.prototype=Object.create(Blob.prototype);V(File.prototype,"constructor",File);Object.setPrototypeOf(File,Blob);
acc(File.prototype,"name",function(){return this._nm});acc(File.prototype,"lastModified",function(){return this._lm});acc(File.prototype,"webkitRelativePath",function(){return""});
tag(File,"File");V(G,"File",File);

var latin=function(b){var s="";for(var i=0;i<b.length;i+=4096)s+=String.fromCharCode.apply(null,b.subarray(i,i+4096));return s};
var FR=function FileReader(){V(this,"_s",0);V(this,"_r",null);V(this,"_e",null);V(this,"_t",0);this.onload=this.onloadend=this.onloadstart=this.onprogress=this.onerror=this.onabort=null;V(this,"_l",Object.create(null))};
acc(FR.prototype,"readyState",function(){return this._s});acc(FR.prototype,"result",function(){return this._r});acc(FR.prototype,"error",function(){return this._e});
V(FR.prototype,"addEventListener",function(t,f){(this._l[t]=this._l[t]||[]).push(f)});
V(FR.prototype,"removeEventListener",function(t,f){var a=this._l[t];if(a){var i=a.indexOf(f);if(i>=0)a.splice(i,1)}});
V(FR.prototype,"dispatchEvent",function(e){var s=this;V(e,"target",s);(s._l[e.type]||[]).slice().forEach(function(f){f.call(s,e)});if(s["on"+e.type])s["on"+e.type].call(s,e);return true});
var frFire=function(fr,t,n){var e=new ProgressEvent(t,{lengthComputable:true,loaded:n,total:n});fr.dispatchEvent(e)};
var frRead=function(name,make){V(FR.prototype,name,function(b,enc){
  if(!(b instanceof Blob))throw new TypeError("Failed to execute '"+name+"' on 'FileReader': parameter 1 is not of type 'Blob'.");
  if(this._s===1)throw DE("Failed to execute '"+name+"' on 'FileReader': The object is already busy reading Blobs.","InvalidStateError");
  var s=this,t=++s._t;s._s=1;s._r=null;s._e=null;
  setTimeout(function(){if(s._t!==t)return;frFire(s,"loadstart",0);setTimeout(function(){if(s._t!==t)return;var made=make(b,enc);frFire(s,"progress",b.size);s._s=2;s._r=made;frFire(s,"load",b.size);if(s._s===2)frFire(s,"loadend",b.size)},0)},0);
})};
frRead("readAsText",function(b,enc){return new TextDecoder(enc||"utf-8").decode(b._b)});
frRead("readAsArrayBuffer",function(b){var u=b._b;return u.buffer.slice(u.byteOffset,u.byteOffset+u.length)});
frRead("readAsBinaryString",function(b){return latin(b._b)});
frRead("readAsDataURL",function(b){return"data:"+(b.type||"application/octet-stream")+";base64,"+btoa(latin(b._b))});
V(FR.prototype,"abort",function(){if(this._s!==1){return}this._t++;this._s=2;this._r=null;this._e=DE("The operation was aborted","AbortError");frFire(this,"abort",0);frFire(this,"loadend",0)});
[["EMPTY",0],["LOADING",1],["DONE",2]].forEach(function(p){FR[p[0]]=p[1];FR.prototype[p[0]]=p[1]});
tag(FR,"FileReader");V(G,"FileReader",FR);

// ── Streams ──
var P=function(f){return new Promise(f)},OK=function(v){return Promise.resolve(v)},NO=function(e){return Promise.reject(e)};
var deferred=function(){var d={};d.p=new Promise(function(a,b){d.ok=a;d.no=b});d.p.catch(function(){});return d};
var call=function(o,n,args,dflt){if(!o||o[n]===undefined||o[n]===null)return dflt===undefined?undefined:dflt;if(typeof o[n]!=="function")throw new TypeError(n+" is not a function");return o[n].apply(o,args)};
var pcall=function(o,n,args){try{return OK(call(o,n,args))}catch(e){return NO(e)}};
var strategy=function(s,dflt){
  var hwm=s&&s.highWaterMark!==undefined?Number(s.highWaterMark):dflt;
  if(hwm!==hwm||hwm<0)throw new RangeError("Failed to construct 'ReadableStream': A queuing strategy's highWaterMark property must be a nonnegative, non-NaN number");
  var size=s&&s.size;
  if(size!==undefined&&typeof size!=="function")throw new TypeError("size is not a function");
  return{hwm:hwm,size:size};
};
var CQS=function CountQueuingStrategy(o){if(!o||o.highWaterMark===undefined)throw new TypeError("Failed to construct 'CountQueuingStrategy': Failed to read the 'highWaterMark' property from 'QueuingStrategyInit': Required member is undefined.");V(this,"_h",Number(o.highWaterMark))};
acc(CQS.prototype,"highWaterMark",function(){return this._h});acc(CQS.prototype,"size",function(){return function size(){return 1}});tag(CQS,"CountQueuingStrategy");V(G,"CountQueuingStrategy",CQS);
var BQS=function ByteLengthQueuingStrategy(o){if(!o||o.highWaterMark===undefined)throw new TypeError("Failed to construct 'ByteLengthQueuingStrategy': Failed to read the 'highWaterMark' property from 'QueuingStrategyInit': Required member is undefined.");V(this,"_h",Number(o.highWaterMark))};
acc(BQS.prototype,"highWaterMark",function(){return this._h});acc(BQS.prototype,"size",function(){return function size(c){return c.byteLength}});tag(BQS,"ByteLengthQueuingStrategy");V(G,"ByteLengthQueuingStrategy",BQS);

// One piece of state behind a readable stream.
var RS=function ReadableStream(src,st){
  if(!new.target)throw new TypeError("Failed to construct 'ReadableStream': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(src===null)throw new TypeError("Failed to construct 'ReadableStream': The provided value is not an object");
  var bytes=src&&src.type!==undefined&&src.type!==null;
  if(bytes&&String(src.type)!=="bytes")throw new RangeError("Failed to construct 'ReadableStream': Invalid type is specified");
  if(bytes&&st&&st.size!==undefined)throw new RangeError("Failed to construct 'ReadableStream': The strategy for a byte stream cannot have a size function");
  var S=strategy(st,bytes?0:1);
  var s={state:"readable",q:[],qs:0,reader:null,err:undefined,src:src,pulling:false,again:false,started:false,closing:false,hwm:S.hwm,size:S.size,bytes:bytes,disturbed:false,reads:[],byob:[]};
  V(this,"_s",s);
  var c=bytes?Object.create(RBC.prototype):Object.create(RDC.prototype);V(c,"_s",s);s.ctl=c;
  var started;
  try{started=call(src,"start",[c])}catch(e){s.state="errored";s.err=e;throw e}
  OK(started).then(function(){s.started=true;pullIf(s)},function(e){rsError(s,e)});
};
var desired=function(s){if(s.state==="errored")return null;if(s.state==="closed")return 0;return s.hwm-s.qs};
var shouldPull=function(s){
  if(s.state!=="readable"||!s.started||s.closing)return false;
  if(s.reads.length>0||s.byob.length>0)return true;
  return desired(s)>0;
};
var pullIf=function(s){
  if(!shouldPull(s))return;
  if(s.pulling){s.again=true;return}
  s.pulling=true;
  pcall(s.src,"pull",[s.ctl]).then(function(){s.pulling=false;if(s.again){s.again=false;pullIf(s)}},function(e){rsError(s,e)});
};
var rsClose=function(s){
  s.state="closed";
  s.reads.splice(0).forEach(function(d){d.ok({done:true,value:undefined})});
  s.byob.splice(0).forEach(function(d){d.ok({done:true,value:new d.view.constructor(d.view.buffer,d.view.byteOffset,0)})});
  if(s.reader)s.reader._cl.ok(undefined);
};
var rsError=function(s,e){
  if(s.state!=="readable")return;
  s.state="errored";s.err=e;s.q=[];s.qs=0;
  s.reads.splice(0).forEach(function(d){d.no(e)});
  s.byob.splice(0).forEach(function(d){d.no(e)});
  if(s.reader)s.reader._cl.no(e);
};
var fillByob=function(s){
  while(s.byob.length&&s.q.length){
    var d=s.byob[0],room=d.view.byteLength-d.got,src=s.q[0].v,n=Math.min(room,src.length);
    new Uint8Array(d.view.buffer,d.view.byteOffset+d.got,n).set(src.subarray(0,n));
    d.got+=n;s.qs-=n;
    if(n===src.length)s.q.shift();else s.q[0].v=src.subarray(n);
    if(d.got>=d.min){s.byob.shift();var unit=d.view.BYTES_PER_ELEMENT||1;d.ok({done:false,value:d.view instanceof DataView?new DataView(d.view.buffer,d.view.byteOffset,d.got):new d.view.constructor(d.view.buffer,d.view.byteOffset,Math.floor(d.got/unit))})}
  }
  if(s.closing&&!s.q.length){s.closing=false;rsCancelled(s)}
};
var rsCancelled=function(s){rsClose(s)};
var RDC=function ReadableStreamDefaultController(){throw new TypeError("Illegal constructor")};
acc(RDC.prototype,"desiredSize",function(){return desired(this._s)});
V(RDC.prototype,"enqueue",function(v){
  var s=this._s;
  if(s.closing||s.state!=="readable")throw new TypeError("Failed to execute 'enqueue' on 'ReadableStreamDefaultController': Cannot enqueue a chunk into a readable stream that is closed or has been requested to be closed");
  if(s.reads.length){s.reads.shift().ok({done:false,value:v})}
  else{
    var n=1;
    if(s.size){try{n=Number(s.size(v))}catch(e){rsError(s,e);throw e}}
    if(n!==n||n<0||n===Infinity){var er=new RangeError("Failed to execute 'enqueue' on 'ReadableStreamDefaultController': The return value of a queuing strategy's size function must be a finite, non-NaN, non-negative number");rsError(s,er);throw er}
    s.q.push({v:v,n:n});s.qs+=n;
  }
  pullIf(s);
});
V(RDC.prototype,"close",function(){var s=this._s;if(s.closing||s.state!=="readable")throw new TypeError("Cannot close a readable stream that is closed or has been requested to be closed");if(s.q.length){s.closing=true}else rsClose(s)});
V(RDC.prototype,"error",function(e){rsError(this._s,e)});
tag(RDC,"ReadableStreamDefaultController");V(G,"ReadableStreamDefaultController",RDC);
var RBC=function ReadableByteStreamController(){throw new TypeError("Illegal constructor")};
acc(RBC.prototype,"desiredSize",function(){return desired(this._s)});
acc(RBC.prototype,"byobRequest",function(){return null});
V(RBC.prototype,"enqueue",function(v){
  var s=this._s;
  if(!ArrayBuffer.isView(v))throw new TypeError("Failed to execute 'enqueue' on 'ReadableByteStreamController': parameter 1 is not of type 'ArrayBufferView'.");
  if(v.byteLength===0)throw new TypeError("Failed to execute 'enqueue' on 'ReadableByteStreamController': chunk ArrayBufferView is empty");
  if(s.closing||s.state!=="readable")throw new TypeError("Failed to execute 'enqueue' on 'ReadableByteStreamController': Cannot enqueue a chunk into a readable stream that is closed or has been requested to be closed");
  var u=new Uint8Array(v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength));
  if(s.reads.length){s.reads.shift().ok({done:false,value:u})}
  else{s.q.push({v:u,n:u.length});s.qs+=u.length;fillByob(s)}
  pullIf(s);
});
V(RBC.prototype,"close",function(){var s=this._s;if(s.closing||s.state!=="readable")throw new TypeError("Cannot close a readable stream that is closed or has been requested to be closed");if(s.q.length){s.closing=true}else rsClose(s)});
V(RBC.prototype,"error",function(e){rsError(this._s,e)});
tag(RBC,"ReadableByteStreamController");V(G,"ReadableByteStreamController",RBC);

var rsRead=function(s){
  s.disturbed=true;
  if(s.state==="closed")return OK({done:true,value:undefined});
  if(s.state==="errored")return NO(s.err);
  if(s.q.length){
    var e=s.q.shift();s.qs-=e.n;
    if(s.closing&&!s.q.length){s.closing=false;rsClose(s)}else pullIf(s);
    return OK({done:false,value:e.v});
  }
  var d=deferred();s.reads.push(d);pullIf(s);return d.p;
};
var rsCancel=function(s,why){
  s.disturbed=true;
  if(s.state==="closed")return OK(undefined);
  if(s.state==="errored")return NO(s.err);
  s.q=[];s.qs=0;s.closing=false;rsClose(s);
  return pcall(s.src,"cancel",[why]).then(function(){});
};
var lockErr="Failed to execute 'getReader' on 'ReadableStream': ReadableStreamDefaultReader constructor can only accept readable streams that are not yet locked to a reader";
var attach=function(r,st){var s=st._s;if(s.reader)throw new TypeError(lockErr);V(r,"_s",s);s.reader=r;V(r,"_cl",deferred());if(s.state==="closed")r._cl.ok(undefined);else if(s.state==="errored")r._cl.no(s.err)};
var RDR=function ReadableStreamDefaultReader(st){if(!(st instanceof RS))throw new TypeError("Failed to construct 'ReadableStreamDefaultReader': parameter 1 is not of type 'ReadableStream'.");attach(this,st)};
var released=function(){return new TypeError("Failed to execute 'read' on 'ReadableStreamDefaultReader': This readable stream reader has been released and cannot be used to read from its previous owner stream")};
var common={closed:function(){return this._cl.p},cancel:function(w){if(!this._s)return NO(released());return rsCancel(this._s,w)},releaseLock:function(){var s=this._s;if(!s)return;var er=new TypeError("Reader was released and can no longer be used to monitor the stream's closedness");if(s.state==="readable")this._cl.no(er);else{V(this,"_cl",deferred());this._cl.no(er)}s.reads.splice(0).forEach(function(d){d.no(new TypeError("Releasing Default reader"))});s.byob.splice(0).forEach(function(d){d.no(new TypeError("Releasing BYOB reader"))});s.reader=null;V(this,"_s",null)}};
acc(RDR.prototype,"closed",common.closed);V(RDR.prototype,"cancel",common.cancel);V(RDR.prototype,"releaseLock",common.releaseLock);
V(RDR.prototype,"read",function(){if(!this._s)return NO(released());return rsRead(this._s)});
tag(RDR,"ReadableStreamDefaultReader");V(G,"ReadableStreamDefaultReader",RDR);
var RBR=function ReadableStreamBYOBReader(st){if(!(st instanceof RS))throw new TypeError("Failed to construct 'ReadableStreamBYOBReader': parameter 1 is not of type 'ReadableStream'.");if(!st._s.bytes)throw new TypeError("Failed to execute 'getReader' on 'ReadableStream': Cannot use a BYOB reader with a non-byte stream");attach(this,st)};
acc(RBR.prototype,"closed",common.closed);V(RBR.prototype,"cancel",common.cancel);V(RBR.prototype,"releaseLock",common.releaseLock);
V(RBR.prototype,"read",function(view,o){
  if(!this._s)return NO(released());
  if(!ArrayBuffer.isView(view))return NO(new TypeError("Failed to execute 'read' on 'ReadableStreamBYOBReader': parameter 1 is not of type 'ArrayBufferView'."));
  if(view.byteLength===0)return NO(new TypeError("Failed to execute 'read' on 'ReadableStreamBYOBReader': This readable stream reader cannot be used to read into an empty view"));
  var s=this._s;s.disturbed=true;
  if(s.state==="errored")return NO(s.err);
  var unit=view.BYTES_PER_ELEMENT||1,min=(o&&o.min!==undefined?Number(o.min):1)*unit;
  if(s.state==="closed")return OK({done:true,value:new view.constructor(view.buffer,view.byteOffset,0)});
  var d=deferred();d.view=view;d.got=0;d.min=min;s.byob.push(d);fillByob(s);pullIf(s);return d.p;
});
tag(RBR,"ReadableStreamBYOBReader");V(G,"ReadableStreamBYOBReader",RBR);
acc(RS.prototype,"locked",function(){return this._s.reader!==null});
V(RS.prototype,"getReader",function(o){
  var mode=o&&o.mode;
  if(mode===undefined)return new RDR(this);
  if(String(mode)==="byob")return new RBR(this);
  throw new TypeError("Failed to execute 'getReader' on 'ReadableStream': Failed to read the 'mode' property from 'ReadableStreamGetReaderOptions': The provided value '"+mode+"' is not a valid enum value of type ReadableStreamReaderMode.");
});
V(RS.prototype,"cancel",function(w){if(this._s.reader)return NO(new TypeError("Failed to execute 'cancel' on 'ReadableStream': Cannot cancel a locked stream"));return rsCancel(this._s,w)});
V(RS.prototype,"tee",function(){
  if(this._s.reader)throw new TypeError("Failed to execute 'tee' on 'ReadableStream': Cannot tee a stream that already has a reader");
  var r=this.getReader(),byteS=this._s.bytes,ca,cb,cancelledA=false,cancelledB=false,whyA,whyB,reading=false,again=false,dc=deferred();
  var pull=function(){
    if(reading){again=true;return OK()}
    reading=true;
    r.read().then(function(x){
      if(x.done){if(!cancelledA)ca.close();if(!cancelledB)cb.close();dc.ok();return}
      var a=x.value,b=byteS?a.slice():a;
      if(!cancelledA)ca.enqueue(a);
      if(!cancelledB)cb.enqueue(b);
      reading=false;
      if(again){again=false;pull()}
    },function(e){ca.error(e);cb.error(e);dc.ok()});
    return OK();
  };
  var mk=function(start,cancel){var u={start:start,pull:pull,cancel:cancel};if(byteS)u.type="bytes";return new RS(u)};
  var a=mk(function(c){ca=c},function(w){cancelledA=true;whyA=w;if(cancelledB)return r.cancel([whyA,whyB]).then(dc.ok);return dc.p});
  var b=mk(function(c){cb=c},function(w){cancelledB=true;whyB=w;if(cancelledA)return r.cancel([whyA,whyB]).then(dc.ok);return dc.p});
  return[a,b];
});
V(RS.prototype,"pipeTo",function(dest,o){
  if(!(this instanceof RS))return NO(new TypeError("Illegal invocation"));
  if(!(dest instanceof WS))return NO(new TypeError("Failed to execute 'pipeTo' on 'ReadableStream': Failed to convert value to 'WritableStream'."));
  if(this.locked)return NO(new TypeError("Failed to execute 'pipeTo' on 'ReadableStream': Cannot pipe a locked stream"));
  if(dest.locked)return NO(new TypeError("Failed to execute 'pipeTo' on 'ReadableStream': Cannot pipe to a locked stream"));
  o=o||{};
  var r=this.getReader(),w=dest.getWriter(),done=false,sig=o.signal,src=this;
  return P(function(ok,no){
    var finish=function(err,has){if(done)return;done=true;if(sig&&onab)sig.removeEventListener("abort",onab);r.releaseLock();w.releaseLock();if(has)no(err);else ok()};
    var shut=function(act,err,has){if(done)return;act().then(function(){finish(err,has)},function(e){finish(has?err:e,true)})};
    var onab=null;
    if(sig){
      onab=function(){var why=sig.reason;var acts=[];if(!o.preventAbort)acts.push(w.abort(why));if(!o.preventCancel)acts.push(r.cancel(why));shut(function(){return Promise.all(acts)},why,true)};
      if(sig.aborted){onab();return}
      sig.addEventListener("abort",onab);
    }
    r.closed.catch(function(e){if(done)return;if(!o.preventAbort)shut(function(){return w.abort(e)},e,true);else finish(e,true)});
    w.closed.catch(function(e){if(done)return;if(!o.preventCancel)shut(function(){return r.cancel(e)},e,true);else finish(e,true)});
    var step=function(){
      if(done)return;
      w.ready.then(function(){
        if(done)return;
        return r.read().then(function(x){
          if(done)return;
          if(x.done){if(!o.preventClose)shut(function(){return w.close()});else finish();return}
          w.write(x.value).catch(function(){});
          step();
        });
      }).catch(function(){});
    };
    step();
  });
});
V(RS.prototype,"pipeThrough",function(t,o){
  if(!t||!t.readable||!t.writable)throw new TypeError("Failed to execute 'pipeThrough' on 'ReadableStream': Failed to read the 'writable' property from 'ReadableWritablePair': Required member is undefined.");
  if(this.locked)throw new TypeError("Failed to execute 'pipeThrough' on 'ReadableStream': Cannot pipe a locked stream");
  if(t.writable.locked)throw new TypeError("Failed to execute 'pipeThrough' on 'ReadableStream': Cannot pipe to a locked stream");
  var pr=this.pipeTo(t.writable,o);pr.catch(function(){});return t.readable;
});
var AIP=Object.create(Object.getPrototypeOf(Object.getPrototypeOf(async function*(){}.prototype)));
V(AIP,"next",function(){var s=this;if(s._q){return s._q=s._q.then(function(){return one(s)},function(){return one(s)})}return s._q=one(s)});
var one=function(s){if(s._done)return OK({done:true,value:undefined});return s._r.read().then(function(x){if(x.done){s._done=true;s._r.releaseLock()}return x},function(e){s._done=true;s._r.releaseLock();throw e})};
V(AIP,"return",function(v){var s=this;if(s._done)return OK({done:true,value:v});s._done=true;if(s._keep){s._r.releaseLock();return OK({done:true,value:v})}var c=s._r.cancel(v);s._r.releaseLock();return c.then(function(){return{done:true,value:v}})});
var iter=function(o){var it=Object.create(AIP);V(it,"_r",this.getReader());V(it,"_keep",!!(o&&o.preventCancel));V(it,"_done",false);V(it,"_q",null);return it};
V(RS.prototype,"values",iter);V(RS.prototype,Symbol.asyncIterator,iter);
V(RS,"from",function(src){
  if(src===null||src===undefined)throw new TypeError("Failed to execute 'from' on 'ReadableStream': The provided value is not iterable");
  var make=src[Symbol.asyncIterator]||src[Symbol.iterator];
  if(typeof make!=="function")throw new TypeError("Failed to execute 'from' on 'ReadableStream': The provided value is not iterable");
  var it=make.call(src);
  return new RS({pull:function(c){return OK(it.next()).then(function(x){if(x.done)c.close();else return OK(x.value).then(function(v){c.enqueue(v)})})},cancel:function(w){return it.return?OK(it.return(w)):undefined}},{highWaterMark:0});
});
tag(RS,"ReadableStream");V(G,"ReadableStream",RS);
G.__streamDisturbed=function(st){return st._s.disturbed};

// Writable streams.
var WS=function WritableStream(sink,st){
  if(!new.target)throw new TypeError("Failed to construct 'WritableStream': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(sink===null)throw new TypeError("Failed to construct 'WritableStream': The provided value is not an object");
  if(sink&&sink.type!==undefined)throw new RangeError("Failed to construct 'WritableStream': Invalid type is specified");
  var S=strategy(st,1);
  var ac=new AbortController();
  var s={state:"writable",q:[],qs:0,sink:sink,hwm:S.hwm,size:S.size,started:false,writer:null,err:undefined,inflight:null,closeReq:null,closeFlight:null,abort:null,ac:ac,back:false};
  V(this,"_s",s);
  var c=Object.create(WDC.prototype);V(c,"_s",s);s.ctl=c;
  s.back=wsDesired(s)<=0;
  var started;
  try{started=call(sink,"start",[c])}catch(e){s.state="errored";s.err=e;throw e}
  OK(started).then(function(){s.started=true;wsAdvance(s)},function(e){s.started=true;wsDealError(s,e)});
};
var wsDesired=function(s){return s.hwm-s.qs};
var wsBackpressure=function(s){
  if(s.closeReq||s.state!=="writable")return;
  var b=wsDesired(s)<=0;
  if(b===s.back)return;
  s.back=b;
  if(s.writer){if(b)V(s.writer,"_rd",deferred());else s.writer._rd.ok(undefined)}
};
var wsDealError=function(s,e){if(s.state==="writable")wsStartErroring(s,e);else wsFinishErroring(s)};
var wsStartErroring=function(s,e){
  s.state="erroring";s.err=e;
  if(s.writer){V(s.writer,"_rd",deferred());s.writer._rd.no(e)}
  if(!s.inflight&&!s.closeFlight&&s.started)wsFinishErroring(s);
};
var wsFinishErroring=function(s){
  s.state="errored";s.q=[];s.qs=0;
  if(s.writer){s.writer._cl.no(s.err)}
  if(s.closeReq&&!s.closeFlight){s.closeReq.no(s.err);s.closeReq=null}
  var a=s.abort;
  if(!a)return;
  s.abort=null;
  if(a.wasErroring){a.d.no(s.err);return}
  pcall(s.sink,"abort",[a.why]).then(function(){a.d.ok()},function(e){a.d.no(e)});
};
var wsAdvance=function(s){
  if(!s.started||s.inflight||s.closeFlight)return;
  if(s.state==="erroring"){wsFinishErroring(s);return}
  if(s.state!=="writable")return;
  if(!s.q.length){
    if(s.closeReq){
      s.closeFlight=s.closeReq;s.closeReq=null;
      pcall(s.sink,"close",[]).then(function(){
        s.closeFlight.ok();s.closeFlight=null;
        if(s.state==="erroring"){s.err=undefined;if(s.abort){s.abort.d.ok();s.abort=null}}
        s.state="closed";
        if(s.writer)s.writer._cl.ok();
      },function(e){s.closeFlight.no(e);s.closeFlight=null;if(s.abort){s.abort.d.no(e);s.abort=null}wsDealError(s,e)});
    }
    return;
  }
  var e=s.q[0];
  s.inflight=e;
  pcall(s.sink,"write",[e.v,s.ctl]).then(function(){
    s.inflight=null;s.q.shift();s.qs-=e.n;e.d.ok();
    wsBackpressure(s);wsAdvance(s);
  },function(er){s.inflight=null;e.d.no(er);wsDealError(s,er)});
};
var wsAbort=function(s,why){
  if(s.state==="closed"||s.state==="errored")return OK();
  s.ac.abort(why);
  if(s.abort)return s.abort.d.p;
  var was=s.state==="erroring",d=deferred();
  s.abort={d:d,why:why,wasErroring:was};
  if(!was)wsStartErroring(s,why);
  return d.p;
};
var wsClose=function(s){
  if(s.state==="closed"||s.state==="errored")return NO(new TypeError("Cannot close a CLOSED or ERRORED writable stream"));
  if(s.closeReq||s.closeFlight)return NO(new TypeError("Cannot close an already closing stream"));
  var d=deferred();s.closeReq=d;
  if(s.back&&s.writer&&s.state==="writable"){s.writer._rd.ok(undefined)}
  wsAdvance(s);
  return d.p;
};
var WDC=function WritableStreamDefaultController(){throw new TypeError("Illegal constructor")};
acc(WDC.prototype,"signal",function(){return this._s.ac.signal});
V(WDC.prototype,"error",function(e){var s=this._s;if(s.state==="writable")wsStartErroring(s,e)});
tag(WDC,"WritableStreamDefaultController");V(G,"WritableStreamDefaultController",WDC);
acc(WS.prototype,"locked",function(){return this._s.writer!==null});
V(WS.prototype,"abort",function(w){if(this._s.writer)return NO(new TypeError("Failed to execute 'abort' on 'WritableStream': Cannot abort a locked stream"));return wsAbort(this._s,w)});
V(WS.prototype,"close",function(){if(this._s.writer)return NO(new TypeError("Failed to execute 'close' on 'WritableStream': Cannot close a locked stream"));return wsClose(this._s)});
V(WS.prototype,"getWriter",function(){return new WDW(this)});
tag(WS,"WritableStream");V(G,"WritableStream",WS);
var WDW=function WritableStreamDefaultWriter(st){
  if(!(st instanceof WS))throw new TypeError("Failed to construct 'WritableStreamDefaultWriter': parameter 1 is not of type 'WritableStream'.");
  var s=st._s;
  if(s.writer)throw new TypeError("Failed to execute 'getWriter' on 'WritableStream': Cannot create writer when WritableStream is locked");
  V(this,"_s",s);s.writer=this;
  V(this,"_rd",deferred());V(this,"_cl",deferred());
  if(s.state==="writable"){if(!s.back||s.closeReq)this._rd.ok(undefined)}
  else if(s.state==="erroring"){this._rd.no(s.err)}
  else if(s.state==="closed"){this._rd.ok(undefined);this._cl.ok(undefined)}
  else{this._rd.no(s.err);this._cl.no(s.err)}
};
var gone=function(){return new TypeError("This writable stream writer has been released and cannot be used to monitor the stream's state")};
acc(WDW.prototype,"closed",function(){return this._s?this._cl.p:NO(gone())});
acc(WDW.prototype,"ready",function(){return this._s?this._rd.p:NO(gone())});
acc(WDW.prototype,"desiredSize",function(){var s=this._s;if(!s)throw new TypeError("Cannot read desiredSize of a released writer");if(s.state==="errored"||s.state==="erroring")return null;if(s.state==="closed")return 0;return wsDesired(s)});
V(WDW.prototype,"abort",function(w){if(!this._s)return NO(gone());return wsAbort(this._s,w)});
V(WDW.prototype,"close",function(){if(!this._s)return NO(gone());return wsClose(this._s)});
V(WDW.prototype,"releaseLock",function(){var s=this._s;if(!s)return;var er=new TypeError("This writable stream writer has been released and cannot be used to monitor the stream's state");if(s.state==="writable"||s.state==="erroring"){V(this,"_cl",deferred());this._cl.no(er)}else{V(this,"_cl",deferred());this._cl.no(er)}V(this,"_rd",deferred());this._rd.no(er);s.writer=null;V(this,"_s",null)});
V(WDW.prototype,"write",function(v){
  var s=this._s;
  if(!s)return NO(new TypeError("Cannot write to a released writer"));
  var n=1;
  if(s.size){try{n=Number(s.size(v))}catch(e){if(s.state==="writable")wsStartErroring(s,e);return NO(e)}}
  if(s.state==="closed"||s.closeReq||s.closeFlight)return NO(new TypeError("Cannot write to a closing writable stream"));
  if(s.state!=="writable")return NO(s.err);
  var d=deferred();s.q.push({v:v,n:n,d:d});s.qs+=n;wsBackpressure(s);wsAdvance(s);return d.p;
});
tag(WDW,"WritableStreamDefaultWriter");V(G,"WritableStreamDefaultWriter",WDW);

// Transform streams: a writable side whose chunks a transformer turns into the readable side's.
var TS=function TransformStream(tr,ws,rs){
  if(!new.target)throw new TypeError("Failed to construct 'TransformStream': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(tr===null)throw new TypeError("Failed to construct 'TransformStream': The provided value is not an object");
  if(tr&&tr.readableType!==undefined)throw new RangeError("Failed to construct 'TransformStream': Invalid readableType specified");
  if(tr&&tr.writableType!==undefined)throw new RangeError("Failed to construct 'TransformStream': Invalid writableType specified");
  var c=Object.create(TDC.prototype),start=deferred(),rc,back=true,backD=deferred(),self=this;
  var S={tr:tr};V(c,"_t",S);
  var setBack=function(b){if(b===back)return;if(back)backD.ok();back=b;if(b)backD=deferred()};
  S.setBack=setBack;
  var transform=function(ch){if(tr&&typeof tr.transform==="function")return pcall(tr,"transform",[ch,c]);try{c.enqueue(ch);return OK()}catch(e){return NO(e)}};
  var wr=new WS({
    start:function(){return start.p},
    write:function(ch){
      var fail=function(e){S.err(e);throw e};
      if(back)return backD.p.then(function(){if(wr._s.state==="erroring")throw wr._s.err;return transform(ch).catch(fail)});
      return transform(ch).catch(fail);
    },
    abort:function(why){S.err(why);return OK()},
    close:function(){return pcall(tr,"flush",[c]).then(function(){if(rd._s.state==="errored")throw rd._s.err;if(rd._s.state==="readable"&&!rd._s.closing)rc.close()},function(e){S.err(e);throw e})}
  },ws);
  var rd=new RS({start:function(k){rc=k;return start.p},pull:function(){setBack(false);return backD.p&&OK()},cancel:function(why){if(wr._s.state==="writable")wsStartErroring(wr._s,why);setBack(false);return OK()}},rs);
  S.rc=function(){return rc};S.rd=rd;S.wr=wr;
  S.err=function(e){if(rd._s.state==="readable")rsError(rd._s,e);if(wr._s.state==="writable")wsStartErroring(wr._s,e);setBack(false)};
  setBack(desired(rd._s)<=0);
  V(this,"_r",rd);V(this,"_w",wr);
  var st;try{st=call(tr,"start",[c])}catch(e){start.no(e);throw e}
  OK(st).then(function(){start.ok()},function(e){start.no(e)});
};
acc(TS.prototype,"readable",function(){return this._r});acc(TS.prototype,"writable",function(){return this._w});
tag(TS,"TransformStream");V(G,"TransformStream",TS);
var TDC=function TransformStreamDefaultController(){throw new TypeError("Illegal constructor")};
acc(TDC.prototype,"desiredSize",function(){return desired(this._t.rd._s)});
V(TDC.prototype,"enqueue",function(v){
  var S=this._t,s=S.rd._s;
  if(s.state!=="readable"||s.closing)throw new TypeError("Failed to execute 'enqueue' on 'TransformStreamDefaultController': Cannot enqueue a chunk into a readable stream that is closed or has been requested to be closed");
  try{S.rc().enqueue(v)}catch(e){S.err(e);throw e}
  S.setBack(desired(s)<=0&&s.reads.length===0);
});
V(TDC.prototype,"error",function(e){this._t.err(e)});
V(TDC.prototype,"terminate",function(){var S=this._t,s=S.rd._s;if(s.state==="readable"&&!s.closing)S.rc().close();var er=new TypeError("The stream has been terminated");if(S.wr._s.state==="writable")wsStartErroring(S.wr._s,er);S.setBack(false)});
tag(TDC,"TransformStreamDefaultController");V(G,"TransformStreamDefaultController",TDC);

V(G,"TextEncoderStream",function TextEncoderStream(){if(!new.target)throw new TypeError("Failed to construct 'TextEncoderStream': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");var e=new TextEncoder,t=new TS({transform:function(c,k){var s=String(c);if(s.length)k.enqueue(e.encode(s))}});this.encoding="utf-8";V(this,"readable",t.readable);V(this,"writable",t.writable)});
V(G,"TextDecoderStream",function TextDecoderStream(l,o){if(!new.target)throw new TypeError("Failed to construct 'TextDecoderStream': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");var d=new TextDecoder(l,o),t=new TS({transform:function(c,k){var s=d.decode(c,{stream:true});if(s.length)k.enqueue(s)},flush:function(k){var s=d.decode();if(s.length)k.enqueue(s)}});this.encoding=d.encoding;this.fatal=d.fatal;this.ignoreBOM=d.ignoreBOM;V(this,"readable",t.readable);V(this,"writable",t.writable)});
})(globalThis);
// A request whose body is a stream goes out when the stream has ended.
(function(G){
var f0=G.fetch;
if(typeof f0!=="function")return;
G.fetch=function fetch(u,o){
  var s=o&&o.body;
  if(typeof ReadableStream==="function"&&s instanceof ReadableStream){
    var q;try{q=new Request(u,o)}catch(e){return Promise.reject(e)}
    return q.arrayBuffer().then(function(b){var c=Object.assign({},o);c.body=b;delete c.duplex;return f0(q.url,c)});
  }
  return f0(u,o);
};
})(globalThis);
