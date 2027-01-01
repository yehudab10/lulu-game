// features/fivemin/whohas.js — WHO HAS BUNIM?: the end of 6.6, whichever way it went (chapter 6; played by rope.js on ropeset.js; try=rope&from=who). Everybody is back at the bus, the hump is a little dry, the lamp hangs on the car.
// Fraidy looks at a finger with nothing tied to it, and asks. Then it's quiet, and then they've gone: thirtynine.js.
import * as THREE from "three";
import { fade } from "./stage.js";
import { facts } from "./state.js";
import * as A from "../../audio.js";
import { kit as K } from "./rope.js";
import { rides } from "./over.js";
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = cl(k); return k * k * (3 - 2 * k); };
/** dry: how high the hump is out of the water · car: where hers stands, its nose toward home */
export const WHO = { dry: 0.075, car: [0.35, -4.2] };
export const SHOT = {
    finger7: { t: [[-3.02, 1.40, -4.90], [-2.36, 1.20, -3.55], 40], w: [[-3.02, 1.38, -4.90], [-2.20, 1.22, -3.50], 31] },
    all7: { t: [[-3.30, 1.26, -4.75], [-1.9, 1.24, -4.70], 58], w: [[-3.45, 1.35, -5.55], [-1.0, 1.10, -5.40], 58], up: [0, 0, -0.72] },
};
/** Where everybody stands, beside the bus: [x, z] */
const ROUND = { fraidy: [-2.05, -4.55], bathrobe: [-1.85, -5.20], zaidy: [-1.90, -5.88], bubbe: [-2.05, -6.50], leibish: [-1.15, -4.85], judge: [-1.20, -5.55], feldstein: [-1.25, -6.22] }, FINGER = [-2.30, -3.35];
export async function who(N) {
    const { P } = N, W = N.who, M = W.mirel, F = W.fraidy, lulu = facts().went === "lulu"; N.phase = "who"; N.drive = { v: 0 }; N.key = N.lt = true; N.rise = null; N.goal = N.th = 0; N.dark = N.strip = N.sash = N.ropes = false; N.knot.visible = N.opens = false; N.noLulu = false; N.spins = 0; P.level(-WHO.dry); N.cy = undefined; P.at(...WHO.car, PI); P.busLamp.userData.k = 6; P.busLamp.position.z = -0.9; N.road = 0.5; N.beamAt = [0, 17, -640, 13, 0]; N.lightAt = 7; N.ears = "out"; N.lookL = null;
    if (!N.hung) { N.lamp.free(); N.lamp = K.lamp(lulu); N.hung = true; } K.hooked(); N.each = () => { A.updateEngine(0, 0, 0, 0, false, true); K.hooked(); rides(N); };
    M.f.obj.visible = true; M.lit = M.leans = false; M.carry = null; M.f.hand = M.f.hand2 = null; K.sits(M); M.rides = true; M.look = null; for (const k of ["malka", "bubby"]) W[k].f.obj.visible = false;
    for (const k in ROUND) { const p = W[k], [x, z] = ROUND[k]; p.sits = p.holds = p.march = p.sip = p.talk = false; p.rope = 0; p.carry = null; p.f.hand = p.f.hand2 = null; p.f.pose("stand", 0); K.put(p, x, z, Math.atan2(-2.5 - x, -4.6 - z)); p.look = F.f.B.head; } W.leibish.box.visible = false; W.leibish.f.wear({ box: false });
    // ── a finger with nothing on it ──
    K.put(F, ...FINGER, Math.atan2(-3.9 - FINGER[0], -5.5 - FINGER[1])); { const s = Math.sin(F.h), c = Math.cos(F.h), y = 0.98 - P.deep, h1 = { x: F.x - c * 0.12 + s * 0.34, y, z: F.z + s * 0.12 + c * 0.34 }, t0 = N.t; F.carry = () => { F.f.hand2 = { ...h1, w: ease((N.t - t0) / 0.6) * (F.down ? 1 - ease((N.t - F.down) / 0.4) : 1), left: false, g: 0.02 }; }; F.look = new V(h1.x, h1.y + 0.05, h1.z); }
    K.cut("finger7"); N.log.push("finger"); void fade(0, 0.35); await K.wait(1.7); F.look = M.f.B.head; await K.wait(0.25); await K.says("whohasbunim", F); await K.wait(0.35);
    // ── one looks at the other ──
    F.down = N.t; K.put(F, ...ROUND.fraidy, -2.6); K.cut("all7"); N.log.push("quiet"); await K.wait(0.35); const L = ["judge", "leibish", "bathrobe", "feldstein", "zaidy", "bubbe", "fraidy"]; L.forEach((k, i) => { const p = W[k], q = W[L[(i + 1) % L.length]]; void K.wait(0.09 * i).then(() => { p.look = q.f.B.head; p.turn = Math.atan2(q.x - p.x, q.z - p.z); }); }); await K.wait(1.1); N.M.play("bus-answers", { vol: 0.8 }); await K.wait(0.5); await fade(1, 0.35); N.log.push("over"); N.over = true; if (N.empty) N.empty();
}
