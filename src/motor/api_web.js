// What talks to a server over time: WebSocket and EventSource, and the events they use.
(function(G){
if(typeof EventTarget!=="function"||!G.__miniTarget||typeof __wsOpen!=="function")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g){Object.defineProperty(o,k,{get:g,configurable:true,enumerable:true})};
var tag=function(C,n){Object.defineProperty(C.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var ET=G.__miniTarget,fireAll=G.__miniFire,fire=function(t,e){fireAll([t],e);return e};
var DE=function(m,n){return new DOMException(m,n)};
var evClass=function(name,fields){
  var C=function(t,o){
    if(!new.target)throw new TypeError("Failed to construct '"+name+"': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
    if(arguments.length<1)throw new TypeError("Failed to construct '"+name+"': 1 argument required, but only 0 present.");
    var e=new Event(t,o);Object.setPrototypeOf(e,new.target.prototype);o=o||{};
    for(var k in fields)V(e,"_"+k,o[k]!==undefined?o[k]:fields[k]);
    return e};
  Object.defineProperty(C,"name",{value:name,configurable:true});
  C.prototype=Object.create(Event.prototype);V(C.prototype,"constructor",C);
  for(var k in fields)(function(k){acc(C.prototype,k,function(){return this["_"+k]})})(k);
  tag(C,name);V(G,name,C);return C};
var MessageEvent=evClass("MessageEvent",{data:null,origin:"",lastEventId:"",source:null,ports:[]});
var CloseEvent=evClass("CloseEvent",{wasClean:false,code:0,reason:""});
var msg=function(t,o){return new MessageEvent(t,o)};
var enc=function(s){return new TextEncoder().encode(s)};

// WebSocket
var sockets=Object.create(null);
var WS=function WebSocket(u,pr){
  if(!new.target)throw new TypeError("Failed to construct 'WebSocket': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(arguments.length<1)throw new TypeError("Failed to construct 'WebSocket': 1 argument required, but only 0 present.");
  var P="Failed to construct 'WebSocket': ",url;
  try{url=new URL(String(u),location.href)}catch(e){throw DE(P+"The URL '"+u+"' is invalid.","SyntaxError")}
  if(url.protocol==="http:")url.protocol="ws:";else if(url.protocol==="https:")url.protocol="wss:";
  if(url.protocol!=="ws:"&&url.protocol!=="wss:")throw DE(P+"The URL's scheme must be either 'http', 'https', 'ws', or 'wss'. '"+url.protocol.slice(0,-1)+"' is not allowed.","SyntaxError");
  if(url.hash||String(u).indexOf("#")>=0)throw DE(P+"The URL contains a fragment identifier ('"+url.hash.slice(1)+"'). Fragment identifiers are not allowed in WebSocket URLs.","SyntaxError");
  if(location.protocol==="https:"&&url.protocol==="ws:")throw DE(P+"An insecure WebSocket connection may not be initiated from a page loaded over HTTPS.","SecurityError");
  var list=pr===undefined?[]:typeof pr==="string"?[pr]:Array.from(pr,String);
  for(var i=0;i<list.length;i++){
    if(!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(list[i]))throw DE(P+"The subprotocol '"+list[i]+"' is invalid.","SyntaxError");
    if(list.indexOf(list[i])!==i)throw DE(P+"The subprotocol '"+list[i]+"' is duplicated.","SyntaxError");
  }
  V(this,"_url",url.href);V(this,"_rs",0);V(this,"_pr","");V(this,"_bt","blob");V(this,"_ba",0);V(this,"_own",url.origin.replace(/^http/,"ws"));
  var id=__wsOpen(url.href,list.join(", "),location.origin);
  if(id<0)throw DE(P+"The connection could not be started.","SyntaxError");
  V(this,"_id",id);sockets[id]=this;
};
ET(WS.prototype,["open","message","error","close"]);
tag(WS,"WebSocket");
[["CONNECTING",0],["OPEN",1],["CLOSING",2],["CLOSED",3]].forEach(function(c){Object.defineProperty(WS,c[0],{value:c[1],enumerable:true});Object.defineProperty(WS.prototype,c[0],{value:c[1],enumerable:true})});
acc(WS.prototype,"url",function(){return this._url});
acc(WS.prototype,"readyState",function(){return this._rs});
acc(WS.prototype,"protocol",function(){return this._pr});
acc(WS.prototype,"extensions",function(){return ""});
acc(WS.prototype,"bufferedAmount",function(){return this._ba});
Object.defineProperty(WS.prototype,"binaryType",{get:function(){return this._bt},set:function(v){v=String(v);if(v==="blob"||v==="arraybuffer")this._bt=v},configurable:true,enumerable:true});
var byteLen=function(d){return d.byteLength!==undefined?d.byteLength:d.size};
V(WS.prototype,"send",function(d){
  if(arguments.length<1)throw new TypeError("Failed to execute 'send' on 'WebSocket': 1 argument required, but only 0 present.");
  if(this._rs===0)throw DE("Failed to execute 'send' on 'WebSocket': Still in CONNECTING state.","InvalidStateError");
  var bin=1,b;
  if(d instanceof ArrayBuffer)b=new Uint8Array(d);
  else if(ArrayBuffer.isView(d))b=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);
  else if(typeof Blob==="function"&&d instanceof Blob)b=d._b;
  else{bin=0;b=enc(String(d))}
  this._ba+=b.length;
  if(this._rs!==1)return;
  __wsSend(this._id,bin,b);
  var s=this,n=b.length;setTimeout(function(){if(s._rs===1||s._rs===2)s._ba=Math.max(0,s._ba-n)},0);
});
V(WS.prototype,"close",function(code,why){
  if(code!==undefined){code=code&65535;if(code!==1000&&(code<3000||code>4999))throw DE("Failed to execute 'close' on 'WebSocket': The close code must be either 1000, or between 3000 and 4999. "+code+" is neither.","InvalidAccessError")}
  var r=why===undefined?new Uint8Array(0):enc(String(why));
  if(r.length>123)throw DE("Failed to execute 'close' on 'WebSocket': The close reason must not be greater than 123 UTF-8 bytes.","SyntaxError");
  if(this._rs>=2)return;
  if(this._rs===0){
    // It never was: said so a moment later, as if the connection had failed.
    this._rs=2;__wsAbort(this._id);delete sockets[this._id];
    var s=this;setTimeout(function(){s._rs=3;fire(s,new Event("error"));fire(s,new CloseEvent("close",{code:1006,reason:"",wasClean:false}))},0);
    return;
  }
  this._rs=2;__wsClose(this._id,code===undefined?0:code,r);
});
V(G,"WebSocket",WS);
// kinds: open, text, binary, close, error.
V(G,"__wsEv",function(id,kind,data,code){
  var s=sockets[id];if(!s)return;
  if(kind!==3&&s._rs===1)s._ba=0;
  if(kind===0){s._rs=1;s._pr=data;fire(s,new Event("open"));return}
  if(kind===4){if(s._rs!==3){s._rs=3;fire(s,new Event("error"))}return}
  if(kind===3){s._rs=3;delete sockets[id];fire(s,new CloseEvent("close",{code:Math.abs(code),reason:data,wasClean:code>0}));return}
  if(s._rs!==1)return;
  var v=data;
  if(kind===2)v=s._bt==="arraybuffer"?data.buffer:new Blob([data]);
  fire(s,msg("message",{data:v,origin:s._own}));
});

// EventSource
var fetch0=G.fetch;
var ES=function EventSource(u,o){
  if(!new.target)throw new TypeError("Failed to construct 'EventSource': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  if(arguments.length<1)throw new TypeError("Failed to construct 'EventSource': 1 argument required, but only 0 present.");
  var url;try{url=new URL(String(u),location.href)}catch(e){throw DE("Failed to construct 'EventSource': Cannot open an EventSource to '"+u+"'. The URL is invalid.","SyntaxError")}
  V(this,"_url",url.href);V(this,"_wc",!!(o&&o.withCredentials));V(this,"_rs",0);V(this,"_ri",3000);V(this,"_le","");V(this,"_ac",null);V(this,"_tm",0);
  esConnect(this);
};
ET(ES.prototype,["open","message","error"]);
tag(ES,"EventSource");
[["CONNECTING",0],["OPEN",1],["CLOSED",2]].forEach(function(c){Object.defineProperty(ES,c[0],{value:c[1],enumerable:true});Object.defineProperty(ES.prototype,c[0],{value:c[1],enumerable:true})});
acc(ES.prototype,"url",function(){return this._url});
acc(ES.prototype,"readyState",function(){return this._rs});
acc(ES.prototype,"withCredentials",function(){return this._wc});
V(ES.prototype,"close",function(){this._rs=2;if(this._tm)clearTimeout(this._tm);this._tm=0;if(this._ac)this._ac.abort();this._ac=null});
var esAgain=function(s){
  if(s._rs===2)return;
  s._rs=0;fire(s,new Event("error"));
  if(s._rs===2)return;
  s._tm=setTimeout(function(){s._tm=0;if(s._rs===0)esConnect(s)},s._ri);
};
var esFail=function(s){if(s._rs===2)return;s._rs=2;if(s._ac)s._ac.abort();s._ac=null;fire(s,new Event("error"))};
var esConnect=function(s){
  var h={"Accept":"text/event-stream","Cache-Control":"no-cache"};
  if(s._le)h["Last-Event-ID"]=s._le;
  var ac=new AbortController;s._ac=ac;
  fetch0(s._url,{headers:h,credentials:s._wc?"include":"same-origin",mode:"cors",signal:ac.signal,__long:1}).then(function(r){
    if(s._rs===2)return;
    var ct=(r.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
    if(r.status!==200||ct!=="text/event-stream"){esFail(s);return}
    var origin=new URL(r.url).origin;
    s._rs=1;fire(s,new Event("open"));
    var rd=r.body.getReader(),dec=new TextDecoder(),buf="",data="",type="",eid=s._le,first=true,hasId=false;
    var line=function(l){
      if(l===""){
        s._le=eid;
        if(data===""){type="";return}
        var d=data.charCodeAt(data.length-1)===10?data.slice(0,-1):data,ev=msg(type||"message",{data:d,origin:origin,lastEventId:s._le});
        data="";type="";
        if(s._rs!==2)fire(s,ev);
        return;
      }
      if(l.charCodeAt(0)===58)return;
      var c=l.indexOf(":"),f=c<0?l:l.slice(0,c),v=c<0?"":l.slice(c+1);
      if(v.charCodeAt(0)===32)v=v.slice(1);
      if(f==="data")data+=v+"\n";
      else if(f==="event")type=v;
      else if(f==="id"){if(v.indexOf("\0")<0)eid=v}
      else if(f==="retry"){if(/^[0-9]+$/.test(v))s._ri=+v}
    };
    var pump=function(){return rd.read().then(function(x){
      if(s._rs===2)return;
      if(x.done){esAgain(s);return}
      buf+=dec.decode(x.value,{stream:true});
      if(first&&buf.length){first=false;if(buf.charCodeAt(0)===0xFEFF)buf=buf.slice(1)}
      var at=0;
      for(var i=0;i<buf.length;i++){
        var ch=buf.charCodeAt(i);
        if(ch===13&&i===buf.length-1)break;
        if(ch===10||ch===13){
          line(buf.slice(at,i));
          if(ch===13&&buf.charCodeAt(i+1)===10)i++;
          at=i+1;
        }
      }
      buf=buf.slice(at);
      if(s._rs===2)return;
      return pump();
    })};
    return pump();
  }).catch(function(){esAgain(s)});
};
V(G,"EventSource",ES);

// MediaSource: there is no video here to give it to, and a site asks first whether a type can be
// played. It hears no for all of them and goes on without.
var MS=function MediaSource(){
  if(!new.target)throw new TypeError("Failed to construct 'MediaSource': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  V(this,"_d",NaN);V(this,"_sb",new SBL);V(this,"_asb",new SBL);
};
var SBL=function SourceBufferList(){};
ET(SBL.prototype,["addsourcebuffer","removesourcebuffer"]);tag(SBL,"SourceBufferList");
acc(SBL.prototype,"length",function(){return 0});
var SB=function SourceBuffer(){throw new TypeError("Illegal constructor")};
ET(SB.prototype,["updatestart","update","updateend","error","abort"]);tag(SB,"SourceBuffer");
ET(MS.prototype,["sourceopen","sourceended","sourceclose"]);tag(MS,"MediaSource");
acc(MS.prototype,"readyState",function(){return "closed"});
acc(MS.prototype,"sourceBuffers",function(){return this._sb});
acc(MS.prototype,"activeSourceBuffers",function(){return this._asb});
Object.defineProperty(MS.prototype,"duration",{get:function(){return this._d},set:function(v){throw DE("Failed to set the 'duration' property on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError")},configurable:true,enumerable:true});
V(MS.prototype,"addSourceBuffer",function(t){
  if(arguments.length<1)throw new TypeError("Failed to execute 'addSourceBuffer' on 'MediaSource': 1 argument required, but only 0 present.");
  t=String(t);
  if(t==="")throw new TypeError("Failed to execute 'addSourceBuffer' on 'MediaSource': The type provided is empty.");
  throw DE("Failed to execute 'addSourceBuffer' on 'MediaSource': The type provided ('"+t+"') is unsupported.","NotSupportedError");
});
V(MS.prototype,"removeSourceBuffer",function(b){throw DE("Failed to execute 'removeSourceBuffer' on 'MediaSource': The SourceBuffer provided is not contained in this MediaSource.","NotFoundError")});
V(MS.prototype,"endOfStream",function(){throw DE("Failed to execute 'endOfStream' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError")});
V(MS.prototype,"setLiveSeekableRange",function(){throw DE("Failed to execute 'setLiveSeekableRange' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError")});
V(MS.prototype,"clearLiveSeekableRange",function(){throw DE("Failed to execute 'clearLiveSeekableRange' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError")});
V(MS,"isTypeSupported",function(t){if(arguments.length<1)throw new TypeError("Failed to execute 'isTypeSupported' on 'MediaSource': 1 argument required, but only 0 present.");return false});
V(G,"MediaSource",MS);V(G,"SourceBuffer",SB);V(G,"SourceBufferList",SBL);
var coUrl=URL.createObjectURL;
V(URL,"createObjectURL",function(o){
  if(o instanceof MS)return coUrl.call(URL,new Blob([]));
  return coUrl.apply(URL,arguments);
});
})(globalThis);
