// features/athome/goldroom.js — THE GOLD ROOM over Gelt Street, as 3.6 has it: for two hundred people (dinnerway.js, dinnerset.js). It looks like the hall of that name in the regular game (gala/hall.js, "crown": its colors, its arches, its drapes), only longer.
//     shell(set, own, add, { w, z0, z1, H })      walls, arches that glow, drapes at the far end
//     new Escalator(own, k)      .g (its foot at 0, 0, it goes up along −z) .tick(t) .ribbon      It goes up three meters. There's nothing up there.
//     chandelier(b, glow, x, y, z)
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { HALLS } from "../gala/data.js";
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const LOOK = HALLS.find(h => h.id === "crown").look, DRAPE = ["#8E2446", "#7A1D3B"], GLASS = "#E9C46A", GLOW = "#FFE9A8";
/** what shines by itself: in one draw, no light on it */
export function shines(b, own, name) { const m = b.done(name), old = m.material; own(m.geometry); m.material = own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); void old; m.castShadow = m.receiveShadow = false; return m; }
export function chandelier(b, glow, x, y, z, k = 1) { const T = LOOK.trim; b.cyl(0.02, 0.02, 1.6, T, x, y + 0.8, z, 0, 0, 0, 5); b.cyl(0.62 * k, 0.62 * k, 0.06, T, x, y, z, 0, 0, 0, 18); b.cyl(0.34 * k, 0.30 * k, 0.05, T, x, y + 0.26, z, 0, 0, 0, 12); for (let i = 0; i < 10; i++) { const a = i * PI / 5; glow.ball(0.055, 0.075, 0.055, GLOW, x + cos(a) * 0.60 * k, y + 0.10, z + sin(a) * 0.60 * k, 6); if (i % 2) glow.ball(0.045, 0.06, 0.045, GLOW, x + cos(a) * 0.32 * k, y - 0.16, z + sin(a) * 0.32 * k, 5); } }
export function shell(set, own, add, { w, z0, z1, H = 6.2, floor = "#8c4a42", carpet = 0 }) {
    const b = new Bag(), g = new Bag(), T = LOOK.trim, D = z0 - z1, zm = (z0 + z1) / 2; b.box(w, 0.1, D, floor, 0, -0.05, zm); if (carpet) { b.box(carpet * 2, 0.012, D, LOOK.carpet, 0, 0.004, zm); for (const s of [-1, 1]) b.box(0.08, 0.016, D, "#a8842a", s * (carpet - 0.12), 0.006, zm); }
    b.box(w, H, 0.2, LOOK.wall, 0, H / 2, z1 - 0.1); for (const s of [-1, 1]) {
        const x = s * w / 2; b.box(0.2, H, D, LOOK.side, x + s * 0.1, H / 2, zm); b.box(0.10, 0.24, D, T, x - s * 0.05, H - 0.12, zm); b.box(0.08, 0.22, D, T, x - s * 0.04, 0.11, zm);
        for (let z = z1 + 1.2, i = 0; z < z0; z += 2.6, i++) if (i % 2) { b.box(0.10, H - 0.3, 0.42, LOOK.wall, x - s * 0.05, H / 2, z); b.box(0.16, 0.16, 0.56, T, x - s * 0.08, H - 0.42, z); b.box(0.16, 0.24, 0.56, T, x - s * 0.08, 0.12, z); }
        else { b.box(0.08, 3.3, 1.86, T, x - s * 0.04, 2.55, z); b.cyl(0.93, 0.93, 0.08, T, x - s * 0.04, 4.2, z, 0, 0, PI / 2, 18); g.box(0.10, 3.1, 1.60, GLASS, x - s * 0.05, 2.55, z); g.cyl(0.80, 0.80, 0.10, GLASS, x - s * 0.05, 4.12, z, 0, 0, PI / 2, 18); g.box(0.12, 1.2, 1.60, "#F6D98C", x - s * 0.05, 3.0, z); b.box(0.13, 4.1, 0.06, T, x - s * 0.065, 3.0, z); b.box(0.13, 0.07, 1.62, T, x - s * 0.065, 2.4, z); b.box(0.13, 0.07, 1.62, T, x - s * 0.065, 3.6, z); }          // an arched window, gold behind it
    }
    const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) b.cyl(0.23, 0.27, H - 0.3, DRAPE[i % 2], -w / 2 + (i + 0.5) * w / n, (H - 0.3) / 2, z1 + 0.12, 0, 0, 0, 7); b.box(w, 0.34, 0.40, T, 0, H - 0.17, z1 + 0.20); add(b, "GoldRoom"); const m = shines(g, own, "GoldGlass"); set.add(m); return m;
}
/** It goes up. How far, how high, how wide */
export const UP = { run: 3.9, high: 3.0, w: 0.92 };
export class Escalator {
    constructor(own, { low = false } = {}) {
        const g = this.g = new THREE.Group(), b = new Bag(), { run: R, high: Y, w: W } = UP, a = Math.atan2(Y, R), L = Math.hypot(R, Y), T = LOOK.trim, add = (q, n) => { const m = q.done(n); own(m.geometry); m.castShadow = m.receiveShadow = false; g.add(m); return m; }; g.name = "Escalator"; this.k = [a, L];
        for (const s of [-1, 1]) { const x = s * (W / 2 + 0.06); b.box(0.07, 0.62, L + 0.1, "#cfd6db", x, Y / 2 + 0.34, -R / 2, a, 0, 0); b.box(0.13, 0.09, L + 0.34, "#26272d", x, Y / 2 + 0.74, -R / 2, a, 0, 0); b.box(0.13, 0.80, 0.42, "#cfd6db", x, 0.40, 0.18); b.cyl(0.10, 0.10, 0.13, "#26272d", x, 0.80, 0.34, 0, 0, PI / 2, 10); b.box(0.13, 0.09, 0.30, "#26272d", x, 0.845, 0.20); b.box(0.05, 0.07, L + 0.1, T, x, Y / 2 + 0.02, -R / 2, a, 0, 0); }
        b.box(W, 0.06, 0.9, "#8b949b", 0, 0.03, 0.42); b.box(W + 0.18, 0.12, L, "#6d747b", 0, Y / 2 - 0.22, -R / 2 - 0.05, a, 0, 0); for (const s of [-1, 1]) b.box(0.12, Y - 0.35, 0.12, "#8b949b", s * W / 2, (Y - 0.35) / 2, -R + 0.35); b.box(W + 0.18, 0.10, 0.30, "#8b949b", 0, Y - 0.08, -R - 0.10); add(b, "EscalatorBody");
        const q = new Bag(); q.box(W - 0.02, 0.17, 0.30, "#a9b2b8", 0, -0.085, 0); q.box(W - 0.02, 0.02, 0.04, "#f2d24a", 0, 0.004, 0.14); const m = q.done("s"); own(m.geometry); this.n = low ? 12 : 16; this.steps = new THREE.InstancedMesh(m.geometry, m.material, this.n); this.steps.name = "EscalatorSteps"; this.steps.frustumCulled = false; own(this.steps); g.add(this.steps);
        const r = new Bag(), X = W / 2 + 0.14; for (const s of [-1, 1]) { r.box(0.02, 0.13, 0.86, "#c8303f", s * X, 0.62, 0.0, 0.02, 0, 0); r.ball(0.17, 0.10, 0.05, "#d8404f", s * 0.16, 0.68, 0.47, 8); r.box(0.09, 0.34, 0.02, "#c8303f", s * 0.09, 0.44, 0.47, 0, 0, s * 0.35); } r.box(X * 2 + 0.02, 0.13, 0.02, "#c8303f", 0, 0.62, 0.43); r.ball(0.07, 0.07, 0.06, "#b02636", 0, 0.67, 0.49, 7); this.ribbon = add(r, "Ribbon"); this.m = new THREE.Matrix4(); this.tick(0);
    }
    tick(t) { const { run: R, high: Y } = UP, n = this.n; for (let i = 0; i < n; i++) { const u = ((i + t * 0.9) / n) % 1, k = Math.min(1, u * 40, (1 - u) * 40); this.m.makeScale(1, k, 1); this.m.setPosition(0, 0.02 + u * Y, 0.02 - u * R); this.steps.setMatrixAt(i, this.m); } this.steps.instanceMatrix.needsUpdate = true; }
}
