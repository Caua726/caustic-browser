// What a new, empty frame has of its own: every name the runtime gives a window, none a page added.
var __bn=Object.getOwnPropertyNames(globalThis).filter(function(k){return k.slice(0,2)!=="__"&&!/^(window|self|frames|length|closed|parent|top|postMessage|name|opener|frameElement)$/.test(k)});
__hideInternals();
if(typeof __injectText==="function"){var __it=__injectText();if(__it!==undefined)(0,eval)(__it)}
(function(){if(typeof __runScriptSlot!=="function")return;var i=0,h=0,a=0,T=setTimeout,N=Date.now,W=__docWrite;function go(){var t=N();for(;;){var r;try{r=__runScriptSlot(i++)}catch(e){__reportUncaught(e);r=0}W();if(r===false)break;if(r===null){i--;__curSet(-1);if(!h&&!a){h=1;__holdReady(true)}T(go,5);return}if(r===true){i--;__curSet(-1);a=1;if(h){h=0;__holdReady(false)}T(go,5);return}if(N()-t>=30){__curSet(-1);if(!h&&!a){h=1;__holdReady(true)}T(go,0);return}}__curSet(-1);if(h)__holdReady(false)}go()})();
