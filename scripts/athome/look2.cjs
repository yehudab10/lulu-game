// node look.cjs <WxH> <quality> <1|2> <steps.js> [query]   steps.js: module.exports = async (p, shot, g) => {}
const http=require("http"),fs=require("fs"),path=require("path");const { chromium }=require("/opt/node-tools/node_modules/playwright");
const ROOT=process.env.ROOT,OUT="/tmp/claude-0/s/809401167616/scratchpad/home";const [size,q,n,steps,query=""]=process.argv.slice(2),[w,h]=size.split("x").map(Number);
const T={".js":"text/javascript",".html":"text/html",".css":"text/css",".json":"application/json",".glb":"model/gltf-binary",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".bin":"application/octet-stream",".mp3":"audio/mpeg",".wasm":"application/wasm"};
const srv=http.createServer((r,s)=>{const f=path.join(ROOT,decodeURIComponent(r.url.split("?")[0]));fs.stat(f,(e,st)=>{if(e||st.isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream","cache-control":"no-store"});fs.createReadStream(f).pipe(s);});});
(async()=>{await new Promise(r=>srv.listen(0,r));const port=srv.address().port,t0=Date.now();const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true});
p.on("console",m=>{if(m.type()==="error"||!/GL Driver/.test(m.text())&&/athome|warn/i.test(m.type()+m.text()))console.log("["+m.type()+"]",m.text().slice(0,600));});p.on("pageerror",e=>console.log("[pageerror]",e.stack.slice(0,900)));
await p.addInitScript(q=>{localStorage.setItem("lulu3dSave",JSON.stringify({settings:{quality:q}}));localStorage.setItem("luluSaveV2",JSON.stringify({totalCoins:100}));},q);
await p.goto(`http://localhost:${port}${process.env.URL_}`);
const g=c=>p.evaluate(c=>{const L3=window.__lulu3d,ctx=L3.ctx,N=window.__mod&&window.__mod.now&&window.__mod.now();return eval(c);},c);
await p.waitForFunction(s=>window.__lulu3d&&window.__lulu3d.state===s,process.env.STATE,{timeout:200000});if(process.env.MOD)await p.evaluate(async m=>{window.__mod=await import(m);},process.env.MOD);console.log("open after",((Date.now()-t0)/1000).toFixed(0),"s tier",await g("ctx.gfx.tier"));
const shot=async name=>{await p.screenshot({path:`${OUT}/${name}.png`});};const frames=async n=>{const f=await g("L3.frames");await p.waitForFunction(x=>window.__lulu3d.frames>=x,f+n,{timeout:120000,polling:50});};
try{await require(path.resolve(steps))(p,shot,g,frames,{w,h,q});}catch(e){console.log("STEP ERROR",e.message);await shot("err");}
console.log("done",((Date.now()-t0)/1000).toFixed(0),"s");await b.close();srv.close();})();
