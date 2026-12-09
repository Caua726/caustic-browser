// Shadow trees as a script sees them.
(function(G){
if(typeof __shadow!=="function"||typeof Element!=="function"||typeof Node!=="function"||typeof document!=="object")return;
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var DE=function(m,n){return new DOMException(m,n)};
var doc=document;
var SR=function ShadowRoot(){throw new TypeError("Illegal constructor")};
SR.prototype=Object.create(DocumentFragment.prototype);
Object.defineProperty(SR.prototype,"constructor",{value:SR,writable:true,configurable:true});
Object.defineProperty(SR.prototype,Symbol.toStringTag,{value:"ShadowRoot",configurable:true});
Object.defineProperty(G,"ShadowRoot",{value:SR,writable:true,configurable:true});
__shadow(10,SR.prototype);
var opts=new WeakMap,optsOf=function(r){return opts.get(r)||{}};
acc(SR.prototype,"host",function(){return __shadow(3,this)});
acc(SR.prototype,"mode",function(){return __shadow(2,this)===2?"closed":"open"});
acc(SR.prototype,"delegatesFocus",function(){return !!optsOf(this).delegatesFocus});
acc(SR.prototype,"slotAssignment",function(){return optsOf(this).slotAssignment||"named"});
acc(SR.prototype,"clonable",function(){return !!optsOf(this).clonable});
acc(SR.prototype,"serializable",function(){return !!optsOf(this).serializable});
acc(SR.prototype,"pointerLockElement",function(){return null});
acc(SR.prototype,"fullscreenElement",function(){return null});
acc(SR.prototype,"pictureInPictureElement",function(){return null});
acc(SR.prototype,"styleSheets",function(){var o=[];this.querySelectorAll("style,link[rel~=stylesheet]").forEach(function(e){if(e.sheet)o.push(e.sheet)});o.item=function(i){return o[i]||null};return o});
var kids=function(n){var a=[];for(var c=n.firstChild;c;c=c.nextSibling)a.push(c);return a};
acc(SR.prototype,"innerHTML",function(){var d=doc.createElement("div");kids(this).forEach(function(c){d.appendChild(c.cloneNode(true))});return d.innerHTML},function(v){
  var r=this;kids(r).forEach(function(c){r.removeChild(c)});
  var t=doc.createElement("template");t.innerHTML=v===null?"":String(v);
  r.appendChild(t.content);
});
V(SR.prototype,"getHTML",function(){return this.innerHTML});
V(SR.prototype,"setHTMLUnsafe",function(h){this.innerHTML=h});
V(SR.prototype,"getElementById",function(id){return this.querySelector('[id="'+String(id).replace(/["\\]/g,"\\$&")+'"]')});
V(SR.prototype,"getSelection",function(){return G.getSelection?G.getSelection():null});
V(SR.prototype,"getAnimations",function(){return []});
var activeNow=function(){return __shadow(12)};
acc(SR.prototype,"activeElement",function(){
  var a=activeNow(),me=this;
  while(a){var r=a.getRootNode();if(r===me)return a;if(!(r instanceof SR))return null;a=__shadow(3,r)}
  return null;
});
var fp=Document.prototype.elementFromPoint;
if(typeof fp==="function")V(Document.prototype,"elementFromPoint",function(x,y){var a=fp.call(this,x,y);return a?__shadow(11,a):a});
V(SR.prototype,"elementFromPoint",function(x,y){var a=fp?fp.call(doc,x,y):null,me=this;while(a){var r=a.getRootNode();if(r===me)return a;if(!(r instanceof SR))return null;a=__shadow(3,r)}return null});
// A sheet a script makes: rules as text, for roots to adopt. Those that adopt it hear when it changes.
var splitRules=function(t){var o=[],d=0,st=0,q=0;for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);if(q){if(c===92)i++;else if(c===q)q=0;continue}if(c===34||c===39){q=c;continue}if(c===123)d++;else if(c===125){d--;if(d===0){o.push(t.slice(st,i+1).trim());st=i+1}}else if(c===59&&d===0){o.push(t.slice(st,i+1).trim());st=i+1}}return o.filter(function(x){return x})};
var CS=function CSSStyleSheet(o){
  if(!new.target)throw new TypeError("Failed to construct 'CSSStyleSheet': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
  Object.defineProperty(this,"_r",{value:[],writable:true});Object.defineProperty(this,"_users",{value:[]});
  o=o||{};Object.defineProperty(this,"_o",{value:{media:o.media,disabled:!!o.disabled}});
};
var oldCS=G.CSSStyleSheet,oldTest=oldCS&&oldCS[Symbol.hasInstance];
Object.defineProperty(CS,Symbol.hasInstance,{value:function(x){if(typeof x==="object"&&x&&Object.prototype.isPrototypeOf.call(CS.prototype,x))return true;return oldTest?oldTest.call(oldCS,x):false}});
var csChanged=function(s){s._users.forEach(function(r){var a=adopted.get(r);if(a)applyAdopted(r,a)})};
var rulesText=function(l){return l.map(function(s){return s._r?s._r.join("\n"):""}).join("\n")};
Object.defineProperty(CS.prototype,Symbol.toStringTag,{value:"CSSStyleSheet",configurable:true});
V(CS.prototype,"replaceSync",function(t){this._r=splitRules(String(t)).filter(function(x){return x.indexOf("@import")!==0});csChanged(this)});
V(CS.prototype,"replace",function(t){try{this.replaceSync(t);return Promise.resolve(this)}catch(e){return Promise.reject(e)}});
V(CS.prototype,"insertRule",function(t,i){i=i===undefined?0:i>>>0;if(i>this._r.length)throw DE("Failed to execute 'insertRule' on 'CSSStyleSheet': The index provided ("+i+") is larger than the maximum index ("+this._r.length+").","IndexSizeError");this._r.splice(i,0,String(t));csChanged(this);return i});
V(CS.prototype,"deleteRule",function(i){i=i>>>0;if(i>=this._r.length)throw DE("Failed to execute 'deleteRule' on 'CSSStyleSheet': The index provided ("+i+") is larger than the maximum index ("+(this._r.length-1)+").","IndexSizeError");this._r.splice(i,1);csChanged(this)});
acc(CS.prototype,"cssRules",function(){var s=this,o=s._r.map(function(t){var m=/^([^{]*)\{([\s\S]*)\}$/.exec(t),at=t[0]==="@",r={cssText:t,parentStyleSheet:s,parentRule:null,type:at?0:1};if(m&&!at){var dl=m[2].split(";").map(function(x){var i=x.indexOf(":");return i<0?"":x.slice(0,i).trim()+": "+x.slice(i+1).trim()+";"}).filter(Boolean).join(" ");r.cssText=m[1].trim()+" {"+(dl?" "+dl+" ":" ")+"}";r.selectorText=m[1].trim();var box=null;Object.defineProperty(r,"style",{get:function(){if(!box){box=doc.createElement("div");box.style.cssText=m[2]}return box.style},enumerable:true})}return r});o.item=function(i){return o[i]||null};return o});
acc(CS.prototype,"rules",function(){return this.cssRules});
acc(CS.prototype,"type",function(){return "text/css"});
acc(CS.prototype,"href",function(){return null});
acc(CS.prototype,"ownerNode",function(){return null});
acc(CS.prototype,"title",function(){return null});
acc(CS.prototype,"parentStyleSheet",function(){return null});
acc(CS.prototype,"disabled",function(){return this._o.disabled},function(v){this._o.disabled=!!v;csChanged(this)});
Object.defineProperty(G,"CSSStyleSheet",{value:CS,writable:true,configurable:true});
// The sheet of a <style> or <link> in the document. A <style>'s rules are its text; changing them writes it.
var sheets=new WeakMap;
var isSheetEl=function(el){if(el.localName==="style")return(el.getAttribute("type")||"text/css").toLowerCase()==="text/css";return el.localName==="link"&&/(^|\s)stylesheet(\s|$)/i.test(el.getAttribute("rel")||"")};
var sheetOf=function(el){
  if(!el.isConnected||!isSheetEl(el))return null;
  var s=sheets.get(el);if(s)return s;
  s=Object.create(CS.prototype);var last=null,list=[],style=el.localName==="style",writing=false;
  Object.defineProperty(s,"_o",{value:{media:el.getAttribute("media")||undefined,disabled:false}});Object.defineProperty(s,"_users",{value:[]});
  Object.defineProperty(s,"_r",{get:function(){if(!style)return list;var t=el.textContent;if(t!==last){last=t;list=splitRules(t)}return list},set:function(v){list=v;if(style)write()}});
  var write=function(){var t=list.join("\n");last=t;el.textContent=t};
  Object.defineProperty(s,"insertRule",{value:function(t,i){var n=CS.prototype.insertRule.call(s,t,i);if(style)write();return n},writable:true,configurable:true});
  Object.defineProperty(s,"deleteRule",{value:function(i){CS.prototype.deleteRule.call(s,i);if(style)write()},writable:true,configurable:true});
  Object.defineProperty(s,"addRule",{value:function(a,b,i){var n=i===undefined?this._r.length:i;this.insertRule(a+"{"+b+"}",n);return -1},writable:true,configurable:true});
  Object.defineProperty(s,"removeRule",{value:function(i){this.deleteRule(i===undefined?0:i)},writable:true,configurable:true});
  Object.defineProperty(s,"ownerNode",{value:el,configurable:true});
  Object.defineProperty(s,"href",{get:function(){return style?null:el.href},configurable:true});
  Object.defineProperty(s,"title",{get:function(){return el.getAttribute("title")},configurable:true});
  if(!style)Object.defineProperty(s,"cssRules",{get:function(){var u=new URL(el.href,location.href);if(u.origin!==location.origin)throw DE("Failed to read the 'cssRules' property from 'CSSStyleSheet': Cannot access rules","SecurityError");return[]},configurable:true});
  sheets.set(el,s);return s;
};
if(G.HTMLStyleElement)acc(HTMLStyleElement.prototype,"sheet",function(){return sheetOf(this)});
if(G.HTMLLinkElement)acc(HTMLLinkElement.prototype,"sheet",function(){return sheetOf(this)});
var SSL=G.StyleSheetList=function StyleSheetList(){throw new TypeError("Illegal constructor")};
Object.defineProperty(SSL.prototype,Symbol.toStringTag,{value:"StyleSheetList",configurable:true});
var ssl=null,sslGen=-1;
acc(doc,"styleSheets",function(){var g=__treeGen();if(ssl&&g===sslGen)return ssl;sslGen=g;var a=[];Array.prototype.forEach.call(doc.querySelectorAll("style,link"),function(e){var s=sheetOf(e);if(s&&!e.hasAttribute("data-adopted"))a.push(s)});var l=Object.create(SSL.prototype);a.forEach(function(s,i){l[i]=s});l.length=a.length;l.item=function(i){return a[i]||null};l[Symbol.iterator]=function(){return a[Symbol.iterator]()};ssl=l;return l});
var adopted=new WeakMap;
var applyAdopted=function(r,a){
  var live=a.list.filter(function(s){return !s._o.disabled});
  if(r===doc){
    if(!a.el){a.el=doc.createElement("style");a.el.setAttribute("data-adopted","");(doc.head||doc.documentElement).appendChild(a.el)}
    a.el.textContent=rulesText(live);
  }
  else __shadow(13,r,rulesText(live));
};
var setList=function(r,v,where){
  var list=Array.from(v);
  list.forEach(function(s){if(!(s instanceof CS)||!s._r)throw new TypeError("Failed to set the 'adoptedStyleSheets' property on '"+where+"': Failed to convert value to 'CSSStyleSheet'.");if(s._users.indexOf(r)<0)s._users.push(r)});
  var a=adopted.get(r)||{el:null,list:[]};a.list=list;adopted.set(r,a);applyAdopted(r,a);
};
acc(SR.prototype,"adoptedStyleSheets",function(){var a=adopted.get(this);return a?a.list:[]},function(v){setList(this,v,"ShadowRoot")});
acc(Document.prototype,"adoptedStyleSheets",function(){var a=adopted.get(this);return a?a.list:[]},function(v){setList(this,v,"Document")});
var allowed={article:1,aside:1,blockquote:1,body:1,div:1,footer:1,h1:1,h2:1,h3:1,h4:1,h5:1,h6:1,header:1,main:1,nav:1,p:1,section:1,span:1};
V(Element.prototype,"attachShadow",function(init){
  var P="Failed to execute 'attachShadow' on 'Element': ";
  if(arguments.length<1)throw new TypeError(P+"1 argument required, but only 0 present.");
  if(init===null||typeof init!=="object")throw new TypeError(P+"The provided value is not of type 'ShadowRootInit'.");
  if(init.mode===undefined)throw new TypeError(P+"Failed to read the 'mode' property from 'ShadowRootInit': Required member is undefined.");
  var m=String(init.mode);
  if(m!=="open"&&m!=="closed")throw new TypeError(P+"Failed to read the 'mode' property from 'ShadowRootInit': The provided value '"+m+"' is not a valid enum value of type ShadowRootMode.");
  var n=this.localName;
  if(this.namespaceURI!=="http://www.w3.org/1999/xhtml"||(!allowed[n]&&n.indexOf("-")<0))throw DE(P+"This element does not support attachShadow","NotSupportedError");
  if(__shadow(1,this))throw DE(P+"Shadow root cannot be created on a host which already hosts a shadow tree.","NotSupportedError");
  var r=__shadow(0,this,m==="open"?1:2);
  opts.set(r,{delegatesFocus:!!init.delegatesFocus,slotAssignment:init.slotAssignment==="manual"?"manual":"named",clonable:!!init.clonable,serializable:!!init.serializable});
  return r;
});
var openRoot=function(e){var r=__shadow(1,e);return r&&__shadow(2,r)===1?r:null};
acc(Element.prototype,"shadowRoot",function(){return openRoot(this)});
var assignedSlot=function(){var s=__shadow(6,this);if(!s)return null;return __shadow(2,s.getRootNode())===1?s:null};
acc(Element.prototype,"assignedSlot",assignedSlot);
if(typeof Text==="function")acc(Text.prototype,"assignedSlot",assignedSlot);
var SL=G.HTMLSlotElement||Element;
var flat=function(s,out){
  var a=__shadow(4,s);
  if(!a.length&&s.getRootNode() instanceof SR)a=kids(s).filter(function(c){return c.nodeType===1||c.nodeType===3});
  a.forEach(function(n){if(n.localName==="slot"&&n.getRootNode() instanceof SR)flat(n,out);else out.push(n)});
  return out};
var slotOnly=function(f){return function(o){if(this.localName!=="slot")return undefined;return f.call(this,o)}};
V(SL.prototype,"assignedNodes",slotOnly(function(o){return o&&o.flatten?flat(this,[]):__shadow(4,this)}));
V(SL.prototype,"assignedElements",slotOnly(function(o){return (o&&o.flatten?flat(this,[]):__shadow(4,this)).filter(function(n){return n.nodeType===1})}));
V(Node.prototype,"getRootNode",function(o){
  var n=this;
  for(;;){
    while(n.parentNode)n=n.parentNode;
    if(o&&o.composed&&n instanceof SR)n=__shadow(3,n);
    else return n;
  }
});
Object.defineProperty(G,"__slotsFire",{value:function(){__shadow(7).reverse().forEach(function(s){if(s.isConnected)s.dispatchEvent(new Event("slotchange",{bubbles:true}))})},configurable:true,writable:true});
__shadow(8);
})(globalThis);
