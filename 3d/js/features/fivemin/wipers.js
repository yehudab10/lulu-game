// features/fivemin/wipers.js — THE WIPERS OF THE OPEN CAR (chapter 3, the drive in the rain): two dark blades on her windshield, one stroke in as long as one hears it (sound.js: the loop is two of them).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as P from "./props.js";
/** The glass, as the car has it (its own metres): how high its lower edge is, how far in front, how far it leans back from there. There and back in `beat` seconds. */
const GLASS = { y: 0.905, z: 0.632, lean: -0.44, long: 0.375 }, AT = [0.10, -0.52], beat = 1.45;
export function wipers() {
    const g = new THREE.Group(), black = P.M("#14161b", { roughness: 0.55 }), arms = AT.map(x => { const a = new THREE.Group(); a.add(P.box(0.013, GLASS.long * 0.62, 0.010, black, 0, GLASS.long * 0.31, 0.012), P.box(0.020, GLASS.long * 0.78, 0.014, black, 0, GLASS.long * 0.63, 0.004)); a.position.x = x; g.add(a); return a; });
    g.name = "smWipers"; g.position.set(0, GLASS.y, GLASS.z); g.rotation.x = GLASS.lean; ctx.car.tilt.add(g); let t = 0, k = 0;
    const lay = () => { for (const a of arms) a.rotation.z = -1.47 + 1.62 * k; }; lay();
    return { g, get k() { return k; }, /** on: it rains on the glass. Switched off they finish the stroke and lie down */ tick(dt, on) { if (on || t % beat > dt * 1.5) t += dt; const u = t % beat / beat; k = 0.5 - 0.5 * Math.cos(u * Math.PI * 2); lay(); }, free() { g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } };
}
