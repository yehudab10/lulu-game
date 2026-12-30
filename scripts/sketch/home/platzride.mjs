// Platz and Lulu in the gray car
import { c } from "./platz.mjs";
const lulu = `await window.PP.ready("lulu"); const l=window.PP.lulu({hair:"bouncy"}); P.luluIn(l,car,"driver"); l.feel("smile"); const gl=(n=40)=>{for(let i=0;i<n;i++){l.face_.blinkT=99;l.jump=9;l.dart=[0,0];l.update(1/30,{sit:true});}}; `;
const F = { hemi: 2.1, sunp: [-2.2, 3.4, 6], car: [0, 0, 0], curb: -1.0 };
export default { w: 620, h: 560, cols: 2, cells: [
  c({ ...F, cam: [-.10, 1.55, 3.3, 0, 1.08, 0, 27], do: lulu + `p.in(car,"passenger"); p.holds({book:"open",pen:"open"}); p.pose("carwrite",0); p.feel("write"); go(); gl();` }),
  c({ ...F, cam: [-.10, 1.55, 3.3, 0, 1.08, 0, 27], do: lulu + `p.in(car,"passenger"); p.holds({book:"shut",pen:"cap"}); p.pose("back",0); p.feel("shut"); go(); l.look(p.obj); gl();` }),
  c({ ...F, cam: [.02, 1.22, -.62, 0, .98, 1, 62], do: lulu + `p.in(car,"passenger"); p.pose("lookup",0); p.look(new THREE.Vector3(-3,6,7)); go(); gl();` }),
  c({ ...F, hemi: .5, sun: .35, skyc: "#1b2340", sunc: "#8fa2e0", cam: [-2.5, 2.05, 3.2, -.05, .98, -.1, 24], do: `car.sky({top:"#1a2240",low:"#3a4366",ground:"#15161c",gloss:.8}).lights(0,1); const k=new THREE.PointLight("#ffd9a0",1.1,2.2,1.4); k.position.set(0,1.36,.0); car.obj.add(k); p.in(car,"driver"); p.pose("bite",0); go(10); P.spread(p); const h=P.thing("lunch"); h.position.set(.03,.20,.02); car.passenger.add(h);` }),
] };
