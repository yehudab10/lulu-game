const P=await import("/3d/js/features/fivemin/people.js"), LU=await import("/3d/js/features/fivemin/lulu.js"); await P.ready("lulu"); await LU.coatReady(); const T=L.THREE, day=L.stage("day");
const run=(p,s,o={})=>{for(let i=0;i<s*60;i++)p.update(1/60,o);}; const dressed=async l=>{for(let i=0;i<300&&l.dressed!==l.outfit;i++)await new Promise(r=>setTimeout(r,20));};
const l=P.lulu(); l.wear({coat:true}); await dressed(l); day.add(l.obj); const slab=new T.Mesh(new T.BoxGeometry(4,.135,2),new T.MeshStandardMaterial({color:"#a9a6a0"})); slab.position.set(0,.0475,-1.05); day.add(slab);
const V=[[[0,.95,3.0],[0,.5,.05]],[[1.7,.95,2.3],[0,.45,.05]],[[2.9,.7,.1],[0,.42,0]],[[1.7,1.3,-2.4],[0,.42,0]]], W=[[[0,1.0,1.7],[0,.42,.1]],[[1.0,.6,1.4],[0,.33,.1]],[[-1.3,.45,.5],[0,.28,.05]],[[.9,1.4,1.0],[0,.3,.1]]]; const rows=[],log={}; let r=[];
l.pose("kerb",0); run(l,2); for(const [p,t] of V) r.push(L.shot(day,{p,t,fov:28},420,420)); rows.push(r); r=[]; for(const [p,t] of W) r.push(L.shot(day,{p,t,fov:32},420,420)); rows.push(r);
r=[]; l.pose("stand",0); run(l,1); l.pose("kerb",.7); for(let i=0;i<6;i++){ run(l,.1); r.push(L.shot(day,{p:[1.9,1.0,2.6],t:[0,.65,0],fov:34},280,300)); } rows.push(r);
let n=0; l.obj.traverse(q=>{if(q.isMesh&&q.visible)n+=q.geometry.index.count/3;}); log.n=n; l.pose("kerb",0); run(l,.5); const t0=performance.now(); for(let i=0;i<30;i++){l.wrap.still=0; l.update(1/60,{});} const t1=performance.now(); for(let i=0;i<30;i++){l.wrap.still=9; l.update(1/60,{});} log.ms=[(t1-t0)/30,(performance.now()-t1)/30];
return {img:L.sheet(rows),log};
