// features/fivemin/atwheel.js — SOMEBODY AT THE WHEEL (season 2, 4.5): any of the people (street.js neighbor(i), people.js ima() …) gets both hands on one. Half asleep, quiet, nobody frightened.
//   const p = atWheel(neighbor(1));      p.steer = -1 … 1 (+: to their left, as with Platz)      p.does("yawn" | "nod" | "hello" | "two")   once, and the hands go back to the wheel by themselves; p.doing: which it is right now, or ""
//   p.rim: where the wheel's middle is in their own space (before their size is counted in: p.obj.localToWorld): put the wheel there, tilted by RIM.tilt. RIM: its radius, how far before and below the middle of the head, how far the top leans away
//   hello: a hand beside the head, its elbow bent, never a straight arm · two: two fingers come up, the hand stays on the wheel · curlers(): the man in curlers · cap(p): a shower cap for whoever has none of her own (ima); p.capped.dispose() when the scene is over
//   A CUP from window to window: p.does("gives", side, reach) and, at the same moment, the other one .does("gets", side, reach). side: 1 out of their left window, -1 the right one · reach: how far from the middle of the head the two hands meet (0.62: two heads 1.24 m apart; both lean over, elbows bent). At CUP.at seconds it changes hands.
//   p.cup("L" | "R" | null): it's in that hand from now on, held warm before the chest (whoever got one has it) · p.does("sip")
// Seated RIM.seat high; whoever puts the head on a point (events.js › seatIn) may shrink the legs.
import * as THREE from "three";
import { neighbor } from "./street.js";
import { mesh } from "./dawn.js";
const { sin, cos, min, max, PI } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
export const RIM = { r: 0.17, before: 0.38, below: 0.33, tilt: 0.45, seat: 0.47 };
export const CUP = { at: 1.55, reach: 0.62 };
/** seconds: up, stays, down */
const HOW = { yawn: [0.7, 1.5, 0.8], nod: [0.3, 0.25, 0.5], hello: [0.45, 1.5, 0.55], two: [0.22, 0.9, 0.35], gives: [0.9, 1.3, 0.9], gets: [0.9, 1.3, 0.9], sip: [0.6, 0.9, 0.6] }, FACE = { gives: { smile: 0.45, sad: 0.3, browL: 0.3, browR: 0.3 }, gets: { smile: 0.55, sad: 0.4, browL: 0.5, browR: 0.5 }, sip: { blink: 1, smile: 0.35, browL: 0.35, browR: 0.35 }, yawn: { open: 0.95, blink: 0.95, browL: 0.7, browR: 0.7 }, hello: { smile: 0.55, blink: 0.25, browL: 0.4, browR: 0.4 }, two: { smile: 0.4, blink: 0.30, browL: 0.25, browR: 0.25 }, nod: { smile: 0.35, blink: 0.35, browL: 0.2, browR: 0.2 } };
export const SLEEPY = { blink: 0.24, smile: 0.42, sad: 0.55, browL: 0.40, browR: 0.30, head: [0.03, 0, 0.03] };
export function atWheel(p, o = {}) {
    const R = { ...RIM, ...o }, s = p.obj.scale, hc = p.info.headc, hip = (R.seat + 0.085) / s.y - p.at0.hips.y, rim = p.rim = new THREE.Vector3(0, hc[1] + hip - R.below / s.y, hc[2] + R.before / s.z); p.steer = 0; p.doing = ""; let d = null, cup = null, at_ = null;
    /** on the wheel at ten to two, and round with it */
    const grip = (g, a) => { const q = (g > 0 ? 0.30 : PI - 0.30) - a, x = R.r * cos(q), y = R.r * sin(q), c = cos(R.tilt), n = sin(R.tilt); return { h: [rim.x + (x + g * 0.014) / s.x, rim.y + (y * c - 0.030) / s.y, rim.z + (y * n - 0.058) / s.z], e: [g, -0.85, -0.35], f: [-0.30 * g, 0.62, 0.70], p: [-0.55 * g, -0.45, 0.66], g: 0.80, ix: 0.80, th: 0.62 }; };
    const head = (x, y, z) => [x / s.x, hc[1] + hip + y / s.y, hc[2] + z / s.z];
    const at = { hello: g => ({ h: head(g * 0.25, -0.085, 0.13), e: [g * 0.8, -1, -0.35], f: [g * 0.10, 1, 0.05], p: [0, 0.02, 1], g: 0.10, ix: 0.05, th: 0.12 }), yawn: g => ({ h: head(g * 0.035, -0.150, 0.215), e: [g, -1, 0], f: [-0.85 * g, 0.45, 0], p: [0, 0.1, -1], g: 0.18, ix: 0.15, th: 0.2 }) };
    /** the cup, upright in the hand; at 0: held before the chest; the hand comes from below */
    const warm = g => ({ h: head(g * 0.085, -0.330, 0.200), e: [g, -1, -0.2], f: [-0.75 * g, 0.20, 0.55], p: [-0.55 * g, 0.05, -0.80], g: 0.50, ix: 0.50, th: 0.4 }), out = (g, far) => ({ h: head(g * (far - 0.095), -0.215, 0.245), e: [0.25 * g, -1, -0.55], f: [0.90 * g, 0.10, 0.40], p: [0.40 * g, 0.05, -0.90], g: 0.50, ix: 0.50, th: 0.4 }), put = (h, t, w) => { h.h = mix(h.h, t.h, w); for (const c of ["e", "f", "p"]) h[c] = mix(h[c], t[c], w); for (const c of ["g", "ix", "th"]) h[c] += (t[c] - h[c]) * w; };
    p.cup = H => { if (cup) cup.removeFromParent(); at_ = H; if (H) { cup = cup || mesh("cup"); p.obj.add(cup); } return p; }; const up = new THREE.Vector3();
    const live = S => {
        const a = cl(p.steer, -1, 1); S.L = grip(1, a * 0.62); S.R = grip(-1, a * 0.62); S.head[1] += 0.34 * a; S.chest[1] += 0.05 * a; S.head[2] -= 0.04 * a; if (at_) put(S[at_], warm(at_ === "L" ? 1 : -1), 1); if (!d) return; const [i, k, u] = HOW[d.n], w = d.t < i ? ease(d.t / i) : d.t < i + k ? 1 : 1 - ease((d.t - i - k) / u), h = S[d.g > 0 ? "L" : "R"];
        if (d.n === "nod") { S.head[0] += 0.20 * w; S.neck[0] += 0.05 * w; return; }
        if (d.n === "two") { h.ix = 0.80 - 0.76 * w; h.g = 0.80 - 0.30 * w; h.f = mix(h.f, [-0.15 * d.g, 0.95, 0.30], w); h.h[1] += 0.012 * w; S.head[0] += 0.07 * w; return; }
        if (d.n === "sip") { if (at_) { put(S[at_], { ...warm(at_ === "L" ? 1 : -1), h: head(at_ === "L" ? 0.075 : -0.075, -0.150, 0.225) }, w); S.head[0] -= 0.10 * w; } return; }
        if (d.n === "gives" || d.n === "gets") { put(h, out(d.g, d.far), w); const k = w * cl((d.far - 0.34) / 0.28); S.turn[2] -= 0.13 * d.g * k; S.spine[2] -= 0.14 * d.g * k; S.chest[2] -= 0.12 * d.g * k; S.head[2] += 0.22 * d.g * k; S.head[1] += 0.42 * d.g * w; S.hips[0] += 0.03 * d.g * k; return; }
        const t = at[d.n](d.g); if (d.n === "hello") t.h[0] += d.g * 0.012 * sin(max(0, d.t - i) * 5) * w; h.h = mix(h.h, t.h, w); h.h[2] += 0.05 * sin(PI * w); for (const c of ["e", "f", "p"]) h[c] = mix(h[c], t[c], w); for (const c of ["g", "ix", "th"]) h[c] += (t[c] - h[c]) * w; if (d.n === "yawn") { S.head[0] -= 0.13 * w; S.chest[0] -= 0.05 * w; }
    };
    p.def = { ...p.def, seat: "wheel", poses: { ...p.def.poses, wheel: { ...p.def.poses.sit, hips: [0, hip, 0], spine: [0.02, 0, 0], chest: [0.04, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], live } } }; p.face_.own = { ...p.face_.own, sleepy: SLEEPY, ...Object.fromEntries(Object.entries(FACE).map(([k, v]) => ["w" + k, v])) };
    const was = p.update.bind(p); p.update = (dt, q = {}) => { if (d) { d.t += dt; const [i, k, u] = HOW[d.n], c = d.t > CUP.at && !d.passed; if (c && d.n === "gives") { d.passed = true; p.cup(null); } if (c && d.n === "gets") { d.passed = true; p.cup(d.g > 0 ? "L" : "R"); } if (d.t > i + k && !d.back) { d.back = true; p.feel("sleepy"); } if (d.t > i + k + u) { d = null; p.doing = ""; } } const r = was(dt, q); if (cup && at_) { const W = p.world()["prop" + at_]; cup.position.copy(W.p); cup.scale.set(1 / s.x, 1 / s.y, 1 / s.z); up.set(0, -0.040 / s.y, 0); cup.position.add(up); cup.rotation.x = p.doing === "sip" ? -0.5 * sin(PI * cl(d ? d.t / 2.1 : 0)) : 0; } return r; };
    /** side: 1 their left hand (that's where the side window is), -1 the right */
    p.does = (n, side = n === "yawn" ? -1 : 1, far = CUP.reach) => { if (!HOW[n]) { console.error("[story] nobody does that at a wheel:", n); return p; } d = { n, t: 0, g: side, far }; if (n === "gives" && !at_) p.cup(side > 0 ? "L" : "R"); p.doing = n; p.feel("w" + n); return p; };
    p.pose("wheel", 0); p.feel("sleepy"); p.update(0, {}); return p;
}
/** He has forgotten that they're in: a robe, pajamas, a beard */
export const curlers = () => neighbor(1).wear({ bald: false, curls: true });
/** A shower cap over all her hair, puffed up, with a frill at the edge: one draw */
export function cap(p, color = "#8ed0d6") {
    const n = 44, pts = [[0.004, 0.262], [0.075, 0.256], [0.150, 0.228], [0.205, 0.172], [0.228, 0.110], [0.226, 0.062], [0.210, 0.036], [0.236, 0.016], [0.230, 0.008], [0.206, 0.028]].reverse().map(q => new THREE.Vector2(...q)), g = new THREE.LatheGeometry(pts, n), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z), k = y > 0.03 ? 1 + 0.030 * sin(a * 11) * cl(r / 0.15) : 1 + 0.045 * sin(a * 11); P.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.35, side: THREE.DoubleSide })), hc = p.info.headc, b = p.at0.head; m.name = "ShowerCap"; m.castShadow = true; m.position.set(0, hc[1] - b.y + 0.030, hc[2] - b.z); m.rotation.x = -0.34; m.scale.set(0.97, 0.88, 0.97); p.wear({ hair: false }); p.B.head.add(m); p.capped = { mesh: m, dispose() { g.dispose(); m.material.dispose(); } }; return p;
}
