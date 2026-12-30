// features/fivemin/cart.js — THE CART. The model is a gray box; a real one comes in its place, with the same names in it (smFlap, smGold, smWheelFL …).
// It stands on y = 0 and looks along +z. The handle is behind: HANDLE.
//   const c = makeCart(); scene.add(c.obj); c.level(0…1): how much gold is in it; c.flap(true): open; c.hop(k): everything in it jumps; c.tick(dt, metres a second, how it turns)
//   c.jam(true): a wheel stands crooked and it doesn't roll · c.jolt(k, w): somebody kicked it (k: how hard, w: from which side) · c.sigh(): it comes down on its wheels
//   c.on = (what, k) => …: "squeak" (once a turn of the wheel, k: how fast 0…1), "land" (after a hop)
import * as THREE from "three";
import * as P from "./props.js";
/** The handle: how high, how far behind the middle, half its width (m). Round one wheel; how far from the front axle to the back one. */
export const HANDLE = { y: 0.98, z: -0.66, x: 0.2 }, WHEEL = { r: 0.09, turn: 1.9, base: 0.62 };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function heap() {
    const g = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(i * 12.9898) * 43758.5; p.setY(i, p.getY(i) * (0.94 + 0.12 * (n - Math.floor(n)))); } const m = g.toNonIndexed(); m.computeVertexNormals(); g.dispose(); return m;
}
/** turn: so many metres go to one turn of the wheel that squeaks (left out: WHEEL.turn) */
export function makeCart({ turn: per = WHEEL.turn } = {}) {
    const g = new THREE.Group(), body = new THREE.Group(), gray = P.M("#8e959e", { metalness: 0.3, roughness: 0.45 }), wood = P.M("#8a6238"), dark = P.M("#23252b"); g.name = "smCart"; g.add(body); const add = m => { body.add(m); return m; };
    // a basket: two rims and the bars between them
    for (const [y, w, l] of [[0.42, 0.44, 0.74], [0.92, 0.56, 0.94]]) for (const s of [-1, 1]) { add(P.box(0.025, 0.025, l, gray, s * w / 2, y, 0)); add(P.box(w, 0.025, 0.025, gray, 0, y, s * l / 2)); }
    for (let i = 0; i < 7; i++) { const z = -0.36 + i * 0.12; for (const s of [-1, 1]) { const b = add(P.box(0.012, 0.5, 0.012, gray, s * 0.25, 0.67, z * 1.13)); b.rotation.z = -s * 0.12; } } add(P.box(0.46, 0.02, 0.76, gray, 0, 0.42, 0)); add(P.box(0.52, 0.03, 0.03, dark, 0, HANDLE.y, HANDLE.z)); for (const s of [-1, 1]) add(P.box(0.02, 0.03, 0.22, gray, s * 0.25, 0.95, -0.56)); add(P.box(0.4, 0.03, 0.72, gray, 0, 0.2, 0));
    const wheels = [["FL", 0.19, 0.31], ["FR", -0.19, 0.31], ["BL", 0.19, -0.31], ["BR", -0.19, -0.31]].map(([n, x, z]) => { const h = new THREE.Group(), w = P.cyl(WHEEL.r, WHEEL.r, 0.05, dark, 0, 0, 0, 12); w.rotation.z = Math.PI / 2; h.position.set(x, WHEEL.r, z); h.name = "smWheel" + n; h.add(w, P.box(0.012, 0.06, 0.012, "#c9ccd2", 0.028, 0, 0)); g.add(h); return h; });
    const flap = new THREE.Group(); flap.name = "smFlap"; flap.add(P.box(0.4, 0.24, 0.025, wood, 0, -0.12, 0)); flap.position.set(0, 0.62, 0.46); body.add(flap); const gold = new THREE.Mesh(heap(), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.35 })); gold.name = "smGold"; body.add(gold);
    let full = 1, open = 0, want = 0, y = 0, vy = 0, turn = 0, lean = 0, steer = 0, jig = 0, jam = 0, bad = 0, jz = 0, vz = 0, jw = 0, vw = 0, sag = 0;
    const C = { obj: g, on: null,
        level(k) { full = cl(k); }, flap(o) { want = o ? 1 : 0; },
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
