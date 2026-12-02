// TextDecoder and TextEncoder as the Encoding standard has them.
(function(G){
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g){Object.defineProperty(o,k,{get:g,configurable:true,enumerable:true})};
var labels={"utf-8":"utf-8","utf8":"utf-8","unicode-1-1-utf-8":"utf-8","unicode11utf8":"utf-8","unicode20utf8":"utf-8","x-unicode20utf8":"utf-8",
"utf-16le":"utf-16le","utf-16":"utf-16le","ucs-2":"utf-16le","iso-10646-ucs-2":"utf-16le","csunicode":"utf-16le","unicode":"utf-16le","unicodefeff":"utf-16le","utf-16be":"utf-16be","unicodefffe":"utf-16be",
"x-user-defined":"x-user-defined","iso-8859-1":"windows-1252","latin1":"windows-1252","ascii":"windows-1252","us-ascii":"windows-1252","windows-1252":"windows-1252","cp1252":"windows-1252","x-cp1252":"windows-1252","l1":"windows-1252","iso8859-1":"windows-1252","iso88591":"windows-1252","ansi_x3.4-1968":"windows-1252","cp819":"windows-1252","csisolatin1":"windows-1252","ibm819":"windows-1252","iso-ir-100":"windows-1252","iso_8859-1":"windows-1252"};
var w1252="\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178";
var bytesOf=function(b){
  if(b===undefined)return new Uint8Array(0);
  if(b instanceof ArrayBuffer)return new Uint8Array(b);
  if(ArrayBuffer.isView(b))return new Uint8Array(b.buffer,b.byteOffset,b.byteLength);
  throw new TypeError("Failed to execute 'decode' on 'TextDecoder': parameter 1 is not of type 'ArrayBuffer'.");
};
var bad=function(){return new TypeError("Failed to execute 'decode' on 'TextDecoder': The encoded data was not valid.")};
var cat=function(a,b){var u=new Uint8Array(a.length+b.length);u.set(a);u.set(b,a.length);return u};
var chunks=function(codes){var s="";for(var i=0;i<codes.length;i+=8192)s+=String.fromCharCode.apply(null,codes.slice(i,i+8192));return s};
var decodeUtf8=function(u,fatal,stream,out){
  var codes=[],i=0,n=u.length;
  while(i<n){
    var c=u[i];
    if(c<128){codes.push(c);i++;continue}
    var need=0,lo=128,hi=191,v=0;
    if(c>=0xC2&&c<=0xDF){need=1;v=c&31}
    else if(c>=0xE0&&c<=0xEF){need=2;v=c&15;if(c===0xE0)lo=0xA0;if(c===0xED)hi=0x9F}
    else if(c>=0xF0&&c<=0xF4){need=3;v=c&7;if(c===0xF0)lo=0x90;if(c===0xF4)hi=0x8F}
    else{if(fatal)throw bad();codes.push(0xFFFD);i++;continue}
    var j=i+1,k=0,broke=false;
    while(k<need){
      if(j>=n){
        if(stream){out.rest=u.subarray(i);return chunks(codes)}
        broke=true;break;
      }
      var d=u[j];
      if(d<lo||d>hi){broke=true;break}
      lo=128;hi=191;v=v*64+(d&63);j++;k++;
    }
    if(broke){if(fatal)throw bad();codes.push(0xFFFD);i=j;continue}
    if(v>=0x10000){v-=0x10000;codes.push(0xD800+(v>>10),0xDC00+(v&1023))}else codes.push(v);
    i=j;
  }
  out.rest=null;
  return chunks(codes);
};
var decode16=function(u,be,fatal,stream,out){
  var codes=[],n=u.length,i=0;
  while(i+1<n){
    var x=be?u[i]*256+u[i+1]:u[i+1]*256+u[i];
    if(x>=0xD800&&x<=0xDBFF){
      if(i+3>=n){if(stream){out.rest=u.subarray(i);return chunks(codes)}if(fatal)throw bad();codes.push(0xFFFD);i=n;break}
      var y=be?u[i+2]*256+u[i+3]:u[i+3]*256+u[i+2];
      if(y>=0xDC00&&y<=0xDFFF){codes.push(x,y);i+=4;continue}
      if(fatal)throw bad();codes.push(0xFFFD);i+=2;continue;
    }
    if(x>=0xDC00&&x<=0xDFFF){if(fatal)throw bad();codes.push(0xFFFD);i+=2;continue}
    codes.push(x);i+=2;
  }
  if(i<n){if(stream){out.rest=u.subarray(i);return chunks(codes)}if(fatal)throw bad();codes.push(0xFFFD)}
  out.rest=null;
  return chunks(codes);
};
var TD=function TextDecoder(l,o){
  if(!new.target)throw new TypeError("Failed to construct 'TextDecoder': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  var name=l===undefined?"utf-8":String(l).trim().toLowerCase(),enc=labels[name];
  if(!enc)throw new RangeError("Failed to construct 'TextDecoder': The encoding label provided ('"+l+"') is invalid.");
  V(this,"_e",enc);V(this,"_f",!!(o&&o.fatal));V(this,"_i",!!(o&&o.ignoreBOM));V(this,"_r",null);V(this,"_b",false);
};
acc(TD.prototype,"encoding",function(){return this._e});acc(TD.prototype,"fatal",function(){return this._f});acc(TD.prototype,"ignoreBOM",function(){return this._i});
V(TD.prototype,"decode",function(b,o){
  var u=bytesOf(b),stream=!!(o&&o.stream),out={rest:null},s;
  if(this._r){u=cat(this._r,u);this._r=null}
  if(this._e==="utf-8")s=decodeUtf8(u,this._f,stream,out);
  else if(this._e==="utf-16le")s=decode16(u,false,this._f,stream,out);
  else if(this._e==="utf-16be")s=decode16(u,true,this._f,stream,out);
  else if(this._e==="x-user-defined"){var cu=new Array(u.length);for(var iu=0;iu<u.length;iu++)cu[iu]=u[iu]<128?u[iu]:0xF700+u[iu];s=chunks(cu)}
  else{var cs=new Array(u.length);for(var i=0;i<u.length;i++){var c=u[i];cs[i]=c>=128&&c<160?w1252.charCodeAt(c-128):c}s=chunks(cs)}
  this._r=out.rest?out.rest.slice():null;
  if(!this._b&&s.length){if(!this._i&&this._e!=="windows-1252"&&this._e!=="x-user-defined"&&s.charCodeAt(0)===0xFEFF)s=s.slice(1);this._b=true}
  if(!stream)this._b=false;
  return s;
});
Object.defineProperty(TD.prototype,Symbol.toStringTag,{value:"TextDecoder",configurable:true});
V(G,"TextDecoder",TD);
var enc1=function(s){var r=[];for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c<128)r.push(c);else if(c<2048)r.push(192|c>>6,128|c&63);else{if(c>=0xD800&&c<=0xDBFF&&i+1<s.length){var d=s.charCodeAt(i+1);if(d>=0xDC00&&d<=0xDFFF){c=0x10000+((c-0xD800)<<10)+(d-0xDC00);i++;r.push(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63);continue}}if(c>=0xD800&&c<=0xDFFF)c=0xFFFD;r.push(224|c>>12,128|c>>6&63,128|c&63)}}return r};
var TE=function TextEncoder(){if(!new.target)throw new TypeError("Failed to construct 'TextEncoder': Please use the 'new' operator, this DOM object constructor cannot be called as a function.")};
acc(TE.prototype,"encoding",function(){return"utf-8"});
V(TE.prototype,"encode",function(s){return new Uint8Array(enc1(s===undefined?"":String(s)))});
V(TE.prototype,"encodeInto",function(s,d){
  if(!(d instanceof Uint8Array))throw new TypeError("Failed to execute 'encodeInto' on 'TextEncoder': parameter 2 is not of type 'Uint8Array'.");
  s=String(s);
  var read=0,written=0;
  for(var ch of s){var b=enc1(ch);if(written+b.length>d.length)break;for(var i=0;i<b.length;i++)d[written++]=b[i];read+=ch.length}
  return{read:read,written:written};
});
Object.defineProperty(TE.prototype,Symbol.toStringTag,{value:"TextEncoder",configurable:true});
V(G,"TextEncoder",TE);
})(globalThis);
