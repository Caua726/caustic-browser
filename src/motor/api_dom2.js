// DOM Level 2 as pages and tests still use it: names checked as XML has them, documents of a
// script's own, ranges that do what they say, node iterators, tables by their parts, and the
// properties that read an attribute their own way.
(function(G){try{
if(typeof document!=="object"||typeof Element!=="function")return;
var doc=document,N=G.__navGet||function(n,k){return n[k]};
var V=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,configurable:true,enumerable:true})};
var DE=function(n,m){return new DOMException(m||n,n)};
var protoOf=function(t){try{return Object.getPrototypeOf(doc.createElement(t))}catch(e){return null}};

// ── Names ──
// XML's Name and NCName, a character at a time: letters, _ and most of what is past ASCII to
// start; digits, - and . after; ":" only where colon is 1.
var nameStart=function(c){return(c>=65&&c<=90)||(c>=97&&c<=122)||c===95||(c>=0xC0&&c!==0xD7&&c!==0xF7&&!(c>=0x300&&c<=0x36F)&&c!==0x37E&&!(c>=0x2000&&c<=0x200B)&&!(c>=0x200E&&c<=0x206F)&&!(c>=0x2190&&c<=0x2BFF)&&!(c>=0x2FF0&&c<=0x3000)&&!(c>=0xD800&&c<=0xF8FF)&&!(c>=0xFDD0&&c<=0xFDEF)&&c!==0xFFFE&&c!==0xFFFF)};
var nameRest=function(c){return nameStart(c)||(c>=48&&c<=57)||c===45||c===46||c===0xB7||(c>=0x300&&c<=0x36F)||c===0x203F||c===0x2040};
var isName=function(q,colon){if(!q.length)return false;for(var i=0;i<q.length;i++){var c=q.charCodeAt(i);if(c===58){if(!colon)return false;continue}if(i===0?!nameStart(c):!nameRest(c))return false}return true};
var NAME={test:function(q){return isName(q,true)}};
var QNAME={test:function(q){var i=q.indexOf(":");if(i<0)return isName(q,false);return isName(q.slice(0,i),false)&&isName(q.slice(i+1),false)}};
var XML="http://www.w3.org/XML/1998/namespace",XMLNS="http://www.w3.org/2000/xmlns/",KNOWN={"http://www.w3.org/1999/xhtml":1,"http://www.w3.org/2000/svg":1,"http://www.w3.org/1998/Math/MathML":1};
// What createElementNS and createDocumentType ask of a qualified name; its prefix and local name.
var qualified=function(ns,q){
  if(!NAME.test(q))throw DE("InvalidCharacterError","The string contains invalid characters.");
  if(!QNAME.test(q))throw DE("NamespaceError","The qualified name is malformed.");
  var i=q.indexOf(":"),pre=i<0?null:q.slice(0,i),loc=i<0?q:q.slice(i+1);
  if(ns!==undefined){
    if(pre!==null&&ns===null)throw DE("NamespaceError","A prefix needs a namespace.");
    if(pre==="xml"&&ns!==XML)throw DE("NamespaceError","The xml prefix is for the XML namespace.");
    if((q==="xmlns"||pre==="xmlns")!==(ns===XMLNS))throw DE("NamespaceError","xmlns and its namespace go together.");
  }
  return[pre,loc]};
var own=function(el,ns,q,pl){V(el,"tagName",q);V(el,"nodeName",q);V(el,"localName",pl[1]);V(el,"prefix",pl[0]);V(el,"namespaceURI",ns)};
var checked=function(d,ce,cn){
  V(d,"createElement",function createElement(t){t=String(t);if(!NAME.test(t))throw DE("InvalidCharacterError","The tag name contains invalid characters.");return ce.apply(this,arguments)});
  V(d,"createElementNS",function createElementNS(ns,q){ns=ns===undefined||ns===null||ns===""?null:String(ns);q=String(q);var pl=qualified(ns,q);var el=cn.call(this,ns,q);if(!KNOWN[ns])own(el,ns,q,pl);return el})};
checked(doc,doc.createElement,doc.createElementNS);

// ── Documents of a script's own ──
var impl=doc.implementation||{};
V(impl,"createDocumentType",function(q,p,s){q=String(q);qualified(undefined,q);return{nodeType:10,nodeName:q,name:q,publicId:String(p),systemId:String(s),parentNode:null,ownerDocument:doc}});
var docify=function(d){
  var pr=Object.getPrototypeOf(d);checked(d,pr.createElement,pr.createElementNS);
  V(d,"createRange",function(){var r=new Range;r.setStart(d,0);return r});
  V(d,"createNodeIterator",function(r,s,f){return doc.createNodeIterator(r,s,f)});
  V(d,"createTreeWalker",function(r,s,f){return doc.createTreeWalker(r,s,f)});
  V(d,"createEvent",function(t){return doc.createEvent(t)});
  V(d,"importNode",function(n,deep){return n.cloneNode(!!deep)});
  V(d,"adoptNode",function(n){if(n.parentNode)n.parentNode.removeChild(n);return n});
  V(d,"implementation",impl);
  return d};
G.__docify=docify;
if(typeof G.__newDoc==="function"){
  V(impl,"createDocument",function(ns,q,dt){var d=docify(__newDoc());if(q!==null&&q!==undefined&&q!=="")d.appendChild(d.createElementNS(ns===undefined?null:ns,q));return d});
}

// ── Ranges ──
var isChar=function(n){var t=n.nodeType;return t===3||t===4||t===7||t===8};
var lenOf=function(n){return isChar(n)?n.data.length:n.childNodes.length};
var indexOf=function(n){var i=0;while((n=N(n,"previousSibling")))i++;return i};
var rootOf=function(n){var p;while((p=N(n,"parentNode")))n=p;return n};
var within=function(a,b){while(b){if(b===a)return true;b=N(b,"parentNode")}return false};
// Where (a, ao) is against (b, bo): -1 before, 0 the same, 1 after.
var cmp=function(a,ao,b,bo){
  if(a===b)return ao===bo?0:ao<bo?-1:1;
  if(within(b,a)){var r=cmp(b,bo,a,ao);return -r}
  if(within(a,b)){var c=b;while(N(c,"parentNode")!==a)c=N(c,"parentNode");return indexOf(c)<ao?1:-1}
  var x=a.compareDocumentPosition(b);return(x&2)?1:-1};
var OldR=G.Range&&G.Range.prototype;
var Rg=function Range(){this.startContainer=this.endContainer=doc;this.startOffset=this.endOffset=0};
var RP=Rg.prototype;
["getBoundingClientRect","getClientRects","createContextualFragment"].forEach(function(k){if(OldR&&OldR[k])V(RP,k,OldR[k])});
[["START_TO_START",0],["START_TO_END",1],["END_TO_END",2],["END_TO_START",3]].forEach(function(c){Rg[c[0]]=c[1];V(RP,c[0],c[1])});
acc(RP,"collapsed",function(){return this.startContainer===this.endContainer&&this.startOffset===this.endOffset});
acc(RP,"commonAncestorContainer",function(){var a=this.startContainer;while(!within(a,this.endContainer))a=N(a,"parentNode");return a});
var point=function(n,o){if(n.nodeType===10)throw DE("InvalidNodeTypeError","A doctype is no place in a range.");if(o>lenOf(n))throw DE("IndexSizeError","The offset is past the node.")};
V(RP,"setStart",function(n,o){o=o>>>0;point(n,o);this.startContainer=n;this.startOffset=o;if(rootOf(n)!==rootOf(this.endContainer)||cmp(n,o,this.endContainer,this.endOffset)>0){this.endContainer=n;this.endOffset=o}});
V(RP,"setEnd",function(n,o){o=o>>>0;point(n,o);this.endContainer=n;this.endOffset=o;if(rootOf(n)!==rootOf(this.startContainer)||cmp(n,o,this.startContainer,this.startOffset)<0){this.startContainer=n;this.startOffset=o}});
var parentFor=function(n){var p=N(n,"parentNode");if(!p)throw DE("InvalidNodeTypeError","The node has no parent.");return p};
V(RP,"setStartBefore",function(n){this.setStart(parentFor(n),indexOf(n))});
V(RP,"setStartAfter",function(n){this.setStart(parentFor(n),indexOf(n)+1)});
V(RP,"setEndBefore",function(n){this.setEnd(parentFor(n),indexOf(n))});
V(RP,"setEndAfter",function(n){this.setEnd(parentFor(n),indexOf(n)+1)});
V(RP,"collapse",function(toStart){if(toStart){this.endContainer=this.startContainer;this.endOffset=this.startOffset}else{this.startContainer=this.endContainer;this.startOffset=this.endOffset}});
V(RP,"selectNode",function(n){var p=parentFor(n),i=indexOf(n);this.startContainer=this.endContainer=p;this.startOffset=i;this.endOffset=i+1});
V(RP,"selectNodeContents",function(n){if(n.nodeType===10)throw DE("InvalidNodeTypeError","A doctype has no contents.");this.startContainer=this.endContainer=n;this.startOffset=0;this.endOffset=lenOf(n)});
V(RP,"compareBoundaryPoints",function(how,src){
  if(how<0||how>3)throw DE("NotSupportedError","No such comparison.");
  if(rootOf(this.startContainer)!==rootOf(src.startContainer))throw DE("WrongDocumentError","The ranges are in different trees.");
  if(how===0)return cmp(this.startContainer,this.startOffset,src.startContainer,src.startOffset);
  if(how===1)return cmp(this.endContainer,this.endOffset,src.startContainer,src.startOffset);
  if(how===2)return cmp(this.endContainer,this.endOffset,src.endContainer,src.endOffset);
  return cmp(this.startContainer,this.startOffset,src.endContainer,src.endOffset)});
V(RP,"comparePoint",function(n,o){if(rootOf(n)!==rootOf(this.startContainer))throw DE("WrongDocumentError","Not in this range's tree.");point(n,o);if(cmp(n,o,this.startContainer,this.startOffset)<0)return -1;if(cmp(n,o,this.endContainer,this.endOffset)>0)return 1;return 0});
V(RP,"isPointInRange",function(n,o){if(rootOf(n)!==rootOf(this.startContainer))return false;return this.comparePoint(n,o)===0});
V(RP,"intersectsNode",function(n){var p=N(n,"parentNode");if(!p)return rootOf(n)===rootOf(this.startContainer);var i=indexOf(n);return cmp(p,i,this.endContainer,this.endOffset)<0&&cmp(p,i+1,this.startContainer,this.startOffset)>0});
V(RP,"cloneRange",function(){var r=new Rg;r.startContainer=this.startContainer;r.startOffset=this.startOffset;r.endContainer=this.endContainer;r.endOffset=this.endOffset;return r});
V(RP,"detach",function(){});
var fragFor=function(n){var d=n.nodeType===9?n:n.ownerDocument||doc;return(d.createDocumentFragment?d:doc).createDocumentFragment()};
// The range's contents, copied (move 0) or taken out of the tree (move 1), as the DOM has it.
var contents=function(r,move){
  var sc=r.startContainer,so=r.startOffset,ec=r.endContainer,eo=r.endOffset,f=fragFor(sc);
  if(sc===ec&&so===eo)return f;
  if(sc===ec&&isChar(sc)){var c=sc.cloneNode(false);c.data=sc.data.substring(so,eo);f.appendChild(c);if(move)sc.deleteData(so,eo-so);return f}
  var com=r.commonAncestorContainer,first=null,last=null,x;
  if(!within(sc,ec)){first=sc;while(N(first,"parentNode")!==com)first=N(first,"parentNode")}
  if(!within(ec,sc)){last=ec;while(N(last,"parentNode")!==com)last=N(last,"parentNode")}
  var held=[];for(x=N(com,"firstChild");x;x=N(x,"nextSibling")){var i=indexOf(x);if(cmp(com,i,sc,so)>=0&&cmp(com,i+1,ec,eo)<=0)held.push(x)}
  for(var k=0;k<held.length;k++)if(held[k].nodeType===10)throw DE("HierarchyRequestError","A doctype cannot be moved into a fragment.");
  var nn,no;if(move){if(within(sc,ec)){nn=sc;no=so}else{x=sc;while(N(x,"parentNode")&&!within(N(x,"parentNode"),ec))x=N(x,"parentNode");nn=N(x,"parentNode");no=indexOf(x)+1}}
  var part=function(node,a,ao,b,bo){var c=node.cloneNode(false);f.appendChild(c);var s=new Rg;s.startContainer=a;s.startOffset=ao;s.endContainer=b;s.endOffset=bo;c.appendChild(contents(s,move))};
  if(first&&isChar(first)){var c1=sc.cloneNode(false);c1.data=sc.data.substring(so);f.appendChild(c1);if(move)sc.deleteData(so,lenOf(sc)-so)}
  else if(first)part(first,sc,so,first,lenOf(first));
  for(k=0;k<held.length;k++)f.appendChild(move?held[k]:held[k].cloneNode(true));
  if(last&&isChar(last)){var c2=ec.cloneNode(false);c2.data=ec.data.substring(0,eo);f.appendChild(c2);if(move)ec.deleteData(0,eo)}
  else if(last)part(last,last,0,ec,eo);
  if(move){r.startContainer=r.endContainer=nn;r.startOffset=r.endOffset=no}
  return f};
V(RP,"cloneContents",function(){return contents(this,0)});
V(RP,"extractContents",function(){return contents(this,1)});
V(RP,"deleteContents",function(){if(!this.collapsed)contents(this,1)});
V(RP,"insertNode",function(node){
  var sc=this.startContainer,so=this.startOffset,t=sc.nodeType;
  if(t===7||t===8||(t===3&&!N(sc,"parentNode"))||sc===node)throw DE("HierarchyRequestError","The node cannot go there.");
  var ref=t===3?sc:sc.childNodes[so]||null,par=ref?N(ref,"parentNode"):sc;
  if(t===3)ref=sc.splitText(so);
  if(node===ref)ref=N(ref,"nextSibling");
  var np=N(node,"parentNode");if(np)np.removeChild(node);
  var no=ref?indexOf(ref):lenOf(par);no+=node.nodeType===11?node.childNodes.length:1;
  var was=this.collapsed;par.insertBefore(node,ref);
  if(was){this.endContainer=par;this.endOffset=no}});
V(RP,"surroundContents",function(n){var f=this.extractContents();while(n.firstChild)n.removeChild(n.firstChild);this.insertNode(n);n.appendChild(f);this.selectNode(n)});
V(RP,"toString",function(){
  var sc=this.startContainer,so=this.startOffset,ec=this.endContainer,eo=this.endOffset;
  if(sc===ec&&sc.nodeType===3)return sc.data.substring(so,eo);
  var s=sc.nodeType===3?sc.data.substring(so):"",com=this.commonAncestorContainer;
  var walk=function(n){for(var c=N(n,"firstChild");c;c=N(c,"nextSibling")){if(c.nodeType===3){if(c!==sc&&c!==ec){var i=indexOf(c);if(cmp(n,i,sc,so)>=0&&cmp(n,i+1,ec,eo)<=0)s+=c.data}}else walk(c)}};
  walk(com);
  if(ec.nodeType===3)s+=ec.data.substring(0,eo);
  return s});
Rg.prototype=RP;G.Range=Rg;
V(doc,"createRange",function(){return new Rg});

// ── Node iterators: a reference node and whether the pointer is before it ──
V(doc,"createNodeIterator",function(root,show,filter){
  show=show===undefined||show===null?4294967295:show>>>0;
  var ref=root,before=true,active=false;
  var test=function(n){if(!(show&(1<<(n.nodeType-1))))return 3;if(!filter)return 1;if(active)throw DE("InvalidStateError","The filter is already running.");active=true;var r;try{r=typeof filter==="function"?filter.call(undefined,n):filter.acceptNode(n)}finally{active=false}return r===true?1:r===false?3:Number(r)};
  var next=function(n){var c=N(n,"firstChild");if(c)return c;while(n){if(n===root)return null;var s=N(n,"nextSibling");if(s)return s;n=N(n,"parentNode")}return null};
  var prev=function(n){if(n===root)return null;var s=N(n,"previousSibling");if(s){var c;while((c=N(s,"lastChild")))s=c;return s}return N(n,"parentNode")};
  return{root:root,whatToShow:show,filter:filter===undefined?null:filter,
    get referenceNode(){return ref},get pointerBeforeReferenceNode(){return before},
    nextNode:function(){var n=ref,b=before;for(;;){if(b)b=false;else{n=next(n);if(!n)return null}if(test(n)===1){ref=n;before=false;return n}}},
    previousNode:function(){var n=ref,b=before;for(;;){if(!b)b=true;else{n=prev(n);if(!n)return null}if(test(n)===1){ref=n;before=true;return n}}},
    detach:function(){}}});

// ── Events made by scripts ──
var EP=G.Event&&Event.prototype;
if(EP){
  var keep=function(e,k,v){Object.defineProperty(e,k,{value:v,writable:true,configurable:true,enumerable:true})};
  if(!EP.initUIEvent)V(EP,"initUIEvent",function(t,b,c,view,detail){this.initEvent(t,b,c);keep(this,"view",view===undefined?null:view);keep(this,"detail",detail|0)});
  if(!EP.initMouseEvent)V(EP,"initMouseEvent",function(t,b,c,view,detail,sx,sy,cx,cy,ctrl,alt,shift,meta,button,rel){this.initUIEvent(t,b,c,view,detail);var o={screenX:sx|0,screenY:sy|0,clientX:cx|0,clientY:cy|0,ctrlKey:!!ctrl,altKey:!!alt,shiftKey:!!shift,metaKey:!!meta,button:button|0,relatedTarget:rel===undefined?null:rel};for(var k in o)keep(this,k,o[k])});
}

// ── Tables, by their parts ──
var list=function(a){V(a,"item",function(i){return this[i]||null});V(a,"namedItem",function(n){for(var i=0;i<this.length;i++)if(this[i].id===n||this[i].getAttribute("name")===n)return this[i];return null});return a};
var kids=function(el,names){var r=[];for(var c=N(el,"firstChild");c;c=N(c,"nextSibling"))if(c.nodeType===1&&names.indexOf(c.localName)>=0)r.push(c);return r};
var firstKid=function(el,n){var k=kids(el,[n]);return k[0]||null};
var make=function(el,t){return(el.ownerDocument||doc).createElement(t)};
var TB=protoOf("table");
if(TB){
  var setPart=function(name,place){return function(v){var old=firstKid(this,name);if(v===old)return;if(old)this.removeChild(old);if(v!==null&&v!==undefined)place(this,v)}};
  var headAt=function(t){for(var c=N(t,"firstChild");c;c=N(c,"nextSibling"))if(c.nodeType===1&&c.localName!=="caption"&&c.localName!=="colgroup")return c;return null};
  acc(TB,"caption",function(){return firstKid(this,"caption")},setPart("caption",function(t,v){t.insertBefore(v,N(t,"firstChild"))}));
  acc(TB,"tHead",function(){return firstKid(this,"thead")},setPart("thead",function(t,v){t.insertBefore(v,headAt(t))}));
  acc(TB,"tFoot",function(){return firstKid(this,"tfoot")},setPart("tfoot",function(t,v){t.appendChild(v)}));
  acc(TB,"tBodies",function(){return list(kids(this,["tbody"]))});
  acc(TB,"rows",function(){var r=[],h=this.tHead,f=this.tFoot;if(h)r=r.concat(kids(h,["tr"]));for(var c=N(this,"firstChild");c;c=N(c,"nextSibling")){if(c.nodeType!==1)continue;if(c.localName==="tbody")r=r.concat(kids(c,["tr"]));else if(c.localName==="tr")r.push(c)}if(f)r=r.concat(kids(f,["tr"]));return list(r)});
  V(TB,"createCaption",function(){var c=this.caption;if(!c){c=make(this,"caption");this.insertBefore(c,N(this,"firstChild"))}return c});
  V(TB,"deleteCaption",function(){var c=this.caption;if(c)this.removeChild(c)});
  V(TB,"createTHead",function(){var c=this.tHead;if(!c){c=make(this,"thead");this.insertBefore(c,headAt(this))}return c});
  V(TB,"deleteTHead",function(){var c=this.tHead;if(c)this.removeChild(c)});
  V(TB,"createTFoot",function(){var c=this.tFoot;if(!c){c=make(this,"tfoot");this.appendChild(c)}return c});
  V(TB,"deleteTFoot",function(){var c=this.tFoot;if(c)this.removeChild(c)});
  V(TB,"createTBody",function(){var b=make(this,"tbody"),k=kids(this,["tbody"]),l=k[k.length-1];this.insertBefore(b,l?N(l,"nextSibling"):null);return b});
  V(TB,"insertRow",function(i){i=i===undefined?-1:i|0;var rows=this.rows,tr;if(i<-1||i>rows.length)throw DE("IndexSizeError","No row there.");
    if(rows.length===0){var bs=kids(this,["tbody"]),b=bs[bs.length-1];if(!b){b=make(this,"tbody");this.appendChild(b)}tr=make(this,"tr");b.appendChild(tr);return tr}
    tr=make(this,"tr");if(i===-1||i===rows.length)N(rows[rows.length-1],"parentNode").appendChild(tr);else N(rows[i],"parentNode").insertBefore(tr,rows[i]);return tr});
  V(TB,"deleteRow",function(i){var rows=this.rows;if(i===-1){if(rows.length)rows[rows.length-1].remove();return}if(i<0||i>=rows.length)throw DE("IndexSizeError","No row there.");rows[i].remove()});
}
var sectionRows=function(){return list(kids(this,["tr"]))};
["tbody","thead","tfoot"].forEach(function(t){var P=protoOf(t);if(!P)return;
  acc(P,"rows",sectionRows);
  V(P,"insertRow",function(i){i=i===undefined?-1:i|0;var rows=this.rows;if(i<-1||i>rows.length)throw DE("IndexSizeError","No row there.");var tr=make(this,"tr");this.insertBefore(tr,i===-1||i===rows.length?null:rows[i]);return tr});
  V(P,"deleteRow",function(i){var rows=this.rows;if(i===-1)i=rows.length-1;if(i<0||i>=rows.length){if(i===-1)return;throw DE("IndexSizeError","No row there.")}this.removeChild(rows[i])})});
var TRP=protoOf("tr");
if(TRP){
  acc(TRP,"cells",function(){return list(kids(this,["td","th"]))});
  acc(TRP,"rowIndex",function(){var p=N(this,"parentNode"),t=p&&p.localName==="table"?p:p&&N(p,"parentNode");if(!t||t.localName!=="table")return -1;return Array.prototype.indexOf.call(t.rows,this)});
  acc(TRP,"sectionRowIndex",function(){var p=N(this,"parentNode");if(!p||!p.rows)return -1;return Array.prototype.indexOf.call(p.rows,this)});
  V(TRP,"insertCell",function(i){i=i===undefined?-1:i|0;var c=this.cells;if(i<-1||i>c.length)throw DE("IndexSizeError","No cell there.");var td=make(this,"td");this.insertBefore(td,i===-1||i===c.length?null:c[i]);return td});
  V(TRP,"deleteCell",function(i){var c=this.cells;if(i===-1)i=c.length-1;if(i<0||i>=c.length){if(i===-1)return;throw DE("IndexSizeError","No cell there.")}this.removeChild(c[i])});
}
["td","th"].forEach(function(t){var P=protoOf(t);if(P)acc(P,"cellIndex",function(){var p=N(this,"parentNode");if(!p||!p.cells)return -1;return Array.prototype.indexOf.call(p.cells,this)})});

// ── Properties that read their attribute their own way ──
var lower=function(v){return v===null?null:String(v).toLowerCase()};
var IP=protoOf("input");
if(IP){
  var TYPES=" hidden text search tel url email password date month week time datetime-local number range color checkbox radio file submit image reset button ";
  acc(IP,"type",function(){var v=lower(this.getAttribute("type"));return v&&TYPES.indexOf(" "+v+" ")>=0?v:"text"},function(v){this.setAttribute("type",String(v))});
  // One radio button of a group on, the others off.
  acc(IP,"checked",function(){return this.hasAttribute("checked")},function(v){
    if(!v){this.removeAttribute("checked");return}
    this.setAttribute("checked","");
    if(this.type!=="radio"||!this.name)return;
    var home=this.form||rootOf(this),all=home.getElementsByTagName?home.getElementsByTagName("input"):[];
    for(var i=0;i<all.length;i++){var o=all[i];if(o!==this&&o.name===this.name&&o.type==="radio"&&(o.form||rootOf(o))===home)o.removeAttribute("checked")}});
}
// A script's click() does what a click does: a button sends its form, a box ticks.
var activate=function(){
  if(this.disabled)return;
  var t=this.type,f=this.form,box=this.localName==="input"&&(t==="checkbox"||t==="radio"),was=box?this.checked:false;
  if(box)this.checked=t==="radio"?true:!was;
  var ev=new MouseEvent("click",{bubbles:true,cancelable:true,composed:true}),go=this.dispatchEvent(ev);
  if(box){if(!go){this.checked=was;return}if(this.checked!==was){this.dispatchEvent(new Event("input",{bubbles:true,composed:true}));this.dispatchEvent(new Event("change",{bubbles:true}))}return}
  if(!go||!f)return;
  if(t==="submit"||t==="image"){var se=new Event("submit",{bubbles:true,cancelable:true});if(f.dispatchEvent(se))f.submit()}
  else if(t==="reset"){var re=new Event("reset",{bubbles:true,cancelable:true});if(f.dispatchEvent(re))f.reset()}};
if(IP)V(IP,"click",activate);
var BP=protoOf("button");
if(BP)V(BP,"click",activate);
if(BP)acc(BP,"type",function(){var v=lower(this.getAttribute("type"));return v==="reset"||v==="button"?v:"submit"},function(v){this.setAttribute("type",String(v))});
var OP=protoOf("object");
if(OP)acc(OP,"data",function(){var v=this.getAttribute("data");return v===null?"":G.__abs?__abs(v):v},function(v){this.setAttribute("data",String(v))});
var ST=Object.getPrototypeOf(doc.createElement("div").style);
if(ST&&!("cssFloat" in ST))acc(ST,"cssFloat",function(){return this.getPropertyValue("float")},function(v){this.setProperty("float",v)});
}catch(e){}})(globalThis);
