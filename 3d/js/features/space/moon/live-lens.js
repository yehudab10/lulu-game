// features/space/moon/live-lens.js: 🎥 where the lens of the little picture stands. Three calm shots on a short rail; never lower than her belt, never in a hill, a boulder or the Kneidel, and nothing of those between it and her. Pure (scripts/space/moon-live-lens.js walks it all over the moon in node).
import { SPOT } from "./moon-data.js";
import { TIME } from "./live-data.js";
/** of = what its place is counted from (the sun, Earth, her face), a = how far round from there, off = metres away, up = over her feet, at = what it looks at over her feet, rail = metres it drifts in a shot. "earth": she's small under Earth. */
export const SHOTS = [
    { id: "side", of: "sun", a: 0.55, off: 8.4, up: 1.3, at: 0.62, fov: 27, rail: 1.4 },
    { id: "earth", of: "earth", a: Math.PI + 0.15, off: 5.8, up: 1.3, at: 1.7, fov: 30, rail: 1.6 },
    { id: "close", of: "face", a: 0.5, off: 5.4, up: 1.4, at: 0.72, fov: 33, rail: 0.7 },
];
export const BELT = 1.0;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = a => ((a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, POD = { x: SPOT.pod.x, z: SPOT.pod.z, r: 3.4, high: 8.6, feet: 5.6 };
/** h(x, z) = the ground, rocks = [{ x, z, r, top }], sun and earth = the ways there. → { at(w, q, s, dt) → { x, y, z, lx, ly, lz, fov, id, cut } } */
export function makeLens({ h, rocks = [], sun, earth }) {
    const eAz = Math.atan2(earth.x, earth.z), sAz = Math.atan2(sun.x, sun.z), big = rocks.filter(r => r.r >= 0.45), C = { key: "" }, O = {};
    /** The top of whatever stands at x, z: the ground, a boulder, the ship and its four slanting legs. */
    const top = (x, z) => { let y = h(x, z); const p = Math.hypot(x - POD.x, z - POD.z); if (p < POD.feet) y += p < POD.r ? POD.high : 0.4 + (POD.feet - p); for (const r of big) if (Math.abs(x - r.x) < r.r && Math.hypot(x - r.x, z - r.z) < r.r) y = Math.max(y, r.top); return y; };
    /** How much higher the lens at (x, y, z) has to stand to see her knees (tx, ty, tz) over what's between. */
    const over = (x, y, z, tx, ty, tz) => { let up = 0; for (let k = 0; k < 18; k++) { const u = k / 20, t = top(x + (tx - x) * u, z + (tz - z) * u) + 0.18 - (y + (ty - y) * u); if (t > 0) up = Math.max(up, t / (1 - u)); } return up; };
    const place = (S, a, off, slide) => { const s = Math.sin(a), c = Math.cos(a); O.x = C.x + s * off + c * slide; O.z = C.z + c * off - s * slide; };
    return { C, top, over, at(w, q, s, dt) {
        const S = SHOTS[q % SHOTS.length], key = w.uid + ":" + q, cut = C.key !== key, gy = h(w.x, w.z), of = S.of === "sun" ? sAz : S.of === "earth" ? eAz : null;
        if (cut) {
            Object.assign(C, { key, face: w.yaw, x: w.x, z: w.z, hi: w.y, vx: 0, vz: 0, px: w.x, pz: w.z, lift: 0, t: 0 }); const first = (q * 7 + String(w.uid).length) % 2 ? 1 : -1; let best = 1e9;
            // the place it was meant for; if something stands there, the nearest one that is free
            for (const [i, [sd, da, k]] of [[1, 0, 1], [-1, 0, 1], [1, 0.45, 1], [-1, 0.45, 1], [1, -0.35, 0.8], [-1, -0.35, 0.8], [1, 0.9, 0.85], [-1, 0.9, 0.85]].entries()) { const side = first * sd, a = (of == null ? C.face : of) + (S.of === "earth" ? S.a + side * da * 0.55 : (S.a + da) * side), off = S.off * k; let bad = i * 0.12; for (const e of [-0.5, 0, 0.5]) { place(S, a, off, e * S.rail * side); bad += over(O.x, gy + S.up, O.z, w.x, gy + 0.45, w.z); } if (bad < best) { best = bad; C.side = side; C.a = a - (of == null ? C.face : of); C.off = off; } }
        } else {
            const v = Math.max(0.01, dt), j = Math.min(1, dt * 1.6), k = Math.min(1, dt * 1.9); C.vx += (clamp((w.x - C.px) / v, -5, 5) - C.vx) * j; C.vz += (clamp((w.z - C.pz) / v, -5, 5) - C.vz) * j; C.px = w.x; C.pz = w.z; C.x += (w.x + C.vx * 0.72 - C.x) * k; C.z += (w.z + C.vz * 0.72 - C.z) * k; C.hi += (w.y - C.hi) * Math.min(1, dt * 2.5); C.face += turn(w.yaw - C.face) * Math.min(1, dt * 0.35);
        }
        place(S, (of == null ? C.face : of) + C.a, C.off, (s / TIME.shot - 0.5) * S.rail * C.side); const feet = gy + Math.max(C.hi * 0.8, w.y - 0.5), y = Math.max(feet + S.up, h(O.x, O.z) + BELT), need = over(O.x, y, O.z, w.x, gy + w.y + 0.45, w.z); C.lift = cut ? need : C.lift + (Math.max(need, over(O.x + C.vx * 0.6, y, O.z + C.vz * 0.6, w.x, gy + w.y + 0.45, w.z)) - C.lift) * Math.min(1, dt * 3.2);
        // (something has come between them for good: another place, a cut)
        C.t += dt; if (C.lift > 2.2 && C.t > 1.5) C.key = ""; C.lift = Math.min(3.5, C.lift);
        const Y = y + C.lift; C.y = cut ? Y : C.y + (Y - C.y) * Math.min(1, dt * 5); O.y = Math.max(C.y, gy + w.y + BELT, top(O.x, O.z) + 0.3); O.lx = C.x; O.lz = C.z; O.ly = feet + S.at; O.fov = S.fov; O.id = S.id; O.cut = cut;
        // (the top of Earth and her feet in one picture, and room for the words under them)
        if (S.of === "earth") { const e = Math.asin(earth.y) + 0.085, f = Math.atan2(Math.max(0.6, O.y - feet), C.off), v = (e + f) / 0.70; O.fov = clamp(v * 57.3, 26, 52); O.ly = O.y + C.off * Math.tan(e - v / 2); } return O;
    } };
}
