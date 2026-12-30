const P=await import("/3d/js/features/fivemin/people.js"); await P.ready("six","adler"); const T=L.THREE, day=L.stage("day"); const p=P.six(), h=1.72; const run=(s,o={})=>{for(let i=0;i<s*60;i++)p.update(1/60,o);};
day.add(p.obj); run(1); const t=[],u=[],d=[]; for(const ry of [0,.6,1.4,3.14,-.6,-1.3]){ p.obj.rotation.y=ry; run(.4); (t.length<3?t:u).push(L.shot(day,{p:[0,h*.9,1.2],t:[0,h*.865,0],fov:27},560,520)); }
const ch=P.ownChair(); ch.position.set(0,0,-.21);
for(const [q,ry] of [["squeeze",-.2],["squeeze",-1.1],["needs",.3],["asleep",.3],["asleep",-.5],["looks",0],["stand",1.2],["sit",.6]]){ p.obj.rotation.y=0; p.pose(q,0); p.feel(q==="asleep"?"asleep":"friendly"); run(1); if(["asleep","sit"].includes(q))p.obj.add(ch); p.obj.rotation.y=ry; d.push(L.shot(day,{p:[0,1.3,2.6],t:[0,.98,0],fov:33},420,560)); p.obj.remove(ch); }
return {img:L.sheet([t,u,d.slice(0,4),d.slice(4)]),log:1};
