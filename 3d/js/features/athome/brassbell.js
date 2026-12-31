// features/athome/brassbell.js — THE LITTLE BRASS BELL (chapter 6, docs/next/home/yourturn.md: "No sound, no vibration"): whoever plays without sound sees it ring. Only the picture: whoever plays the sound does that in the same moment (bell-two, or house-bell twice; and bell-stops).
//     const Z = brassBell(u) (u: the fullroom; it hangs itself up in there) · Z.ring(): two short ones · Z.stops(then): the same ring, and it's caught at CATCH, in the middle of a swing, and stays like that; then(): in that moment · Z.stop(): caught right now, wherever it is · Z.rest(): hangs straight again · Z.update(dt) every frame · Z.dispose()
//     Z.ringing · Z.caught · Z.swing: the angle · Z.at: where it hangs (in the room) · brassBell(u, { over: "door" | "window" })
// WHERE   over the door, as on the page. Held upright the door isn't in the picture in any of these scenes: there it hangs over the window, right of its middle (farther right it's under the pause button), and one does see it.
import * as THREE from "three";
import { Bag, lathe } from "../fivemin/guests.js";
import { BACK, TOPS } from "./fullroom.js";
/** like the recording, in seconds: when the second one begins · when it's quiet · where bell-stops is caught */
export const SECOND = 0.55, QUIET = 1.55, CATCH = 0.72, SWING = 0.62;
/** the angle at t: a pull to one side with the first, over to the other with the second, and out */
export const swingAt = t => t <= 0 || t >= QUIET + 0.35 ? 0 : t < 0.06 ? SWING * Math.sin(t / 0.06 * Math.PI / 2) : SWING * Math.cos((t - 0.06) / SECOND * Math.PI) * (t < SECOND + 0.06 ? 1 : Math.exp(-(t - SECOND - 0.06) * 2.6)) * Math.min(1, (QUIET + 0.35 - t) / 0.35);
export function brassBell(u, { over = u.wide ? "door" : "window" } = {}) {
    const L = u.L, at = over === "door" ? [(L.door[0] + L.door[1]) / 2, 2.56, BACK + 0.13] : [L.win + 0.40, TOPS + 0.27, BACK + 0.13], obj = new THREE.Group(), mine = [], own = q => { mine.push(q); return q; }, mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15, emissive: "#6b4310", emissiveIntensity: 0.35, side: THREE.DoubleSide })), put = (b, n, to) => { const m = b.done(n); own(m.geometry); m.material = mat; m.castShadow = false; to.add(m); return m; };
    obj.name = "BrassBell"; obj.position.set(...at); const hang = new THREE.Group(), clap = new THREE.Group(); obj.add(hang); hang.add(clap); clap.position.y = -0.045;
    // the arm out of the wall, and its plate · the bell, open at the bottom, with a lip · what strikes in it
    put(new Bag().box(0.07, 0.15, 0.014, "#6d5030", 0, 0.02, -0.123).rod([0, 0.015, -0.12], [0, 0.015, 0.01], 0.009, "#8a6a34").rod([0, -0.045, -0.115], [0, 0.012, -0.035], 0.006, "#8a6a34"), "BellArm", obj);
    { const b = new Bag(); lathe(b, [[0.004, -0.022], [0.030, -0.028], [0.046, -0.052], [0.053, -0.100], [0.066, -0.142], [0.086, -0.162], [0.086, -0.170], [0.072, -0.164], [0.050, -0.128], [0.040, -0.060]], "#d9a441", 0, 0, 0, 20); b.rod([0, 0.016, 0], [0, -0.030, 0], 0.007, "#a87a2c"); put(b, "Bell", hang); }
    put(new Bag().rod([0, 0, 0], [0, -0.112, 0], 0.005, "#6d5030").ball(0.020, 0.022, 0.020, "#8a5a24", 0, -0.126, 0, 8), "Clapper", clap); u.obj.add(obj);
    let t = -1, end = false, then = null, a = 0, c = 0; const pose = () => { hang.rotation.z = a; clap.rotation.z = c; };
    const Z = { obj, at, get swing() { return a; }, get ringing() { return t >= 0; }, caught: false,
        ring() { t = 0; end = false; then = null; Z.caught = false; return Z; },
        stops(f = null) { Z.ring(); end = true; then = f; return Z; },
        stop() { t = -1; Z.caught = true; c = -Math.sign(a || 1) * 0.30; pose(); const f = then; then = null; if (f) f(); return Z; },
        rest() { t = -1; Z.caught = false; then = null; a = c = 0; pose(); return Z; },
        update(dt) { if (t < 0) return Z; t += dt; if (end && t >= CATCH) { a = swingAt(CATCH); return Z.stop(); } a = swingAt(t); c = -0.55 * swingAt(t - 0.05); if (t > QUIET + 0.35) return Z.rest(); pose(); return Z; },
        dispose() { obj.removeFromParent(); mine.forEach(q => q.dispose()); mine.length = 0; } };
    return Z;
}
