const http2=require('http2'),fs=require('fs'),zlib=require('zlib');
const s=http2.createSecureServer({key:fs.readFileSync(process.argv[2]+'/k.pem'),cert:fs.readFileSync(process.argv[2]+'/c.pem'),allowHTTP1:true,settings:{maxConcurrentStreams:50,headerTableSize:4096,maxFrameSize:16384}});
const big=Buffer.alloc(30*1024*1024,'abcdefghij');
s.on('request',(q,r)=>{
 const u=new URL(q.url,'https://x');const p=u.pathname;
 console.error(q.httpVersion,q.method,q.url,q.headers.cookie||'');
 r.setHeader('access-control-allow-origin','*');
 if(p=='/'){r.setHeader('content-type','text/html');r.setHeader('set-cookie',['a=1; Path=/','b=2; Path=/']);r.setHeader('x-many','v'.repeat(30000));
  return r.end(`<!doctype html><title>h2</title><body><pre id=o></pre><script>
const o=document.getElementById('o');const L=[];function P(...a){L.push(a.join(' '));o.textContent=L.join('\\n');console.log(a.join(' '))}
(async()=>{
 let t=await (await fetch('/text')).text();P('text',t);
 let z=await (await fetch('/gz')).text();P('gz',z.length,z.slice(0,5));
 let r=await fetch('/redir');P('redir',r.url,r.status,await r.text());
 let b=await (await fetch('/big')).arrayBuffer();P('big',b.byteLength);
 let e=await (await fetch('/echo',{method:'POST',body:'x'.repeat(200000)})).text();P('post',e);
 let par=await Promise.all(Array.from({length:40},(_, i)=>fetch('/n?i='+i).then(r=>r.text())));P('par',par.join(','));
 let n=await fetch('/404');P('404',n.status);
 let cook=await (await fetch('/ck')).text();P('cookie',cook);
 let rd=(await fetch('/slow')).body.getReader();let c=0,m=0;for(;;){let x=await rd.read();if(x.done)break;c+=x.value.length;m++}P('slow',c,m>1);
 try{await fetch('/rst');P('rst no')}catch(e){P('rst',e.name)}
 let hh=await fetch('/text',{method:'HEAD'});P('head',hh.status,(await hh.text()).length);
 P('END');
})().catch(e=>P('ERR',e));setInterval(()=>{},1000);
<\/script>`)}
 if(p=='/text'){r.setHeader('content-type','text/plain;charset=utf-8');return r.end(q.method=='HEAD'?'':'olá h2')}
 if(p=='/gz'){r.setHeader('content-encoding','gzip');return r.end(zlib.gzipSync('hello'+Array.from({length:5000},(_, i)=>(i*i*7919%10007).toString(36)).join('')))}
 if(p=='/redir'){r.statusCode=302;r.setHeader('location','/text');return r.end()}
 if(p=='/big'){return r.end(big)}
 if(p=='/echo'){let n=0;q.on('data',d=>n+=d.length);q.on('end',()=>r.end(q.headers['content-type']+' '+n));return}
 if(p=='/n'){return setTimeout(()=>r.end(u.searchParams.get('i')),Math.random()*50)}
 if(p=='/ck'){return r.end(q.headers.cookie||'none')}
 if(p=='/slow'){r.write('a');return setTimeout(()=>{r.write('bb');setTimeout(()=>r.end('ccc'),200)},200)}
 if(p=='/rst'){return q.stream.close(http2.constants.NGHTTP2_INTERNAL_ERROR)}
 r.statusCode=404;r.end('no');
});
s.listen(8443,()=>console.error('up'));
