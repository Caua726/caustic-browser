# tests/motor/lazy/gen.py <to>: the page, its script padded with functions nothing ever calls.
import sys, os, shutil
here = os.path.dirname(os.path.abspath(__file__))
to = sys.argv[1]
os.makedirs(to, exist_ok=True)
shutil.copy(os.path.join(here, 'index.html'), to)
pad = ''.join('function never%d(a, b) { var s = "never %d"; for (var i = 0; i < a; i++) { s = s + b; } return s.length + %d; /* padding padding padding padding padding */ }\n' % (i, i, i) for i in range(3000))
open(os.path.join(to, 'big.js'), 'w').write(open(os.path.join(here, 'body.js')).read() + pad)
# One function called once with hundreds of thousands of plain statements, as the big bundles are.
def filler(tag, n):
    return ''.join('_.%s%d=function(a){return a+%d};var v%s%d=%d;\n' % (tag, i, i, tag, i, i) for i in range(n))
outl = '''(function(_){var window=this;var seen=[];
var early=typeof later;
try{
''' + filler('a', 4000) + '''
seen.push("early "+early+" "+(typeof va0)+" "+va3999);
var later=function(){return 1};
seen.push("name "+later.name+" "+(function(){}).name);
seen.push("this "+(this===window)+" args "+arguments.length+" "+arguments[0].tag);
let lex=5;
var useLex=function(){return lex};
''' + filler('b', 4000) + '''
lex=6;
seen.push("lex "+useLex()+" hoisted "+hoisted());
function hoisted(){return "yes "+typeof vb0}
seen.push("calls "+_.a10(1)+" "+_.b3999(1));
var counter=0,bump=function(){return ++counter};bump();bump();
''' + filler('c', 4000) + '''
seen.push("counter "+counter+" "+bump());
throw new Error("left the try");
''' + filler('d', 4000) + '''
seen.push("never here");
}catch(e){seen.push("caught "+e.message+" "+typeof vd0+" "+vd0)}
try{
''' + filler('e', 4000) + '''
seen.push("next try "+ve3999);
}catch(e){seen.push("wrong "+e)}
window.__outl=seen.join("|");
}).call(this,{tag:"T"});
'''
open(os.path.join(to, 'outl.js'), 'w').write(outl)
