// oldfilm.js <dir> <page> <out> <script.js> [w h scale] : an old version of the game, one exact frame at a time
const http=require("http"),fs=require("fs"),path=require("path"),{chromium}=require("playwright");
const [dir,page0,out,script,w=480,h=854,sc=2.25]=process.argv.slice(2);
const M={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".mp3":"audio/mpeg",".glb":"model/gltf-binary",".json":"application/json",".woff2":"font/woff2"};
(async()=>{
 const S=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split("?")[0]));if(f.endsWith("/"))f+="index.html";fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}if(/game\.js$/.test(f)){d=d.toString();const i=d.lastIndexOf("})();");if(i>0)d=d.slice(0,i)+"\nwindow.__e=function(c){return eval(c);};\n"+d.slice(i);}r.writeHead(200,{"Content-Type":M[path.extname(f)]||"application/octet-stream"});r.end(d);});}).listen(0,"127.0.0.1");
 await new Promise(r=>S.once("listening",r));
 const b=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--autoplay-policy=no-user-gesture-required"]}),c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+sc,hasTouch:true}),p=await c.newPage();
 p.on("pageerror",e=>console.log("err",String(e).slice(0,200)));
 await p.addInitScript(()=>{let now=1000,raf=[],id=1,tm=[];const D0=Date.now();window.requestAnimationFrame=f=>{raf.push([id,f]);return id++;};window.cancelAnimationFrame=i=>{raf=raf.filter(x=>x[0]!==i);};performance.now=()=>now;Date.now=()=>1780000000000+now;
  const st=window.setTimeout.bind(window);window.__st=st;let a=5;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  window.__seed=n=>{a=n;};window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const q=raf;raf=[];for(const [,f] of q)try{f(now);}catch(e){console.error(e);}}return now;};});
 await p.route(/fonts\.|googleads|workers\.dev/,r=>r.abort());
 await p.goto(`http://127.0.0.1:${S.address().port}/${page0}`);await p.waitForTimeout(600);
 fs.mkdirSync(out,{recursive:true});let k=0;const T={p,e:c=>p.evaluate(c=>window.__e(c),c),js:c=>p.evaluate(c),step:n=>p.evaluate(n=>window.__step(n),n),async rec(n,each,every=1){for(let i=0;i<n;i++){if(each)await each(i);await T.step(2);if(i%every===0)await p.screenshot({type:"jpeg",quality:95,path:path.join(out,String(k++).padStart(5,"0")+".jpg")});}},key:async(k,d)=>p.keyboard[d?"down":"up"](k),k:()=>k};
 await require(path.resolve(script))(T);console.log(out,k,"frames");await b.close();S.close();process.exit(0);
})().catch(e=>{console.log("FAILED",String(e).slice(0,400));process.exit(1);});
