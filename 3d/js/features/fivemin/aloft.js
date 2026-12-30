// features/fivemin/aloft.js — THE TWO OF THEM UP THERE (chapter 5: 5.6, 5.7, 5.8): Mirel and Lulu in the lamp room, seen through the glass from outside, the lamp behind them. It stands in the set of holdset.js.
//   const U = aloft(S)   U.show(on) · U.shot("two" | "gives" | "hands" | "mirel" | "lulu") → { t, w }: [from, to, how wide], upright and sideways · U.tick(dt) · U.day(k) · U.give(k) the glass of tea goes from her hands (0) to Lulu's (1)
// They stand on the wooden step round the lamp; in front of them the one pane that has no post.
import * as THREE from "three";
import * as FOLK from "./people.js";
import { knit } from "./neighbors.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import { faces } from "./guard.js";
const V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Where they stand (metres from the middle of the lamp), how high the step is, how far each is turned to the other one. */
/** Where her hand is when she wipes her nose, from the middle of her head (m) */
export const DAB = [0.02, 0.115, 0.26];
export const STAND = { x: 0.33, z: -1.42, step: 0.85, turn: 0.42 };
export const need = () => FOLK.ready("lulu", "mirel");
/** Ima's slippers: she came down in them. */
export function slippers(L) {
    const all = {}, wool = P.M("#8fb3cf", { roughness: 1 }), white = P.M("#f4efe6", { roughness: 1 }); for (const s of ["L", "R"]) {
        const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), wool), b = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.013, 8, 18), white), c = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), white); a.scale.set(0.070, 0.062, 0.146); a.position.set(0, -0.012, 0.024); const toe = new THREE.Mesh(a.geometry, wool); toe.scale.set(0.064, 0.050, 0.076); toe.position.set(0, -0.018, 0.108); g.add(toe); b.scale.setScalar(1.22); b.rotation.x = PI / 2 - 0.2; b.position.set(0, 0.034, -0.040); c.position.set(0, 0.046, 0.044); g.add(a, b, c);
        g.position.set(0, 0.034 - L.at0["foot" + s].y, 0.040); L.B["foot" + s].add(g); all[s] = g;
    } return all;
}
/** A glass of tea, its origin under the middle. */
export function glassOf() { const g = new THREE.Group(); g.add(P.cyl(0.026, 0.022, 0.060, new THREE.MeshStandardMaterial({ color: "#a8501a", emissive: "#6b2b08", emissiveIntensity: 0.5, roughness: 0.15 }), 0, 0.034, 0, 18), P.cyl(0.029, 0.025, 0.080, new THREE.MeshStandardMaterial({ color: "#eef4f6", roughness: 0.08, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.044, 0, 18), P.cyl(0.045, 0.042, 0.006, "#e9e2d2", 0, 0.002, 0, 22)); return g; }

export function aloft(S) {
    const set = S.set, room = S.room, root = new THREE.Group(), Y = STAND.step, own = o => { o.traverse(q => { if (q.isMesh) { set.own(q.geometry, q.material); q.frustumCulled = false; } }); return o; }; root.name = "smAloft"; root.visible = false; room.add(root);
    // the step, and the lamp: rings of glass, one above the other, brass at both ends
    root.add(own(P.cyl(1.98, 1.98, 0.05, "#6b4a30", 0, Y - 0.026, 0, 48)), own(P.cyl(1.96, 1.96, Y - 0.05, "#3a2a20", 0, (Y - 0.05) / 2, 0, 48)));
    const lamp = new THREE.Group(), glass = new THREE.MeshStandardMaterial({ color: "#cfe3de", emissive: "#ffd694", emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.62, side: THREE.DoubleSide }), pr = [], R = 0.52; lamp.position.y = Y; for (let i = 0; i <= 14; i++) { const y = 0.62 + i * 0.085, k = (i - 7) / 7, r = R * Math.sqrt(1 - 0.42 * k * k); pr.push(new THREE.Vector2(r, y), new THREE.Vector2(r + 0.045, y + 0.030), new THREE.Vector2(r + 0.004, y + 0.078)); }
    lamp.add(own(new THREE.Mesh(new THREE.LatheGeometry(pr, 40), glass))); for (const y of [0.56, 1.90]) lamp.add(own(P.cyl(0.46, 0.50, 0.10, S.brass, 0, y, 0, 36))); lamp.add(own(P.cyl(0.30, 0.42, 0.52, S.iron, 0, 0.26, 0, 28)), own(P.cyl(0.10, 0.34, 0.22, S.brass, 0, 2.06, 0, 28))); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; lamp.add(own(P.cyl(0.013, 0.013, 1.30, S.brass, Math.sin(a) * 0.575, 1.23, Math.cos(a) * 0.575, 8))); }
    const bulb = own(new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffe9bd" }))); bulb.position.y = 1.22; lamp.add(bulb); root.add(lamp);
    const L = FOLK.lulu(), M = knit(FOLK.mirel()); root.add(L.obj, M.obj); L.obj.position.set(STAND.x, Y, STAND.z); M.obj.position.set(-STAND.x, Y, STAND.z); M.wear({ bag: false }); L.pose("stand", 0); M.pose("stand", 0); L.obj.rotation.y = PI + STAND.turn; M.obj.rotation.y = PI - STAND.turn; const shoes = slippers(L); for (const k in shoes) own(shoes[k]);
    for (const f of [L, M]) f.obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
    // light on their faces: by night the lamp's, thrown back by the glass, by day the sky's
    const front = new THREE.PointLight("#ffd9a6", 0, 7, 1.3), cool = new THREE.PointLight("#9db7e6", 0, 7, 1.3); front.position.set(0.3, Y + 1.75, -2.9); cool.position.set(-1.6, Y + 1.5, -2.5); root.add(front, cool);
    // the motor's switch: a brass post between them, with a lever on it
    const post = new THREE.Group(), lever = new THREE.Group(); post.position.set(-0.03, Y, -1.74); post.add(P.cyl(0.05, 0.08, 0.05, S.iron, 0, 0.025, 0, 18), P.cyl(0.022, 0.026, 0.84, S.brass, 0, 0.45, 0, 14), P.box(0.13, 0.10, 0.09, S.iron, 0, 0.90, 0)); lever.position.y = 0.94; lever.add(P.cyl(0.009, 0.011, 0.15, S.brass, 0, 0.075, 0, 10), P.cyl(0.026, 0.026, 0.052, "#a92f27", 0, 0.165, 0, 14)); lever.rotation.x = -0.6; post.add(lever); root.add(own(post));
    const tea = own(glassOf()), a = new V3(), b = new V3(), q = new V3(), look = new V3(); tea.visible = false; root.add(tea); let teaK = -1, day = 0, cloth = null;
    const at = (f, x, y, z, o = new V3()) => f.obj.localToWorld(o.set(x, y, z)), headOf = f => f.B.head.getWorldPosition(new V3());
    const U = {
        root, L, M, lamp, tea, post, headOf,
        show(on) { root.visible = on; S.tiller.visible = !on; if (on) faces(set.camera, L, M); return U; },
        day(k) { day = k; },
        /** k: 0 she holds it, 1 Lulu has it; null: there's none */
        give(k) { teaK = k == null ? -1 : k; tea.visible = k != null; if (k == null) L.hand = L.hand2 = M.hand = M.hand2 = null; },
        /** the lever goes over (0 the motor runs, 1 it stands) · her hand goes to it (0 … 1; −1: it's hers again) */
        switchOff(k) { lever.rotation.x = -0.6 + 1.2 * k; },
        reach(k) { if (k < 0) { M.hand = null; return; } root.updateWorldMatrix(true, true); lever.children[1].getWorldPosition(a); M.hand = { x: a.x, y: a.y + 0.03, z: a.z, w: k, left: false, g: 0.7 }; },
        /** Mirel waves, high enough to be seen beside her curls · null: no more */
        waves(t) { if (t == null) { M.hand = null; return; } root.updateWorldMatrix(true, true); at(M, -0.25 - Math.sin(t * 9) * 0.055, 1.36, 0.34, q); M.hand = { x: q.x, y: q.y, z: q.z, w: 1, left: false, g: 0.05 }; },
        /** Something crumpled in Mirel's right hand (null: nothing). k: 0 before her chest … 1 a corner of it at her nose */
        dabs(k, thing) { if (!thing) { M.hand = null; if (cloth) cloth.removeFromParent(); return; } if (cloth !== thing) { cloth = thing; M.socket("propR").add(cloth); } root.updateWorldMatrix(true, true); at(M, -0.13, 0.80, 0.24, q); M.obj.worldToLocal(look.copy(headOf(M))); at(M, look.x - DAB[0], look.y + DAB[1], look.z + DAB[2], a); q.lerp(a, k); q.z -= Math.sin(k * PI) * 0.06; M.hand = { x: q.x, y: q.y, z: q.z, w: 1, left: false, g: 0.75 }; },
        /** a: Mirel holds out her hand · b: Lulu's is in it (she: Mirel's goes and gets it) · −1: they're their own again */
        hold(a, b = 0, she = false) { M.obj.position.x = -STAND.x + 0.10 * Math.max(0, b) * (a > 0 ? 1 : 0); if (a < 0) { M.hand = L.hand2 = null; return; } root.updateWorldMatrix(true, true); at(M, -0.17, 0.78, 0.30, q); at(L, 0.24, 0.80, 0.20, look); q.lerp(look, she ? 0.30 + 0.62 * b : 0.45 + 0.47 * b); M.hand = { x: q.x, y: q.y, z: q.z, w: a, left: false, g: 0.12 + 0.35 * b }; L.hand2 = b > 0.01 ? { x: q.x - 0.045, y: q.y + 0.020, z: q.z - 0.065, w: b, left: true, g: 0.45 } : null; },
        /** Mirel looks at her from the slippers (0) up to her face (1) */
        upward(k) { root.updateWorldMatrix(true, true); L.B.head.getWorldPosition(b); at(L, 0, 0.05, 0.10, a); M.look(look.lerpVectors(a, b, k)); },
        shot(name) {
            const y = room.position.y + Y, x = STAND.x, z = STAND.z; return {
                two: { t: [[0.05, y + 1.24, z - 2.66], [0.02, y + 1.12, z], 53], w: [[0.22, y + 1.22, z - 2.25], [0, y + 1.10, z], 47] },
                gives: { t: [[0.10, y + 1.24, z - 2.64], [0.02, y + 1.06, z], 53], w: [[0.22, y + 1.20, z - 2.05], [0, y + 1.08, z], 48] },
                hands: { t: [[0.10, y + 0.92, z - 1.62], [0.02, y + 0.80, z], 34], w: [[0.20, y + 0.96, z - 1.45], [0, y + 0.82, z], 30] },
                mirel: { t: [[0.42, y + 1.16, z - 1.55], [-x + 0.01, y + 1.07, z], 36], w: [[-0.28, y + 1.16, z - 1.60], [-x + 0.16, y + 1.10, z], 34] },
                lulu: { t: [[-0.42, y + 1.20, z - 1.55], [x - 0.01, y + 1.14, z], 36], w: [[0.28, y + 1.20, z - 1.60], [x - 0.16, y + 1.18, z], 34] },
            }[name];
        },
        tick(dt, o = {}) {
            if (!root.visible) return; const who = talk.speaking(), night = 1 - day; front.intensity = 1.5 * night + 1.1 * day; front.color.set("#ffd9a6").lerp(_w, day); cool.intensity = 0.7 * night + 1.0 * day; glass.emissiveIntensity = 0.9 * night + 0.12; bulb.material.color.set("#ffe9bd").multiplyScalar(0.35 + 0.65 * night);
            if (teaK >= 0) {
                const k = teaK * teaK * (3 - 2 * teaK), g = 0.045, wM = cl(1.25 - teaK * 1.6), wL = cl((teaK - 0.35) * 2.6); at(M, 0.02, 0.86, 0.27, a); at(L, 0.0, 0.92, 0.25, b); q.lerpVectors(a, b, k); q.y += Math.sin(k * PI) * 0.03; tea.position.copy(q); root.worldToLocal(tea.position);
                for (const [f, w] of [[M, wM], [L, wL]]) { const s = Math.sin(f.obj.rotation.y), c = Math.cos(f.obj.rotation.y), H = (e, left) => ({ x: q.x + c * e, y: q.y + 0.035, z: q.z - s * e, w, left, g: 0.42 }); f.hand = w > 0.01 ? H(-g, false) : null; f.hand2 = w > 0.01 ? H(g, true) : null; }
            }
            M.update(dt, { talk: who === "mirel", ...o.M }); L.update(dt, { talk: who === "lulu", ...o.L });
        },
    };
    return U;
}
const _w = new THREE.Color("#f3efe9");
