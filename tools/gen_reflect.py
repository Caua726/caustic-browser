# Reads the HTML IDL files (Blink's, which follow the standard) and writes src/motor/api_reflect.js: uv run python -I tools/gen_reflect.py <idl dir> src/motor/api_reflect.js
import os,re,sys,json
root=sys.argv[1]; out=sys.argv[2]
ifaces={}; mixins={}; incl=[]
def ext_split(s):
    parts=[];d=0;cur=''
    for ch in s:
        if ch in '([': d+=1
        if ch in ')]': d-=1
        if ch==',' and d==0: parts.append(cur.strip()); cur=''
        else: cur+=ch
    if cur.strip(): parts.append(cur.strip())
    return parts
for dp,dn,fn in os.walk(root):
    if 'fuzzers' in dp or 'resources' in dp: continue
    for f in fn:
        if not f.endswith('.idl'): continue
        s=open(os.path.join(dp,f)).read()
        s=re.sub(r'//[^\n]*','',s); s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
        for m in re.finditer(r'(\[[^\]]*\]\s*)?(partial\s+)?interface\s+(mixin\s+)?(\w+)\s*(?::\s*\w+)?\s*\{(.*?)\};',s,re.S):
            pre=m.group(1) or ''
            if 'RuntimeEnabled' in pre: continue
            name=m.group(4); body=m.group(5)
            tgt=mixins if m.group(3) else ifaces
            L=tgt.setdefault(name,[])
            for a in re.finditer(r'\[([^\]]*(?:\([^)]*\)[^\]]*)*)\]\s*(readonly\s+)?attribute\s+(\[[^\]]*\]\s*)?([\w ?()]+?)\s+(\w+)\s*;',body):
                ex=ext_split(a.group(1)); exd={}
                for e in ex:
                    k,_,v=e.partition('='); exd[k.strip()]=v.strip()
                if 'Reflect' not in exd or 'RuntimeEnabled' in exd or a.group(2): continue
                typ=a.group(4).strip(); nm=a.group(5)
                attr=exd['Reflect'] or nm.lower()
                url='URL' in exd
                if typ=='boolean': k='b'
                elif typ in('long',): k='l'
                elif typ in('unsigned long',): k='U'
                elif typ in('double','unrestricted double'): k='d'
                elif 'ReflectOnly' in exd: k='e'
                else: k='u' if url else 's'
                if typ.endswith('?') and k in('s','e'): k=k+'?'
                r=[nm,attr,k]
                if k.startswith('e'):
                    only=re.findall(r'"([^"]*)"',exd['ReflectOnly'])
                    r+= [only, exd.get('ReflectMissing','').strip('"') if 'ReflectMissing' in exd else None,
                         exd.get('ReflectInvalid','').strip('"') if 'ReflectInvalid' in exd else None,
                         exd.get('ReflectEmpty','').strip('"') if 'ReflectEmpty' in exd else None]
                L.append(r)
        for m in re.finditer(r'(\w+)\s+includes\s+(\w+)\s*;',s): incl.append((m.group(1),m.group(2)))
for a,b in incl:
    if b in mixins and mixins[b]: ifaces.setdefault(a,[]).extend(mixins[b])
tab={k:v for k,v in ifaces.items() if v and k.startswith('HTML')}
js='''// What the HTML standard reflects from content attributes, per interface, as its IDL has it. Made by a script from the IDL files.
(function(G){try{if(typeof document!=="object")return;
var T='''+json.dumps(tab,separators=(',',':'))+''';
var doc=document,tagOf={};"a area audio base blockquote body br button canvas caption col data datalist del details dialog dir div dl embed fieldset font form frame frameset h1 head hr html iframe img input ins label legend li link map marquee menu meta meter object ol optgroup option output p param picture pre progress q script select slot source span style table tbody td template textarea time title tr track ul video".split(" ").forEach(function(t){try{var c=Object.getPrototypeOf(doc.createElement(t)).constructor;if(c&&c.name&&!(c.name in tagOf))tagOf[c.name]=t}catch(e){}});
var num=function(s,uns){var m=/^[\\t\\n\\f\\r ]*([+-]?\\d+)/.exec(s);if(!m)return null;var v=parseInt(m[1],10);if(uns&&v<0)return null;if(v>2147483647||v<-2147483648)return null;return v};
var mk=function(d){var n=d[0],a=d[1],k=d[2];switch(k){
case "b":return[function(){return this.hasAttribute(a)},function(v){if(v)this.setAttribute(a,"");else this.removeAttribute(a)}];
case "l":return[function(){var v=this.getAttribute(a);v=v===null?null:num(v);return v===null?0:v},function(v){this.setAttribute(a,String(v|0))}];
case "U":return[function(){var v=this.getAttribute(a);v=v===null?null:num(v,1);return v===null?0:v},function(v){v=Number(v);if(!(v>=0&&v<=2147483647))v=0;this.setAttribute(a,String(Math.floor(v)))}];
case "d":return[function(){var v=parseFloat(this.getAttribute(a));return isFinite(v)?v:0},function(v){this.setAttribute(a,String(Number(v)))}];
case "u":return[function(){var v=this.getAttribute(a);if(v===null)return"";try{return new URL(v,doc.baseURI).href}catch(e){return v}},function(v){this.setAttribute(a,String(v))}];
case "e":case "e?":var L=d[3],miss=d[4],inv=d[5],emp=d[6];return[function(){var v=this.getAttribute(a);if(v===null)return miss!=null?miss:(k==="e?"?null:"");var l=v.toLowerCase();if(l===""&&emp!=null)return emp;for(var i=0;i<L.length;i++)if(L[i].toLowerCase()===l)return L[i];return inv!=null?inv:(k==="e?"?null:"")},function(v){if(v===null&&k==="e?")this.removeAttribute(a);else this.setAttribute(a,String(v))}];
case "s?":return[function(){return this.getAttribute(a)},function(v){if(v===null)this.removeAttribute(a);else this.setAttribute(a,String(v))}];
default:return[function(){var v=this.getAttribute(a);return v===null?"":v},function(v){this.setAttribute(a,v===null?"":String(v))}]}};
Object.keys(T).forEach(function(I){var C=G[I];if(typeof C!=="function"||!C.prototype)return;var P=C.prototype,t=I==="HTMLElement"?"span":tagOf[I],s=null;try{if(t)s=doc.createElement(t)}catch(e){}
T[I].forEach(function(d){var n=d[0];if(s?(n in s):(n in P))return;var f=mk(d);Object.defineProperty(P,n,{get:f[0],set:f[1],enumerable:true,configurable:true})})})
}catch(e){}})(globalThis);
'''
open(out,'w').write(js)
print(len(tab),'interfaces',sum(len(v) for v in tab.values()),'attributes')
print(tab.get('HTMLImageElement'))
