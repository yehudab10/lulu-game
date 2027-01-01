// features/athome/bowphone.js — THE TELEPHONE IN 6.3: Connie's receiver at Lulu's ear, wedged against her shoulder; it falls out when she laughs, and from then on it dangles from the wall (6.4: Peg hangs it up). And the peg with a scarf from the third floor, and the hand that takes it: the young mother's, whose it is.
//     const T = phone63(u)      T.at = "connie" | "lulu" (u.call63.has: how far on its way) | "falls" | "dangles" | "held" (in somebody's hand: D.held) | "hung" (on its hook) | "away" (she's got it, and we're looking through her eyes) · T.falls() · T.update(dt) · T.dispose()
//     const P = peg63(u, B)     P.at: where it stands (world) · P.takes(k): 0 … 1: her hand comes, takes it, and goes · P.dispose()
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { things } from "./putback.js";
import { Hand } from "./hand.js";
import { HOUSE } from "./boardplan.js";
import { CAST_ } from "../fivemin/upstairs.js";
const V = THREE.Vector3, PI = Math.PI, soft = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
export function phone63(u) {
    const trash = [], G = things(trash), D = u.call63, a = new V(), b = new V(), c = new V(), d = new V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), m = new THREE.Matrix4(), v = new V(), fell = new V(), spin = new THREE.Quaternion(); u.obj.add(G); G.Wall.position.set(...D.phone); G.Wall.visible = true; let t = 0, f = 0;
    /** at somebody's ear: side 1 left, -1 right */
    const ear = (w, side, p, r, out = 0.235, y = 0.075, z = 0.055) => { const h = w.p.B.head; h.getWorldPosition(p); h.getWorldQuaternion(r); p.add(v.set(side * out, y, z).multiplyScalar(w.obj.scale.y).applyQuaternion(r)); r.multiply(q2.setFromEuler(e.set(-0.45, -side * PI / 2, 0))); };
    const T = { G, at: "connie", falls() { ear(u.who.lulu, -1, fell, spin, 0.262, 0.02, 0.165); T.at = "falls"; f = 0; return T; },
        update(dt) {
            t += dt; const R = G.Receiver, near = T.at === "connie" || T.at === "lulu"; R.visible = G.Cord.visible = T.at !== "away" && (T.at !== "falls" || f < 0.9) && !(near && !u.who.lulu.obj.visible && !D.alone); if (!R.visible) return;
            if (T.at === "connie") { ear(u.who.connie, 1, c, q); const k = soft(D.has); if (k > 0) { ear(u.who.lulu, -1, d, spin, 0.262, 0.02, 0.165); c.lerp(d, k); c.y += 0.05 * Math.sin(k * PI); c.z += 0.10 * Math.sin(k * PI); q.slerp(spin, k); } D.at = (D.at || new V()).copy(c); }
            else if (T.at === "lulu") { ear(u.who.lulu, -1, c, q, 0.262, 0.02, 0.165); }
            else if (T.at === "falls") { f += dt; c.copy(fell); c.x -= 0.30 * f; c.z -= 0.25 * f; c.y += 0.35 * f - 4.9 * f * f; q.copy(spin).multiply(q2.setFromEuler(e.set(4 * f, 2 * f, -5 * f))); }
            else if (T.at === "held") { c.copy(D.held); q.setFromEuler(e.set(0.1, 0.5, 0.25)); } else if (T.at === "hung") { c.set(D.phone[0] - 0.05, D.phone[1] + 0.02, D.phone[2] + 0.085); q.identity(); }
            else { const s = Math.sin(t * 2.1) * 0.10; c.set(D.phone[0] - 0.05 + s * 0.8, 0.52, D.phone[2] + 0.12); q.setFromEuler(e.set(0.1, t * 0.7, s)); }
            R.position.copy(c); R.quaternion.copy(q); b.set(0, T.at === "dangles" ? 0.10 : -0.10, 0).applyQuaternion(q).add(c); a.set(D.phone[0] - 0.06, D.phone[1] - 0.16, D.phone[2] + 0.02); const falls = T.at === "falls" || T.at === "lulu" && u.now === "laugh63"; if (falls) a.set(b.x - 0.10, b.y - 0.75, b.z + 0.05);          /* (there one only sees that it has a cord) */ const sag = T.at === "dangles" ? 0 : falls ? 0.05 : Math.max(0.06, 1.55 - a.distanceTo(b)) * 0.55; for (let i = 0; i < 56; i++) { const k = i / 55, z = 4 * k * (1 - k); d.lerpVectors(a, b, k); d.y -= sag * z; d.z += 0.16 * z * (sag > 0.1 ? 1 : 0); G.Cord.setMatrixAt(i, m.makeTranslation(d.x, d.y, d.z)); } G.Cord.instanceMatrix.needsUpdate = true;
        }, dispose() { G.removeFromParent(); trash.forEach(x => x.dispose()); } };
    return T;
}
/** the third floor, the window right of the door (board.js: how the front is drawn; it hangs in the group "Doorstep") · how large a meter of the peg's is */
const SILL3 = [HOUSE.w * (0.5 + 1.5 / 8.4), 0.1005, 0.0050], TINY = 1 / 76;
export function peg63(u, B) {
    const door = B.obj.getObjectByName("Doorstep"); const k = new Bag(), w = "#e3be88", r = "#d8483c"; k.cyl(0.21, 0.19, 0.52, w, 0, 0.78, 0, 0, 0, 0, 10).ball(0.235, 0.225, 0.225, w, 0, 1.26, 0, 12); for (const s of [-1, 1]) k.box(0.13, 0.62, 0.20, w, s * 0.115, 0.31, 0, 0, 0, s * 0.05).ball(0.036, 0.046, 0.03, "#2b211c", s * 0.080, 1.29, 0.205, 6);
    k.add(new THREE.TorusGeometry(0.205, 0.080, 7, 16), r, 0, 1.03, 0.01, PI / 2 + 0.06, 0, 0).box(0.15, 0.46, 0.05, r, 0.12, 0.78, 0.225, -0.05, 0, 0.10).box(0.15, 0.06, 0.055, "#f3e3b0", 0.137, 0.62, 0.232, -0.05, 0, 0.10); const M = k.done("PegScarf"), H = new Hand({ who: () => { const p = CAST_.mother(); p.obj.scale.setScalar(1); return p; }, size: 0.92, sleeve: 1.3 }), at = new V(), tip = new V(), F = new V(-0.62, -0.30, -0.72).normalize(), P = new V(-0.62, 0.30, 0.35); M.castShadow = false; door.add(M); M.position.set(...SILL3); M.rotation.y = 0.12; M.scale.setScalar(TINY); P.addScaledVector(F, -P.dot(F)).normalize(); const E = new V(0.60, -0.20, 0.78).normalize(), U = new V(0.35, 0.35, 0.85).normalize(); u.obj.add(H.g); H.g.visible = false; H.grip = { g: 0.76, ix: 0.46, th: 0.40 };
    door.updateWorldMatrix(true, false); const home = new V(...SILL3); at.copy(home); at.y += 0.75 * TINY; door.localToWorld(at); u.obj.worldToLocal(at);
    return { M, H, at, takes(x) { const on = x > 0 && x < 1; H.g.visible = on; M.visible = x < 1; if (!on) return; const come = soft(x / 0.42), go = soft((x - 0.55) / 0.45), away = 1 - come + go; tip.copy(at); tip.x += 0.20 * away - 0.011; tip.y += -0.03 * (1 - come) + 0.05 * go - 0.0385; tip.z += 0.016 + 0.22 * away; H.put(tip, F, P, E, U); if (go > 0) { a_.copy(tip); a_.z -= 0.016; a_.x += 0.011; a_.y += 0.0385; u.obj.localToWorld(a_); door.worldToLocal(a_); M.position.copy(a_); M.position.y -= 0.75 * TINY; } else M.position.copy(home); }, back() { M.visible = true; M.position.copy(home); H.g.visible = false; }, dispose() { H.free(); M.removeFromParent(); M.geometry.dispose(); } };
}
const a_ = new V();
