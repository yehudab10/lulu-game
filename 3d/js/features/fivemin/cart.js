// features/fivemin/cart.js — THE CART, how it moves. The model is cartmodel.js; await cartReady() before a scene that begins with it.
// It stands on y = 0 and looks along +z. The handle is behind: HANDLE.
//   const c = makeCart(); scene.add(c.obj); c.level(0…1): how much gold is in it; c.flap(true): open; c.hop(k): everything in it jumps; c.tick(dt, metres a second, how it turns)
//   c.jam(true): a wheel stands crooked and it doesn't roll · c.jolt(k, w): somebody kicked it (k: how hard, w: from which side) · c.sigh(): it comes down on its wheels
//   c.on = (what, k) => …: "squeak" (once a turn of the wheel, k: how fast 0…1), "land" (after a hop)
import { cartModel } from "./cartmodel.js";
export { cartReady } from "./cartmodel.js";
/** The handle: how high, how far behind the middle, half its width (m). Round one wheel; how far from the front axle to the back one. */
export const HANDLE = { y: 0.98, z: -0.66, x: 0.2 }, WHEEL = { r: 0.09, turn: 1.9, base: 0.62 };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** turn: so many metres go to one turn of the wheel that squeaks (left out: WHEEL.turn) */
export function makeCart({ turn: per = WHEEL.turn } = {}) {
    const { g, body, wheels, flap, gold } = cartModel();  g.userData.full = 1;
    let full = 1, open = 0, want = 0, y = 0, vy = 0, turn = 0, lean = 0, steer = 0, jig = 0, jam = 0, bad = 0, jz = 0, vz = 0, jw = 0, vw = 0, sag = 0;
    const C = { obj: g, on: null,
        level(k) { full = g.userData.full = cl(k); }, flap(o) { want = o ? 1 : 0; },
        hop(k = 1) { if (y > 0.02) return; vy = 1.5 * Math.sqrt(k); jig = Math.max(jig, k); },
        jam(o) { bad = o ? 1 : 0; if (o) { vz = -1.6; jig = Math.max(jig, 0.7); } }, jolt(k = 1, w = 0) { vz += 1.5 * k; vw += 3.2 * w * k; jig = Math.max(jig, 1.3 * k); C.hop(0.7 * k); }, sigh() { sag = 1; },
        tick(dt, v = 0, w = 0) {
            const was = Math.floor(turn); turn += v * dt / per; if (Math.floor(turn) !== was && C.on) C.on("squeak", cl(v / 10)); steer += (cl(w * 0.35, -0.7, 0.7) - steer) * Math.min(1, dt * 10); lean += (cl(w * v * 0.012, -0.16, 0.16) - lean) * Math.min(1, dt * 9);
            if (vy || y > 0) { vy -= 15 * dt; y += vy * dt; if (y <= 0) { y = 0; const hit = -vy; vy = 0; if (C.on) C.on("land", cl(hit / 2)); } } jig = Math.max(0, jig - dt * 2.6); open += (want - open) * Math.min(1, dt * 16);
            jam += (bad - jam) * Math.min(1, dt * 22); vz += (-jz * 190 - vz * 11) * dt; jz += vz * dt; vw += (-jw * 170 - vw * 10) * dt; jw += vw * dt; sag = Math.max(0, sag - dt * 1.15); const sg = Math.sin(Math.min(1, (1 - sag) * 1.7) * Math.PI) * (sag > 0 ? 1 : 0);
            body.position.y = y - 0.028 * sg; body.position.z = jz; body.rotation.set(-y * 0.9 - jz * 0.8, jw, lean + jam * 0.035 + Math.sin(turn * 40) * 0.006 * cl(v)); flap.rotation.x = -1.15 * open - (open > 0.5 ? 0.12 * Math.sin(turn * 30) * cl(v / 6) : 0); for (const [i, q] of wheels.entries()) { q.children[0].rotation.x = turn * 6.28; if (i < 2) q.rotation.y = steer + (i ? 0 : jam * 0.95); q.position.y = WHEEL.r + y; }
            const k = 0.05 + 0.95 * full; gold.visible = full > 0.004; gold.position.y = 0.44 + jig * 0.12 * Math.abs(Math.sin(jig * 14)); gold.scale.set(0.21 + 0.05 * k, (0.1 + 0.44 * k) * (1 - 0.06 * sg), 0.32 + 0.1 * k);
        },
        dispose() { g.removeFromParent(); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) if (!m.userData.shared) m.dispose(); } }); } };
    C.tick(0); return C;
}
