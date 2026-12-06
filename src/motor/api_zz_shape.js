// What the objects of a page look like from outside: where each thing lives, what it says it is.
// Most of the DOM is answered by the runtime before any property is looked at, so nothing here is on the
// way of a page. But a page can also ask whether a thing exists and where, and that has to come out as it does
// anywhere else. Last of all, when everything these objects hold has been put in place.
(function(G){try{
if(typeof document!=="object"||typeof Element!=="function")return;
var doc=document,OD=Object.defineProperty,GD=Object.getOwnPropertyDescriptor,GP=Object.getPrototypeOf,SP=Object.setPrototypeOf;
var tag=function(p,n){OD(p,Symbol.toStringTag,{value:n,configurable:true})};
var nameIt=function(f,n){try{OD(f,"name",{value:n,configurable:true})}catch(e){}return f};
var has=function(p,k){while(p&&p!==Object.prototype){if(GD(p,k))return true;p=GP(p)}return false};
var illegal=function(){throw new TypeError("Illegal invocation")};
// Answered by the runtime for what it knows; on anything else, there is nothing to answer.
var slot=function(p,k,dflt,ro){if(has(p,k))return;var g=__hostSlot(nameIt(function(){return dflt},"get "+k));var s;if(!ro)s=nameIt(function(v){OD(this,k,{value:v,writable:true,configurable:true,enumerable:false})},"set "+k);OD(p,k,{get:g,set:s,enumerable:true,configurable:true})};
var slots=function(p,l,d,ro){l.split(" ").forEach(function(k){slot(p,k,d,ro)})};
// An attribute by another name.
var refl=function(p,k,a){if(has(p,k))return;a=a||k.toLowerCase();OD(p,k,{get:nameIt(function(){var v=this.getAttribute(a);return v==null?"":v},"get "+k),set:nameIt(function(v){this.setAttribute(a,String(v))},"set "+k),enumerable:true,configurable:true})};
var rbool=function(p,k){if(has(p,k))return;var a=k.toLowerCase();OD(p,k,{get:nameIt(function(){return this.hasAttribute(a)},"get "+k),set:nameIt(function(v){if(v)this.setAttribute(a,"");else this.removeAttribute(a)},"set "+k),enumerable:true,configurable:true})};
var method=function(p,k,f){if(!has(p,k))OD(p,k,{value:nameIt(f,k),writable:true,enumerable:true,configurable:true})};
// Every interface says what it is called.
Object.getOwnPropertyNames(G).forEach(function(k){if(k.charCodeAt(0)<65||k.charCodeAt(0)>90)return;var d=GD(G,k);if(!d||typeof d.value!=="function")return;var o=GD(d.value,"name");if(!o||!("value" in o)||o.value==="")nameIt(d.value,k)});
// A navigator holds nothing itself: all it has comes from its interface.
["Node","Document","HTMLDocument","Text","Comment","DocumentFragment","Window","Element","HTMLElement"].forEach(function(k){if(typeof G[k]==="function")nameIt(G[k],k)});
var nav=G.navigator;if(nav){var NP=GP(nav);Object.getOwnPropertyNames(nav).forEach(function(k){var d=GD(nav,k);if(!d||!("value" in d))return;var v=d.value;delete nav[k];if(typeof v==="function"&&k!=="constructor"){OD(NP,k,{value:nameIt(v,k),writable:true,enumerable:true,configurable:true})}else{OD(NP,k,{get:nameIt(function(){return v},"get "+k),enumerable:true,configurable:true})}})}
// The window.
var Win=G.Window;if(typeof Win==="function"){var WP=Win.prototype||(Win.prototype={});if(G.EventTarget&&EventTarget.prototype!==WP)try{SP(WP,EventTarget.prototype)}catch(e){}OD(WP,"constructor",{value:Win,writable:true,configurable:true});tag(WP,"Window");try{SP(G,WP)}catch(e){}}
var locked=function(k,get,set){OD(G,k,{get:nameIt(get,"get "+k),set:set&&nameIt(set,"set "+k),enumerable:true,configurable:false})};
var theDoc=doc;locked("document",function(){return theDoc});
var d0=GD(G,"top");if(d0&&d0.get)locked("top",d0.get);
var d1=GD(G,"location");if(d1&&d1.get)locked("location",d1.get,d1.set);
["innerWidth","innerHeight"].forEach(function(k){var v=G[k];OD(G,k,{get:nameIt(function(){return v},"get "+k),set:nameIt(function(x){v=x},"set "+k),enumerable:true,configurable:true})});
// The document, and where a location comes from.
if(G.Document&&G.HTMLDocument){tag(Document.prototype,"Document");tag(HTMLDocument.prototype,"HTMLDocument");OD(HTMLDocument.prototype,"constructor",{value:HTMLDocument,writable:true,configurable:true});if(G.Node&&GP(Document.prototype)===Object.prototype&&Node.prototype!==Document.prototype)try{SP(Document.prototype,Node.prototype)}catch(e){}try{SP(doc,HTMLDocument.prototype)}catch(e){}}
if(typeof G.location==="object"&&G.location){var Lo=G.Location;if(typeof Lo!=="function"){Lo=function Location(){illegal()};OD(G,"Location",{value:Lo,writable:true,configurable:true})}Lo.prototype=Lo.prototype||{};OD(Lo.prototype,"constructor",{value:Lo,writable:true,configurable:true});tag(Lo.prototype,"Location");try{SP(G.location,Lo.prototype)}catch(e){}["_h","_hash"].forEach(function(k){var d=GD(G.location,k);if(d&&d.enumerable)try{d.enumerable=false;OD(G.location,k,d)}catch(e){}})}
// Screen and friends listen.
if(G.Screen&&G.EventTarget){try{SP(Screen.prototype,EventTarget.prototype)}catch(e){}slot(Screen.prototype,"isExtended",false,true);slot(Screen.prototype,"onchange",null)}
if(G.History&&G.history){var sr="auto";if(!has(History.prototype,"scrollRestoration"))OD(History.prototype,"scrollRestoration",{get:nameIt(function(){return sr},"get scrollRestoration"),set:nameIt(function(v){if(v==="auto"||v==="manual")sr=v},"set scrollRestoration"),enumerable:true,configurable:true})}
if(G.Performance&&G.performance){method(Performance.prototype,"toJSON",function(){return{timeOrigin:this.timeOrigin,timing:this.timing}});method(Performance.prototype,"setResourceTimingBufferSize",function(){});slot(Performance.prototype,"onresourcetimingbufferfull",null);slot(Performance.prototype,"interactionCount",0,true)}
// Nodes.
var NoP=G.Node&&Node.prototype,EP=Element.prototype,HP=G.HTMLElement&&HTMLElement.prototype;
if(NoP)slots(NoP,"childNodes firstChild lastChild nextSibling previousSibling parentNode parentElement nodeName nodeType nodeValue textContent ownerDocument isConnected baseURI",null);
slots(EP,"id className classList innerHTML outerHTML tagName localName namespaceURI prefix attributes children firstElementChild lastElementChild nextElementSibling previousElementSibling childElementCount scrollTop scrollLeft scrollWidth scrollHeight clientTop clientLeft clientWidth clientHeight slot shadowRoot part",null);
if(NoP){method(NoP,"lookupPrefix",function(){return null});method(NoP,"lookupNamespaceURI",function(p){return p==null?(this.namespaceURI||null):null});method(NoP,"isDefaultNamespace",function(u){return u===(this.namespaceURI||null)})}
method(EP,"getHTML",function(){return this.innerHTML});method(EP,"getElementsByTagNameNS",function(n,t){return this.getElementsByTagName(t)});
method(EP,"getAttributeNode",function(n){var a=this.attributes;return a&&a.getNamedItem?a.getNamedItem(n):null});method(EP,"getAttributeNodeNS",function(n,l){return this.getAttributeNode(l)});
"ariaInvalid:aria-invalid ariaRelevant:aria-relevant ariaBrailleLabel:aria-braillelabel ariaBrailleRoleDescription:aria-brailleroledescription ariaColIndexText:aria-colindextext ariaRowIndexText:aria-rowindextext".split(" ").forEach(function(x){var p=x.split(":");refl(EP,p[0],p[1])});
if(HP){
["accessKey","autocapitalize","dir","enterKeyHint","inputMode","lang","nonce","title","translate"].forEach(function(k){refl(HP,k)});
slots(HP,"hidden contentEditable isContentEditable draggable offsetWidth offsetHeight offsetTop offsetLeft offsetParent style dataset tabIndex innerText outerText spellcheck",null);
rbool(HP,"autofocus");rbool(HP,"inert");slot(HP,"autocorrect",true);slot(HP,"elementTiming","");
method(HP,"hidePopover",function(){});method(HP,"showPopover",function(){});method(HP,"togglePopover",function(){return false});
// What a page may set a handler on.
var ev="abort animationcancel animationend animationiteration animationstart auxclick beforecopy beforecut beforeinput beforematch beforepaste beforetoggle beforexrselect blur cancel canplay canplaythrough change click close command contentvisibilityautostatechange contextlost contextmenu contextrestored copy cuechange cut dblclick drag dragend dragenter dragleave dragover dragstart drop durationchange emptied ended error focus formdata fullscreenchange fullscreenerror gotpointercapture input invalid keydown keypress keyup load loadeddata loadedmetadata loadstart lostpointercapture mousedown mouseenter mouseleave mousemove mouseout mouseover mouseup mousewheel paste pause play playing pointercancel pointerdown pointerenter pointerleave pointermove pointerout pointerover pointerrawupdate pointerup progress ratechange reset resize scroll scrollend scrollsnapchange scrollsnapchanging search securitypolicyviolation seeked seeking select selectionchange selectstart slotchange stalled submit suspend timeupdate toggle transitioncancel transitionend transitionrun transitionstart volumechange waiting webkitanimationend webkitanimationiteration webkitanimationstart webkitfullscreenchange webkitfullscreenerror webkittransitionend wheel".split(" ");
ev.forEach(function(e){slot(HP,"on"+e,null);if(G.Document)slot(Document.prototype,"on"+e,null)});
}
if(G.Document){var DP=Document.prototype;slots(DP,"URL activeElement body cookie defaultView documentElement head title readyState referrer domain characterSet charset contentType compatMode dir forms images links scripts embeds plugins anchors applets hidden visibilityState fullscreen fullscreenElement fullscreenEnabled pictureInPictureElement pointerLockElement scrollingElement styleSheets timeline currentScript implementation inputEncoding lastModified doctype documentURI designMode children childElementCount firstElementChild lastElementChild childNodes firstChild lastChild nextSibling previousSibling parentNode parentElement nodeName nodeType nodeValue textContent ownerDocument isConnected baseURI location fgColor bgColor linkColor alinkColor vlinkColor",null);
slot(DP,"onfreeze",null);slot(DP,"onresume",null);slot(DP,"onreadystatechange",null);slot(DP,"onvisibilitychange",null);slot(DP,"onpointerlockchange",null);slot(DP,"onpointerlockerror",null);slot(DP,"onprerenderingchange",null);
method(DP,"captureEvents",function(){});method(DP,"releaseEvents",function(){});method(DP,"clear",function(){});method(DP,"getElementsByTagNameNS",function(n,t){return this.getElementsByTagName(t)});method(DP,"exitFullscreen",function(){return Promise.resolve()});method(DP,"exitPointerLock",function(){});method(DP,"exitPictureInPicture",function(){return Promise.resolve()});method(DP,"hasStorageAccess",function(){return Promise.resolve(true)});
}
// The language itself.
var FP=Function.prototype;["arguments","caller"].forEach(function(k){if(!GD(FP,k))OD(FP,k,{get:function(){throw new TypeError("'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions or the arguments objects for calls to them")},set:function(){throw new TypeError("'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions or the arguments objects for calls to them")},configurable:true})});
if(!Date.prototype.getYear){OD(Date.prototype,"getYear",{value:function getYear(){return this.getFullYear()-1900},writable:true,configurable:true});OD(Date.prototype,"setYear",{value:function setYear(y){y=+y;if(y!==y){this.setTime(NaN);return NaN}y=Math.trunc(y);return this.setFullYear(y>=0&&y<=99?1900+y:y)},writable:true,configurable:true})}
if(!Math.f16round)OD(Math,"f16round",{value:function f16round(x){x=+x;if(x!==x||x===0||x===Infinity||x===-Infinity)return x;var s=x<0?-1:1,a=Math.abs(x);if(a>=65520)return s*Infinity;if(a<6.103515625e-05){return s*Math.round(a/5.960464477539063e-08)*5.960464477539063e-08}var e=Math.floor(Math.log2(a));if(Math.pow(2,e)>a)e--;var m=Math.pow(2,e-10);return s*Math.round(a/m)*m},writable:true,configurable:true});
if(GD(Proxy,"prototype"))try{delete Proxy.prototype}catch(e){}
// The natural ones in the runtime, since they have to be exact.
["asinh","acosh","atanh"].forEach(function(k){if(typeof G["__m"+k]==="function"){OD(Math,k,{value:nameIt(G["__m"+k],k),writable:true,configurable:true});delete G["__m"+k]}});
if(RegExp.prototype&&Symbol.replace&&!RegExp.prototype[Symbol.replace]){var RP=RegExp.prototype;OD(RP,Symbol.replace,{value:nameIt(function(s,r){return String(s).replace(this,r)},"[Symbol.replace]"),writable:true,configurable:true});OD(RP,Symbol.match,{value:nameIt(function(s){return String(s).match(this)},"[Symbol.match]"),writable:true,configurable:true});OD(RP,Symbol.search,{value:nameIt(function(s){return String(s).search(this)},"[Symbol.search]"),writable:true,configurable:true});OD(RP,Symbol.split,{value:nameIt(function(s,l){return String(s).split(this,l)},"[Symbol.split]"),writable:true,configurable:true})}
var AP0=GP((function(){return arguments})());OD(AP0,"callee",{get:nameIt(function(){return __argsCallee.call(this)},"callee"),set:function(v){OD(this,"callee",{value:v,writable:true,configurable:true})},enumerable:false,configurable:true});
var esc0=G.escape;G.escape=function escape(s){s=String(s);var r="";for(var i=0;i<s.length;i++){var c=s.charAt(i);r+=c.length===1&&c.charCodeAt(0)<128?esc0(c):(function(n){return n<256?"%"+(n<16?"0":"")+n.toString(16).toUpperCase():"%u"+("000"+n.toString(16).toUpperCase()).slice(-4)})(s.charCodeAt(i))}return r};
}catch(e){__shapeErr=String(e)}})(globalThis);
