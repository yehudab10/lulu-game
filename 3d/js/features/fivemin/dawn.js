// features/fivemin/dawn.js — UP TOO EARLY, ON THE SIDEWALK (season 2, 4.5): a neighbor in a robe and slippers. Half asleep, quiet, nobody frightened. Whoever sits at a wheel: atwheel.js.
//   const p = dawn(neighbor(0), "thermos" | "cat" | null);      p.update(dt, { walk: metres a second (SHUFFLE is right) })      where they go is the scene's: move p.obj as they walk
//   p.does("yawn" | "nod" | "shut")   once, then as before; p.doing: which it is right now, or ""      nod: also while walking      yawn: walking, too
//   shut: the car door, softly, with two hands: they stand before it, the door's edge SHUT.z in front of them and SHUT.y high; p.push: 0 … 1, how far they've pushed it (the scene moves the door by it, and it's shut at SHUT.at seconds); then a moment with their hands on it
//   p.takes("cat" | "thermos" | null): under their left arm from now on      p.free(): the scene is over
//   (a cup from window to window: atwheel.js)
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const { sin, cos, min, max, PI } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), C = new THREE.Color();
export const SHUFFLE = 0.42, SHUT = { z: 0.34, y: 0.98, at: 1.5 };
const HOW = { yawn: [0.8, 1.6, 0.9], nod: [0.3, 0.3, 0.6], shut: [0.5, 2.2, 0.7] }, FACE = { yawn: { open: 0.95, blink: 0.95, browL: 0.7, browR: 0.7 }, nod: { smile: 0.40, blink: 0.30, sad: 0.30, browL: 0.3, browR: 0.3 }, shut: { press: 0.35, sad: 0.40, browL: 0.55, browR: 0.55, blink: 0.10 } };
export const SLEEPY = { blink: 0.24, smile: 0.36, sad: 0.50, browL: 0.36, browR: 0.26, head: [0.05, 0, 0.04] };
let MAT = null, KEEP = null; const mat = () => MAT || (MAT = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), { name: "DawnThings" }));
const part = (g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(col); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
const ball = (a, b, c, col, x, y, z, rx, ry, rz) => part(new THREE.SphereGeometry(1, 12, 8).scale(a, b, c), col, x, y, z, rx, ry, rz), cyl = (a, b, h, col, x, y, z, rx, ry, rz) => part(new THREE.CylinderGeometry(a, b, h, 12), col, x, y, z, rx, ry, rz), one = l => { const g = mergeGeometries(l); l.forEach(q => q.dispose()); return g; };
/** Both lie along z, the front is +z, 0 is where the arm holds them. The cat sleeps: it hangs there, and doesn't mind. */
const things = () => KEEP || (KEEP = {
    thermos: one([cyl(0.040, 0.040, 0.20, "#b8463c", 0, 0, -0.02, PI / 2), cyl(0.034, 0.040, 0.022, "#d8dcdf", 0, 0, 0.090, PI / 2), cyl(0.036, 0.036, 0.065, "#e7e2d4", 0, 0, 0.130, PI / 2), cyl(0.041, 0.041, 0.012, "#d8dcdf", 0, 0, -0.125, PI / 2)]),
    cat: one([ball(0.082, 0.078, 0.175, "#d98f4e", 0, -0.01, -0.02), ball(0.050, 0.040, 0.10, "#f4e6cf", 0, -0.055, 0.03), ball(0.070, 0.064, 0.064, "#d98f4e", 0, 0.012, 0.195), ball(0.034, 0.024, 0.026, "#f4e6cf", 0, -0.010, 0.245), ball(0.008, 0.006, 0.006, "#c8716a", 0, 0.002, 0.270),
        ...[1, -1].flatMap(s => [part(new THREE.ConeGeometry(0.026, 0.050, 4), "#c47c3e", s * 0.040, 0.078, 0.190, -0.15, 0, -s * 0.25), ball(0.014, 0.003, 0.004, "#5b3a22", s * 0.028, 0.018, 0.254, 0, s * 0.35, s * -0.10), ball(0.022, 0.060, 0.024, "#d98f4e", s * 0.045, -0.095, 0.105, 0.15), ball(0.020, 0.018, 0.026, "#f4e6cf", s * 0.045, -0.150, 0.112), ball(0.026, 0.075, 0.032, "#d98f4e", s * 0.045, -0.095, -0.150, -0.20), ball(0.021, 0.017, 0.028, "#f4e6cf", s * 0.045, -0.165, -0.130)]),
        ball(0.018, 0.115, 0.020, "#c47c3e", 0.01, -0.110, -0.205, 0.25, 0, 0.1)]),
    cup: one([part(new THREE.CylinderGeometry(0.036, 0.029, 0.082, 14, 1, true), "#f3eee2", 0, 0.041, 0), cyl(0.029, 0.029, 0.004, "#f3eee2", 0, 0.002, 0), cyl(0.033, 0.033, 0.003, "#5b3a26", 0, 0.068, 0), part(new THREE.TorusGeometry(0.022, 0.006, 6, 12, PI), "#f3eee2", 0.034, 0.042, 0, 0, 0, -PI / 2)]),
});
export const mesh = n => { const m = new THREE.Mesh(things()[n], mat()); m.name = "Dawn" + n; m.castShadow = true; return m; };
export function dawn(p, holds = null) {
    const D = p.def, s0 = D.poses.stand, w0 = D.poses.walk, hc = p.info.headc, head = (x, y, z) => [x, hc[1] + y, hc[2] + z]; let d = null, thing = null, on = null; p.doing = ""; p.push = 0;
    /** the left arm round what's under it: the elbow out, the hand below it, in front */
    const UNDER = { thermos: { h: [0.225, 0.945, 0.220], e: [1, -0.6, -0.9], f: [-0.25, 0.25, 0.95], p: [-0.80, 0.55, 0.05], g: 0.45 }, cat: { h: [0.150, 0.930, 0.235], e: [1, -0.5, -0.7], f: [-0.80, 0.15, 0.55], p: [-0.15, 0.95, -0.1], g: 0.15 } }, AT = { thermos: [0.250, 1.040, 0.170, -0.22, -0.16], cat: [0.225, 1.045, 0.090, 0.02, -0.12] };
    const HANG = { h: [-0.285, 0.830, 0.050], e: [-0.6, 0, -1], g: 0.3, free: true }, live = S => {
        if (on) S.L = { ...UNDER[on], h: UNDER[on].h.slice() }; if (!d) return; const [i, k, u] = HOW[d.n], w = d.t < i ? ease(d.t / i) : d.t < i + k ? 1 : 1 - ease((d.t - i - k) / u), go = (H, t) => { const h = S[H]; h.h = mix(h.h, t.h, w); h.h[2] += 0.06 * sin(PI * w); for (const c of ["e", "f", "p"]) h[c] = h[c] ? mix(h[c], t[c], w) : t[c]; for (const c of ["g", "th"]) h[c] = (h[c] ?? 0.25) + (t[c] - (h[c] ?? 0.25)) * w; h.ix = h.g; if (w > 0.3) h.free = false; };
        if (d.n === "nod") { S.head[0] += 0.22 * w; S.neck[0] += 0.05 * w; } else if (d.n === "yawn") { go("R", { h: head(-0.040, -0.150, 0.215), e: [-1, -1, 0], f: [0.85, 0.45, 0], p: [0, 0.1, -1], g: 0.18, th: 0.2 }); S.head[0] -= 0.14 * w; S.chest[0] -= 0.07 * w; }
        else { const q = p.push = ease((d.t - i) / (SHUT.at - i)), rest = ease((d.t - SHUT.at - 0.3) / 0.8) * w, z = SHUT.z - 0.075 - 0.05 * (1 - q); for (const g of [1, -1]) go(g > 0 ? "L" : "R", { h: [g * 0.105, SHUT.y - 0.03, z], e: [g, -0.8, -0.4], f: [-0.12 * g, 0.97, 0.20], p: [0, -0.15, 1], g: 0.06, th: 0.1 }); S.spine[0] += (0.05 + 0.07 * q) * w; S.head[0] += 0.10 * w - 0.03 * rest; }
    };
    const walk = { ...w0, live }, stand = { ...s0, L: HANG_L(HANG), R: HANG, live }; walk.L = HANG_L(HANG); walk.R = HANG; p.def = { ...D, poses: { ...D.poses, stand, walk }, step: { ...D.step, stride: min(D.step.stride, 0.34), lift: 0.007, roll: 0.03 } }; p.face_.own = { ...p.face_.own, sleepy: SLEEPY, ...Object.fromEntries(Object.entries(FACE).map(([k, v]) => ["w" + k, v])) };
    p.takes = n => { if (thing) thing.removeFromParent(); thing = null; on = n; if (n) { thing = mesh(n); const [x, y, z, rx, ry] = AT[n], b = p.at0.chest; thing.position.set(x - b.x, y - b.y, z - b.z); thing.rotation.set(rx, ry, 0); p.B.chest.add(thing); } return p; };
    const was = p.update.bind(p); p.update = (dt, q = {}) => { if (d) { d.t += dt; const [i, k, u] = HOW[d.n]; if (d.t > i + k && !d.back) { d.back = true; p.feel("sleepy"); } if (d.t > i + k + u) { d = null; p.doing = ""; } } if (thing && on === "cat") thing.scale.y = 1 + 0.018 * sin(p.t * 1.7); return was(dt, q); };
    p.does = n => { if (!HOW[n]) { console.error("[story] nobody does that on the sidewalk:", n); return p; } if (n === "shut" && on) p.takes(null); d = { n, t: 0 }; p.doing = n; p.push = 0; p.feel("w" + n); return p; };
    p.free = () => p.takes(null); p.cur = null; p.pose("stand", 0); p.takes(holds); p.feel("sleepy"); p.update(0, {}); return p;
}
const HANG_L = q => ({ ...q, h: [-q.h[0], q.h[1], q.h[2]], e: [-q.e[0], q.e[1], q.e[2]] });
