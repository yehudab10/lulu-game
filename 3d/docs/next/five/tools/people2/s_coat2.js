const P=await import("/3d/js/features/fivemin/people.js"), LU=await import("/3d/js/features/fivemin/lulu.js"); await P.ready("lulu","mirel","coatHeld"); await LU.coatReady(); const T=L.THREE, day=L.stage("day"), night=L.stage("dusk");
const run=(p,s,o={},c)=>{for(let i=0;i<s*60;i++){p.update(1/60,o); if(c)c.update(1/60);}}; const dressed=async l=>{for(let i=0;i<300&&l.dressed!==l.outfit;i++)await new Promise(r=>setTimeout(r,20));};
const both=(hip,far)=>({sit:true,hips:[0,hip,-0.02],spine:[0.20,0,0],chest:[0.14,0,0],neck:[0.02,0,0],head:[-0.22,0,0],fL:[0.09,0,0.40*far,0.10,0],fR:[-0.09,0,0.36*far,-0.10,0]});
const l=P.lulu(); l.def.poses.cmKerb={...both(-0.665,1),L:{h:[0.115,0.520,0.330],e:[1,0,-0.5],f:[-0.75,-0.10,0.60],p:[0,-0.95,-0.2],g:0.25},R:{h:[-0.105,0.535,0.330],e:[-1,0,-0.5],f:[0.75,-0.10,0.60],p:[0,-0.95,-0.2],g:0.25}};
l.wear({coat:true}); await dressed(l); day.add(l.obj); const A=[],B=[],C=[]; const log={};
// kerb: a pavement 0.15 high behind her
const slab=new T.Mesh(new T.BoxGeometry(4,.15,2),new T.MeshStandardMaterial({color:"#a9a6a0"})); slab.position.set(0,.075,-1.0); day.add(slab);
l.pose("cmKerb",0); run(l,1.5); for(const [p,t] of [[[0,.9,3.2],[0,.55,0]],[[2.2,.9,2.0],[0,.5,0]],[[3.0,.8,0],[0,.5,0]],[[1.6,1.3,-2.6],[0,.5,0]]]) A.push(L.shot(day,{p,t,fov:32},420,460));
slab.visible=false;
l.pose("walk",0); const wk=[]; run(l,1.1,{walk:1}); l.obj.rotation.y=.6; B.push(L.shot(day,{p:[0,1.0,3.5],t:[0,.93,0],fov:32},340,520)); run(l,.35,{walk:1}); l.obj.rotation.y=1.57; B.push(L.shot(day,{p:[0,1.0,3.5],t:[0,.93,0],fov:32},340,520)); l.obj.visible=false;
const m=P.mirel(); m.wear({coat:false}); day.add(m.obj); m.pose("holdsout",0); const c=P.coatOut(m); run(m,1,{},c); let n=0; c.traverse(o=>{if(o.isMesh)n+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}); log.coat=n;
for(const y of [.5,1.57,2.8]){m.obj.rotation.y=y; run(m,1.2,{},c); B.push(L.shot(day,{p:[0,.9,3.3],t:[0,.72,0],fov:30},340,520));}
const step=(m,c,s,v)=>{for(let i=0;i<s*60;i++){m.obj.position.x+=v/60; m.update(1/60,{walk:v}); c.update(1/60);}}; m.obj.rotation.y=1.57; step(m,c,1.2,.8); for(let i=0;i<3;i++){step(m,c,.23,.8); const x=m.obj.position.x; C.push(L.shot(day,{p:[x-.6,1.0,3.1],t:[x-.1,.72,0],fov:32},560,520));}
return {img:L.sheet([A,B,C]),log};
