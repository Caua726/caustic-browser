// What pages take for granted and feature tests look for.
(function(G){try{
if(typeof document!=="object"||typeof Element!=="function")return;
var doc=document;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var DE=function(m,n){return new DOMException(m,n)};
// The interface an object that exists already belongs to, which no script can make more of.
var iface=function(name,o,parent){var f=G[name];if(typeof f!=="function"){f=function(){throw new TypeError("Illegal constructor")};f.prototype=Object.create(parent||Object.prototype);Object.defineProperty(G,name,{value:f,writable:true,configurable:true})}Object.defineProperty(f,"name",{value:name,configurable:true});Object.defineProperty(f.prototype,"constructor",{value:f,writable:true,configurable:true});Object.defineProperty(f.prototype,Symbol.toStringTag,{value:name,configurable:true});if(o)try{Object.setPrototypeOf(o,f.prototype)}catch(e){}return f};
iface("Navigator",G.navigator);iface("Screen",G.screen);iface("Performance",G.performance,G.EventTarget&&EventTarget.prototype);iface("PerformanceTiming",G.performance&&performance.timing);iface("Crypto",G.crypto);iface("History",G.history);iface("VisualViewport",G.visualViewport,G.EventTarget&&EventTarget.prototype);iface("DOMImplementation",doc.implementation);iface("FontFaceSet",doc.fonts,G.EventTarget&&EventTarget.prototype);
try{iface("Selection",G.getSelection&&getSelection())}catch(e){}
if(typeof G.getSelection==="function"){var gs0=G.getSelection;G.getSelection=function(){var s=gs0.call(G);if(s&&Object.getPrototypeOf(s)!==G.Selection.prototype)try{Object.setPrototypeOf(s,G.Selection.prototype)}catch(e){}return s}}
if(doc.doctype)iface("DocumentType",doc.doctype,G.Node&&Node.prototype);else iface("DocumentType",null,G.Node&&Node.prototype);
["PerformanceEntry","MutationRecord","IntersectionObserverEntry","ResizeObserverEntry","StyleSheetList","CSSRuleList","MediaList","DOMRectList","DOMStringMap","ValidityState","TimeRanges","FileList","HTMLFormControlsCollection","HTMLOptionsCollection","RadioNodeList","Permissions","PermissionStatus","StorageManager","LockManager","Lock","NetworkInformation","UserActivation","Scheduler","TaskSignal","ElementInternals","CustomStateSet","SubtleCrypto","CryptoKey","BarProp","AbstractRange"].forEach(function(n){iface(n)});
if(typeof Range==="function"&&!Range.name)Object.defineProperty(Range,"name",{value:"Range",configurable:true});
// Kinds of event, each with what it carries.
var Ev=function(name,base,keys){if(typeof G[name]==="function")return;var f=(function(n){return function(t,i){if(arguments.length<1)throw new TypeError("Failed to construct '"+name+"': 1 argument required, but only 0 present.");var e=new base(t,i);Object.setPrototypeOf(e,new.target?new.target.prototype:f.prototype);i=i||{};for(var k in keys)Object.defineProperty(e,k,{value:i[k]!==undefined?i[k]:keys[k],enumerable:true,configurable:true});return e}})(name);Object.defineProperty(f,"name",{value:name,configurable:true});f.prototype=Object.create(base.prototype);Object.defineProperty(f.prototype,"constructor",{value:f,writable:true,configurable:true});Object.defineProperty(f.prototype,Symbol.toStringTag,{value:name,configurable:true});Object.defineProperty(G,name,{value:f,writable:true,configurable:true})};
var E0=G.Event,MO=G.MouseEvent||E0,UI=G.UIEvent||E0;
Ev("AnimationEvent",E0,{animationName:"",elapsedTime:0,pseudoElement:""});Ev("TransitionEvent",E0,{propertyName:"",elapsedTime:0,pseudoElement:""});Ev("ClipboardEvent",E0,{clipboardData:null});Ev("CompositionEvent",UI,{data:""});Ev("DragEvent",MO,{dataTransfer:null});Ev("SubmitEvent",E0,{submitter:null});Ev("FormDataEvent",E0,{formData:null});Ev("ToggleEvent",E0,{oldState:"",newState:""});Ev("BeforeUnloadEvent",E0,{});Ev("MediaQueryListEvent",E0,{media:"",matches:false});Ev("TextEvent",UI,{data:""});Ev("SecurityPolicyViolationEvent",E0,{blockedURI:"",violatedDirective:"",effectiveDirective:"",originalPolicy:"",disposition:"",documentURI:"",referrer:"",sample:"",sourceFile:"",statusCode:0,lineNumber:0,columnNumber:0});Ev("GamepadEvent",E0,{gamepad:null});Ev("TrackEvent",E0,{track:null});
// The rest of the window.
var W=function(k,v){if(!(k in G))Object.defineProperty(G,k,{value:v,writable:true,configurable:true,enumerable:true})};
W("clientInformation",G.navigator);W("crossOriginIsolated",false);W("originAgentCluster",false);W("offscreenBuffering",true);
["locationbar","menubar","personalbar","scrollbars","statusbar","toolbar"].forEach(function(k){var b=Object.create(BarProp.prototype);Object.defineProperty(b,"visible",{value:true,enumerable:true});W(k,b)});
["moveBy","moveTo","resizeBy","resizeTo","captureEvents","releaseEvents"].forEach(function(k){W(k,function(){})});
// A list of options that can also be added to and taken from.
var SP=G.HTMLSelectElement&&HTMLSelectElement.prototype,OP=G.HTMLOptionElement&&HTMLOptionElement.prototype;
if(SP&&OP){
var opts=function(s){return Array.prototype.slice.call(s.querySelectorAll("option"))};
var chosen=function(s){return opts(s).filter(function(o){return o.hasAttribute("selected")})};
var first=function(s){return opts(s).filter(function(o){return !o.disabled})[0]};
var nothing=new WeakSet;var one=function(s){var c=chosen(s);if(c.length){nothing.delete(s);return c[c.length-1]}if(nothing.has(s))return null;return s.multiple||s.size>1?null:first(s)||null};
var OC=HTMLOptionsCollection;
acc(SP,"options",function(){var s=this,l=opts(s),c=Object.create(OC.prototype);l.forEach(function(o,i){c[i]=o});Object.defineProperty(c,"length",{get:function(){return opts(s).length},set:function(n){var a=opts(s);while(a.length>n)a.pop().remove();while(a.length<n){var o=doc.createElement("option");s.appendChild(o);a.push(o)}},configurable:true});c.item=function(i){return opts(s)[i]||null};c.namedItem=function(n){return opts(s).filter(function(o){return o.id===n||o.getAttribute("name")===n})[0]||null};c.add=function(o,b){s.add(o,b)};c.remove=function(i){s.remove(i)};Object.defineProperty(c,"selectedIndex",{get:function(){return s.selectedIndex},set:function(v){s.selectedIndex=v},configurable:true});c[Symbol.iterator]=function(){return opts(s)[Symbol.iterator]()};return c});
acc(SP,"selectedOptions",function(){var o=this.multiple?chosen(this):(one(this)?[one(this)]:[]);o.item=function(i){return o[i]||null};return o});
acc(SP,"selectedIndex",function(){var o=this.multiple?chosen(this)[0]:one(this);return o?opts(this).indexOf(o):-1},function(v){v=v|0;opts(this).forEach(function(o,i){if(i===v)o.setAttribute("selected","");else o.removeAttribute("selected")});if(v<0)nothing.add(this)});
acc(SP,"value",function(){var o=this.multiple?chosen(this)[0]:one(this);return o?o.value:""},function(v){v=String(v);var hit=false,s=this;opts(s).forEach(function(o){if(!hit&&o.value===v){o.setAttribute("selected","");hit=true}else o.removeAttribute("selected")});if(!hit)nothing.add(s)});
acc(SP,"length",function(){return opts(this).length});
acc(SP,"type",function(){return this.multiple?"select-multiple":"select-one"});
acc(SP,"multiple",function(){return this.hasAttribute("multiple")},function(v){if(v)this.setAttribute("multiple","");else this.removeAttribute("multiple")});
acc(SP,"size",function(){return parseInt(this.getAttribute("size"))||0},function(v){this.setAttribute("size",String(v))});
V(SP,"item",function(i){return opts(this)[i]||null});V(SP,"namedItem",function(n){return this.options.namedItem(n)});
V(SP,"add",function(o,b){var r=typeof b==="number"?opts(this)[b]:b;if(r)r.parentNode.insertBefore(o,r);else this.appendChild(o)});
var rm=Element.prototype.remove;V(SP,"remove",function(i){if(arguments.length===0)return rm.call(this);var o=opts(this)[i];if(o)o.remove()});
acc(OP,"selected",function(){if(this.hasAttribute("selected"))return true;var s=this.closest("select");return !!s&&one(s)===this},function(v){var s=this.closest("select");if(v&&s&&!s.multiple)opts(s).forEach(function(o){o.removeAttribute("selected")});if(v)this.setAttribute("selected","");else this.removeAttribute("selected")});
acc(OP,"defaultSelected",function(){return this.hasAttribute("selected")},function(v){if(v)this.setAttribute("selected","");else this.removeAttribute("selected")});
acc(OP,"index",function(){var s=this.closest("select");return s?opts(s).indexOf(this):0});
acc(OP,"text",function(){return this.textContent.replace(/\s+/g," ").trim()},function(v){this.textContent=v});
acc(OP,"label",function(){var l=this.getAttribute("label");return l===null?this.text:l},function(v){this.setAttribute("label",v)});
acc(OP,"value",function(){var a=this.getAttribute("value");return a===null?this.text:a},function(v){this.setAttribute("value",v)});
acc(OP,"form",function(){return this.closest("form")});
}
// A form's controls, also by name.
var FP=G.HTMLFormElement&&HTMLFormElement.prototype;
if(FP){
var CTRL="button,fieldset,input,object,output,select,textarea";
var ctrls=function(f){return Array.prototype.slice.call(f.querySelectorAll(CTRL)).filter(function(x){return !(x.tagName==="INPUT"&&x.type==="image")})};
var byName=function(l,n){var m=l.filter(function(x){return x.id===n||x.getAttribute("name")===n});if(m.length===0)return null;if(m.length===1)return m[0];var r=Object.create(RadioNodeList.prototype);m.forEach(function(x,i){r[i]=x});r.length=m.length;r.item=function(i){return m[i]||null};r[Symbol.iterator]=function(){return m[Symbol.iterator]()};r.forEach=function(f,t){m.forEach(f,t)};Object.defineProperty(r,"value",{get:function(){for(var i=0;i<m.length;i++)if(m[i].checked)return m[i].value;return ""},set:function(v){m.forEach(function(x){if(x.value===String(v))x.checked=true})},configurable:true});return r};
acc(FP,"elements",function(){var f=this,l=ctrls(f),c=Object.create(HTMLFormControlsCollection.prototype);l.forEach(function(x,i){c[i]=x;var n=x.getAttribute("name");if(n&&!/^\d+$/.test(n)&&!(n in c))Object.defineProperty(c,n,{get:function(){return byName(ctrls(f),n)},configurable:true});if(x.id&&!(x.id in c))Object.defineProperty(c,x.id,{get:function(){return byName(ctrls(f),x.id)},configurable:true})});c.length=l.length;c.item=function(i){return ctrls(f)[i]||null};c.namedItem=function(n){return byName(ctrls(f),n)};c[Symbol.iterator]=function(){return ctrls(f)[Symbol.iterator]()};return c});
acc(FP,"length",function(){return ctrls(this).length});
if(G.HTMLFieldSetElement)acc(HTMLFieldSetElement.prototype,"elements",Object.getOwnPropertyDescriptor(FP,"elements").get);
}
// Asking and being told no, where there is nothing to ask.
var nav=G.navigator;
if(nav){
var addN=function(k,o,c){if(!(k in nav)){if(c)Object.setPrototypeOf(o,c.prototype);Object.defineProperty(Object.getPrototypeOf(nav),k,{get:function(){return o},configurable:true,enumerable:true})}};
addN("permissions",{query:function(d){if(!d||typeof d.name!=="string")return Promise.reject(new TypeError("Failed to execute 'query' on 'Permissions': The provided value is not of type 'PermissionDescriptor'."));var r=Object.create(PermissionStatus.prototype);r.name=d.name;r.state="prompt";r.onchange=null;r.addEventListener=function(){};r.removeEventListener=function(){};return Promise.resolve(r)}},Permissions);
addN("storage",{estimate:function(){return Promise.resolve({quota:1073741824,usage:0})},persist:function(){return Promise.resolve(false)},persisted:function(){return Promise.resolve(false)}},StorageManager);
addN("userActivation",{hasBeenActive:false,isActive:false},UserActivation);
var held=Object.create(null);
addN("locks",{request:function(name,o,cb){if(typeof o==="function"){cb=o;o={}}name=String(name);var q=held[name]||(held[name]=Promise.resolve());var run=q.then(function(){var l=Object.create(Lock.prototype);l.name=name;l.mode=o.mode||"exclusive";return cb(l)});held[name]=run.then(function(){},function(){});return run},query:function(){return Promise.resolve({held:[],pending:[]})}},LockManager);
}
// Tasks, in the order asked for, later than now.
if(!G.scheduler){
var TC=G.TaskController=function TaskController(i){var a=new AbortController,s=a.signal;s.priority=(i&&i.priority)||"user-visible";this.signal=s;this.abort=function(r){a.abort(r)};this.setPriority=function(p){s.priority=p}};
var sch=Object.create(Scheduler.prototype);
V(sch,"postTask",function(f,o){o=o||{};return new Promise(function(ok,no){var sg=o.signal;if(sg&&sg.aborted){no(sg.reason);return}var id=setTimeout(function(){try{ok(f())}catch(e){no(e)}},o.delay||0);if(sg&&sg.addEventListener)sg.addEventListener("abort",function(){clearTimeout(id);no(sg.reason)})})});
V(sch,"yield",function(){return new Promise(function(ok){setTimeout(ok,0)})});
Object.defineProperty(G,"scheduler",{value:sch,writable:true,configurable:true,enumerable:true});
}
if(typeof AbortSignal==="function"&&!AbortSignal.any)AbortSignal.any=function(l){var a=new AbortController;l=Array.from(l);for(var i=0;i<l.length;i++){if(l[i].aborted){a.abort(l[i].reason);return a.signal}}l.forEach(function(s){s.addEventListener("abort",function(){a.abort(s.reason)})});return a.signal};
if(!Array.fromAsync)Array.fromAsync=async function(x,f,t){var o=typeof this==="function"&&this!==Array?new this:[],i=0;if(x&&x[Symbol.asyncIterator]){for await(var v of x){o[i]=f?await f.call(t,v,i):v;i++}}else{var src=x&&x[Symbol.iterator]?Array.from(x):Array.prototype.slice.call(x);for(;i<src.length;i++){var w=await src[i];o[i]=f?await f.call(t,w,i):w}}o.length=i;return o};
// Whether it can be seen, as far as its boxes say.
if(!Element.prototype.checkVisibility)V(Element.prototype,"checkVisibility",function(o){o=o||{};if(!this.isConnected)return false;for(var e=this;e;e=e.parentElement){var c=getComputedStyle(e);if(c.display==="none")return false;if((o.checkOpacity||o.opacityProperty)&&c.opacity==="0")return false}if(o.checkVisibilityCSS||o.visibilityProperty){if(getComputedStyle(this).visibility!=="visible")return false}return true});
if(!Element.prototype.setHTMLUnsafe)V(Element.prototype,"setHTMLUnsafe",function(t){this.innerHTML=String(t)});
// What a custom element says of itself.
if(G.HTMLElement&&!HTMLElement.prototype.attachInternals){var taken=new WeakSet;V(HTMLElement.prototype,"attachInternals",function(){if(this.localName.indexOf("-")<0)throw DE("Failed to execute 'attachInternals' on 'HTMLElement': Unable to attach ElementInternals to non-custom elements.","NotSupportedError");if(taken.has(this))throw DE("Failed to execute 'attachInternals' on 'HTMLElement': ElementInternals for the specified element was already attached.","NotSupportedError");taken.add(this);var t=this,i=Object.create(ElementInternals.prototype),st=new Set;Object.setPrototypeOf(st,Object.create(Set.prototype,{[Symbol.toStringTag]:{value:"CustomStateSet"}}));i.states=st;var fa=function(){if(!t.constructor.formAssociated)throw DE("Failed to read a property from 'ElementInternals': The target element is not a form-associated custom element.","NotSupportedError")};i.setFormValue=function(){fa()};i.setValidity=function(){fa()};i.checkValidity=function(){fa();return true};i.reportValidity=function(){fa();return true};Object.defineProperty(i,"validity",{get:function(){fa();return{valid:true}},enumerable:true});Object.defineProperty(i,"validationMessage",{get:function(){fa();return""},enumerable:true});Object.defineProperty(i,"willValidate",{get:function(){fa();return false},enumerable:true});Object.defineProperty(i,"form",{get:function(){fa();return t.closest("form")},enumerable:true});Object.defineProperty(i,"labels",{get:function(){fa();return[]},enumerable:true});Object.defineProperty(i,"shadowRoot",{get:function(){return t.shadowRoot},enumerable:true});return i})}
// Iterators with methods of their own.
if(!G.Iterator){
var AIP=__iterP;
var IT=function Iterator(){if(!new.target||new.target===IT)throw new TypeError("Abstract class Iterator not directly constructable")};
IT.prototype=AIP;
Object.defineProperty(AIP,"constructor",{value:IT,writable:true,configurable:true});
Object.defineProperty(AIP,Symbol.toStringTag,{value:"Iterator",writable:true,configurable:true});
var callable=function(f,n){if(typeof f!=="function")throw new TypeError(String(f)+" is not a function")};
var num=function(n){var v=Number(n);if(v!==v)throw new RangeError(String(n)+" must be positive");v=Math.trunc(v);if(v<0)throw new RangeError(String(n)+" must be positive");return v};
var wrap=function(step,src){var o=Object.create(HP),done=false;Object.defineProperty(o,"next",{value:function(){if(done)return{value:undefined,done:true};var r;try{r=step()}catch(e){done=true;throw e}if(r.done)done=true;return r},writable:true,configurable:true});Object.defineProperty(o,"return",{value:function(){if(!done){done=true;if(src&&src.return)src.return()}return{value:undefined,done:true}},writable:true,configurable:true});return o};
var HP=Object.create(AIP);Object.defineProperty(HP,Symbol.toStringTag,{value:"Iterator Helper",configurable:true});
var M=function(k,f){Object.defineProperty(AIP,k,{value:f,writable:true,configurable:true})};
M("map",function(f){callable(f);var t=this,nx=t.next,i=0;return wrap(function(){var r=nx.call(t);if(r.done)return{value:undefined,done:true};return{value:f(r.value,i++),done:false}},t)});
M("filter",function(f){callable(f);var t=this,nx=t.next,i=0;return wrap(function(){for(;;){var r=nx.call(t);if(r.done)return{value:undefined,done:true};if(f(r.value,i++))return{value:r.value,done:false}}},t)});
M("take",function(n){n=num(n);var t=this,nx=t.next;return wrap(function(){if(n<=0){if(t.return)t.return();return{value:undefined,done:true}}n--;var r=nx.call(t);if(r.done)return{value:undefined,done:true};return{value:r.value,done:false}},t)});
M("drop",function(n){n=num(n);var t=this,nx=t.next;return wrap(function(){while(n>0){n--;var s=nx.call(t);if(s.done)return{value:undefined,done:true}}var r=nx.call(t);if(r.done)return{value:undefined,done:true};return{value:r.value,done:false}},t)});
M("flatMap",function(f){callable(f);var t=this,nx=t.next,i=0,inner=null;return wrap(function(){for(;;){if(inner){var q=inner.next();if(!q.done)return{value:q.value,done:false};inner=null}var r=nx.call(t);if(r.done)return{value:undefined,done:true};var v=f(r.value,i++);if(v===null||typeof v!=="object"&&typeof v!=="function")throw new TypeError(String(v)+" is not an object");inner=v[Symbol.iterator]?v[Symbol.iterator]():v}},t)});
M("reduce",function(f){callable(f);var t=this,nx=t.next,i=0,a,have=arguments.length>1;if(have)a=arguments[1];for(;;){var r=nx.call(t);if(r.done)break;if(!have){a=r.value;have=true}else a=f(a,r.value,i);i++}if(!have)throw new TypeError("Reduce of a done iterator with no initial value");return a});
M("toArray",function(){var o=[],t=this,nx=t.next;for(;;){var r=nx.call(t);if(r.done)return o;o.push(r.value)}});
M("forEach",function(f){callable(f);var t=this,nx=t.next,i=0;for(;;){var r=nx.call(t);if(r.done)return;f(r.value,i++)}});
M("some",function(f){callable(f);var t=this,nx=t.next,i=0;for(;;){var r=nx.call(t);if(r.done)return false;if(f(r.value,i++)){if(t.return)t.return();return true}}});
M("every",function(f){callable(f);var t=this,nx=t.next,i=0;for(;;){var r=nx.call(t);if(r.done)return true;if(!f(r.value,i++)){if(t.return)t.return();return false}}});
M("find",function(f){callable(f);var t=this,nx=t.next,i=0;for(;;){var r=nx.call(t);if(r.done)return undefined;if(f(r.value,i++)){if(t.return)t.return();return r.value}}});
IT.from=function(x){var it=x&&x[Symbol.iterator]?x[Symbol.iterator]():x;if(it===null||typeof it!=="object"&&typeof it!=="function")throw new TypeError(String(x)+" is not an object");if(it instanceof IT)return it;var nx=it.next;return wrap(function(){return nx.call(it)},it)};
Object.defineProperty(G,"Iterator",{value:IT,writable:true,configurable:true});
}
// Digests. The rest of what SubtleCrypto does is not here, and says so.
if(G.crypto&&!crypto.subtle){
var rotr=function(x,n){return(x>>>n)|(x<<(32-n))};
var bytes=function(d){if(d instanceof ArrayBuffer)return new Uint8Array(d);if(ArrayBuffer.isView(d))return new Uint8Array(d.buffer,d.byteOffset,d.byteLength);throw new TypeError("Failed to execute 'digest' on 'SubtleCrypto': The provided value is not of type '(ArrayBuffer or ArrayBufferView)'.")};
var pad=function(m,blk,lenB){var n=m.length,t=n+1+lenB,k=(blk-(t%blk))%blk,o=new Uint8Array(t+k);o.set(m);o[n]=128;var bits=n*8,hi=Math.floor(bits/4294967296),lo=bits>>>0,e=o.length;o[e-1]=lo&255;o[e-2]=(lo>>>8)&255;o[e-3]=(lo>>>16)&255;o[e-4]=lo>>>24;o[e-5]=hi&255;o[e-6]=(hi>>>8)&255;o[e-7]=(hi>>>16)&255;o[e-8]=hi>>>24;return o};
var be=function(words,out){var r=new Uint8Array(out);for(var i=0;i<out;i++)r[i]=(words[i>>2]>>>(24-(i%4)*8))&255;return r.buffer};
var sha1=function(m){var p=pad(m,64,8),h=[1732584193,4023233417,2562383102,271733878,3285377520],w=new Int32Array(80);for(var o=0;o<p.length;o+=64){for(var i=0;i<16;i++)w[i]=(p[o+i*4]<<24)|(p[o+i*4+1]<<16)|(p[o+i*4+2]<<8)|p[o+i*4+3];for(i=16;i<80;i++){var x=w[i-3]^w[i-8]^w[i-14]^w[i-16];w[i]=(x<<1)|(x>>>31)}var a=h[0],b=h[1],c=h[2],d=h[3],e=h[4];for(i=0;i<80;i++){var f,k;if(i<20){f=(b&c)|(~b&d);k=1518500249}else if(i<40){f=b^c^d;k=1859775393}else if(i<60){f=(b&c)|(b&d)|(c&d);k=2400959708}else{f=b^c^d;k=3395469782}var t=(((a<<5)|(a>>>27))+f+e+k+w[i])|0;e=d;d=c;c=(b<<30)|(b>>>2);b=a;a=t}h[0]=(h[0]+a)|0;h[1]=(h[1]+b)|0;h[2]=(h[2]+c)|0;h[3]=(h[3]+d)|0;h[4]=(h[4]+e)|0}return be(h,20)};
var K256=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
var sha256=function(m){var p=pad(m,64,8),h=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],w=new Int32Array(64);for(var o=0;o<p.length;o+=64){for(var i=0;i<16;i++)w[i]=(p[o+i*4]<<24)|(p[o+i*4+1]<<16)|(p[o+i*4+2]<<8)|p[o+i*4+3];for(i=16;i<64;i++){var a0=w[i-15],a1=w[i-2],s0=rotr(a0,7)^rotr(a0,18)^(a0>>>3),s1=rotr(a1,17)^rotr(a1,19)^(a1>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}var a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],j=h[7];for(i=0;i<64;i++){var S1=rotr(e,6)^rotr(e,11)^rotr(e,25),ch=(e&f)^(~e&g),t1=(j+S1+ch+K256[i]+w[i])|0,S0=rotr(a,2)^rotr(a,13)^rotr(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;j=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}h[0]=(h[0]+a)|0;h[1]=(h[1]+b)|0;h[2]=(h[2]+c)|0;h[3]=(h[3]+d)|0;h[4]=(h[4]+e)|0;h[5]=(h[5]+f)|0;h[6]=(h[6]+g)|0;h[7]=(h[7]+j)|0}return be(h,32)};
var K5="428a2f98d728ae22 7137449123ef65cd b5c0fbcfec4d3b2f e9b5dba58189dbbc 3956c25bf348b538 59f111f1b605d019 923f82a4af194f9b ab1c5ed5da6d8118 d807aa98a3030242 12835b0145706fbe 243185be4ee4b28c 550c7dc3d5ffb4e2 72be5d74f27b896f 80deb1fe3b1696b1 9bdc06a725c71235 c19bf174cf692694 e49b69c19ef14ad2 efbe4786384f25e3 0fc19dc68b8cd5b5 240ca1cc77ac9c65 2de92c6f592b0275 4a7484aa6ea6e483 5cb0a9dcbd41fbd4 76f988da831153b5 983e5152ee66dfab a831c66d2db43210 b00327c898fb213f bf597fc7beef0ee4 c6e00bf33da88fc2 d5a79147930aa725 06ca6351e003826f 142929670a0e6e70 27b70a8546d22ffc 2e1b21385c26c926 4d2c6dfc5ac42aed 53380d139d95b3df 650a73548baf63de 766a0abb3c77b2a8 81c2c92e47edaee6 92722c851482353b a2bfe8a14cf10364 a81a664bbc423001 c24b8b70d0f89791 c76c51a30654be30 d192e819d6ef5218 d69906245565a910 f40e35855771202a 106aa07032bbd1b8 19a4c116b8d2d0c8 1e376c085141ab53 2748774cdf8eeb99 34b0bcb5e19b48a8 391c0cb3c5c95a63 4ed8aa4ae3418acb 5b9cca4f7763e373 682e6ff3d6b2b8a3 748f82ee5defb2fc 78a5636f43172f60 84c87814a1f0ab72 8cc702081a6439ec 90befffa23631e28 a4506cebde82bde9 bef9a3f7b2c67915 c67178f2e372532b ca273eceea26619c d186b8c721c0c207 eada7dd6cde0eb1e f57d4f7fee6ed178 06f067aa72176fba 0a637dc5a2c898a6 113f9804bef90dae 1b710b35131c471b 28db77f523047d84 32caab7b40c72493 3c9ebe0a15c9bebc 431d67c49c100d4c 4cc5d4becb3e42b6 597f299cfc657e2a 5fcb6fab3ad6faec 6c44198c4a475817".split(" ").map(function(x){return BigInt("0x"+x)});
var MASK=(1n<<64n)-1n,r64=function(x,n){return((x>>n)|(x<<(64n-n)))&MASK};
var sha5=function(m,iv,out){var p=pad(m,128,16),h=iv.map(function(x){return BigInt("0x"+x)}),w=new Array(80);for(var o=0;o<p.length;o+=128){for(var i=0;i<16;i++){var v=0n;for(var b=0;b<8;b++)v=(v<<8n)|BigInt(p[o+i*8+b]);w[i]=v}for(i=16;i<80;i++){var a0=w[i-15],a1=w[i-2],s0=r64(a0,1n)^r64(a0,8n)^(a0>>7n),s1=r64(a1,19n)^r64(a1,61n)^(a1>>6n);w[i]=(w[i-16]+s0+w[i-7]+s1)&MASK}var a=h[0],bb=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],j=h[7];for(i=0;i<80;i++){var S1=r64(e,14n)^r64(e,18n)^r64(e,41n),ch=(e&f)^((~e&MASK)&g),t1=(j+S1+ch+K5[i]+w[i])&MASK,S0=r64(a,28n)^r64(a,34n)^r64(a,39n),mj=(a&bb)^(a&c)^(bb&c),t2=(S0+mj)&MASK;j=g;g=f;f=e;e=(d+t1)&MASK;d=c;c=bb;bb=a;a=(t1+t2)&MASK}h=[h[0]+a,h[1]+bb,h[2]+c,h[3]+d,h[4]+e,h[5]+f,h[6]+g,h[7]+j].map(function(x){return x&MASK})}var r=new Uint8Array(out);for(i=0;i<out;i++)r[i]=Number((h[i>>3]>>(56n-BigInt(i%8)*8n))&255n);return r.buffer};
var sub=Object.create(SubtleCrypto.prototype);
V(sub,"digest",function(alg,data){try{var n=String(typeof alg==="string"?alg:alg&&alg.name).toUpperCase(),m=bytes(data).slice();if(n==="SHA-1")return Promise.resolve(sha1(m));if(n==="SHA-256")return Promise.resolve(sha256(m));if(n==="SHA-384")return Promise.resolve(sha5(m,"cbbb9d5dc1059ed8 629a292a367cd507 9159015a3070dd17 152fecd8f70e5939 67332667ffc00b31 8eb44a8768581511 db0c2e0d64f98fa7 47b5481dbefa4fa4".split(" "),48));if(n==="SHA-512")return Promise.resolve(sha5(m,"6a09e667f3bcc908 bb67ae8584caa73b 3c6ef372fe94f82b a54ff53a5f1d36f1 510e527fade682d1 9b05688c2b3e6c1f 1f83d9abfb41bd6b 5be0cd19137e2179".split(" "),64));return Promise.reject(DE("Algorithm: Unrecognized name","NotSupportedError"))}catch(e){return Promise.reject(e)}});
["encrypt","decrypt","sign","verify","deriveBits","deriveKey","importKey","exportKey","generateKey","wrapKey","unwrapKey"].forEach(function(k){V(sub,k,function(){return Promise.reject(DE("SubtleCrypto."+k+" is not available in this browser","NotSupportedError"))})});
Object.defineProperty(crypto,"subtle",{value:sub,enumerable:true,configurable:true});
}
}catch(e){if(typeof __reportUncaught==="function")__reportUncaught(e)}})(globalThis);
// Trusted Types: what libraries ask for before they write HTML. Nothing here enforces a policy, as
// nothing asks for it to be enforced unless a page's headers do.
(function(){try{
var G=globalThis,make=function(n){var f=function(){throw new TypeError("Illegal constructor")};Object.defineProperty(f,"name",{value:n});Object.defineProperty(f.prototype,"toString",{value:function(){return this.__v},writable:true,configurable:true});Object.defineProperty(f.prototype,"toJSON",{value:function(){return this.__v},writable:true,configurable:true});Object.defineProperty(f.prototype,Symbol.toStringTag,{value:n,configurable:true});Object.defineProperty(G,n,{value:f,writable:true,configurable:true});return f};
var TH=make("TrustedHTML"),TS=make("TrustedScript"),TU=make("TrustedScriptURL");
var wrap=function(F,v){var o=Object.create(F.prototype);Object.defineProperty(o,"__v",{value:String(v)});return o};
var P=function TrustedTypePolicy(){throw new TypeError("Illegal constructor")},Fy=function TrustedTypePolicyFactory(){throw new TypeError("Illegal constructor")};
var maker=function(k,F){return function(s){var r=this.__r[k];if(typeof r!=="function")throw new TypeError("Failed to execute '"+k+"' on 'TrustedTypePolicy': Policy "+this.name+"'s TrustedTypePolicyOptions did not specify a '"+k+"' member.");var a=[String(s)];for(var i=1;i<arguments.length;i++)a.push(arguments[i]);var v=r.apply(undefined,a);return wrap(F,v===undefined||v===null?"":v)}};
["createHTML",TH,"createScript",TS,"createScriptURL",TU].forEach(function(x,i,l){if(i%2===0)Object.defineProperty(P.prototype,x,{value:maker(x,l[i+1]),writable:true,enumerable:true,configurable:true})});
Object.defineProperty(Fy.prototype,Symbol.toStringTag,{value:"TrustedTypePolicyFactory",configurable:true});Object.defineProperty(P.prototype,Symbol.toStringTag,{value:"TrustedTypePolicy",configurable:true});
var fp=Fy.prototype,def=function(k,f){Object.defineProperty(fp,k,{value:f,writable:true,enumerable:true,configurable:true})};
def("createPolicy",function(n,r){var p=Object.create(P.prototype);Object.defineProperty(p,"name",{value:String(n),enumerable:true});Object.defineProperty(p,"__r",{value:r||{}});if(String(n)==="default")Object.defineProperty(this,"defaultPolicy",{value:p,configurable:true});return p});
def("isHTML",function(v){return v instanceof TH});def("isScript",function(v){return v instanceof TS});def("isScriptURL",function(v){return v instanceof TU});
def("getAttributeType",function(){return null});def("getPropertyType",function(){return null});
Object.defineProperty(fp,"emptyHTML",{get:function(){return wrap(TH,"")},enumerable:true,configurable:true});
Object.defineProperty(fp,"emptyScript",{get:function(){return wrap(TS,"")},enumerable:true,configurable:true});
Object.defineProperty(fp,"defaultPolicy",{value:null,writable:true,enumerable:true,configurable:true});
Object.defineProperty(G,"TrustedTypePolicy",{value:P,writable:true,configurable:true});Object.defineProperty(G,"TrustedTypePolicyFactory",{value:Fy,writable:true,configurable:true});
Object.defineProperty(G,"trustedTypes",{value:Object.create(fp),writable:true,enumerable:true,configurable:true});
}catch(e){if(typeof __reportUncaught==="function")__reportUncaught(e)}})();
