// WebAssembly as a page sees it. The interpreter is rt/wasm.cst, reached through __wasm; what lives
// outside the script's heap comes through here as a number and is wrapped once.
(function(G){
if(typeof __wasm!=="function")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var AC=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var tag=function(o,n){Object.defineProperty(o,Symbol.toStringTag,{value:n,configurable:true})};
var keepRefs=[],keepWraps=[];
__wasm(0,keepRefs,keepWraps,function(x){return Array.from(x)});
var errClass=function(name){
  var C=function(m,o){var e=new Error(m,o);Object.setPrototypeOf(e,new.target?new.target.prototype:C.prototype);return e};
  Object.defineProperty(C,"name",{value:name,configurable:true});
  C.prototype=Object.create(Error.prototype);
  V(C.prototype,"constructor",C);V(C.prototype,"name",name);V(C.prototype,"message","");
  return C;
};
var CompileError=errClass("CompileError"),LinkError=errClass("LinkError"),RuntimeError=errClass("RuntimeError");
V(G,"__WasmRuntimeError",RuntimeError);V(G,"__WasmLinkError",LinkError);
var W={};tag(W,"WebAssembly");
var byMem=new Map,byTable=new Map,byGlobal=new Map;
var bytesOf=function(b,what){
  if(b instanceof ArrayBuffer)return new Uint8Array(b);
  if(ArrayBuffer.isView(b))return new Uint8Array(b.buffer,b.byteOffset,b.byteLength);
  throw new TypeError(what+": Argument 0 must be a buffer source");
};
var compileNow=function(b,what){
  var u=bytesOf(b,what),p=__wasm(1,u);
  if(!p)throw new CompileError(what+": "+__wasm(2));
  return p;
};

// ── Module ──
var Module=function Module(b){
  if(!new.target)throw new TypeError("WebAssembly.Module must be invoked with 'new'");
  V(this,"_p",compileNow(b,"WebAssembly.Module()"));
};
tag(Module.prototype,"WebAssembly.Module");
var KIND=["function","table","memory","global"];
var moduleOf=function(p){var m=Object.create(Module.prototype);V(m,"_p",p);return m};
var check=function(m,what){if(!(m instanceof Module))throw new TypeError(what+": Argument 0 must be a WebAssembly.Module");return m._p};
V(Module,"imports",function imports(m){
  var r=__wasm(3,check(m,"WebAssembly.Module.imports()")),o=[];
  for(var i=0;i<r.length;i+=6)o.push({module:r[i],name:r[i+1],kind:KIND[r[i+2]]});
  return o;
});
V(Module,"exports",function exports(m){
  var r=__wasm(4,check(m,"WebAssembly.Module.exports()")),o=[];
  for(var i=0;i<r.length;i+=2)o.push({name:r[i],kind:KIND[r[i+1]]});
  return o;
});
V(Module,"customSections",function customSections(m,n){
  if(n===undefined)throw new TypeError("WebAssembly.Module.customSections(): Argument 1 is required");
  return __wasm(23,check(m,"WebAssembly.Module.customSections()"),String(n));
});

// ── Memory ──
var Memory=function Memory(d){
  if(!new.target)throw new TypeError("WebAssembly.Memory must be invoked with 'new'");
  if(d===null||typeof d!=="object")throw new TypeError("WebAssembly.Memory(): Argument 0 must be a memory descriptor");
  if(d.initial===undefined)throw new TypeError("WebAssembly.Memory(): Property 'initial' is required");
  var n=+d.initial,m=d.maximum===undefined?-1:+d.maximum;
  if(!(n>=0&&n<=65536))throw new TypeError("WebAssembly.Memory(): Property 'initial': value "+n+" is above the upper bound");
  if(m!==-1&&m<n)throw new RangeError("WebAssembly.Memory(): Property 'maximum': value "+m+" is below the lower bound");
  var p=__wasm(8,n,m);
  if(!p)throw new RangeError("WebAssembly.Memory(): could not allocate memory");
  V(this,"_p",p);V(this,"_b",null);byMem.set(p,this);
};
tag(Memory.prototype,"WebAssembly.Memory");
var memOf=function(p){var m=byMem.get(p);if(!m){m=Object.create(Memory.prototype);V(m,"_p",p);V(m,"_b",null);byMem.set(p,m)}return m};
AC(Memory.prototype,"buffer",function(){
  var n=__wasm(10,this._p);
  if(!this._b||this._b.byteLength!==n)this._b=__wasm(9,this._p);
  return this._b;
});
V(Memory.prototype,"grow",function grow(d){
  var r=__wasm(11,this._p,+d);
  if(r<0)throw new RangeError("WebAssembly.Memory.grow(): Maximum memory size exceeded");
  this._b=null;
  return r;
});

// ── Table ──
var elemCode=function(e){if(e==="anyfunc"||e==="funcref")return 112;if(e==="externref")return 111;throw new TypeError("WebAssembly.Table(): Descriptor property 'element' must be a WebAssembly reference type")};
var Table=function Table(d,init){
  if(!new.target)throw new TypeError("WebAssembly.Table must be invoked with 'new'");
  if(d===null||typeof d!=="object")throw new TypeError("WebAssembly.Table(): Argument 0 must be a table descriptor");
  var k=elemCode(d.element);
  if(d.initial===undefined)throw new TypeError("WebAssembly.Table(): Property 'initial' is required");
  var n=+d.initial,m=d.maximum===undefined?-1:+d.maximum;
  if(m!==-1&&m<n)throw new RangeError("WebAssembly.Table(): Property 'maximum': value "+m+" is below the lower bound");
  var p=__wasm(13,k,n,m);
  if(!p)throw new RangeError("WebAssembly.Table(): could not allocate the table");
  V(this,"_p",p);byTable.set(p,this);
  if(init!==undefined)for(var i=0;i<n;i++)__wasm(16,p,i,init);
};
tag(Table.prototype,"WebAssembly.Table");
var tableOf=function(p){var t=byTable.get(p);if(!t){t=Object.create(Table.prototype);V(t,"_p",p);byTable.set(p,t)}return t};
AC(Table.prototype,"length",function(){return __wasm(14,this._p)});
V(Table.prototype,"get",function get(i){return __wasm(15,this._p,+i)});
V(Table.prototype,"set",function set(i,v){__wasm(16,this._p,+i,arguments.length<2?null:v)});
V(Table.prototype,"grow",function grow(n,v){
  var r=__wasm(17,this._p,+n,arguments.length<2?null:v);
  if(r<0)throw new RangeError("WebAssembly.Table.grow(): failed to grow table");
  return r;
});

// ── Global ──
var TY={i32:127,i64:126,f32:125,f64:124,anyfunc:112,funcref:112,externref:111};
var NM={127:"i32",126:"i64",125:"f32",124:"f64",112:"anyfunc",111:"externref"};
var Global=function Global(d,v){
  if(!new.target)throw new TypeError("WebAssembly.Global must be invoked with 'new'");
  if(d===null||typeof d!=="object")throw new TypeError("WebAssembly.Global(): Argument 0 must be a global descriptor");
  var t=TY[d.value];
  if(!t)throw new TypeError("WebAssembly.Global(): Descriptor property 'value' must be a WebAssembly type");
  if(v===undefined)v=t===126?0n:t===112||t===111?null:0;
  var p=__wasm(18,t,v);
  V(this,"_p",p);V(this,"_t",t);V(this,"_m",!!d.mutable);byGlobal.set(p,this);
};
tag(Global.prototype,"WebAssembly.Global");
var globalOf=function(p,t,mu){var g=byGlobal.get(p);if(!g){g=Object.create(Global.prototype);V(g,"_p",p);V(g,"_t",t);V(g,"_m",!!mu);byGlobal.set(p,g)}return g};
AC(Global.prototype,"value",function(){return __wasm(19,this._p,this._t)},function(v){
  if(!this._m)throw new TypeError("set WebAssembly.Global.value: Can't set the value of an immutable global.");
  __wasm(20,this._p,this._t,v);
});
V(Global.prototype,"valueOf",function valueOf(){return this.value});

// ── Instance ──
var Instance=function Instance(mod,imp){
  if(!new.target)throw new TypeError("WebAssembly.Instance must be invoked with 'new'");
  if(!(mod instanceof Module))throw new TypeError("WebAssembly.Instance(): Argument 0 must be a WebAssembly.Module");
  V(this,"_e",instantiate(mod,imp));
};
tag(Instance.prototype,"WebAssembly.Instance");
AC(Instance.prototype,"exports",function(){return this._e});
var instantiate=function(mod,imp){
  var r=__wasm(3,mod._p),vals=[],where="WebAssembly.Instance()";
  if(r.length&&(imp===undefined||imp===null||typeof imp!=="object"&&typeof imp!=="function"))throw new TypeError(where+": Imports argument must be present and must be an object");
  for(var i=0;i<r.length;i+=6){
    var mn=r[i],nm=r[i+1],k=r[i+2],o=imp[mn],at=where+": Import #"+(i/6)+' "'+mn+'" "'+nm+'"';
    if(o===null||typeof o!=="object"&&typeof o!=="function")throw new TypeError(where+": Import #"+(i/6)+' "'+mn+'": module is not an object or function');
    var v=o[nm];
    if(k===0){
      if(typeof v!=="function")throw new LinkError(at+": function import requires a callable");
      keepRefs.push(v);
      vals.push(v);
    }else if(k===1){
      if(!(v instanceof Table))throw new LinkError(at+": table import requires a WebAssembly.Table");
      vals.push(v._p);
    }else if(k===2){
      if(!(v instanceof Memory))throw new LinkError(at+": memory import must be a WebAssembly.Memory object");
      vals.push(v._p);
    }else{
      if(v instanceof Global)vals.push(v._p);
      else{
        var ty=r[i+3];
        if(ty===126?typeof v!=="bigint":ty>=124?typeof v!=="number":false)throw new LinkError(at+": global import must be a number, valid Wasm reference, or WebAssembly.Global object");
        vals.push(__wasm(18,ty,v));
      }
    }
  }
  var ip=__wasm(5,mod._p,vals),names=__wasm(4,mod._p),got=__wasm(6,ip),e=Object.create(null);
  for(var j=0;j<names.length;j+=2){
    var kind=names[j+1],val=got[j/2];
    if(kind===0){
      var ix=__wasm(24,mod._p,j/2);
      try{Object.defineProperty(val,"name",{value:String(ix),configurable:true})}catch(x){}
    }
    else if(kind===1)val=tableOf(val);
    else if(kind===2)val=memOf(val);
    else{
      val=globalOf(val,__wasm(21,val),__wasm(22,mod._p,__wasm(24,mod._p,j/2)));
    }
    Object.defineProperty(e,names[j],{value:val,enumerable:true});
  }
  Object.freeze(e);
  __wasm(7,ip);
  return e;
};
var newInstance=function(mod,imp){var i=Object.create(Instance.prototype);V(i,"_e",instantiate(mod,imp));return i};

// ── The object itself ──
V(W,"Module",Module);V(W,"Instance",Instance);V(W,"Memory",Memory);V(W,"Table",Table);V(W,"Global",Global);
V(W,"CompileError",CompileError);V(W,"LinkError",LinkError);V(W,"RuntimeError",RuntimeError);
V(W,"validate",function validate(b){
  var u=bytesOf(b,"WebAssembly.validate()");
  return !!__wasm(1,u);
});
V(W,"compile",function compile(b){
  return new Promise(function(ok,no){
    try{ok(moduleOf(compileNow(b,"WebAssembly.compile()")))}catch(e){no(e)}
  });
});
V(W,"instantiate",function instantiate_(b,imp){
  return new Promise(function(ok,no){
    try{
      if(b instanceof Module){ok(newInstance(b,imp));return}
      var mod=moduleOf(compileNow(b,"WebAssembly.instantiate()"));
      ok({module:mod,instance:newInstance(mod,imp)});
    }catch(e){no(e)}
  });
});
var fromResponse=function(r){return Promise.resolve(r).then(function(x){
  if(!x||typeof x.arrayBuffer!=="function")throw new TypeError("WebAssembly: Argument 0 must be a Response or a Promise of one");
  return x.arrayBuffer();
})};
V(W,"compileStreaming",function compileStreaming(r){return fromResponse(r).then(W.compile)});
V(W,"instantiateStreaming",function instantiateStreaming(r,imp){return fromResponse(r).then(function(b){return W.instantiate(b,imp)})});
V(G,"WebAssembly",W);
})(globalThis);
