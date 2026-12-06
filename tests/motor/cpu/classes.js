for(var __r=0;__r<3;__r++){
class V { constructor(x, y) { this.x = x; this.y = y; } add(o) { return new V(this.x + o.x, this.y + o.y); } get len() { return Math.sqrt(this.x * this.x + this.y * this.y); } static zero() { return new V(0, 0); } }
class W extends V { constructor(x, y, z) { super(x, y); this.z = z; } add(o) { var r = super.add(o); return new W(r.x, r.y, this.z + o.z); } }
var a = new W(0, 0, 0), b = new W(1, 2, 3), t = 0; for (var i = 0; i < 3000000; i++) { a = a.add(b); if ((i & 1023) == 0) { t += a.len; } }
console.log(a.x, a.z, Math.floor(t));
}
