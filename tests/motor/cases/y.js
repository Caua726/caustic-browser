function* g0(){ yield 1; return 5 }
function* f0(){ var x = yield* g0(); yield "x="+x; return x+1 }
var it=f0(); console.log(JSON.stringify([it.next(),it.next(),it.next(),it.next()]));
var o={ *m(){ var r=yield* this.d(); return r }, *d(){ return 7 } }; var i2=o.m(); console.log(JSON.stringify(i2.next()));
function W(x){return x}
function* f1(){ let q; try{ q=W(yield* W(g2())) }catch(e){ return "bad" } return q.v }
function* g2(){ yield 0; return {v:9} }
var i3=f1(); console.log(JSON.stringify([i3.next(),i3.next()]));
function* g3(){ const a=yield* W((function*(){ return 1 })()); return a+1 }
console.log(JSON.stringify(g3().next()));
var iter={[Symbol.iterator](){var n=0;return {next(){n++;return n<3?{value:n,done:false}:{value:"end",done:true}}}}};
function* f2(){ var r=yield* iter; yield r }
console.log(JSON.stringify([...f2()]));
function* f3(){ var a=yield* [1,2]; return a }
var i5=f3(); console.log(JSON.stringify([i5.next(),i5.next(),i5.next()]));
async function* ag0(){ yield 1; return 5 }
async function* ag1(){ var r=yield* ag0(); yield "r="+r; return r+1 }
async function t(){ var i=ag1(),o=[]; for(var k=0;k<4;k++)o.push(await i.next()); console.log(JSON.stringify(o));
  async function* ag2(){ let q; try{ q=W(yield* W(ag3())) }catch(e){ return "bad" } return q.v } async function* ag3(){ return {v:1} } var j=ag2(); console.log(JSON.stringify(await j.next()));
  class C{ async *a(){ let q; try{ q=yield* this.b() }catch(e){ return "bad" } let p=q.f(); return p } async *b(){ await 0; return {f(){return 3}} } }
  console.log(JSON.stringify(await new C().a().next()));
  async function* ag4(){ var r=yield* (function*(){ yield 1; return 2 })(); return r } var k4=ag4(); console.log(JSON.stringify([await k4.next(),await k4.next()]));
  var fn=async function*(){ let q; try{ q=W(yield* W(Promise.resolve(1).then(function(){return ag3()}))) }catch(e){ console.log(e.name); return "bad" } return q }; 
  try{ var r5=await fn().next(); console.log(JSON.stringify(r5)) }catch(e){ console.log("thrown",e.name) }
}
t();
