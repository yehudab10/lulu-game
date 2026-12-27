// what the person on the bench is doing: &do=stand|walk|old|clasp|kneel|talk|heavy  &shut=R (a cloak held)  &mood=afraid:.8,press…  &set={"jaw":1}  &gx=&gy= (where they look)
import * as THREE from "three";
import { Actor } from "look/moves.js";
let A = null;
export function act(p, dt, q, cam) {
    if (!A) { const d = q.get("do") || "stand"; A = new Actor(p, { gait: q.get("gait") || (d === "old" ? "old" : d === "heavy" ? "heavy" : "plain"), seed: 3 }); window.A = A; if (d === "walk" || d === "old" || d === "heavy") A.drive = +(q.get("sp") || (d === "old" ? .5 : d === "heavy" ? .7 : 1.15)); if (d === "clasp" || q.has("clasp")) A.arm("both", "clasp"); if (d === "kneel") A.kneel = 1; if (q.has("shut")) A.shut(true, q.get("shut") || "R"); if (q.has("grip")) A.arm("both", "own", { at: new THREE.Vector3(.0, 1.1, .33), grip: +q.get("grip"), thumb: +(q.get("thumb") || q.get("grip")) }).arm("R", "own", { at: new THREE.Vector3(-.17, 1.1, .33), grip: +q.get("grip"), thumb: +(q.get("thumb") || q.get("grip")) }), A.arms.L.at.x = .17; if (q.has("mood")) A.feel(Object.fromEntries(q.get("mood").split(",").map(s => { const [a, b] = s.split(":"); return [a, +(b || 1)]; }))); if (q.has("set")) A.face.still = JSON.parse(q.get("set")); if (q.has("say")) A.say(q.get("say")); if (q.get("look") !== "0") A.lookAt = () => _v.copy(cam.position).add(_o.set(+(q.get("gx") || 0), +(q.get("gy") || 0), 0));
        for (let i = 0; i < +(q.get("pre") || 90); i++) { A.update(1 / 30); p.obj.position.set(0, 0, 0); } }
    A.update(q.has("freeze") ? 0 : dt); p.obj.position.set(0, 0, 0);
}
const _v = new THREE.Vector3(), _o = new THREE.Vector3();
