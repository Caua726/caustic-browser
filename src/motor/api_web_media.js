// (After api_storage, whose event targets this uses.) What a page sees of <video> and <audio>, and MediaSource: what they are doing and which events
// say so. What plays is media/player.cst, which this asks through __media and looks at a few
// times a second.
(function(G){
if(typeof __media!=="function"||typeof HTMLMediaElement!=="function"||!G.__miniTarget)return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var AC=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var tag=function(C,n){Object.defineProperty(C.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var ET=G.__miniTarget,fireAll=G.__miniFire;
var DE=function(m,n){return new DOMException(m,n)};
var OPEN=1,CLOSE=2,SOURCE=3,FEED=4,WANT=5,END=6,PLAY=7,SEEK=8,INFO=9,RANGES=10,VOLUME=11,RATE=12,REMOVE=13,RESET=14,OFFSET=15,SRCSEEK=16,MSEEND=17,SRCCLOSE=18,POSTER=19,EVICT=20,TOUCH=21,BAR=22;
var P=HTMLMediaElement.prototype,VP=HTMLVideoElement.prototype;

// ── What can play ──
var codecOk=function(c,kind){
  c=c.trim().toLowerCase();
  if(c==="opus"||c==="mp3"||c==="mp4a.40.34")return kind!=="video-only"||c==="opus";
  if(c==="vp9"||c==="vp9.0")return true;
  // Profile 0, eight bits, and nothing more: anything else has no decoder here.
  var m=/^vp09\.(\d\d)\.(\d\d)\.(\d\d)/.exec(c);
  if(m)return m[1]==="00"&&m[3]==="08";
  return false;
};
var parseType=function(t){
  var parts=String(t).split(";"),base=parts[0].trim().toLowerCase(),o={base:base,codecs:null,params:{}};
  for(var i=1;i<parts.length;i++){
    var eq=parts[i].indexOf("=");if(eq<0)continue;
    var k=parts[i].slice(0,eq).trim().toLowerCase(),v=parts[i].slice(eq+1).trim().replace(/^"|"$/g,"");
    if(k==="codecs")o.codecs=v.split(",");else o.params[k]=v;
  }
  return o;
};
var canPlay=function(t){
  var o=parseType(t),b=o.base;
  var isWebm=b==="video/webm"||b==="audio/webm",isOgg=b==="audio/ogg"||b==="application/ogg"||b==="audio/opus",isMp3=b==="audio/mpeg"||b==="audio/mp3";
  if(!isWebm&&!isOgg&&!isMp3)return "";
  if(!o.codecs)return "maybe";
  for(var i=0;i<o.codecs.length;i++){
    var c=o.codecs[i].trim().toLowerCase();
    if(isMp3&&c!=="mp3"&&c!=="mp4a.40.34")return "";
    if(isOgg&&c!=="opus")return "";
    if(isWebm&&(!codecOk(c)||c==="mp3"||c==="mp4a.40.34"))return "";
  }
  return "probably";
};
var mseOk=function(t){
  var o=parseType(t);
  if(o.base!=="video/webm"&&o.base!=="audio/webm")return false;
  if(canPlay(t)==="")return false;
  // What takes longer than its own time to decode is better not offered at all.
  if(+o.params.width>1920||+o.params.height>1080)return false;
  if(o.params.eotf&&o.params.eotf!=="bt709")return false;
  if(o.params.channels&&+o.params.channels>2)return false;
  if(+o.params.framerate>120||+o.params.bitrate>200000000)return false;
  if(o.params.cryptoblockformat&&o.params.cryptoblockformat!=="subsample")return false;
  return true;
};
G.__canPlayMedia=canPlay;

// ── Ranges of time ──
var IDX=function(){return DE("The index provided is greater than or equal to the maximum bound.","IndexSizeError")};
var TR=function TimeRanges(){throw new TypeError("Illegal constructor")};
tag(TR,"TimeRanges");
AC(TR.prototype,"length",function(){return this._r.length/2});
V(TR.prototype,"start",function(i){i=i>>>0;if(i*2>=this._r.length)throw IDX();return this._r[i*2]});
V(TR.prototype,"end",function(i){i=i>>>0;if(i*2>=this._r.length)throw IDX();return this._r[i*2+1]});
V(G,"TimeRanges",TR);
var ranges=function(a){var r=Object.create(TR.prototype);V(r,"_r",a||[]);return r};
var scratch=new Float64Array(128),info=new Float64Array(16);
var readRanges=function(id,how){
  var n=__media(RANGES,id,how,scratch),o=[];
  for(var i=0;i<n*2;i++)o.push(scratch[i]/1e9);
  return o;
};
var intersect=function(a,b){
  var o=[],i=0,j=0;
  while(i<a.length&&j<b.length){
    var s=Math.max(a[i],b[j]),e=Math.min(a[i+1],b[j+1]);
    if(s<e)o.push(s,e);
    if(a[i+1]<b[j+1])i+=2;else j+=2;
  }
  return o;
};
var ME=function MediaError(){throw new TypeError("Illegal constructor")};
tag(ME,"MediaError");
[["MEDIA_ERR_ABORTED",1],["MEDIA_ERR_NETWORK",2],["MEDIA_ERR_DECODE",3],["MEDIA_ERR_SRC_NOT_SUPPORTED",4]].forEach(function(x){
  Object.defineProperty(ME,x[0],{value:x[1],enumerable:true});Object.defineProperty(ME.prototype,x[0],{value:x[1],enumerable:true})});
AC(ME.prototype,"code",function(){return this._c});
AC(ME.prototype,"message",function(){return this._m});
V(G,"MediaError",ME);
var mediaError=function(c,m){var e=Object.create(ME.prototype);V(e,"_c",c);V(e,"_m",m||"");return e};

// ── An element's state ──
var states=new WeakMap,live=[],blobMS=Object.create(null);
var st=function(el){
  var s=states.get(el);
  if(!s){s={el:el,id:-1,src:-1,paused:true,ended:false,seeking:false,rs:0,ns:0,err:null,cur:0,dur:NaN,vol:1,muted:el.hasAttribute("muted"),defMuted:null,rate:1,defRate:1,w:0,h:0,url:"",ms:null,fetch:null,fpos:0,eof:false,first:false,lastTU:0,pending:[],began:false,obj:null,srcTouched:false,sawData:false,decodedAt:0};states.set(el,s)}
  return s;
};
var later=function(f){setTimeout(f,0)};
var fire=function(el,t){later(function(){if(states.get(el))el.dispatchEvent(new Event(t))})};
var settle=function(s,ok,e){var p=s.pending;s.pending=[];p.forEach(function(x){ok?x[0]():x[1](e)})};

var stopFetch=function(s){if(s.fetch!==null){var id=s.fetch;s.fetch=null;delete __fetches[id];__fetchStop(id)}};
// Whatever it was doing, it is doing nothing now.
var reset=function(s){
  stopFetch(s);
  var i=live.indexOf(s);if(i>=0)live.splice(i,1);
  if(s.ms){detach(s.ms);s.ms=null}
  if(s.src>=0){__media(SRCCLOSE,s.src);s.src=-1}
  if(s.id>=0){__media(CLOSE,s.id);s.id=-1;__media(TOUCH,s.el)}
  var had=s.ns!==0;
  if(s.ns===2||s.ns===1){fire(s.el,"abort")}
  if(had)fire(s.el,"emptied");
  settle(s,false,DE("The play() request was interrupted by a new load request.","AbortError"));
  s.rs=0;s.ns=0;s.err=null;s.seeking=false;s.ended=false;s.dur=NaN;s.w=0;s.h=0;s.cur=0;s.eof=false;s.sawData=false;s.first=false;s.paused=true;s.url="";
};
var openPlayer=function(s){
  if(s.id>=0)return true;
  s.id=__media(OPEN,s.el);
  if(s.id<0){s.id=-1;return false}
  __media(VOLUME,s.id,Math.round(s.vol*256));
  __media(VOLUME,s.id,s.muted?-1:-2);
  if(s.rate!==1)__media(RATE,s.id,Math.round(s.rate*1000));
  if(live.indexOf(s)<0)live.push(s);
  armTick();
  bar(s);
  return true;
};
var failed=function(s,code,msg){
  s.err=mediaError(code,msg);
  s.ns=code===4?3:1;
  stopFetch(s);
  settle(s,false,DE(msg||"The element has no supported sources.","NotSupportedError"));
  fire(s.el,"error");
};
// The fetch that brings what the demuxer wants next. It comes to the player directly.
var fetchFrom=function(s,off){
  stopFetch(s);
  var hd="";
  if(off>0)hd="range\0bytes="+off+"-\0";
  var o={headers:hd,creds:2,mode:3+(s.src+1)*256,long:1};
  var id=__fetchRaw(s.url,"GET",undefined,o);
  if(id<0){failed(s,2,"Could not fetch it");return}
  s.fetch=id;s.fpos=off;s.ns=2;
  armTick();
  var src=s.src;
  __fetches[id]={
    head:function(st){if(st>=400&&s.src===src){failed(s,s.sawData?2:4,"HTTP "+st)}},
    part:function(){},
    done:function(st){
      if(s.fetch!==id)return;
      s.fetch=null;
      if(st===0||st>=400){failed(s,s.sawData?2:4,"Could not fetch it");return}
      s.eof=true;s.ns=1;
      __media(END,s.src);
      fire(s.el,"suspend");
    }
  };
};
var startUrl=function(s,u){
  s.url=u;
  if(!openPlayer(s)){failed(s,4,"Too many players");return}
  s.src=__media(SOURCE,s.id,0);
  if(s.src<0){failed(s,4,"Too many players");return}
  s.ns=2;fire(s.el,"loadstart");
  var w=__media(WANT,s.src);
  fetchFrom(s,w>0?w:0);
};
var chooseSource=function(el){
  if(el.hasAttribute("src"))return el.getAttribute("src");
  for(var c=el.firstElementChild;c;c=c.nextElementSibling){
    if(c.localName!=="source")continue;
    var u=c.getAttribute("src");if(!u)continue;
    var t=c.getAttribute("type");
    if(t&&canPlay(t)==="")continue;
    return u;
  }
  return null;
};
var load=function(el){
  var s=st(el);
  s.began=true;
  reset(s);
  s.paused=true;
  if(s.obj){
    if(s.obj instanceof MS){s.ms=s.obj;if(!openPlayer(s)){failed(s,4,"Too many players");return}s.ns=2;fire(el,"loadstart");attach(s.ms,s);return}
  }
  var u=chooseSource(el);
  if(u===null){if(el.hasAttribute("src")||el.querySelector("source")){s.ns=3;later(function(){if(s.ns===3&&!s.err)failed(s,4,"The element has no supported sources.")})}return}
  if(u===""){s.ns=3;later(function(){failed(s,4,"Empty src attribute")});return}
  var abs;try{abs=new URL(u,document.baseURI||location.href).href}catch(e){s.ns=3;later(function(){failed(s,4,"Bad address")});return}
  var ms=blobMS[abs];
  if(ms){s.ms=ms;s.url=abs;if(!openPlayer(s)){failed(s,4,"Too many players");return}s.ns=2;fire(el,"loadstart");attach(ms,s);return}
  if(abs.indexOf("blob:")===0){
    var bl=typeof __blobOf==="function"&&__blobOf(abs);
    if(!bl){s.ns=3;later(function(){failed(s,4,"Blob not found")});return}
    s.url=abs;
    if(!openPlayer(s)){failed(s,4,"Too many players");return}
    s.src=__media(SOURCE,s.id,0);s.ns=2;fire(el,"loadstart");
    bl.arrayBuffer().then(function(b){if(s.url!==abs||s.src<0)return;__media(FEED,s.src,0,new Uint8Array(b));__media(END,s.src);s.eof=true;s.ns=1});
    return;
  }
  startUrl(s,abs);
  showPoster(el,s);
};
var ensure=function(el){var s=st(el);if(!s.began)load(el);return s};
var showPoster=function(el,s){
  var u=el.getAttribute&&el.getAttribute("poster");
  if(!u||s.id<0||typeof Image!=="function")return;
  var id=s.id,im=new Image;
  im.onload=function(){
    if(s.id!==id||s.sawData)return;
    try{
      var c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;
      var x=c.getContext("2d");x.drawImage(im,0,0);
      var d=x.getImageData(0,0,c.width,c.height).data,n=d.length,o=new Uint8Array(n+16);
      o.set(d);
      var q=new BigInt64Array(o.buffer,n,2);q[0]=BigInt(c.width);q[1]=BigInt(c.height);
      __media(POSTER,id,0,o);__media(TOUCH,el);
    }catch(e){}
  };
  im.src=u;
};

var bar=function(s){
  if(s.id<0)return;
  var d=s.ms?s.ms._d:s.dur;
  __media(BAR,s.id,s.el.hasAttribute("controls")?(d===d&&d!==Infinity&&d>0?d*1e9:0):-1);
  if(s.el.hasAttribute("controls"))armTick();
};
// ── Looking at the player ──
var tickArmed=false;
// Nothing to look at for something paused with all it needs: no timers then.
var busy=function(s){return !s.paused||s.seeking||s.fetch!==null||(s.err===null&&s.ns!==3&&s.rs<4&&!(s.eof&&s.rs>=3)&&!(s.ms&&s.rs>=3))};
var armTick=function(){if(tickArmed)return;for(var i=0;i<live.length;i++)if(busy(live[i])){tickArmed=true;setTimeout(tick,40);return}};
var aheadOf=function(s,t){
  var r=bufferedOf(s);
  for(var i=0;i<r.length;i+=2)if(t>=r[i]-0.3&&t<r[i+1])return r[i+1]-t;
  return 0;
};
var bufferedOf=function(s){
  if(s.id<0)return [];
  __media(INFO,s.id,0,info);
  var hv=info[5],ha=info[6];
  if(hv&&ha)return intersect(readRanges(s.id,0),readRanges(s.id,1));
  if(hv)return readRanges(s.id,0);
  if(ha)return readRanges(s.id,1);
  return [];
};
var tickOne=function(s){
  var el=s.el;
  if(s.id<0)return;
  __media(INFO,s.id,1,info);
  var t=info[0]/1e9,w=info[1],h=info[2],dn=info[3]/1e9,endedNow=info[4],hv=info[5],ha=info[6],fresh=info[7],sized=info[8],vend=info[13]/1e9,aend=info[14]/1e9;
  if(sized){__media(TOUCH,el);if((w!==s.w||h!==s.h)&&(s.w||s.rs>=1))fire(el,"resize")}
  s.w=w;s.h=h;
  if(!s.seeking)s.cur=t;
  // Metadata: the tracks are known. With MediaSource, those of every buffer.
  var ready=hv||ha;
  if(s.ms){var sb=s.ms._sb._l;ready=sb.length>0;for(var bi=0;bi<sb.length;bi++)if(!sb[bi]._init)ready=false}
  if(s.rs===0&&ready){
    if(!s.ms&&dn>0)s.dur=dn;
    if(s.ms&&!isNaN(s.ms._d))s.dur=s.ms._d;
    s.rs=1;
    fire(el,"durationchange");fire(el,"loadedmetadata");
    bar(s);
  }
  if(s.rs>=1){
    if(fresh&&s.seeking){s.seeking=false;s.cur=t;s.ended=false;fire(el,"seeked");fire(el,"timeupdate")}
    var hasPicture=!hv||w>0||fresh;
    if(hasPicture&&!s.sawData&&(fresh||w>0||!hv)){
      s.sawData=true;
      if(s.rs<2)s.rs=2;
      fire(el,"loadeddata");
    }
    if(s.sawData&&!s.seeking){
      var ahead=aheadOf(s,t),eos=s.eof||(s.ms&&s.ms._rs==="ended"),enough=eos||ahead>=1.5,some=eos||ahead>=0.15;
      if(s.rs<3&&some){
        s.rs=3;fire(el,"canplay");
        if(!s.paused){fire(el,"playing");settle(s,true)}
      }
      if(s.rs===3&&enough){
        s.rs=4;fire(el,"canplaythrough");
        if(!s.paused&&!s.first){s.first=true}
        if(el.hasAttribute("autoplay")&&s.paused&&!s.autoplayed){s.autoplayed=true;doPlay(s)}
      }
      if(s.rs>=3&&!some){s.rs=2;fire(el,"waiting")}
    }
  }
  // Keep what is to come in hand, without taking all of it.
  if(!s.ms&&s.src>=0&&s.rs>=1){
    var ah=aheadOf(s,s.cur);
    if(s.fetch!==null&&ah>90&&!s.eof){stopFetch(s);s.ns=1;fire(el,"suspend")}
    else if(s.fetch===null&&!s.eof&&ah<30&&!s.err){var wn=__media(WANT,s.src);if(wn>=0)fetchFrom(s,wn)}
    __media(EVICT,s.id,Math.max(0,(s.cur-30))*1e9);
  }
  if(!s.paused&&!s.seeking){
    var now=Date.now();
    if(now-s.lastTU>=250){s.lastTU=now;fire(el,"timeupdate")}
    if(endedNow&&s.rs>=1){
      if(el.hasAttribute("loop")){seekTo(s,0)}
      else if(!s.ended){
        s.ended=true;s.cur=s.dur===s.dur?Math.min(s.dur,Math.max(t,vend,aend)):t;
        fire(el,"timeupdate");s.paused=true;__media(PLAY,s.id,0);fire(el,"pause");fire(el,"ended");
      }
    }
  }
  // A file whose container did not say how long it is: as long as has been seen.
  if(!s.ms&&s.rs>=1&&s.dur!==s.dur&&s.eof){s.dur=Math.max(vend,aend);fire(el,"durationchange")}
};
var tick=function(){
  tickArmed=false;
  var l=live.slice();
  for(var i=0;i<l.length;i++){try{tickOne(l[i])}catch(e){if(typeof __reportUncaught==="function")__reportUncaught(e)}}
  armTick();
};

var seekTo=function(s,t){
  if(s.id<0){s.cur=t;return}
  if(t<0)t=0;
  if(s.dur===s.dur&&t>s.dur)t=s.dur;
  s.seeking=true;s.ended=false;s.cur=t;
  fire(s.el,"seeking");
  armTick();
  if(s.rs>2)s.rs=1;
  var inside=false,r=bufferedOf(s);
  for(var i=0;i<r.length;i+=2)if(t>=r[i]&&t<=r[i+1])inside=true;
  __media(SEEK,s.id,t*1e9);
  if(!s.ms&&s.src>=0&&!inside&&!s.eof_all){
    __media(SRCSEEK,s.src,t*1e9);
    s.eof=false;
    var w=__media(WANT,s.src);
    stopFetch(s);
    if(w>=0)fetchFrom(s,w);
  }
};
var doPlay=function(s){
  if(s.ended||s.el.ended){seekTo(s,0)}
  if(s.paused){
    s.paused=false;s.ended=false;
    fire(s.el,"play");
    if(s.id>=0)__media(PLAY,s.id,1);
    armTick();
    if(s.rs>=3){fire(s.el,"playing");settle(s,true)}else fire(s.el,"waiting");
  }else if(s.rs>=3)settle(s,true);
};

// ── The element ──
V(P,"load",function load_(){load(this)});
V(P,"play",function play(){
  var el=this,s=st(el);
  return new Promise(function(ok,no){
    if(s.err&&s.err.code===4){no(DE("The element has no supported sources.","NotSupportedError"));return}
    s.pending.push([ok,no]);
    if(!s.began||s.ns===0)load(el);
    doPlay(s);
  });
});
V(P,"pause",function pause(){
  var s=ensure(this);
  if(!s.paused){
    s.paused=true;
    if(s.id>=0){__media(PLAY,s.id,0);__media(INFO,s.id,0,info);if(!s.seeking)s.cur=info[0]/1e9}
    bar(s);
    fire(this,"timeupdate");fire(this,"pause");
    settle(s,false,DE("The play() request was interrupted by a call to pause().","AbortError"));
  }
});
V(P,"canPlayType",function canPlayType(t){
  if(arguments.length<1)throw new TypeError("Failed to execute 'canPlayType' on 'HTMLMediaElement': 1 argument required, but only 0 present.");
  return canPlay(t);
});
V(P,"fastSeek",function fastSeek(t){seekTo(ensure(this),+t)});
AC(P,"paused",function(){return st(this).paused});
AC(P,"ended",function(){return st(this).ended});
AC(P,"seeking",function(){return st(this).seeking});
AC(P,"readyState",function(){return st(this).rs});
AC(P,"networkState",function(){return st(this).ns});
AC(P,"error",function(){return st(this).err});
AC(P,"currentSrc",function(){var s=st(this);return s.url||""});
AC(P,"duration",function(){var s=st(this);if(s.ms&&s.rs>=1)return s.ms._d;return s.dur});
AC(P,"currentTime",function(){return st(this).cur},function(v){
  v=+v;if(v!==v||v===Infinity||v===-Infinity)throw new TypeError("Failed to set the 'currentTime' property on 'HTMLMediaElement': The provided double value is non-finite.");
  var s=st(this);
  if(s.rs===0){s.cur=v;s.initial=v;return}
  seekTo(s,v);
});
AC(P,"volume",function(){return st(this).vol},function(v){
  v=+v;if(!(v>=0&&v<=1))throw DE("Failed to set the 'volume' property on 'HTMLMediaElement': The volume provided ("+v+") is outside the range [0, 1].","IndexSizeError");
  var s=st(this);if(s.vol===v)return;s.vol=v;if(s.id>=0)__media(VOLUME,s.id,Math.round(v*256));fire(this,"volumechange");
});
AC(P,"muted",function(){return st(this).muted},function(v){
  v=!!v;var s=st(this);if(s.muted===v)return;s.muted=v;if(s.id>=0)__media(VOLUME,s.id,v?-1:-2);bar(s);fire(this,"volumechange");
});
AC(P,"defaultMuted",function(){return this.hasAttribute("muted")},function(v){if(v)this.setAttribute("muted","");else this.removeAttribute("muted")});
AC(P,"playbackRate",function(){return st(this).rate},function(v){
  v=+v;if(!(v>=0.0625&&v<=16))throw DE("Failed to set the 'playbackRate' property on 'HTMLMediaElement': The playback rate provided ("+v+") is not in the supported playback range.","NotSupportedError");
  var s=st(this);if(s.rate===v)return;s.rate=v;if(s.id>=0)__media(RATE,s.id,Math.round(v*1000));fire(this,"ratechange");
});
AC(P,"defaultPlaybackRate",function(){return st(this).defRate},function(v){st(this).defRate=+v;fire(this,"ratechange")});
AC(P,"preservesPitch",function(){return true},function(){});
AC(P,"buffered",function(){var s=st(this);return ranges(bufferedOf(s))});
AC(P,"seekable",function(){var s=st(this);if(s.rs<1)return ranges([]);var d=s.ms?s.ms._d:s.dur;return ranges(d===d&&d!==Infinity?[0,d]:bufferedOf(s))});
AC(P,"played",function(){return ranges([])});
AC(P,"srcObject",function(){return st(this).obj},function(o){var s=st(this);s.obj=o||null;load(this)});
AC(P,"src",function(){var a=this.getAttribute("src");if(a===null)return "";try{return new URL(a,document.baseURI||location.href).href}catch(e){return a}},function(v){this.setAttribute("src",String(v))});
var reflect=function(name,attr){AC(P,name,function(){return this.hasAttribute(attr)},function(v){if(v)this.setAttribute(attr,"");else this.removeAttribute(attr)})};
reflect("autoplay","autoplay");reflect("loop","loop");reflect("controls","controls");
AC(P,"preload",function(){var a=this.getAttribute("preload");return a===null?"metadata":a==="none"||a==="metadata"?a:"auto"},function(v){this.setAttribute("preload",String(v))});
AC(P,"crossOrigin",function(){return this.getAttribute("crossorigin")},function(v){if(v===null)this.removeAttribute("crossorigin");else this.setAttribute("crossorigin",String(v))});
AC(P,"controlsList",function(){return{value:"",contains:function(){return false},add:function(){},remove:function(){}}});
AC(P,"mediaKeys",function(){return null});
V(P,"setMediaKeys",function(){return Promise.reject(DE("No key systems here.","NotSupportedError"))});
var emptyList=function(){var o={length:0,getTrackById:function(){return null},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return true},onaddtrack:null,onremovetrack:null,onchange:null};return o};
var lazyList=function(k){var m=new WeakMap;AC(P,k,function(){var o=m.get(this);if(!o){o=emptyList();m.set(this,o)}return o})};
lazyList("textTracks");lazyList("audioTracks");lazyList("videoTracks");
V(P,"addTextTrack",function(kind,label,lang){return{kind:kind,label:label||"",language:lang||"",mode:"disabled",cues:null,activeCues:null,addCue:function(){},removeCue:function(){},addEventListener:function(){},removeEventListener:function(){}}});
var setAttr=Element.prototype.setAttribute,rmAttr=Element.prototype.removeAttribute;
V(P,"setAttribute",function setAttribute(n,v){
  setAttr.apply(this,arguments);
  var k=String(n).toLowerCase();
  if(k==="src")load(this);
  else if(k==="muted"&&!st(this).began){st(this).muted=true}
  else if(k==="poster"){var s=st(this);showPoster(this,s)}
  else if(k==="controls"){bar(st(this))}
});
V(P,"removeAttribute",function removeAttribute(n){rmAttr.apply(this,arguments);if(String(n).toLowerCase()==="controls")bar(st(this))});
AC(VP,"videoWidth",function(){return st(this).w});
AC(VP,"videoHeight",function(){return st(this).h});
AC(VP,"poster",function(){var a=this.getAttribute("poster");if(!a)return "";try{return new URL(a,document.baseURI||location.href).href}catch(e){return a}},function(v){this.setAttribute("poster",String(v))});
AC(VP,"playsInline",function(){return this.hasAttribute("playsinline")},function(v){if(v)this.setAttribute("playsinline","");else this.removeAttribute("playsinline")});
AC(VP,"disablePictureInPicture",function(){return this.hasAttribute("disablepictureinpicture")},function(v){if(v)this.setAttribute("disablepictureinpicture","");else this.removeAttribute("disablepictureinpicture")});
AC(VP,"width",function(){return +this.getAttribute("width")||0},function(v){this.setAttribute("width",String(v))});
AC(VP,"height",function(){return +this.getAttribute("height")||0},function(v){this.setAttribute("height",String(v))});
V(VP,"getVideoPlaybackQuality",function getVideoPlaybackQuality(){
  var s=st(this),d=0,dr=0;
  if(s.id>=0){__media(INFO,s.id,0,info);d=info[9];dr=info[10]}
  return{creationTime:performance.now(),totalVideoFrames:d,droppedVideoFrames:dr,corruptedVideoFrames:0,totalFrameDelay:0};
});
var nextCb=0;
V(VP,"requestVideoFrameCallback",function requestVideoFrameCallback(f){var el=this;nextCb++;var n=nextCb;requestAnimationFrame(function(t){var s=st(el);f(t,{mediaTime:s.cur,presentationTime:t,expectedDisplayTime:t,width:s.w,height:s.h,presentedFrames:0})});return n});
V(VP,"cancelVideoFrameCallback",function cancelVideoFrameCallback(){});
[["HAVE_NOTHING",0],["HAVE_METADATA",1],["HAVE_CURRENT_DATA",2],["HAVE_FUTURE_DATA",3],["HAVE_ENOUGH_DATA",4],["NETWORK_EMPTY",0],["NETWORK_IDLE",1],["NETWORK_LOADING",2],["NETWORK_NO_SOURCE",3]].forEach(function(x){
  Object.defineProperty(P,x[0],{value:x[1],enumerable:true});Object.defineProperty(HTMLMediaElement,x[0],{value:x[1],enumerable:true})});

// A bar under what plays, for an element that has controls: a press on it is a press on the bar,
// and the bar itself is the browser's to draw. See paint.
var ctl=function(e){
  var el=e.target;
  if(!el||!(el instanceof HTMLMediaElement)||!el.hasAttribute("controls")||e.defaultPrevented)return;
  var r=el.getBoundingClientRect(),s=ensure(el),W=r.width,H=r.height,ox=0,oy=0;
  // The picture keeps its shape in the middle of the box, and the bar is the picture's.
  if(el.localName==="video"&&s.w>0&&s.h>0){var k=Math.min(W/s.w,H/s.h);ox=(W-s.w*k)/2;oy=(H-s.h*k)/2;W=s.w*k;H=s.h*k}
  r={width:W,height:H};
  var y=e.clientY-el.getBoundingClientRect().top-oy,x=e.clientX-el.getBoundingClientRect().left-ox,inBar=y>=H-36&&y<=H;
  if(!inBar){if(el.localName==="video"){if(s.paused)el.play();else el.pause()}return}
  if(x<36){if(s.paused)el.play();else el.pause();return}
  if(x>r.width-36){el.muted=!el.muted;return}
  var d=el.duration;
  if(d===d&&d>0&&d!==Infinity)el.currentTime=d*Math.max(0,Math.min(1,(x-44)/Math.max(1,r.width-88)));
};
if(typeof addEventListener==="function")addEventListener("click",ctl);

// Elements as they turn up: from the parser, from a script's markup, from a script's hands.
var scan=function(root){
  if(!root||!root.querySelectorAll)return;
  var l=root.querySelectorAll("video,audio");
  for(var i=0;i<l.length;i++)look(l[i]);
};
var look=function(el){
  var s=st(el);
  if(s.began)return;
  if(el.hasAttribute("src")||el.querySelector("source"))load(el);
};
if(typeof document==="object"&&document&&typeof MutationObserver==="function"){
  var mo=new MutationObserver(function(rs){
    for(var i=0;i<rs.length;i++){
      var a=rs[i].addedNodes;
      for(var j=0;j<a.length;j++){
        var n=a[j];
        if(n.nodeType!==1)continue;
        if(n.localName==="video"||n.localName==="audio")look(n);
        else if(n.localName==="source"&&n.parentNode&&n.parentNode instanceof HTMLMediaElement)look(n.parentNode);
        else if(n.firstElementChild)scan(n);
      }
    }
  });
  try{mo.observe(document,{childList:true,subtree:true})}catch(e){}
  document.addEventListener("DOMContentLoaded",function(){scan(document)});
  addEventListener("load",function(){scan(document)});
}

// ── MediaSource ──
var MS=function MediaSource(){
  if(!new.target)throw new TypeError("Failed to construct 'MediaSource': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  V(this,"_rs","closed");V(this,"_d",NaN);V(this,"_sb",newList());V(this,"_asb",newList());V(this,"_el",null);V(this,"_live",null);
};
var SBL=function SourceBufferList(){throw new TypeError("Illegal constructor")};
var SB=function SourceBuffer(){throw new TypeError("Illegal constructor")};
ET(SBL.prototype,["addsourcebuffer","removesourcebuffer"]);
ET(SB.prototype,["updatestart","update","updateend","error","abort"]);
ET(MS.prototype,["sourceopen","sourceended","sourceclose"]);
tag(SBL,"SourceBufferList");tag(SB,"SourceBuffer");tag(MS,"MediaSource");
var sig=function(t,n){later(function(){fireAll([t],new Event(n))})};
var newList=function(){var l=Object.create(SBL.prototype);V(l,"_l",[]);return l};
AC(SBL.prototype,"length",function(){return this._l.length});
var listSync=function(l){
  for(var i=0;i<l._l.length;i++)V(l,i,l._l[i]);
  for(;l.hasOwnProperty(i);i++)delete l[i];
};
V(SBL.prototype,Symbol.iterator,function(){return this._l[Symbol.iterator]()});
AC(MS.prototype,"readyState",function(){return this._rs});
AC(MS.prototype,"sourceBuffers",function(){return this._sb});
AC(MS.prototype,"activeSourceBuffers",function(){return this._asb});
AC(MS.prototype,"duration",function(){return this._rs==="closed"?NaN:this._d},function(v){
  v=+v;
  if(v!==v||v<0)throw new TypeError("Failed to set the 'duration' property on 'MediaSource': The value provided ("+v+") is outside the range [0, Infinity).");
  if(this._rs!=="open")throw DE("Failed to set the 'duration' property on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError");
  for(var i=0;i<this._sb._l.length;i++)if(this._sb._l[i]._up)throw DE("Failed to set the 'duration' property on 'MediaSource': The 'updating' attribute is true on one or more of this MediaSource's SourceBuffers.","InvalidStateError");
  setDur(this,v);
});
var setDur=function(ms,v){if(ms._d===v)return;ms._d=v;if(ms._el){ms._el.dur=v;if(ms._el.rs>=1)fire(ms._el.el,"durationchange")}};
var attach=function(ms,s){
  ms._el=s;ms._rs="open";
  sig(ms,"sourceopen");
};
var detach=function(ms){
  ms._rs="closed";ms._d=NaN;
  ms._sb._l.forEach(function(b){b._gone=true;if(b._src>=0){b._src=-1}});
  ms._sb._l=[];ms._asb._l=[];listSync(ms._sb);listSync(ms._asb);
  ms._el=null;
  sig(ms,"sourceclose");
};
V(MS,"isTypeSupported",function(t){if(arguments.length<1)throw new TypeError("Failed to execute 'isTypeSupported' on 'MediaSource': 1 argument required, but only 0 present.");return mseOk(t)});
V(MS.prototype,"addSourceBuffer",function(t){
  if(arguments.length<1)throw new TypeError("Failed to execute 'addSourceBuffer' on 'MediaSource': 1 argument required, but only 0 present.");
  t=String(t);
  if(t==="")throw new TypeError("Failed to execute 'addSourceBuffer' on 'MediaSource': The type provided is empty.");
  if(!mseOk(t))throw DE("Failed to execute 'addSourceBuffer' on 'MediaSource': The type provided ('"+t+"') is unsupported.","NotSupportedError");
  if(this._rs!=="open"||!this._el)throw DE("Failed to execute 'addSourceBuffer' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError");
  var b=Object.create(SB.prototype);
  V(b,"_ms",this);V(b,"_up",false);V(b,"_gone",false);V(b,"_init",false);V(b,"_off",0);V(b,"_mode","segments");V(b,"_aws",0);V(b,"_awe",Infinity);V(b,"_q",null);
  V(b,"_src",__media(SOURCE,this._el.id,1));
  if(b._src<0)throw DE("Failed to execute 'addSourceBuffer' on 'MediaSource': This MediaSource has reached the limit of SourceBuffer objects it can handle.","QuotaExceededError");
  this._sb._l.push(b);this._asb._l.push(b);listSync(this._sb);listSync(this._asb);
  sig(this._sb,"addsourcebuffer");sig(this._asb,"addsourcebuffer");
  return b;
});
V(MS.prototype,"removeSourceBuffer",function(b){
  var i=this._sb._l.indexOf(b);
  if(i<0)throw DE("Failed to execute 'removeSourceBuffer' on 'MediaSource': The SourceBuffer provided is not contained in this MediaSource.","NotFoundError");
  this._sb._l.splice(i,1);i=this._asb._l.indexOf(b);if(i>=0)this._asb._l.splice(i,1);
  listSync(this._sb);listSync(this._asb);
  if(b._src>=0){__media(SRCCLOSE,b._src);b._src=-1}
  b._gone=true;
  sig(this._sb,"removesourcebuffer");
});
V(MS.prototype,"endOfStream",function(err){
  if(this._rs!=="open")throw DE("Failed to execute 'endOfStream' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError");
  for(var i=0;i<this._sb._l.length;i++)if(this._sb._l[i]._up)throw DE("Failed to execute 'endOfStream' on 'MediaSource': The 'updating' attribute is true on one or more of this MediaSource's SourceBuffers.","InvalidStateError");
  this._rs="ended";
  var s=this._el;
  if(s&&err===undefined){
    __media(MSEEND,s.id,1);
    var e=0,l=this._sb._l;
    for(i=0;i<l.length;i++){var r=sbRanges(l[i]);if(r.length)e=Math.max(e,r[r.length-1])}
    if(this._d!==this._d||e>this._d||e<this._d)setDur(this,e);
  }
  sig(this,"sourceended");
  if(s&&err!==undefined)failed(s,err==="network"?2:3,"endOfStream: "+err);
});
V(MS.prototype,"setLiveSeekableRange",function(a,b){if(this._rs!=="open")throw DE("Failed to execute 'setLiveSeekableRange' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError");this._live=[+a,+b]});
V(MS.prototype,"clearLiveSeekableRange",function(){if(this._rs!=="open")throw DE("Failed to execute 'clearLiveSeekableRange' on 'MediaSource': The MediaSource's readyState is not 'open'.","InvalidStateError");this._live=null});
var sbRanges=function(b){
  var s=b._ms&&b._ms._el;
  if(!s||s.id<0||b._src<0)return [];
  var v=readRanges(s.id,0+(b._src+1)*2),a=readRanges(s.id,1+(b._src+1)*2);
  if(v.length&&a.length)return intersect(v,a);
  return v.length?v:a;
};
var reopen=function(ms){if(ms._rs==="ended"){ms._rs="open";if(ms._el)__media(MSEEND,ms._el.id,0);sig(ms,"sourceopen")}};
var usable=function(b,what){
  if(b._gone||!b._ms||b._src<0)throw DE("Failed to execute '"+what+"' on 'SourceBuffer': This SourceBuffer has been removed from the parent media source.","InvalidStateError");
  if(b._up)throw DE("Failed to execute '"+what+"' on 'SourceBuffer': This SourceBuffer is still processing an 'appendBuffer' or 'remove' operation.","InvalidStateError");
};
var finish=function(b,err){
  b._up=false;
  fireAll([b],new Event(err?"error":"update"));
  fireAll([b],new Event("updateend"));
};
V(SB.prototype,"appendBuffer",function(d){
  if(arguments.length<1)throw new TypeError("Failed to execute 'appendBuffer' on 'SourceBuffer': 1 argument required, but only 0 present.");
  usable(this,"appendBuffer");
  var u8;
  if(d instanceof ArrayBuffer)u8=new Uint8Array(d);
  else if(ArrayBuffer.isView(d))u8=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);
  else throw new TypeError("Failed to execute 'appendBuffer' on 'SourceBuffer': The provided value is not of type '(ArrayBuffer or ArrayBufferView)'.");
  var ms=this._ms,s=ms._el;
  if(s&&s.id>=0){__media(INFO,s.id,0,info);if(info[12]>400*1048576)throw DE("Failed to execute 'appendBuffer' on 'SourceBuffer': The SourceBuffer is full, and cannot free space to append additional buffers.","QuotaExceededError")}
  reopen(ms);
  var copy=u8.slice(),b=this;
  this._up=true;
  sig(this,"updatestart");
  setTimeout(function(){
    if(b._gone||b._src<0){b._up=false;return}
    if(!b._up)return;
    var r=__media(FEED,b._src,0,copy);
    if(r<0&&r!==-2000){finish(b,true);if(ms._rs==="open"){ms.endOfStream("decode")}return}
    b._init=true;
    if(ms._el)armTick();
    finish(b,false);
  },0);
});
V(SB.prototype,"remove",function(a,e){
  usable(this,"remove");
  a=+a;e=+e;
  var ms=this._ms;
  if(!(a>=0)||!(e>a))throw new TypeError("Failed to execute 'remove' on 'SourceBuffer': The end value provided ("+e+") must be greater than the start value provided ("+a+").");
  reopen(ms);
  var b=this,s=ms._el;
  this._up=true;
  sig(this,"updatestart");
  setTimeout(function(){
    if(b._gone||!b._up)return;
    if(e===Infinity)e=1e7;
    __media(REMOVE,b._src,0,new Float64Array([a*1e9,e*1e9]));
    finish(b,false);
  },0);
});
V(SB.prototype,"abort",function(){
  if(this._gone||this._src<0)throw DE("Failed to execute 'abort' on 'SourceBuffer': This SourceBuffer has been removed from the parent media source.","InvalidStateError");
  if(this._ms._rs!=="open")throw DE("Failed to execute 'abort' on 'SourceBuffer': The MediaSource's readyState is not 'open'.","InvalidStateError");
  var was=this._up;
  this._up=false;
  __media(RESET,this._src);
  if(was){sig(this,"abort");sig(this,"updateend")}
});
V(SB.prototype,"changeType",function(t){usable(this,"changeType");if(!mseOk(t))throw DE("Failed to execute 'changeType' on 'SourceBuffer': The type provided ('"+t+"') is unsupported.","NotSupportedError")});
AC(SB.prototype,"updating",function(){return this._up});
AC(SB.prototype,"buffered",function(){return ranges(sbRanges(this))});
AC(SB.prototype,"mode",function(){return this._mode},function(v){if(v!=="segments"&&v!=="sequence")return;this._mode=v});
AC(SB.prototype,"timestampOffset",function(){return this._off},function(v){v=+v;usable(this,"timestampOffset");this._off=v;__media(OFFSET,this._src,v*1e9)});
AC(SB.prototype,"appendWindowStart",function(){return this._aws},function(v){this._aws=+v});
AC(SB.prototype,"appendWindowEnd",function(){return this._awe},function(v){this._awe=+v});
AC(SB.prototype,"audioTracks",function(){return emptyList()});
AC(SB.prototype,"videoTracks",function(){return emptyList()});
AC(SB.prototype,"textTracks",function(){return emptyList()});
V(G,"MediaSource",MS);V(G,"SourceBuffer",SB);V(G,"SourceBufferList",SBL);
var coUrl=URL.createObjectURL;
V(URL,"createObjectURL",function(o){
  if(o instanceof MS){var u=coUrl.call(URL,new Blob([]));blobMS[u]=o;return u}
  return coUrl.apply(URL,arguments);
});
var roUrl=URL.revokeObjectURL;
V(URL,"revokeObjectURL",function(u){delete blobMS[String(u)];return roUrl.apply(URL,arguments)});

// ── What a site asks before it chooses ──
if(typeof navigator==="object"&&navigator){
  var mc={decodingInfo:function(c){
    var v=c&&c.video,a=c&&c.audio,ok=true,smooth=true;
    var isMse=c&&c.type==="media-source";
    if(v){var t=String(v.contentType||"");ok=ok&&(isMse?mseOk(t):canPlay(t)!=="");if(v.height>720||v.framerate>30)smooth=false}
    if(a)ok=ok&&(isMse?mseOk(String(a.contentType||"")):canPlay(String(a.contentType||""))!=="");
    return Promise.resolve({supported:ok,smooth:ok&&smooth,powerEfficient:false,keySystemAccess:null});
  },encodingInfo:function(){return Promise.resolve({supported:false,smooth:false,powerEfficient:false})}};
  try{Object.defineProperty(Object.getPrototypeOf(navigator),"mediaCapabilities",{get:function(){return mc},configurable:true,enumerable:true})}catch(e){}
}
})(globalThis);
