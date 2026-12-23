// Title: which models are fetched before the title, their size on the wire, and which of them stand in the title's picture
const X=require("./textures.js"),fs=require("fs"),z=require("zlib"),path=require("path");(async()=>{const s=await X.open({enable:"all",quality:"medium",viewport:{width:480,height:222},scale:1});
await s.frames(60);const r=await s.L(`Promise.all([import("./js/models.js"),import("./js/core/kept.js")]).then(([m])=>{const files=m.modelFiles(),geoOf=new Map();for(const k in files){const t=m.models[k];if(t&&t.traverse)t.traverse(o=>{if(o.geometry)geoOf.set(o.geometry.uuid,k)});}
const seen=new Set();const C=__lulu3d.ctx;for(const sc of [C.scene,C.view&&C.view.scene])if(sc)sc.traverseVisible(o=>{if(o.geometry&&geoOf.has(o.geometry.uuid))seen.add(geoOf.get(o.geometry.uuid))});
return {files,loaded:Object.keys(files).filter(k=>m.models[k]),seen:[...seen]}})`);
const kb=u=>{const f=path.join(path.join(__dirname, "..", "..", "3d"),u.split("?")[0]);return fs.existsSync(f)?z.gzipSync(fs.readFileSync(f)).length/1024:0};const L=r.loaded.map(k=>[k,kb(r.files[k]),r.seen.includes(k)]);const sum=a=>Math.round(a.reduce((n,x)=>n+x[1],0));
console.log("loaded at the title",L.length,sum(L)+" KB; in the title's scene",L.filter(x=>x[2]).length,sum(L.filter(x=>x[2]))+" KB; not",L.filter(x=>!x[2]).length,sum(L.filter(x=>!x[2]))+" KB");
console.log("NOT in it, by size:",L.filter(x=>!x[2]).sort((a,b)=>b[1]-a[1]).slice(0,45).map(x=>x[0]+" "+Math.round(x[1])).join(", "));await s.close();})().catch(e=>{console.error(e);process.exit(1)});
