// features/fivemin/atwheel.js — SOMEBODY AT THE WHEEL (season 2, 4.5): any of the people (street.js neighbor(i), people.js ima() …) gets both hands on one. Half asleep, quiet, nobody frightened.
//   const p = atWheel(neighbor(1));      p.steer = -1 … 1 (+: to their left, as with Platz)      p.does("yawn" | "nod" | "hello" | "two")   once, and the hands go back to the wheel by themselves; p.doing: which it is right now, or ""
//   p.rim: where the wheel's middle is in their own space (before their size is counted in: p.obj.localToWorld): put the wheel there, tilted by RIM.tilt. RIM: its radius, how far before and below the middle of the head, how far the top leans away
//   hello: a hand beside the head, its elbow bent, never a straight arm · two: two fingers come up, the hand stays on the wheel · curlers(): the man in curlers · cap(p): a shower cap for whoever has none of her own (ima); p.capped.dispose() when the scene is over
// Seated RIM.seat high; whoever puts the head on a point (events.js › seatIn) may shrink the legs.
import * as THREE from "three";
import { neighbor } from "./street.js";
const { sin, cos, min, max, PI } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
export const RIM = { r: 0.17, before: 0.38, below: 0.33, tilt: 0.45, seat: 0.47 };
/** seconds: up, stays, down */
const HOW = { yawn: [0.7, 1.5, 0.8], nod: [0.3, 0.25, 0.5], hello: [0.45, 1.5, 0.55], two: [0.22, 0.9, 0.35] }, FACE = { yawn: { open: 0.95, blink: 0.95, browL: 0.7, browR: 0.7 }, hello: { smile: 0.55, blink: 0.25, browL: 0.4, browR: 0.4 }, two: { smile: 0.4, blink: 0.30, browL: 0.25, browR: 0.25 }, nod: { smile: 0.35, blink: 0.35, browL: 0.2, browR: 0.2 } };
export const SLEEPY = { blink: 0.24, smile: 0.42, sad: 0.55, browL: 0.40, browR: 0.30, head: [0.03, 0, 0.03] };
export function atWheel(p, o = {}) {
    const R = { ...RIM, ...o }, s = p.obj.scale, hc = p.info.headc, hip = (R.seat + 0.085) / s.y - p.at0.hips.y, rim = p.rim = new THREE.Vector3(0, hc[1] + hip - R.below / s.y, hc[2] + R.before / s.z); p.steer = 0; p.doing = ""; let d = null;
    /** on the wheel at ten to two, and round with it */
    const grip = (g, a) => { const q = (g > 0 ? 0.30 : PI - 0.30) - a, x = R.r * cos(q), y = R.r * sin(q), c = cos(R.tilt), n = sin(R.tilt); return { h: [rim.x + (x + g * 0.014) / s.x, rim.y + (y * c - 0.030) / s.y, rim.z + (y * n - 0.058) / s.z], e: [g, -0.85, -0.35], f: [-0.30 * g, 0.62, 0.70], p: [-0.55 * g, -0.45, 0.66], g: 0.80, ix: 0.80, th: 0.62 }; };
    const head = (x, y, z) => [x / s.x, hc[1] + hip + y / s.y, hc[2] + z / s.z];
    const at = { hello: g => ({ h: head(g * 0.25, -0.085, 0.13), e: [g * 0.8, -1, -0.35], f: [g * 0.10, 1, 0.05], p: [0, 0.02, 1], g: 0.10, ix: 0.05, th: 0.12 }), yawn: g => ({ h: head(g * 0.035, -0.150, 0.215), e: [g, -1, 0], f: [-0.85 * g, 0.45, 0], p: [0, 0.1, -1], g: 0.18, ix: 0.15, th: 0.2 }) };
    const live = S => {
        const a = cl(p.steer, -1, 1); S.L = grip(1, a * 0.62); S.R = grip(-1, a * 0.62); S.head[1] += 0.34 * a; S.chest[1] += 0.05 * a; S.head[2] -= 0.04 * a; if (!d) return; const [i, k, u] = HOW[d.n], w = d.t < i ? ease(d.t / i) : d.t < i + k ? 1 : 1 - ease((d.t - i - k) / u), h = S[d.g > 0 ? "L" : "R"];
        if (d.n === "nod") { S.head[0] += 0.20 * w; S.neck[0] += 0.05 * w; return; }
        if (d.n === "two") { h.ix = 0.80 - 0.76 * w; h.g = 0.80 - 0.30 * w; h.f = mix(h.f, [-0.15 * d.g, 0.95, 0.30], w); h.h[1] += 0.012 * w; S.head[0] += 0.07 * w; return; }
        const t = at[d.n](d.g); if (d.n === "hello") t.h[0] += d.g * 0.012 * sin(max(0, d.t - i) * 5) * w; h.h = mix(h.h, t.h, w); h.h[2] += 0.05 * sin(PI * w); for (const c of ["e", "f", "p"]) h[c] = mix(h[c], t[c], w); for (const c of ["g", "ix", "th"]) h[c] += (t[c] - h[c]) * w; if (d.n === "yawn") { S.head[0] -= 0.13 * w; S.chest[0] -= 0.05 * w; }
    };
    p.def = { ...p.def, seat: "wheel", poses: { ...p.def.poses, wheel: { ...p.def.poses.sit, hips: [0, hip, 0], spine: [0.02, 0, 0], chest: [0.04, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], live } } }; p.face_.own = { ...p.face_.own, sleepy: SLEEPY, ...Object.fromEntries(Object.entries(FACE).map(([k, v]) => ["w" + k, v])) };
    const was = p.update.bind(p); p.update = (dt, q = {}) => { if (d) { d.t += dt; const [i, k, u] = HOW[d.n]; if (d.t > i + k && !d.back) { d.back = true; p.feel("sleepy"); } if (d.t > i + k + u) { d = null; p.doing = ""; } } return was(dt, q); };
    /** side: 1 their left hand (that's where the side window is), -1 the right */
    p.does = (n, side = n === "yawn" ? -1 : 1) => { if (!HOW[n]) { console.error("[story] nobody does that at a wheel:", n); return p; } d = { n, t: 0, g: side }; p.doing = n; p.feel("w" + n); return p; };
    p.pose("wheel", 0); p.feel("sleepy"); p.update(0, {}); return p;
}
/** He has forgotten that they're in: a robe, pajamas, a beard */
export const curlers = () => neighbor(1).wear({ bald: false, curls: true });
/** A shower cap over all her hair, puffed up, with a frill at the edge: one draw */
export function cap(p, color = "#8ed0d6") {
    const n = 44, pts = [[0.004, 0.262], [0.075, 0.256], [0.150, 0.228], [0.205, 0.172], [0.228, 0.110], [0.226, 0.062], [0.210, 0.036], [0.236, 0.016], [0.230, 0.008], [0.206, 0.028]].reverse().map(q => new THREE.Vector2(...q)), g = new THREE.LatheGeometry(pts, n), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z), k = y > 0.03 ? 1 + 0.030 * sin(a * 11) * cl(r / 0.15) : 1 + 0.045 * sin(a * 11); P.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.35, side: THREE.DoubleSide })), hc = p.info.headc, b = p.at0.head; m.name = "ShowerCap"; m.castShadow = true; m.position.set(0, hc[1] - b.y + 0.030, hc[2] - b.z); m.rotation.x = -0.34; m.scale.set(0.97, 0.88, 0.97); p.wear({ hair: false }); p.B.head.add(m); p.capped = { mesh: m, dispose() { g.dispose(); m.material.dispose(); } }; return p;
}
