const P=await import("/3d/js/features/fivemin/people.js"); await P.ready("bathrobe","six","leibish"); const day=L.stage("day"); const p=P.bathrobe(), h=1.9; day.add(p.obj); p.soaked(false); const run=(s,o={})=>{for(let i=0;i<s*60;i++)p.update(1/60,o);}; const a=[],c=[]; run(1);
for(const y of [0,Math.PI,Math.PI/2,-.65]){ p.obj.rotation.y=y; a.push(L.shot(day,{p:[0,h*.60,3.6],t:[0,h*.51,0],fov:32},420,640)); }
for(const [q,m,ry] of [["stand","doubt",.2],["stand","laugh",-.3],["listen","doubt",.3],["stand","smile",1.4]]){ p.pose(q,0); p.feel(m); run(1.6); p.obj.rotation.y=ry; c.push(L.shot(day,{p:[0,h*.89,1.42],t:[0,h*.875,0],fov:26},420,420)); }
return {img:L.sheet([a,c]),log:p.on};
