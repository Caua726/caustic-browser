// A small assembler, and a module for each thing to be checked. The same script gives what Node says.
var L=[];
var leb=function(n){var o=[];do{var b=n&127;n=Math.floor(n/128);if(n)b|=128;o.push(b)}while(n);return o};
var sleb=function(v){v=BigInt(v);var o=[];for(;;){var b=Number(v&127n);v>>=7n;if((v===0n&&!(b&64))||(v===-1n&&(b&64))){o.push(b);return o}o.push(b|128)}};
var str=function(s){var u=[];for(var i=0;i<s.length;i++)u.push(s.charCodeAt(i));return leb(u.length).concat(u)};
var vec=function(a){var o=leb(a.length);a.forEach(function(x){o=o.concat(x)});return o};
var sec=function(id,b){return [id].concat(leb(b.length),b)};
var I32=127,I64=126,F32=125,F64=124,FR=112,XR=111;
var ty=function(p,r){return [96].concat(leb(p.length),p,leb(r.length),r)};
var mod=function(m){
  var o=[0,97,115,109,1,0,0,0];
  var add=function(id,x){if(x&&x.length)o=o.concat(sec(id,vec(x)))};
  add(1,m.types);add(2,m.imports);add(3,m.funcs&&m.funcs.map(function(f){return leb(f)}));add(4,m.tables);add(5,m.mems);add(6,m.globals);add(7,m.exports);
  if(m.start!==undefined)o=o.concat(sec(8,leb(m.start)));
  add(9,m.elems);
  add(10,m.code&&m.code.map(function(c){var l=vec((c.locals||[]).map(function(g){return leb(g[0]).concat([g[1]])})),b=l.concat(c.b,[11]);return leb(b.length).concat(b)}));
  add(11,m.datas);
  return new Uint8Array(o);
};
var exp=function(n,k,i){return str(n).concat([k],leb(i))};
var run=function(m,imp){return new WebAssembly.Instance(new WebAssembly.Module(mod(m)),imp).exports};
var f64b=function(v){return Array.from(new Uint8Array(new Float64Array([v]).buffer))};
var f32b=function(v){return Array.from(new Uint8Array(new Float32Array([v]).buffer))};
var show=function(v){if(typeof v==="bigint")return v+"n";if(Object.is(v,-0))return "-0";return String(v)};
var attempt=function(f){try{return show(f())}catch(e){return e.constructor.name+":"+(e instanceof WebAssembly.RuntimeError?"trap":"")}};

L.push("api: "+typeof WebAssembly+" "+Object.prototype.toString.call(WebAssembly)+" "+WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0]))+" "+WebAssembly.validate(new Uint8Array([1,2,3]))+" "+typeof WebAssembly.instantiateStreaming);
try{new WebAssembly.Module(new Uint8Array([1,2,3]))}catch(e){L.push("bad: "+e.name+" "+(e instanceof WebAssembly.CompileError)+" "+(e instanceof Error))}

// Every binary and unary number instruction, over values that find the edges.
var I32S=[0,1,-1,2,-2,7,-7,31,32,33,2147483647,-2147483648,65535,-65536,305419896];
var I64S=[0n,1n,-1n,2n,-2n,7n,-7n,63n,64n,65n,9223372036854775807n,-9223372036854775808n,4294967296n,-4294967296n,1311768467463790320n];
var FS=[0,-0,1,-1,0.5,-0.5,1.5,2.5,-2.5,3.7,-3.7,1e10,-1e10,Infinity,-Infinity,NaN,2147483647,-2147483649,4294967295.5,1e20];
var h=function(s,p){var c=2166136261;for(var i=0;i<s.length;i++){c=Math.imul(c^s.charCodeAt(i),16777619)}return (c>>>0).toString(16)};
var binary=function(op,t,r,vals){
  var e=run({types:[ty([t,t],[r])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,32,1,op]}]}).f,o=[];
  vals.forEach(function(a){vals.forEach(function(b){o.push(attempt(function(){return e(a,b)}))})});
  return o.join();
};
var unary=function(op,t,r,vals){
  var e=run({types:[ty([t],[r])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,op]}]}).f;
  return vals.map(function(a){return attempt(function(){return e(a)})}).join();
};
var i32b=[];for(var o=0x46;o<=0x4f;o++)i32b.push([o,I32]);for(o=0x6a;o<=0x78;o++)i32b.push([o,I32]);
i32b.forEach(function(x){var s=binary(x[0],I32,x[1],I32S);L.push("i32-"+x[0].toString(16)+": "+h(s)+" "+s.slice(0,60))});
var i64c=[];for(o=0x51;o<=0x5a;o++)i64c.push([o,I32]);for(o=0x7c;o<=0x8a;o++)i64c.push([o,I64]);
i64c.forEach(function(x){var s=binary(x[0],I64,x[1],I64S);L.push("i64-"+x[0].toString(16)+": "+h(s)+" "+s.slice(0,60))});
for(o=0x5b;o<=0x60;o++){var s0=binary(o,F32,I32,FS);L.push("f32c-"+o.toString(16)+": "+h(s0))}
for(o=0x61;o<=0x66;o++){var s1=binary(o,F64,I32,FS);L.push("f64c-"+o.toString(16)+": "+h(s1))}
for(o=0x92;o<=0x98;o++){var s2=binary(o,F32,F32,FS);L.push("f32-"+o.toString(16)+": "+h(s2)+" "+s2.slice(0,50))}
for(o=0xa0;o<=0xa6;o++){var s3=binary(o,F64,F64,FS);L.push("f64-"+o.toString(16)+": "+h(s3)+" "+s3.slice(0,50))}
[[0x45,I32,I32,I32S],[0x67,I32,I32,I32S],[0x68,I32,I32,I32S],[0x69,I32,I32,I32S],[0x50,I64,I32,I64S],[0x79,I64,I64,I64S],[0x7a,I64,I64,I64S],[0x7b,I64,I64,I64S],
 [0x8b,F32,F32,FS],[0x8c,F32,F32,FS],[0x8d,F32,F32,FS],[0x8e,F32,F32,FS],[0x8f,F32,F32,FS],[0x90,F32,F32,FS],[0x91,F32,F32,FS],
 [0x99,F64,F64,FS],[0x9a,F64,F64,FS],[0x9b,F64,F64,FS],[0x9c,F64,F64,FS],[0x9d,F64,F64,FS],[0x9e,F64,F64,FS],[0x9f,F64,F64,FS],
 [0xa7,I64,I32,I64S],[0xa8,F32,I32,FS],[0xa9,F32,I32,FS],[0xaa,F64,I32,FS],[0xab,F64,I32,FS],[0xac,I32,I64,I32S],[0xad,I32,I64,I32S],
 [0xae,F32,I64,FS],[0xaf,F32,I64,FS],[0xb0,F64,I64,FS],[0xb1,F64,I64,FS],[0xb2,I32,F32,I32S],[0xb3,I32,F32,I32S],[0xb4,I64,F32,I64S],[0xb5,I64,F32,I64S],[0xb6,F64,F32,FS],
 [0xb7,I32,F64,I32S],[0xb8,I32,F64,I32S],[0xb9,I64,F64,I64S],[0xba,I64,F64,I64S],[0xbb,F32,F64,FS],[0xbc,F32,I32,[0,1,-1,1.5]],[0xbd,F64,I64,[0,1,-1,1.5]],[0xbe,I32,F32,[0,1,1065353216]],[0xbf,I64,F64,[0n,1n,4607182418800017408n]],
 [0xc0,I32,I32,I32S],[0xc1,I32,I32,I32S],[0xc2,I64,I64,I64S],[0xc3,I64,I64,I64S],[0xc4,I64,I64,I64S]
].forEach(function(x){var s=unary(x[0],x[1],x[2],x[3]);L.push("un-"+x[0].toString(16)+": "+h(s)+" "+s.slice(0,70))});
for(var sat=0;sat<8;sat++){(function(sat){var t=sat%4<2?F32:F64,r=sat<4?I32:I64;var e=run({types:[ty([t],[r])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,0xfc,sat]}]}).f;L.push("sat-"+sat+": "+FS.map(function(v){return show(e(v))}).join())})(sat)}

// Control: loops, ifs, blocks with results, br_table, select, and what is dropped on a branch.
var fact=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{locals:[[1,I32]],b:[65,1,33,1,3,64,32,0,69,13,1,0].slice(0,0).concat([65,1,33,1,2,64,3,64,32,0,69,13,1,32,1,32,0,108,33,1,32,0,65,1,107,33,0,12,0,11,11,32,1])}]}).f;
L.push("fact: "+fact(10)+" "+fact(0)+" "+fact(13));
var ifs=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,4,I32,65,10,5,65,20,11,65,1,106]}]}).f;
L.push("if: "+ifs(1)+" "+ifs(0));
var noelse=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[65,5,33,0,32,0,4,64,65,7,33,0,11,32,0]}]}).f;
L.push("if-noelse: "+noelse(0));
var brt=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[2,64,2,64,2,64,32,0,14,2,0,1,2,11,65,100,15,11,65,101,15,11,65,102]}]}).f;
L.push("br_table: "+[0,1,2,3,-1].map(brt).join());
var keep=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[2,I32,65,1,65,2,65,3,32,0,13,0,26,26,11]}]}).f;
L.push("br_if-keep: "+keep(1)+" "+keep(0));
var sel=run({types:[ty([I32,I32,I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,32,1,32,2,27]}]}).f;
L.push("select: "+sel(5,6,1)+" "+sel(5,6,0));
var dead=run({types:[ty([],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[65,9,15,65,1,106,26,2,64,0,11,65,3]}]}).f;
L.push("dead-code: "+dead());
var trap=run({types:[ty([],[])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[0]}]}).f;
L.push("unreachable: "+attempt(trap));
var deep=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,16,0]}]}).f;
L.push("too-deep: "+(function(){try{deep(1);return "no"}catch(e){return e.name}})());
var multi=run({types:[ty([I32],[I32,I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0,65,1,106,32,0,65,2,106]}]}).f;
L.push("multi: "+multi(1).join());

// Memory.
var memm=run({types:[ty([I32],[I32]),ty([I32,I32],[]),ty([],[I32]),ty([I32],[I64]),ty([I32,I64],[])],funcs:[0,1,2,0,3,4,1,3,0],mems:[[1,1,3]],datas:[[0,65,8,11].concat(str("hello"))],exports:[exp("load",0,0),exp("store",0,1),exp("size",0,2),exp("grow",0,3),exp("l8s",0,4),exp("st64",0,5),exp("s8",0,6),exp("l16u",0,7),exp("mem",2,0),exp("l8u",0,8)],code:[
 {b:[32,0,40,2,0]},{b:[32,0,32,1,54,2,0]},{b:[63,0]},{b:[32,0,64,0]},{b:[32,0,48,0,0]},{b:[32,0,32,1,55,3,0]},{b:[32,0,32,1,58,0,0]},{b:[32,0,51,1,0]},{b:[32,0,45,0,0]}]});
L.push("data: "+String.fromCharCode.apply(null,new Uint8Array(memm.mem.buffer,8,5)));
memm.store(16,-1);L.push("store-load: "+memm.load(16)+" "+memm.l8s(16)+" "+memm.l16u(16)+" "+new Uint32Array(memm.mem.buffer)[4]+" "+memm.l8u(16));
memm.st64(24,-2n);L.push("store64: "+memm.load(24)+" "+memm.load(28));
L.push("bounds: "+attempt(function(){return memm.load(65533)})+" "+attempt(function(){return memm.load(-1)}));
var oldb=memm.mem.buffer;L.push("grow: "+memm.size()+" "+memm.grow(1)+" "+memm.size()+" "+memm.grow(5)+" "+oldb.byteLength+" "+memm.mem.buffer.byteLength+" "+(oldb===memm.mem.buffer));
var m2=new WebAssembly.Memory({initial:1,maximum:2});var b2=m2.buffer;new Uint8Array(b2)[3]=9;L.push("memory-api: "+m2.grow(1)+" "+b2.byteLength+" "+new Uint8Array(m2.buffer)[3]+" "+attempt(function(){return m2.grow(1)})+" "+Object.prototype.toString.call(m2));

// Imports, exports, tables, globals.
var seen=[];
var imps=run({types:[ty([I32,I64,F64],[F64]),ty([],[F64]),ty([],[I32]),ty([I32],[])],imports:[str("a").concat(str("f"),[0,0]),str("a").concat(str("g"),[3,I32,0]),str("a").concat(str("m"),[3,F64,1]),str("a").concat(str("mem"),[2,0,1])],funcs:[1,2,3],globals:[[I32,1,65,42,11]],exports:[exp("c",0,1),exp("ig",0,2),exp("sg",0,3),exp("own",3,2),exp("m",3,1),exp("again",0,0)],code:[
 {b:[65,3,66,4,68].concat(f64b(1.5),[16,0])},{b:[35,0,35,2,106]},{b:[32,0,36,2]}]},{a:{f:function(a,b,c){seen.push(show(a),show(b),show(c),arguments.length);return 2.5},g:8,m:new WebAssembly.Global({value:"f64",mutable:true},3.25),mem:new WebAssembly.Memory({initial:1})}});
L.push("import: "+imps.c()+" "+seen.join());
L.push("global: "+imps.ig()+" "+(imps.sg(100),imps.own.value)+" "+imps.ig()+" "+imps.m.value+" "+(imps.own.value=7,imps.ig())+" "+Object.prototype.toString.call(imps.own));
L.push("again: "+imps.again(1,2n,3));
L.push("frozen: "+Object.isFrozen(imps)+" "+Object.getPrototypeOf(imps)+" "+Object.keys(imps).join());
L.push("link: "+(function(){try{run({types:[ty([],[])],imports:[str("a").concat(str("f"),[0,0])]},{a:{}})}catch(e){return e.name}})()+" "+(function(){try{run({types:[ty([],[])],imports:[str("a").concat(str("f"),[0,0])]})}catch(e){return e.name}})());
var thrown=run({types:[ty([],[])],imports:[str("a").concat(str("t"),[0,0])],funcs:[0],exports:[exp("f",0,1)],code:[{b:[16,0]}]},{a:{t:function(){throw new RangeError("from js")}}}).f;
L.push("throw-through: "+(function(){try{thrown()}catch(e){return e.name+" "+e.message}})());
var tb=run({types:[ty([],[I32]),ty([I32],[I32])],funcs:[0,0,1],tables:[[FR,0,3]],elems:[[0,65,0,11,2,0,1]],exports:[exp("call",0,2),exp("t",1,0),exp("one",0,0)],code:[{b:[65,11]},{b:[65,22]},{b:[32,0,17,0,0]}]});
L.push("table: "+tb.call(0)+" "+tb.call(1)+" "+attempt(function(){return tb.call(2)})+" "+attempt(function(){return tb.call(9)})+" "+tb.t.length+" "+(tb.t.get(0)===tb.one)+" "+tb.t.get(2));
tb.t.set(2,tb.one);L.push("table-set: "+tb.call(2)+" "+tb.t.grow(2)+" "+tb.t.length+" "+attempt(function(){return tb.t.get(99)}));
var wr=new WebAssembly.Table({element:"anyfunc",initial:1});L.push("table-api: "+wr.length+" "+wr.get(0)+" "+attempt(function(){wr.set(0,function(){});return 1}));
var st=[];run({types:[ty([],[]),ty([],[])],imports:[str("a").concat(str("s"),[0,0])],funcs:[1],start:1,code:[{b:[16,0]}]},{a:{s:function(){st.push("started")}}});L.push("start: "+st.join());
var bulk=run({types:[ty([I32,I32,I32],[]),ty([I32],[I32])],funcs:[0,0,1],mems:[[0,1]],exports:[exp("fill",0,0),exp("copy",0,1),exp("get",0,2)],code:[{b:[32,0,32,1,32,2,0xfc,11,0]},{b:[32,0,32,1,32,2,0xfc,10,0,0]},{b:[32,0,45,0,0]}]});
bulk.fill(10,7,4);bulk.copy(12,10,4);L.push("bulk: "+[9,10,11,12,13,14,15,16].map(bulk.get).join()+" "+attempt(function(){bulk.fill(65535,1,2);return 0}));
L.push("names: "+imps.c.name+" "+typeof imps.c+" "+WebAssembly.Module.exports(new WebAssembly.Module(mod({types:[ty([],[])],funcs:[0],mems:[[0,1]],exports:[exp("a",0,0),exp("b",2,0)],code:[{b:[]}]}))).map(function(e){return e.name+":"+e.kind}).join()+" "+WebAssembly.Module.imports(new WebAssembly.Module(mod({types:[ty([],[])],imports:[str("x").concat(str("y"),[0,0])]}))).map(function(e){return e.module+"."+e.name+":"+e.kind}).join());
L.push("unknown-op: "+WebAssembly.validate(mod({types:[ty([],[])],funcs:[0],code:[{b:[0xfd,12,0]}]})));
// A loop long enough to matter: a sum, in i32 and in i64.
var loop=run({types:[ty([I32],[I64])],funcs:[0],exports:[exp("f",0,0)],code:[{locals:[[1,I64]],b:[2,64,3,64,32,0,69,13,1,32,1,32,0,173,124,33,1,32,0,65,1,107,33,0,12,0,11,11,32,1]}]}).f;
L.push("loop: "+loop(1000000));
// What must not be accepted: a number taken for something else would be followed as an address.
var inv=function(m){return WebAssembly.validate(mod(m))};
L.push("invalid: "+[
 inv({types:[ty([],[])],funcs:[0],tables:[[FR,0,1]],code:[{b:[65,0,65,5,38,0]}]}),
 inv({types:[ty([],[I32])],funcs:[0],code:[{b:[]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[106,26]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[66,1,65,1,106,26]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[32,9,26]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[16,9]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[65,0,40,2,0,26]}]}),
 inv({types:[ty([],[])],funcs:[0],mems:[[0,1]],code:[{b:[65,0,40,9,0,26]}]}),
 inv({types:[ty([],[])],funcs:[0],globals:[[I32,0,65,1,11]],code:[{b:[65,2,36,0]}]}),
 inv({types:[ty([],[])],funcs:[0],globals:[[FR,0,65,1,11]],code:[{b:[]}]}),
 inv({types:[ty([],[])],funcs:[0],tables:[[XR,0,1]],code:[{b:[65,0,17,0,0]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[65,1]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[2,64,65,1,11]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[12,5]}]}),
 inv({types:[ty([],[])],funcs:[0],exports:[exp("x",0,9)],code:[{b:[]}]}),
 inv({types:[ty([I32],[])],funcs:[0],start:0,code:[{b:[]}]}),
 inv({types:[ty([],[])],funcs:[0],tables:[[FR,0,1]],elems:[[0,65,0,11,1,9]],code:[{b:[]}]}),
 inv({types:[ty([],[])],funcs:[0],code:[{b:[65,0,4,I32,65,1,11,26]}]}),
].join());
L.push("link-types: "+(function(){var one=run({types:[ty([I32],[I32])],funcs:[0],exports:[exp("f",0,0)],code:[{b:[32,0]}]}).f;try{run({types:[ty([],[])],imports:[str("a").concat(str("f"),[0,0])]},{a:{f:one}});return "no"}catch(e){return e.name}})()+" "+(function(){try{run({types:[],imports:[str("a").concat(str("g"),[3,I32,0])]},{a:{g:new WebAssembly.Global({value:"f64"},1)}});return "no"}catch(e){return e.name}})());
var pass=[];
WebAssembly.instantiate(mod({types:[ty([],[I32])],funcs:[0],exports:[exp("v",0,0)],code:[{b:[65,5]}]})).then(function(r){pass.push(r.instance.exports.v(),r.module instanceof WebAssembly.Module);return WebAssembly.compile(mod({types:[ty([],[I32])],funcs:[0],exports:[exp("v",0,0)],code:[{b:[65,6]}]}))}).then(function(m){return WebAssembly.instantiate(m)}).then(function(i){pass.push(i.exports.v(),i instanceof WebAssembly.Instance);return WebAssembly.instantiate(new Uint8Array([1]))}).catch(function(e){pass.push(e.name)}).then(function(){L.push("async: "+pass.join());
  if(typeof document==="object")document.getElementById("out").textContent=L.join("\n");else console.log(L.join("\n"))});
