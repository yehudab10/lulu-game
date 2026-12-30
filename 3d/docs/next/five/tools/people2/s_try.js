const P=await import("/3d/js/features/fivemin/people.js"), M=await import("/3d/js/features/fivemin/adler.js"); await P.ready("adler"); const T=L.THREE, day=L.stage("day"); const p=P.adler(), h=1.44; const run=(s,o={})=>{for(let i=0;i<s*60;i++)p.update(1/60,o);};
day.add(p.obj); run(1); const t=[],u=[],d=[]; for(const ry of [0,.6,1.3,2.2,3.14,-.6]){ p.obj.rotation.y=ry; run(.3); (t.length<3?t:u).push(L.shot(day,{p:[0,h*.9,1.02],t:[0,h*.845,0],fov:27},560,520)); }
const gold=new T.MeshStandardMaterial({color:"#c79a48"}), wall=new T.Mesh(new T.BoxGeometry(.34,.7,.03),gold); wall.position.set(M.BUTTON[0],1.2,M.BUTTON[2]+.02);
for(const [q,ry,w] of [["press",-1.0],["press",1.9],["reads",.4],["broom",.4,"broom"]]){ p.obj.rotation.y=0; p.brings(w||null); p.pose(q,0); run(.62); if(q==="press")p.obj.add(wall); p.obj.rotation.y=ry; d.push(L.shot(day,{p:[0,1.2,1.9],t:[0,.98,0],fov:35},420,520)); p.obj.remove(wall); }
return {img:L.sheet([t,u,d]),log:1};
