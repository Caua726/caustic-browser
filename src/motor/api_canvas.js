// A <canvas>'s 2D context. All a context's state that is not pixels is here; every drawing goes
// down whole to paint/canvas2d.cst, with its path already in the canvas's coordinates.
(function(){try{
var G=globalThis,CV=__cv,SRC=__cvSrc,IMG=__imgInfo;delete G.__cv;delete G.__cvSrc;
if(typeof HTMLCanvasElement==="undefined")return;
var hid=function(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,enumerable:false,configurable:true})};
var val=function(o,k,f){Object.defineProperty(o,k,{value:f,writable:true,enumerable:true,configurable:true})};
var acc=function(o,k,g,s){Object.defineProperty(o,k,{get:g,set:s,enumerable:true,configurable:true})};
var tag=function(f,n){Object.defineProperty(f.prototype,Symbol.toStringTag,{value:n,configurable:true})};
var dx=function(m,n){return new DOMException(m,n)};
var fin=function(){for(var i=0;i<arguments.length;i++)if(!isFinite(arguments[i]))return false;return true};
var TAU=Math.PI*2;

// --- Colours ---
var colours=new Map;
function hueTo(p,q,t){t=t<0?t+1:t>1?t-1:t;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p}
function pct(s,full){return s.charAt(s.length-1)==="%"?parseFloat(s)/100*full:parseFloat(s)}
function hueOf(s){var v=parseFloat(s);if(/grad$/i.test(s))v*=.9;else if(/rad$/i.test(s))v*=180/Math.PI;else if(/turn$/i.test(s))v*=360;return(v%360+360)%360}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function colourFn(name,body){
	var parts=body.trim().split(/[\s,\/]+/).filter(function(x){return x!==""});
	if(parts.length<3||parts.length>4)return null;
	var num=/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?(%|deg|grad|rad|turn)?$/i;
	for(var i=0;i<parts.length;i++)if(!num.test(parts[i])&&parts[i]!=="none")return null;
	for(i=0;i<parts.length;i++)if(parts[i]==="none")parts[i]="0";
	var a=parts.length>3?clamp(pct(parts[3],1),0,1):1,r,g,b;
	if(name==="rgb"||name==="rgba"){
		r=pct(parts[0],255);g=pct(parts[1],255);b=pct(parts[2],255);
	}else if(name==="hsl"||name==="hsla"){
		var h=hueOf(parts[0])/360,s=clamp(pct(parts[1],1),0,1),l=clamp(pct(parts[2],1),0,1);
		var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
		r=hueTo(p,q,h+1/3)*255;g=hueTo(p,q,h)*255;b=hueTo(p,q,h-1/3)*255;
	}else if(name==="hwb"){
		var hh=hueOf(parts[0])/360,w=clamp(pct(parts[1],1),0,1),k=clamp(pct(parts[2],1),0,1);
		if(w+k>=1){r=g=b=w/(w+k)*255}else{
			var c=function(t){return(hueTo(0,1,t)*(1-w-k)+w)*255};
			r=c(hh+1/3);g=c(hh);b=c(hh-1/3);
		}
	}else return null;
	return[Math.round(clamp(r,0,255)),Math.round(clamp(g,0,255)),Math.round(clamp(b,0,255)),a];
}
function colour(v){
	var s=String(v),c=colours.get(s);
	if(c!==undefined)return c;
	var t=s.trim().toLowerCase(),m;
	c=null;
	if(t==="transparent")c=[0,0,0,0];
	else if(t==="currentcolor")c=[0,0,0,1];
	else if(t.charAt(0)==="#"){
		var h=t.slice(1);
		if(/^[0-9a-f]+$/.test(h)){
			if(h.length===3||h.length===4)h=h.replace(/./g,"$&$&");
			if(h.length===6)h+="ff";
			if(h.length===8)c=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),parseInt(h.slice(6,8),16)/255];
		}
	}else if(m=/^([a-z]+)\(([^()]*)\)$/.exec(t))c=colourFn(m[1],m[2]);
	else if(/^[a-z]+$/.test(t)){
		var n=CV(15,null,null,t);
		if(n>=0)c=[Math.floor(n/65536)%256,Math.floor(n/256)%256,n%256,Math.floor(n/16777216)%256/255];
	}
	if(colours.size>2000)colours.clear();
	colours.set(s,c);
	return c;
}
function two(n){var h=n.toString(16);return n<16?"0"+h:h}
function alphaText(a){
	for(var d=1;d<=5;d++){var t=+a.toFixed(d);if(Math.round(t*255)===Math.round(a*255))return String(t)}
	return String(a);
}
function serial(c){
	if(c[3]>=1)return"#"+two(c[0])+two(c[1])+two(c[2]);
	return"rgba("+c[0]+", "+c[1]+", "+c[2]+", "+alphaText(c[3])+")";
}

// --- Gradients and patterns ---
function CanvasGradient(){throw new TypeError("Illegal constructor")}
tag(CanvasGradient,"CanvasGradient");
val(CanvasGradient.prototype,"addColorStop",function(o,c){
	o=+o;
	if(!isFinite(o))throw new TypeError("The provided double value is non-finite.");
	if(o<0||o>1)throw dx("The value provided ('"+o+"') is outside the range (0.0, 1.0).","IndexSizeError");
	var v=colour(c);
	if(!v)throw dx("The value provided ('"+c+"') could not be parsed as a color.","SyntaxError");
	var s=this.__stops,i=s.length;
	while(i>0&&s[i-1][0]>o)i--;
	s.splice(i,0,[o,v[0]/255,v[1]/255,v[2]/255,v[3]]);
});
function newGradient(kind,args){var g=Object.create(CanvasGradient.prototype);hid(g,"__kind",kind);hid(g,"__a",args);hid(g,"__stops",[]);return g}
function CanvasPattern(){throw new TypeError("Illegal constructor")}
tag(CanvasPattern,"CanvasPattern");
val(CanvasPattern.prototype,"setTransform",function(t){var m=matrixOf(t);if(m)this.__m=m});
function matrixOf(t){
	t=t||{};
	var a=t.a!==undefined?t.a:t.m11!==undefined?t.m11:1,b=t.b!==undefined?t.b:t.m12!==undefined?t.m12:0,c=t.c!==undefined?t.c:t.m21!==undefined?t.m21:0,d=t.d!==undefined?t.d:t.m22!==undefined?t.m22:1,e=t.e!==undefined?t.e:t.m41!==undefined?t.m41:0,f=t.f!==undefined?t.f:t.m42!==undefined?t.m42:0;
	if(!fin(a,b,c,d,e,f))return null;
	return[+a,+b,+c,+d,+e,+f];
}
function mul(m,n){return[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]}
var ID=[1,0,0,1,0,0];

// --- A path being made ---
// p the numbers; m what its points go through as they come, or none; lx ly the last, as stored;
// sx sy where its subpath began; has if there is one.
function Builder(){this.p=[];this.m=null;this.lx=0;this.ly=0;this.sx=0;this.sy=0;this.has=false}
Builder.prototype.tx=function(x,y){var m=this.m;return m?m[0]*x+m[2]*y+m[4]:x};
Builder.prototype.ty=function(x,y){var m=this.m;return m?m[1]*x+m[3]*y+m[5]:y};
Builder.prototype.move=function(x,y){var X=this.tx(x,y),Y=this.ty(x,y);this.p.push(0,X,Y);this.lx=this.sx=X;this.ly=this.sy=Y;this.has=true};
Builder.prototype.line=function(x,y){
	if(!this.has){this.move(x,y);return}
	var X=this.tx(x,y),Y=this.ty(x,y);this.p.push(1,X,Y);this.lx=X;this.ly=Y;
};
Builder.prototype.quad=function(a,b,x,y){
	if(!this.has)this.move(a,b);
	var X=this.tx(x,y),Y=this.ty(x,y);this.p.push(2,this.tx(a,b),this.ty(a,b),X,Y);this.lx=X;this.ly=Y;
};
Builder.prototype.cubic=function(a,b,c,d,x,y){
	if(!this.has)this.move(a,b);
	var X=this.tx(x,y),Y=this.ty(x,y);this.p.push(3,this.tx(a,b),this.ty(a,b),this.tx(c,d),this.ty(c,d),X,Y);this.lx=X;this.ly=Y;
};
Builder.prototype.close=function(){if(!this.has)return;this.p.push(4);this.lx=this.sx;this.ly=this.sy};
Builder.prototype.rect=function(x,y,w,h){this.move(x,y);this.line(x+w,y);this.line(x+w,y+h);this.line(x,y+h);this.close();this.move(x,y)};
// An arc of an ellipse, as cubics.
Builder.prototype.arc=function(cx,cy,rx,ry,rot,a0,a1,ccw){
	var d=a1-a0;
	if(!ccw&&d>=TAU)d=TAU;
	else if(ccw&&d<=-TAU)d=-TAU;
	else if(!ccw){d=(d%TAU+TAU)%TAU}
	else{d=-((-d%TAU+TAU)%TAU)}
	var cr=Math.cos(rot),sr=Math.sin(rot);
	var px=function(t){var x=rx*Math.cos(t),y=ry*Math.sin(t);return cx+x*cr-y*sr};
	var py=function(t){var x=rx*Math.cos(t),y=ry*Math.sin(t);return cy+x*sr+y*cr};
	var x0=px(a0),y0=py(a0);
	if(this.has)this.line(x0,y0);else this.move(x0,y0);
	if(d===0)return;
	var n=Math.max(1,Math.ceil(Math.abs(d)/(Math.PI/2)-1e-9)),st=d/n,k=4/3*Math.tan(st/4),t=a0;
	for(var i=0;i<n;i++){
		var t1=t+st,c0=Math.cos(t),s0=Math.sin(t),c1=Math.cos(t1),s1=Math.sin(t1);
		var ax=rx*(c0-k*s0),ay=ry*(s0+k*c0),bx=rx*(c1+k*s1),by=ry*(s1-k*c1);
		this.cubic(cx+ax*cr-ay*sr,cy+ax*sr+ay*cr,cx+bx*cr-by*sr,cy+bx*sr+by*cr,px(t1),py(t1));
		t=t1;
	}
};
Builder.prototype.arcTo=function(x1,y1,x2,y2,r){
	if(!this.has)this.move(x1,y1);
	var m=this.m,x0=this.lx,y0=this.ly;
	if(m){var det=m[0]*m[3]-m[1]*m[2];if(det===0)return;var ux=x0-m[4],uy=y0-m[5];x0=(m[3]*ux-m[2]*uy)/det;y0=(m[0]*uy-m[1]*ux)/det}
	var ax=x0-x1,ay=y0-y1,bx=x2-x1,by=y2-y1,cr=ax*by-ay*bx;
	if((ax===0&&ay===0)||(bx===0&&by===0)||r===0||Math.abs(cr)<1e-12){this.line(x1,y1);return}
	var la=Math.hypot(ax,ay),lb=Math.hypot(bx,by),cs=(ax*bx+ay*by)/(la*lb),tn=r*Math.sqrt((1+cs)/(1-cs));
	var tax=x1+ax/la*tn,tay=y1+ay/la*tn,tbx=x1+bx/lb*tn,tby=y1+by/lb*tn;
	var ccw=cr>0,nx=ccw?-ay/la:ay/la,ny=ccw?ax/la:-ax/la,cx=tax+nx*r,cy=tay+ny*r;
	this.line(tax,tay);
	this.arc(cx,cy,r,r,0,Math.atan2(tay-cy,tax-cx),Math.atan2(tby-cy,tbx-cx),ccw);
};
Builder.prototype.roundRect=function(x,y,w,h,radii){
	var list=radii===undefined?[0]:(typeof radii==="object"&&radii!==null&&typeof radii[Symbol.iterator]==="function")?Array.from(radii):[radii];
	if(list.length<1||list.length>4)throw new RangeError("Failed to execute 'roundRect' on 'CanvasPath': "+list.length+" radii provided. Between one and four radii are necessary.");
	var rs=list.map(function(v){
		if(typeof v==="object"&&v!==null){var a=+(v.x===undefined?0:v.x),b=+(v.y===undefined?0:v.y);return[a,b]}
		var n=+v;return[n,n];
	});
	for(var i=0;i<rs.length;i++){
		if(!fin(rs[i][0],rs[i][1]))return;
		if(rs[i][0]<0||rs[i][1]<0)throw new RangeError("Failed to execute 'roundRect' on 'CanvasPath': Radius value "+rs[i][0]+" is negative.");
	}
	var ul,ur,lr,ll;
	if(rs.length===1){ul=ur=lr=ll=rs[0]}
	else if(rs.length===2){ul=lr=rs[0];ur=ll=rs[1]}
	else if(rs.length===3){ul=rs[0];ur=ll=rs[1];lr=rs[2]}
	else{ul=rs[0];ur=rs[1];lr=rs[2];ll=rs[3]}
	var sx=w<0?-1:1,sy=h<0?-1:1,W=Math.abs(w),H=Math.abs(h);
	var k=Math.min(1,W/(ul[0]+ur[0]||1),W/(ll[0]+lr[0]||1),H/(ul[1]+ll[1]||1),H/(ur[1]+lr[1]||1));
	var r=function(c){return[c[0]*k,c[1]*k]};
	ul=r(ul);ur=r(ur);lr=r(lr);ll=r(ll);
	var self=this,cw=sx*sy>0,corner=function(cx,cy,rc,a0){
		if(rc[0]===0||rc[1]===0){self.line(cx,cy);return}
		// In the box's own direction the corner turns a quarter clockwise.
		var X=x+sx*cx,Y=y+sy*cy,A0=a0,A1=a0+Math.PI/2;
		var ccx=X,ccy=Y;
		var ang=function(t){return Math.atan2(sy*Math.sin(t),sx*Math.cos(t))};
		self.arc(ccx,ccy,rc[0],rc[1],0,ang(A0),ang(A1),!cw);
	};
	this.move(x+sx*ul[0],y);
	this.line(x+sx*(W-ur[0]),y);
	if(ur[0]>0&&ur[1]>0)corner(W-ur[0],ur[1],ur,-Math.PI/2);else this.line(x+sx*W,y);
	this.line(x+sx*W,y+sy*(H-lr[1]));
	if(lr[0]>0&&lr[1]>0)corner(W-lr[0],H-lr[1],lr,0);else this.line(x+sx*W,y+sy*H);
	this.line(x+sx*ll[0],y+sy*H);
	if(ll[0]>0&&ll[1]>0)corner(ll[0],H-ll[1],ll,Math.PI/2);else this.line(x,y+sy*H);
	this.line(x,y+sy*ul[1]);
	if(ul[0]>0&&ul[1]>0)corner(ul[0],ul[1],ul,Math.PI);else this.line(x,y);
	this.close();
	this.move(x,y);
};

function onName(o){return o instanceof Path2D?"Path2D":"CanvasRenderingContext2D"}
var pathMethods={
	moveTo:function(x,y){x=+x;y=+y;if(fin(x,y))this.__b.move(x,y)},
	lineTo:function(x,y){x=+x;y=+y;if(fin(x,y))this.__b.line(x,y)},
	quadraticCurveTo:function(a,b,x,y){a=+a;b=+b;x=+x;y=+y;if(fin(a,b,x,y))this.__b.quad(a,b,x,y)},
	bezierCurveTo:function(a,b,c,d,x,y){a=+a;b=+b;c=+c;d=+d;x=+x;y=+y;if(fin(a,b,c,d,x,y))this.__b.cubic(a,b,c,d,x,y)},
	closePath:function(){this.__b.close()},
	rect:function(x,y,w,h){x=+x;y=+y;w=+w;h=+h;if(fin(x,y,w,h))this.__b.rect(x,y,w,h)},
	roundRect:function(x,y,w,h,r){x=+x;y=+y;w=+w;h=+h;if(fin(x,y,w,h))this.__b.roundRect(x,y,w,h,r)},
	arc:function(x,y,r,a,b,c){
		x=+x;y=+y;r=+r;a=+a;b=+b;
		if(!fin(x,y,r,a,b))return;
		if(r<0)throw dx("Failed to execute 'arc' on '"+onName(this)+"': The radius provided ("+r+") is negative.","IndexSizeError");
		this.__b.arc(x,y,r,r,0,a,b,!!c);
	},
	ellipse:function(x,y,rx,ry,rot,a,b,c){
		x=+x;y=+y;rx=+rx;ry=+ry;rot=+rot;a=+a;b=+b;
		if(!fin(x,y,rx,ry,rot,a,b))return;
		if(rx<0)throw dx("Failed to execute 'ellipse' on '"+onName(this)+"': The major-axis radius provided ("+rx+") is negative.","IndexSizeError");
		if(ry<0)throw dx("Failed to execute 'ellipse' on '"+onName(this)+"': The minor-axis radius provided ("+ry+") is negative.","IndexSizeError");
		this.__b.arc(x,y,rx,ry,rot,a,b,!!c);
	},
	arcTo:function(a,b,x,y,r){
		a=+a;b=+b;x=+x;y=+y;r=+r;
		if(!fin(a,b,x,y,r))return;
		if(r<0)throw dx("Failed to execute 'arcTo' on '"+onName(this)+"': The radius provided ("+r+") is negative.","IndexSizeError");
		this.__b.arcTo(a,b,x,y,r);
	}
};

function Path2D(p){
	if(!(this instanceof Path2D))throw new TypeError("Failed to construct 'Path2D': Please use the 'new' operator, this DOM object constructor cannot be called as a function.");
	hid(this,"__b",new Builder);
	if(p instanceof Path2D){var b=this.__b,o=p.__b;b.p=o.p.slice();b.lx=o.lx;b.ly=o.ly;b.sx=o.sx;b.sy=o.sy;b.has=o.has}
	else if(p!==undefined&&p!==null)svgPath(this.__b,String(p));
}
tag(Path2D,"Path2D");
for(var pn in pathMethods)val(Path2D.prototype,pn,pathMethods[pn]);
val(Path2D.prototype,"addPath",function(q,t){
	if(!(q instanceof Path2D))throw new TypeError("Failed to execute 'addPath' on 'Path2D': parameter 1 is not of type 'Path2D'.");
	var m=t?matrixOf(t):null;
	if(t&&!m)return;
	var b=this.__b,o=q.__b,mapped=through(o.p,m||ID);
	for(var i=0;i<mapped.length;i++)b.p.push(mapped[i]);
	if(o.has){b.has=true;var f=m||ID;b.lx=f[0]*o.lx+f[2]*o.ly+f[4];b.ly=f[1]*o.lx+f[3]*o.ly+f[5];b.sx=f[0]*o.sx+f[2]*o.sy+f[4];b.sy=f[1]*o.sx+f[3]*o.sy+f[5]}
});
// An SVG path's text, with what it has to say about arcs turned into curves.
function svgPath(b,d){
	var re=/([a-zA-Z])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g,m,toks=[];
	while(m=re.exec(d))toks.push(m[1]||+m[2]);
	var i=0,cmd="",x=0,y=0,sx=0,sy=0,px=0,py=0,last="";
	var n=function(){return toks[i++]},more=function(){return i<toks.length&&typeof toks[i]==="number"};
	while(i<toks.length){
		if(typeof toks[i]==="string")cmd=toks[i++];
		else if(cmd===""||cmd==="z"||cmd==="Z")return;
		var c=cmd,rel=c>="a";C:switch(c.toUpperCase()){
		case"M":var a=n(),e=n();x=rel?x+a:a;y=rel?y+e:e;b.move(x,y);sx=x;sy=y;cmd=rel?"l":"L";break C;
		case"L":a=n();e=n();x=rel?x+a:a;y=rel?y+e:e;b.line(x,y);break C;
		case"H":a=n();x=rel?x+a:a;b.line(x,y);break C;
		case"V":a=n();y=rel?y+a:a;b.line(x,y);break C;
		case"Z":b.close();x=sx;y=sy;break C;
		case"C":var a1=n(),b1=n(),a2=n(),b2=n(),a3=n(),b3=n();if(rel){a1+=x;b1+=y;a2+=x;b2+=y;a3+=x;b3+=y}b.cubic(a1,b1,a2,b2,a3,b3);px=a2;py=b2;x=a3;y=b3;break C;
		case"S":a2=n();b2=n();a3=n();b3=n();if(rel){a2+=x;b2+=y;a3+=x;b3+=y}a1=/[CSsc]/.test(last)?2*x-px:x;b1=/[CSsc]/.test(last)?2*y-py:y;b.cubic(a1,b1,a2,b2,a3,b3);px=a2;py=b2;x=a3;y=b3;break C;
		case"Q":a1=n();b1=n();a3=n();b3=n();if(rel){a1+=x;b1+=y;a3+=x;b3+=y}b.quad(a1,b1,a3,b3);px=a1;py=b1;x=a3;y=b3;break C;
		case"T":a3=n();b3=n();if(rel){a3+=x;b3+=y}a1=/[QTqt]/.test(last)?2*x-px:x;b1=/[QTqt]/.test(last)?2*y-py:y;b.quad(a1,b1,a3,b3);px=a1;py=b1;x=a3;y=b3;break C;
		case"A":var rx=Math.abs(n()),ry=Math.abs(n()),rot=n()*Math.PI/180,la=n(),sw=n(),ex=n(),ey=n();if(rel){ex+=x;ey+=y}svgArc(b,x,y,rx,ry,rot,la,sw,ex,ey);x=ex;y=ey;break C;
		default:return;
		}
		last=c;
		if(!more()&&i<toks.length&&typeof toks[i]!=="string")return;
	}
}
function svgArc(b,x0,y0,rx,ry,rot,la,sw,x1,y1){
	if(x0===x1&&y0===y1)return;
	if(rx===0||ry===0){b.line(x1,y1);return}
	var c=Math.cos(rot),s=Math.sin(rot),dx0=(x0-x1)/2,dy0=(y0-y1)/2,xp=c*dx0+s*dy0,yp=-s*dx0+c*dy0;
	var l=xp*xp/(rx*rx)+yp*yp/(ry*ry);
	if(l>1){var r=Math.sqrt(l);rx*=r;ry*=r}
	var q=(rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp)/(rx*rx*yp*yp+ry*ry*xp*xp),k=Math.sqrt(Math.max(0,q))*(la==sw?-1:1);
	var cxp=k*rx*yp/ry,cyp=-k*ry*xp/rx,cx=c*cxp-s*cyp+(x0+x1)/2,cy=s*cxp+c*cyp+(y0+y1)/2;
	var a0=Math.atan2((yp-cyp)/ry,(xp-cxp)/rx),a1=Math.atan2((-yp-cyp)/ry,(-xp-cxp)/rx);
	b.arc(cx,cy,rx,ry,rot,a0,a1,!sw);
}
// The numbers of a path with its points through m.
function through(p,m){
	var o=new Array(p.length),i=0,n=p.length;
	while(i<n){
		var k=p[i],l=k<2?3:k===2?5:k===3?7:1;
		o[i]=k;
		for(var j=i+1;j+1<i+l;j+=2){var x=p[j],y=p[j+1];o[j]=m[0]*x+m[2]*y+m[4];o[j+1]=m[1]*x+m[3]*y+m[5]}
		i+=l;
	}
	return o;
}

// --- Fonts ---
var fontCache=new Map;
function parseFont(v){
	var s=String(v),f=fontCache.get(s);
	if(f!==undefined)return f;
	f=null;
	var m=/^\s*((?:(?:normal|italic|oblique|small-caps|bold|bolder|lighter|[1-9]00|ultra-condensed|extra-condensed|condensed|semi-condensed|semi-expanded|expanded|extra-expanded|ultra-expanded)\s+)*)(\d*\.?\d+)(px|pt|pc|in|cm|mm|q|em|rem|ex|ch|%|vw|vh)(?:\s*\/\s*[^\s]+)?\s+(.+?)\s*$/i.exec(s);
	if(m){
		var weight=400,italic=0,caps=false,bits=m[1].trim().toLowerCase().split(/\s+/);
		for(var i=0;i<bits.length;i++){
			var b=bits[i];
			if(b==="italic"||b==="oblique")italic=1;
			else if(b==="bold")weight=700;
			else if(b==="bolder")weight=700;
			else if(b==="lighter")weight=300;
			else if(/^[1-9]00$/.test(b))weight=+b;
			else if(b==="small-caps")caps=true;
		}
		var n=+m[2],u=m[3].toLowerCase(),px=n;
		if(u==="pt")px=n*4/3;else if(u==="pc")px=n*16;else if(u==="in")px=n*96;else if(u==="cm")px=n*96/2.54;else if(u==="mm")px=n*96/25.4;else if(u==="q")px=n*96/101.6;
		else if(u==="em"||u==="ch"||u==="ex")px=n*10;else if(u==="rem")px=n*16;else if(u==="%")px=n/10;else if(u==="vw")px=n*innerWidth/100;else if(u==="vh")px=n*innerHeight/100;
		var fams=m[4].split(",").map(function(x){return x.trim()}).filter(function(x){return x!==""});
		if(fams.length){
			var name=(italic?"italic ":"")+(caps?"small-caps ":"")+(weight===400?"":weight===700?"bold ":weight+" ")+px+"px "+fams.join(", ");
			f={text:name,size:px,weight:weight,italic:italic,family:fams.map(function(x){return x.replace(/^(['"])(.*)\1$/,"$2")}).join(",")};
		}
	}
	if(fontCache.size>500)fontCache.clear();
	fontCache.set(s,f);
	return f;
}
var FONT0=parseFont("10px sans-serif");

// --- The context ---
function newState(){return{
	fill:"#000000",fillv:[0,0,0,1],stroke:"#000000",strokev:[0,0,0,1],
	ga:1,gco:"source-over",op:0,
	lw:1,cap:"butt",capn:0,join:"miter",joinn:0,miter:10,dash:[],doff:0,
	font:FONT0,align:"start",base:"alphabetic",dir:"inherit",
	sb:0,sc:"rgba(0, 0, 0, 0)",scv:[0,0,0,0],sox:0,soy:0,
	smooth:true,smoothq:"low",filter:"none",letter:"0px",word:"0px",kerning:"auto",stretch:"normal",caps:"normal",rendering:"auto",lang:"inherit",
	m:ID
}}
function copyState(s){var o={};for(var k in s)o[k]=s[k];return o}
var OPS=["source-over","source-in","source-out","source-atop","destination-over","destination-in","destination-out","destination-atop","lighter","copy","xor","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","hue","saturation","color","luminosity"];
function CanvasRenderingContext2D(){throw new TypeError("Illegal constructor")}
tag(CanvasRenderingContext2D,"CanvasRenderingContext2D");
var CX=CanvasRenderingContext2D.prototype;
for(pn in pathMethods)val(CX,pn,pathMethods[pn]);

function newContext(el,face,attrs){
	var c=Object.create(CX);
	hid(c,"__el",el);hid(c,"__face",face);hid(c,"__s",newState());hid(c,"__st",[]);hid(c,"__b",new Builder);hid(c,"__dirty",false);hid(c,"__attrs",attrs);
	c.__b.m=ID;
	CV(0,el,[attrs.alpha===false?1:0]);
	return c;
}
function freshContext(c){c.__s=newState();c.__st=[];c.__b=new Builder;c.__b.m=ID}
function setM(c,m){c.__s.m=m;c.__b.m=m}

function head(c,s,noshadow){
	return noshadow?[s.op,s.ga,0,0,0,0,0,0,0]:[s.op,s.ga,s.scv[0]/255,s.scv[1]/255,s.scv[2]/255,s.scv[3],s.sb,s.sox,s.soy];
}
// The numbers for a style on the end of h.
function addStyle(h,s,st,v){
	if(st&&typeof st==="object"){
		var m=s.m,i;
		if(st.__kind!==undefined){
			h.push(st.__kind,m[0],m[1],m[2],m[3],m[4],m[5]);
			var a=st.__a;
			for(i=0;i<a.length;i++)h.push(a[i]);
			h.push(st.__stops.length);
			for(i=0;i<st.__stops.length;i++){var o=st.__stops[i];h.push(o[0],o[1],o[2],o[3],o[4])}
			return;
		}
		var q=st.__m?mul(m,st.__m):m;
		h.push(4,q[0],q[1],q[2],q[3],q[4],q[5],st.__rx,st.__ry,s.smooth?1:0);
		SRC(st.__src);
		return;
	}
	h.push(0,v[0]/255,v[1]/255,v[2]/255,v[3]);
}
function addStroke(h,s){
	var m=s.m;
	h.push(s.lw,s.capn,s.joinn,s.miter,m[0],m[1],m[2],m[3],m[4],m[5],s.dash.length);
	for(var i=0;i<s.dash.length;i++)h.push(s.dash[i]);
	h.push(s.doff);
}
function addAll(h,p){for(var i=0;i<p.length;i++)h.push(p[i])}
function ruleOf(v){if(v===undefined||v==="nonzero")return 0;if(v==="evenodd")return 1;throw new TypeError("Failed to execute on 'CanvasRenderingContext2D': The provided value '"+v+"' is not a valid enum value of type CanvasFillRule.")}
// The path a call means: its own Path2D through the transform, or the one being made.
function pathOf(c,p){return p?through(p.__b.p,c.__s.m):c.__b.p}

val(CX,"save",function(){this.__st.push(copyState(this.__s));CV(2,this.__el)});
val(CX,"restore",function(){
	if(!this.__st.length)return;
	this.__s=this.__st.pop();
	this.__b.m=this.__s.m;
	CV(3,this.__el);
});
val(CX,"reset",function(){CV(1,this.__el);freshContext(this)});
val(CX,"isContextLost",function(){return false});
val(CX,"getContextAttributes",function(){var a=this.__attrs;return{alpha:a.alpha!==false,colorSpace:a.colorSpace||"srgb",desynchronized:!!a.desynchronized,willReadFrequently:!!a.willReadFrequently}});
val(CX,"translate",function(x,y){x=+x;y=+y;if(fin(x,y))setM(this,mul(this.__s.m,[1,0,0,1,x,y]))});
val(CX,"scale",function(x,y){x=+x;y=+y;if(fin(x,y))setM(this,mul(this.__s.m,[x,0,0,y,0,0]))});
val(CX,"rotate",function(a){a=+a;if(fin(a)){var c=Math.cos(a),s=Math.sin(a);setM(this,mul(this.__s.m,[c,s,-s,c,0,0]))}});
val(CX,"transform",function(a,b,c,d,e,f){a=+a;b=+b;c=+c;d=+d;e=+e;f=+f;if(fin(a,b,c,d,e,f))setM(this,mul(this.__s.m,[a,b,c,d,e,f]))});
val(CX,"setTransform",function(a,b,c,d,e,f){
	if(arguments.length<=1){var m=matrixOf(a);if(m)setM(this,m);return}
	a=+a;b=+b;c=+c;d=+d;e=+e;f=+f;
	if(fin(a,b,c,d,e,f))setM(this,[a,b,c,d,e,f]);
});
val(CX,"resetTransform",function(){setM(this,ID)});
val(CX,"getTransform",function(){var m=this.__s.m;return new DOMMatrix([m[0],m[1],m[2],m[3],m[4],m[5]])});
val(CX,"beginPath",function(){var b=this.__b;b.p=[];b.has=false});

function drawPath(c,p,rule){
	var s=c.__s,h=head(c,s);
	addStyle(h,s,s.fill,s.fillv);
	h.push(rule);
	addAll(h,p);
	CV(4,c.__el,h);
}
val(CX,"fill",function(a,b){
	var p=null,r=a;
	if(a instanceof Path2D){p=a;r=b}
	drawPath(this,pathOf(this,p),ruleOf(r));
});
val(CX,"stroke",function(a){
	var c=this,s=c.__s,h=head(c,s);
	if(a!==undefined&&!(a instanceof Path2D))throw new TypeError("Failed to execute 'stroke' on 'CanvasRenderingContext2D': parameter 1 is not of type 'Path2D'.");
	addStyle(h,s,s.stroke,s.strokev);
	addStroke(h,s);
	addAll(h,pathOf(c,a||null));
	CV(5,c.__el,h);
});
val(CX,"clip",function(a,b){
	var p=null,r=a;
	if(a instanceof Path2D){p=a;r=b}
	var h=[ruleOf(r)];
	addAll(h,pathOf(this,p));
	CV(6,this.__el,h);
});
function rectNums(m,x,y,w,h){
	var X=[x,x+w,x+w,x],Y=[y,y,y+h,y+h],o=[];
	for(var i=0;i<4;i++)o.push(i?1:0,m[0]*X[i]+m[2]*Y[i]+m[4],m[1]*X[i]+m[3]*Y[i]+m[5]);
	o.push(4);
	return o;
}
val(CX,"fillRect",function(x,y,w,h){
	x=+x;y=+y;w=+w;h=+h;
	if(!fin(x,y,w,h))return;
	drawPath(this,rectNums(this.__s.m,x,y,w,h),0);
});
val(CX,"clearRect",function(x,y,w,h){
	x=+x;y=+y;w=+w;h=+h;
	if(!fin(x,y,w,h))return;
	// Nothing but the clip has a say in it: not the alpha, not the operation, no shadow.
	var n=[6,1,0,0,0,0,0,0,0,0,0,0,0,1,0];
	addAll(n,rectNums(this.__s.m,x,y,w,h));
	CV(4,this.__el,n);
});
val(CX,"strokeRect",function(x,y,w,h){
	x=+x;y=+y;w=+w;h=+h;
	if(!fin(x,y,w,h))return;
	var c=this,s=c.__s,o=head(c,s),m=s.m,b=new Builder;
	b.m=m;
	if(w===0&&h===0)return;
	if(w===0||h===0){b.move(x,y);b.line(x+w,y+h)}
	else{b.move(x,y);b.line(x+w,y);b.line(x+w,y+h);b.line(x,y+h);b.close()}
	addStyle(o,s,s.stroke,s.strokev);
	addStroke(o,s);
	addAll(o,b.p);
	CV(5,c.__el,o);
});
val(CX,"isPointInPath",function(a,b,c,d){
	var p=null,x=a,y=b,r=c;
	if(a instanceof Path2D){p=a;x=b;y=c;r=d}
	x=+x;y=+y;
	if(!fin(x,y))return false;
	var h=[x,y,ruleOf(r)];
	addAll(h,pathOf(this,p));
	return CV(10,this.__el,h)!==0;
});
val(CX,"isPointInStroke",function(a,b,c){
	var p=null,x=a,y=b;
	if(a instanceof Path2D){p=a;x=b;y=c}
	x=+x;y=+y;
	if(!fin(x,y))return false;
	var h=[x,y];
	addStroke(h,this.__s);
	addAll(h,pathOf(this,p));
	return CV(11,this.__el,h)!==0;
});
val(CX,"drawFocusIfNeeded",function(){});
val(CX,"scrollPathIntoView",function(){});
val(CX,"createLinearGradient",function(a,b,c,d){
	a=+a;b=+b;c=+c;d=+d;
	if(!fin(a,b,c,d))throw new TypeError("Failed to execute 'createLinearGradient' on 'CanvasRenderingContext2D': The provided double value is non-finite.");
	return newGradient(1,[a,b,c,d]);
});
val(CX,"createRadialGradient",function(a,b,r,c,d,q){
	a=+a;b=+b;r=+r;c=+c;d=+d;q=+q;
	if(!fin(a,b,r,c,d,q))throw new TypeError("Failed to execute 'createRadialGradient' on 'CanvasRenderingContext2D': The provided double value is non-finite.");
	if(r<0||q<0)throw dx("The "+(r<0?"r0":"r1")+" provided is less than 0.","IndexSizeError");
	return newGradient(2,[a,b,r,c,d,q]);
});
val(CX,"createConicGradient",function(a,x,y){
	a=+a;x=+x;y=+y;
	if(!fin(a,x,y))throw new TypeError("Failed to execute 'createConicGradient' on 'CanvasRenderingContext2D': The provided double value is non-finite.");
	return newGradient(3,[a,x,y]);
});

// --- Pictures ---
// A source as a node and its size. null: nothing to draw yet.
function sourceOf(c,o,what){
	if(o&&o.__isBitmap){
		if(!o.__c)throw dx("Failed to execute '"+what+"' on 'CanvasRenderingContext2D': The image source is detached","InvalidStateError");
		return{node:o.__c,w:o.width,h:o.height,clean:o.__clean};
	}
	if(o&&o.__isOffscreen){o=o.__c}
	if(o instanceof HTMLCanvasElement){
		var w=o.width,h=o.height;
		if(w===0||h===0)throw dx("Failed to execute '"+what+"' on 'CanvasRenderingContext2D': The image argument is a canvas element with a width or height of 0.","InvalidStateError");
		CV(0,o,[0]);
		return{node:o,w:w,h:h,clean:!(o.__ctx&&o.__ctx.__dirty)};
	}
	if(o instanceof HTMLImageElement){
		if(!o.complete)return null;
		var nw=o.naturalWidth,nh=o.naturalHeight;
		if(nw===0||nh===0){
			if(o.getAttribute("src")||o.getAttribute("srcset"))throw dx("Failed to execute '"+what+"' on 'CanvasRenderingContext2D': The HTMLImageElement provided is in the 'broken' state.","InvalidStateError");
			return null;
		}
		return{node:o,w:nw,h:nh,clean:IMG(o,21)===0};
	}
	if(typeof HTMLVideoElement==="function"&&o instanceof HTMLVideoElement)return null;
	throw new TypeError("Failed to execute '"+what+"' on 'CanvasRenderingContext2D': The provided value is not of type '(CSSImageValue or HTMLCanvasElement or HTMLImageElement or HTMLVideoElement or ImageBitmap or OffscreenCanvas or SVGImageElement or VideoFrame)'.");
}
val(CX,"drawImage",function(o,a,b,c,d,e,f,g,i){
	var n=arguments.length;
	if(n!==3&&n!==5&&n!==9)throw new TypeError("Failed to execute 'drawImage' on 'CanvasRenderingContext2D': Overload resolution failed.");
	var src=sourceOf(this,o,"drawImage");
	if(!src)return;
	var sx=0,sy=0,sw=src.w,sh=src.h,dx0,dy0,dw,dh;
	if(n===3){dx0=+a;dy0=+b;dw=src.w;dh=src.h}
	else if(n===5){dx0=+a;dy0=+b;dw=+c;dh=+d}
	else{sx=+a;sy=+b;sw=+c;sh=+d;dx0=+e;dy0=+f;dw=+g;dh=+i}
	if(!fin(sx,sy,sw,sh,dx0,dy0,dw,dh))return;
	if(sw===0||sh===0||dw===0||dh===0)return;
	if(!src.clean)this.__dirty=true;
	if(sw<0){sx+=sw;sw=-sw}
	if(sh<0){sy+=sh;sh=-sh}
	if(dw<0){dx0+=dw;dw=-dw}
	if(dh<0){dy0+=dh;dh=-dh}
	// Only what the source has: what is cut from it is cut from where it goes.
	var kx=dw/sw,ky=dh/sh;
	if(sx<0){dx0-=sx*kx;dw+=sx*kx;sw+=sx;sx=0}
	if(sy<0){dy0-=sy*ky;dh+=sy*ky;sh+=sy;sy=0}
	if(sx+sw>src.w){dw-=(sx+sw-src.w)*kx;sw=src.w-sx}
	if(sy+sh>src.h){dh-=(sy+sh-src.h)*ky;sh=src.h-sy}
	if(sw<=0||sh<=0||dw<=0||dh<=0)return;
	// Onto itself: from what it was before this.
	var from=src.node;
	if(from===this.__el)from=snapshot(src);
	var s=this.__s,m=s.m,h=head(this,s);
	h.push(5,m[0],m[1],m[2],m[3],m[4],m[5],s.smooth?1:0,sx,sy,sw,sh,dx0,dy0,dw,dh,0);
	addAll(h,rectNums(m,dx0,dy0,dw,dh));
	SRC(from);
	CV(4,this.__el,h);
});
function snapshot(src){
	var cv=document.createElement("canvas");
	cv.width=src.w;cv.height=src.h;
	var x=cv.getContext("2d");
	x.drawImage(src.node.__isBitmap?src.node.__c:src.node,0,0);
	return cv;
}
val(CX,"createPattern",function(o,rep){
	var src=sourceOf(this,o,"createPattern");
	if(!src)return null;
	var r=rep===undefined||rep===null||rep===""?"repeat":String(rep);
	if(r!=="repeat"&&r!=="repeat-x"&&r!=="repeat-y"&&r!=="no-repeat")throw dx("Failed to execute 'createPattern' on 'CanvasRenderingContext2D': The provided type ('"+rep+"') is not one of 'repeat', 'no-repeat', 'repeat-x', or 'repeat-y'.","SyntaxError");
	var p=Object.create(CanvasPattern.prototype);
	hid(p,"__src",snapshot(src));hid(p,"__m",null);
	hid(p,"__rx",r==="repeat"||r==="repeat-x"?1:0);hid(p,"__ry",r==="repeat"||r==="repeat-y"?1:0);hid(p,"__clean",src.clean);
	return p;
});

// --- Bytes ---
function ImageData(a,b,c,d){
	var data,w,h,opts;
	if(arguments.length<2)throw new TypeError("Failed to construct 'ImageData': 2 arguments required, but only "+arguments.length+" present.");
	if(a instanceof Uint8ClampedArray){
		data=a;
		if(data.length===0||data.length%4!==0)throw dx("Failed to construct 'ImageData': The input data length is not a multiple of 4.","InvalidStateError");
		w=b>>>0;
		if(w===0)throw dx("Failed to construct 'ImageData': The source width is zero or not a number.","IndexSizeError");
		var rows=data.length/4/w;
		if(rows%1!==0)throw dx("Failed to construct 'ImageData': The input data length is not a multiple of (4 * width).","IndexSizeError");
		h=c===undefined?rows:c>>>0;
		if(c!==undefined&&h!==rows)throw dx("Failed to construct 'ImageData': The input data length is not equal to (4 * width * height).","IndexSizeError");
		opts=d;
	}else{
		w=a>>>0;h=b>>>0;opts=c;
		if(w===0)throw dx("Failed to construct 'ImageData': The source width is zero or not a number.","IndexSizeError");
		if(h===0)throw dx("Failed to construct 'ImageData': The source height is zero or not a number.","IndexSizeError");
		data=new Uint8ClampedArray(w*h*4);
	}
	hid(this,"__w",w);hid(this,"__h",h);hid(this,"__d",data);hid(this,"__cs",opts&&opts.colorSpace||"srgb");
}
tag(ImageData,"ImageData");
acc(ImageData.prototype,"width",function(){return this.__w});
acc(ImageData.prototype,"height",function(){return this.__h});
acc(ImageData.prototype,"data",function(){return this.__d});
acc(ImageData.prototype,"colorSpace",function(){return this.__cs});
val(CX,"createImageData",function(a,b,c){
	if(a instanceof ImageData)return new ImageData(a.width,a.height);
	if(arguments.length<2)throw new TypeError("Failed to execute 'createImageData' on 'CanvasRenderingContext2D': The provided value is not of type 'ImageData'.");
	var w=Math.abs(Math.trunc(+a)),h=Math.abs(Math.trunc(+b));
	if(!w||!h)throw dx("Failed to execute 'createImageData' on 'CanvasRenderingContext2D': The source "+(w?"height":"width")+" is 0.","IndexSizeError");
	return new ImageData(w,h,c);
});
val(CX,"getImageData",function(x,y,w,h,o){
	if(arguments.length<4)throw new TypeError("Failed to execute 'getImageData' on 'CanvasRenderingContext2D': 4 arguments required, but only "+arguments.length+" present.");
	x=+x;y=+y;w=+w;h=+h;
	if(!fin(x,y,w,h))throw new TypeError("Failed to execute 'getImageData' on 'CanvasRenderingContext2D': The provided double value is non-finite.");
	x=Math.trunc(x);y=Math.trunc(y);w=Math.trunc(w);h=Math.trunc(h);
	if(w===0)throw dx("Failed to execute 'getImageData' on 'CanvasRenderingContext2D': The source width is 0.","IndexSizeError");
	if(h===0)throw dx("Failed to execute 'getImageData' on 'CanvasRenderingContext2D': The source height is 0.","IndexSizeError");
	if(this.__dirty)throw dx("Failed to execute 'getImageData' on 'CanvasRenderingContext2D': The canvas has been tainted by cross-origin data.","SecurityError");
	if(w<0){x+=w;w=-w}
	if(h<0){y+=h;h=-h}
	var d=new ImageData(w,h,o);
	CV(12,this.__el,[x,y,w,h],d.data);
	return d;
});
val(CX,"putImageData",function(d,x,y,rx,ry,rw,rh){
	if(!(d instanceof ImageData))throw new TypeError("Failed to execute 'putImageData' on 'CanvasRenderingContext2D': parameter 1 is not of type 'ImageData'.");
	x=+x;y=+y;
	if(!fin(x,y))return;
	var a=0,b=0,c=d.width,e=d.height;
	if(arguments.length>3){
		a=+rx;b=+ry;c=+rw;e=+rh;
		if(!fin(a,b,c,e))return;
		if(c<0){a+=c;c=-c}
		if(e<0){b+=e;e=-e}
	}
	CV(13,this.__el,[d.width,d.height,Math.trunc(x),Math.trunc(y),Math.trunc(a),Math.trunc(b),Math.trunc(c),Math.trunc(e)],d.data);
});

// --- Text ---
function TextMetrics(){throw new TypeError("Illegal constructor")}
tag(TextMetrics,"TextMetrics");
["width","actualBoundingBoxLeft","actualBoundingBoxRight","fontBoundingBoxAscent","fontBoundingBoxDescent","actualBoundingBoxAscent","actualBoundingBoxDescent","emHeightAscent","emHeightDescent","hangingBaseline","alphabeticBaseline","ideographicBaseline"].forEach(function(k){
	acc(TextMetrics.prototype,k,function(){return this["__"+k]});
});
function clean(t){return String(t).replace(/[\t\n\f\r\v]/g," ")}
function alignOf(s){
	var rtl=s.dir==="rtl",a=s.align;
	if(a==="center")return 1;
	if(a==="right"||(a==="end"&&!rtl)||(a==="start"&&rtl))return 2;
	return 0;
}
var BASE={alphabetic:0,top:1,hanging:2,middle:3,ideographic:4,bottom:5};
function drawText(c,t,x,y,mw,stroked){
	x=+x;y=+y;
	if(!fin(x,y))return;
	var limit=-1;
	if(mw!==undefined){mw=+mw;if(!isFinite(mw)||mw<=0)return;limit=mw}
	var s=c.__s,h=head(c,s),f=s.font;
	if(stroked)addStyle(h,s,s.stroke,s.strokev);else addStyle(h,s,s.fill,s.fillv);
	h.push(stroked?1:0);
	addStroke(h,s);
	h.push(x,y,limit,alignOf(s),BASE[s.base],f.size,f.weight,f.italic);
	CV(8,c.__el,h,f.family+"\n"+clean(t));
}
val(CX,"fillText",function(t,x,y,m){
	if(arguments.length<3)throw new TypeError("Failed to execute 'fillText' on 'CanvasRenderingContext2D': 3 arguments required, but only "+arguments.length+" present.");
	drawText(this,t,x,y,m,false);
});
val(CX,"strokeText",function(t,x,y,m){
	if(arguments.length<3)throw new TypeError("Failed to execute 'strokeText' on 'CanvasRenderingContext2D': 3 arguments required, but only "+arguments.length+" present.");
	drawText(this,t,x,y,m,true);
});
val(CX,"measureText",function(t){
	if(arguments.length<1)throw new TypeError("Failed to execute 'measureText' on 'CanvasRenderingContext2D': 1 argument required, but only 0 present.");
	var s=this.__s,f=s.font,r=CV(9,this.__el,[f.size,f.weight,f.italic],f.family+"\n"+clean(t));
	var o=Object.create(TextMetrics.prototype),a=alignOf(s),w=r[0],shift=a===1?w/2:a===2?w:0;
	var up=r[5],down=r[6],bl=s.base,by=bl==="top"?up:bl==="hanging"?up*.8:bl==="middle"?(up-down)/2:bl==="ideographic"||bl==="bottom"?-down:0;
	var set=function(k,v){hid(o,"__"+k,v)};
	set("width",w);
	set("actualBoundingBoxLeft",r[1]+shift);set("actualBoundingBoxRight",r[2]-shift);
	set("actualBoundingBoxAscent",r[3]-by);set("actualBoundingBoxDescent",r[4]+by);
	set("fontBoundingBoxAscent",up-by);set("fontBoundingBoxDescent",down+by);
	set("emHeightAscent",f.size*up/(up+down)-by);set("emHeightDescent",f.size*down/(up+down)+by);
	set("hangingBaseline",up*.8-by);set("alphabeticBaseline",-by);set("ideographicBaseline",-down-by);
	return o;
});

// --- What it is set to ---
function style(key,vkey,name){
	acc(CX,name,function(){return this.__s[key]},function(v){
		if(v&&typeof v==="object"&&(v instanceof CanvasGradient||v instanceof CanvasPattern)){
			this.__s[key]=v;
			if(v.__clean===false)this.__dirty=true;
			return;
		}
		var c=colour(v);
		if(!c)return;
		this.__s[key]=serial(c);
		this.__s[vkey]=c;
	});
}
style("fill","fillv","fillStyle");
style("stroke","strokev","strokeStyle");
function plain(name,key,good){
	acc(CX,name,function(){return this.__s[key]},function(v){v=String(v);if(!good||good.test(v))this.__s[key]=v});
}
function number(name,key,ok){
	acc(CX,name,function(){return this.__s[key]},function(v){v=+v;if(isFinite(v)&&(!ok||ok(v)))this.__s[key]=v});
}
number("globalAlpha","ga",function(v){return v>=0&&v<=1});
number("lineWidth","lw",function(v){return v>0});
number("miterLimit","miter",function(v){return v>0});
number("lineDashOffset","doff");
number("shadowBlur","sb",function(v){return v>=0});
number("shadowOffsetX","sox");
number("shadowOffsetY","soy");
acc(CX,"globalCompositeOperation",function(){return this.__s.gco},function(v){var i=OPS.indexOf(String(v));if(i>=0){this.__s.gco=OPS[i];this.__s.op=i}});
acc(CX,"lineCap",function(){return this.__s.cap},function(v){var i=["butt","round","square"].indexOf(v);if(i>=0){this.__s.cap=v;this.__s.capn=i}});
acc(CX,"lineJoin",function(){return this.__s.join},function(v){var i=["miter","round","bevel"].indexOf(v);if(i>=0){this.__s.join=v;this.__s.joinn=i}});
acc(CX,"font",function(){return this.__s.font.text},function(v){var f=parseFont(v);if(f)this.__s.font=f});
plain("textAlign","align",/^(start|end|left|right|center)$/);
plain("textBaseline","base",/^(top|hanging|middle|alphabetic|ideographic|bottom)$/);
plain("direction","dir",/^(ltr|rtl|inherit)$/);
plain("filter","filter");
plain("letterSpacing","letter",/^-?\d*\.?\d+[a-z]+$/);
plain("wordSpacing","word",/^-?\d*\.?\d+[a-z]+$/);
plain("fontKerning","kerning",/^(auto|normal|none)$/);
plain("fontStretch","stretch",/^(ultra-condensed|extra-condensed|condensed|semi-condensed|normal|semi-expanded|expanded|extra-expanded|ultra-expanded)$/);
plain("fontVariantCaps","caps",/^(normal|small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps)$/);
plain("textRendering","rendering",/^(auto|optimizeSpeed|optimizeLegibility|geometricPrecision)$/);
plain("lang","lang");
acc(CX,"imageSmoothingEnabled",function(){return this.__s.smooth},function(v){this.__s.smooth=!!v});
acc(CX,"imageSmoothingQuality",function(){return this.__s.smoothq},function(v){if(v==="low"||v==="medium"||v==="high")this.__s.smoothq=v});
acc(CX,"shadowColor",function(){return this.__s.sc},function(v){var c=colour(v);if(c){this.__s.sc=serial(c);this.__s.scv=c}});
acc(CX,"canvas",function(){return this.__face});
val(CX,"setLineDash",function(a){
	if(a===undefined||a===null||typeof a!=="object")throw new TypeError("Failed to execute 'setLineDash' on 'CanvasRenderingContext2D': The provided value cannot be converted to a sequence.");
	var d=Array.from(a,Number);
	for(var i=0;i<d.length;i++)if(!isFinite(d[i])||d[i]<0)return;
	if(d.length%2===1)d=d.concat(d);
	this.__s.dash=d;
});
val(CX,"getLineDash",function(){return this.__s.dash.slice()});

// --- The element ---
var CP=HTMLCanvasElement.prototype;
function dim(el,name,dflt){
	var v=el.getAttribute(name);
	if(v===null)return dflt;
	var m=/^[\s]*\+?(\d+)/.exec(v);
	if(!m)return dflt;
	var n=+m[1];
	return n>2147483647?dflt:n;
}
function resized(el){var c=el.__ctx;if(c){CV(1,el);freshContext(c);c.__dirty=false}}
acc(CP,"width",function(){return dim(this,"width",300)},function(v){v=v>>>0;this.setAttribute("width",String(v>2147483647?300:v));resized(this)});
acc(CP,"height",function(){return dim(this,"height",150)},function(v){v=v>>>0;this.setAttribute("height",String(v>2147483647?150:v));resized(this)});
val(CP,"getContext",function(t,o){
	if(arguments.length<1)throw new TypeError("Failed to execute 'getContext' on 'HTMLCanvasElement': 1 argument required, but only 0 present.");
	t=String(t);
	if(t!=="2d")return null;
	if(this.__ctx)return this.__ctx;
	var c=newContext(this,this,o&&typeof o==="object"?o:{});
	hid(this,"__ctx",c);
	return c;
});
function urlOf(el,type,q){
	if(el.__ctx&&el.__ctx.__dirty)throw dx("Failed to execute 'toDataURL' on 'HTMLCanvasElement': Tainted canvases may not be exported.","SecurityError");
	if(el.width===0||el.height===0)return"data:,";
	var t=String(type===undefined?"image/png":type).toLowerCase(),f=t==="image/jpeg"||t==="image/jpg"?1:t==="image/webp"?2:0;
	if(!el.__ctx)CV(0,el,[0]);
	var r=CV(14,el,[f,typeof q==="number"&&q>=0&&q<=1?q:.92]);
	return typeof r==="string"?r:"data:,";
}
function blobOf(u){
	var i=u.indexOf(",");
	if(i<0||u==="data:,")return null;
	var bin=atob(u.slice(i+1)),a=new Uint8Array(bin.length);
	for(var k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);
	return new Blob([a],{type:u.slice(5,u.indexOf(";"))});
}
val(CP,"toDataURL",function(t,q){return urlOf(this,t,q)});
val(CP,"toBlob",function(cb,t,q){
	if(typeof cb!=="function")throw new TypeError("Failed to execute 'toBlob' on 'HTMLCanvasElement': parameter 1 is not of type 'BlobCallback'.");
	var u=urlOf(this,t,q);
	setTimeout(function(){cb(blobOf(u))},0);
});

// --- Without an element ---
function OffscreenCanvas(w,h){
	if(arguments.length<2)throw new TypeError("Failed to construct 'OffscreenCanvas': 2 arguments required, but only "+arguments.length+" present.");
	var c=document.createElement("canvas");
	c.width=w;c.height=h;
	hid(this,"__c",c);hid(this,"__isOffscreen",true);
}
tag(OffscreenCanvas,"OffscreenCanvas");
var OP=OffscreenCanvas.prototype;
acc(OP,"width",function(){return this.__c.width},function(v){this.__c.width=v});
acc(OP,"height",function(){return this.__c.height},function(v){this.__c.height=v});
val(OP,"getContext",function(t,o){
	if(String(t)!=="2d")return null;
	var el=this.__c;
	if(el.__ctx)return el.__ctx;
	var c=newContext(el,this,o&&typeof o==="object"?o:{});
	hid(el,"__ctx",c);
	return c;
});
val(OP,"convertToBlob",function(o){
	var el=this.__c;
	return new Promise(function(ok,no){
		try{
			if(el.width===0||el.height===0)throw dx("The canvas has no pixels.","IndexSizeError");
			ok(blobOf(urlOf(el,o&&o.type,o&&o.quality)));
		}catch(e){no(e)}
	});
});
function ImageBitmap(){throw new TypeError("Illegal constructor")}
tag(ImageBitmap,"ImageBitmap");
var BP=ImageBitmap.prototype;
acc(BP,"width",function(){return this.__c?this.__w:0});
acc(BP,"height",function(){return this.__c?this.__h:0});
val(BP,"close",function(){this.__c=null});
function bitmapFrom(cv,clean){
	var b=Object.create(BP);
	hid(b,"__c",cv);hid(b,"__w",cv.width);hid(b,"__h",cv.height);hid(b,"__isBitmap",true);hid(b,"__clean",clean);
	return b;
}
val(OP,"transferToImageBitmap",function(){
	var el=this.__c,cv=document.createElement("canvas");
	cv.width=el.width;cv.height=el.height;
	if(el.__ctx)cv.getContext("2d").drawImage(el,0,0);
	var b=bitmapFrom(cv,!(el.__ctx&&el.__ctx.__dirty));
	if(el.__ctx){CV(1,el);freshContext(el.__ctx)}
	return b;
});
function imageOf(blob){
	return new Promise(function(ok,no){
		var r=new FileReader;
		r.onerror=function(){no(dx("The source image could not be decoded.","InvalidStateError"))};
		r.onload=function(){
			var im=new Image;
			im.onload=function(){ok(im)};
			im.onerror=function(){no(dx("The source image could not be decoded.","InvalidStateError"))};
			im.src=r.result;
		};
		r.readAsDataURL(blob);
	});
}
G.createImageBitmap=function createImageBitmap(o,a,b,c,d,e){
	return new Promise(function(ok,no){
		var opts=a,sx,sy,sw,sh,cut=typeof a==="number";
		if(cut){sx=a;sy=b;sw=c;sh=d;opts=e;if(!sw||!sh)throw new RangeError("The crop rect "+(sw?"height":"width")+" is 0.")}
		var make=function(s,w,h,draw,clean){
			var X=cut?sx:0,Y=cut?sy:0,W=cut?sw:w,H=cut?sh:h;
			var cv=document.createElement("canvas"),rw=opts&&opts.resizeWidth,rh=opts&&opts.resizeHeight;
			cv.width=rw||(rh?Math.round(W*rh/H):W);cv.height=rh||(rw?Math.round(H*rw/W):H);
			var x=cv.getContext("2d");
			if(opts&&opts.imageOrientation==="flipY"){x.translate(0,cv.height);x.scale(1,-1)}
			draw(x,X,Y,W,H,cv.width,cv.height);
			ok(bitmapFrom(cv,clean));
		};
		var pic=function(im){
			var s=sourceOf(null,im,"createImageBitmap");
			if(!s)throw dx("The source image could not be decoded.","InvalidStateError");
			make(im,s.w,s.h,function(x,X,Y,W,H,tw,th){x.drawImage(s.node,X,Y,W,H,0,0,tw,th)},s.clean);
		};
		if(o instanceof Blob){imageOf(o).then(function(im){try{pic(im)}catch(err){no(err)}},no);return}
		if(o instanceof ImageData){
			var t=document.createElement("canvas");
			t.width=o.width;t.height=o.height;
			t.getContext("2d").putImageData(o,0,0);
			pic(t);
			return;
		}
		pic(o);
	});
};

G.CanvasRenderingContext2D=CanvasRenderingContext2D;G.CanvasGradient=CanvasGradient;G.CanvasPattern=CanvasPattern;
G.Path2D=Path2D;G.ImageData=ImageData;G.TextMetrics=TextMetrics;G.OffscreenCanvas=OffscreenCanvas;G.ImageBitmap=ImageBitmap;
["CanvasRenderingContext2D","CanvasGradient","CanvasPattern","Path2D","ImageData","TextMetrics","OffscreenCanvas","ImageBitmap","createImageBitmap"].forEach(function(k){Object.defineProperty(G,k,{enumerable:false})});
}catch(e){if(typeof __reportUncaught==="function")__reportUncaught(e)}})();
