// What a new, empty frame has of its own: every name the runtime gives a window, none a page added.
var __bn=Object.getOwnPropertyNames(globalThis).filter(function(k){return k.slice(0,2)!=="__"&&!/^(window|self|frames|length|closed|parent|top|postMessage|name|opener|frameElement)$/.test(k)});
// Handlers written in HTML, onclick="..." and its kin: each becomes a function in the element's
// on-property, which is where events look, with the names of the document, the form and the
// element in scope as HTML has them; false from one cancels the event. Made for what is in the
// document now and whenever setAttribute gives one; removeAttribute takes it away.
(function(){var E=typeof Element==="function"&&Element.prototype;if(!E||!E.setAttribute)return;var sa=E.setAttribute,ra=E.removeAttribute,ok=/^on[a-z]+$/;
function make(el,n,v){var f;try{f=new Function("event","with(document){with(this.form||{}){with(this){"+v+"\n}}}")}catch(e){__reportUncaught(e);return}var h=function(event){var r=f.call(this,event);if(r===false&&event&&event.preventDefault)event.preventDefault();return r};try{el[n]=h}catch(e){}}
function scan(root){var all=root.getElementsByTagName("*");for(var i=0;i<all.length;i++){var el=all[i],at=el.attributes;if(!at)continue;for(var j=0;j<at.length;j++){var n=at[j].name.toLowerCase();if(ok.test(n))make(el,n,at[j].value)}}}
E.setAttribute=function setAttribute(n,v){var r=sa.apply(this,arguments);n=String(n).toLowerCase();if(ok.test(n))make(this,n,String(v));return r};
E.removeAttribute=function removeAttribute(n){var r=ra.apply(this,arguments);n=String(n).toLowerCase();if(ok.test(n)){try{this[n]=null}catch(e){}}return r};
if(typeof document!=="undefined"&&document&&document.getElementsByTagName)scan(document)})();
__hideInternals();
if(typeof __injectText==="function"){var __it=__injectText();if(__it!==undefined)(0,eval)(__it)}
(function(){if(typeof __runScriptSlot!=="function")return;var i=0,h=0,a=0,T=setTimeout,N=Date.now,W=__docWrite;function go(){var t=N();for(;;){var r;try{r=__runScriptSlot(i++)}catch(e){__reportUncaught(e);r=0}W();if(r===false)break;if(r===null){i--;__curSet(-1);if(!h&&!a){h=1;__holdReady(true)}T(go,5);return}if(r===true){i--;__curSet(-1);a=1;if(h){h=0;__holdReady(false)}T(go,5);return}if(N()-t>=30){__curSet(-1);if(!h&&!a){h=1;__holdReady(true)}T(go,0);return}}__curSet(-1);if(h)__holdReady(false)}go()})();
