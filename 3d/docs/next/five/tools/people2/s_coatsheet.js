const P=await import("/3d/js/features/fivemin/people.js"), LU=await import("/3d/js/features/fivemin/lulu.js"); await P.ready("lulu","mirel","coatHeld"); await LU.coatReady(); const T=L.THREE, day=L.stage("day"), night=L.stage("dusk");
const run=(p,s,o={},c)=>{for(let i=0;i<s*60;i++){p.update(1/60,o); if(c)c.update(1/60);}}; const dressed=async l=>{for(let i=0;i<300&&l.dressed!==l.outfit;i++)await new Promise(r=>setTimeout(r,20));};
const l=P.lulu(); l.wear({coat:true}); await dressed(l); const A=[],B=[],C=[]; const log={};
const slab=()=>{const s=new T.Mesh(new T.BoxGeometry(4,.135,2),new T.MeshStandardMaterial({color:"#a9a6a0"})); s.position.set(0,.075,-1.08); return s;};
day.add(l.obj); l.pose("stand",0); for(const y of [0,.75,3.14]){ l.obj.rotation.y=y; run(l,1); A.push(L.shot(day,{p:[0,1.0,3.6],t:[0,.93,0],fov:32},370,560)); }
l.obj.rotation.y=.25; l.feel&&l.feel("smile"); run(l,1.5); A.push(L.shot(day,{p:[0,1.45,2.0],t:[0,1.28,0],fov:30},370,560));
const s1=slab(); night.add(s1); night.add(l.obj); l.obj.rotation.y=0; l.feel&&l.feel("calm"); l.pose("kerb",0); run(l,1.5); B.push(L.shot(night,{p:[.9,.95,2.6],t:[0,.55,0],fov:30},500,440)); B.push(L.shot(night,{p:[-1.9,.8,1.6],t:[0,.5,0],fov:30},500,440)); B.push(L.shot(night,{p:[-1.6,1.2,-2.0],t:[0,.45,0],fov:30},480,440));
l.obj.visible=false; const m=P.mirel(); m.wear({coat:false}); day.add(m.obj); m.obj.rotation.y=1.57; m.pose("holdsout",0); const c=P.coatOut(m); const step=(s,v)=>{for(let i=0;i<s*60;i++){m.obj.position.x+=v/60; m.update(1/60,{walk:v}); c.update(1/60);}}; step(1.2,.8);
for(const [dp,dt] of [[[-.6,1.0,3.1],[-.1,.72,0]],[[-2.6,1.2,1.4],[-.1,.7,0]],[[2.2,1.1,2.0],[-.1,.72,0]]]){ step(.35,.8); const x=m.obj.position.x; C.push(L.shot(day,{p:[x+dp[0],dp[1],dp[2]],t:[x+dt[0],dt[1],0],fov:32},493,460)); }
return {img:L.sheet([A,B,C]),log};
