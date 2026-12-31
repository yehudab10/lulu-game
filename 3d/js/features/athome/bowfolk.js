// features/athome/bowfolk.js — THE PEOPLE WITH THE WATERING CANS (chapter 6, 6.3): two on the inner side of the big bow's right loop, head down, and two on its end below them, right way up. Four slim house fronts, a door in each; whoever comes out waters what stands at their step. The water runs to each one's own feet.
//     const Y = bowFolk(W, { low })     W: bigbow.js · Y.play(t): seconds since the ribbon gave way: the doors, coming out, watering (OUT) · Y.says(0 … 3 | -1): who has the word · Y.eyes(k): 0 … 1: they've stopped looking at their flowers and look up, and there's somebody · Y.at(i, o): the middle of number i, in the view's own meters · Y.ups(i): which way up they are: -1 head down · Y.update(dt)
// WHICH WAY UP is all this is about: so they don't lean with the road but stand nearly straight, head down or head up, and one sees them from the side: the can, the water, the flowers.
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { parts, litBy } from "./bigbow.js";
import { N } from "./ribbon.js";
const V3 = THREE.Vector3, PI = Math.PI, Y1 = new V3(0, 1, 0), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), W1 = "#ffffff";
/** one meter of theirs in the view's own */
const M = 0.192;
/** when the first door opens, and the others: the one on the upside-down side is alone for a while */
export const OUT = [1.0, 2.5, 2.8, 3.2];
/** node of the house's front · which way it looks along the line · the inner side? · how far out on the edge, and its house (so that no car goes through it) · hair (and over 0.5 in trousers) · clothes · the front */
const WHO4 = [{ i: 43.6, d: 1, in: 1, v: 0.45, h: 0.40, z: 0.9, c: "#4f8fa8", f: "#c9785f" }, { i: 49.4, d: -1, in: 1, v: 0.45, h: 0.40, z: 0.4, c: "#e0a040", f: "#d9a884" }, { i: 6.6, d: -1, in: 0, v: 0.47, h: 0.57, z: 0.1, c: "#c8506a", f: "#e2b88e" }, { i: 0.7, d: 1, in: 0, v: 0.47, h: 0.57, z: 0.6, c: "#6f9a5c", f: "#b56a58" }];
/** a figure in its own meters, looking to +z: a can in both hands, elbows bent, and the water that comes out of it */
function figure(low) {
    const b = new Bag(), c = new Bag(), sk = new Bag(), tr = new Bag(), hd = new Bag(), hr = new Bag(), mo = new Bag(), n = low ? 8 : 12, skin = "#f3d0b4", can = "#4f9a8c";
    for (const x of [-0.10, 0.10]) { b.box(0.11, 0.09, 0.26, "#5a4640", x, 0.045, 0.03); tr.cyl(0.085, 0.070, 0.74, "#5c6484", x, 0.45, 0, 0, 0, 0, n); } sk.cyl(0.16, 0.30, 0.62, "#6a5a8c", 0, 0.56, 0, 0, 0, 0, n + 2).cyl(0.045, 0.040, 0.30, skin, -0.09, 0.18, 0, 0, 0, 0, 6).cyl(0.045, 0.040, 0.30, skin, 0.09, 0.18, 0, 0, 0, 0, 6);
    c.cyl(0.155, 0.190, 0.56, W1, 0, 1.06, 0, 0, 0, 0, n).ball(0.165, 0.09, 0.14, W1, 0, 1.33, 0, n); for (const g of [-1, 1]) c.rod([g * 0.17, 1.31, 0], [g * 0.24, 1.03, 0.10], 0.055, W1, 6).rod([g * 0.24, 1.03, 0.10], [g * 0.08, 1.08, 0.34], 0.047, W1, 6).ball(0.050, 0.050, 0.050, skin, g * 0.06, 1.09, 0.37, 6);
    b.cyl(0.045, 0.05, 0.10, skin, 0, 1.41, 0, 0, 0, 0, 7).cyl(0.115, 0.125, 0.23, can, 0, 0.99, 0.46, 0.35, 0, 0, n + 1).add(new THREE.TorusGeometry(0.115, 0.017, 4, 9, PI), "#3d7d72", 0, 1.07, 0.40, 0.35, PI / 2, 0).rod([0, 0.96, 0.55], [0, 1.09, 0.86], 0.024, can, 6).cyl(0.055, 0.026, 0.05, "#e8c35c", 0, 1.11, 0.89, 1.25, 0, 0, 8);
    hd.ball(0.150, 0.170, 0.150, skin, 0, 1.58, 0.01, n + 1).ball(0.026, 0.026, 0.036, "#eab79a", 0, 1.57, 0.165, 6); for (const g of [-1, 1]) hd.ball(0.017, 0.024, 0.012, "#33262a", g * 0.055, 1.605, 0.146, 6).ball(0.034, 0.022, 0.012, "#ee9f8c", g * 0.088, 1.550, 0.122, 6).ball(0.024, 0.035, 0.025, skin, g * 0.150, 1.575, 0, 5); mo.ball(0.040, 0.024, 0.012, "#8a3038", 0, 1.505, 0.146, 8);
    hr.ball(0.162, 0.125, 0.160, W1, 0, 1.660, -0.022, n + 1).ball(0.075, 0.070, 0.070, W1, 0, 1.700, -0.150, 7);
    const l = { 0: b, 1: c, 9: mo, 11: hd, 12: sk, 13: tr, 14: hr }; for (let i = 0; i < 12; i++) l[15 + i / 12.5] = new Bag().add(new THREE.OctahedronGeometry(0.020), i % 3 ? "#d4ecf6" : "#ffffff"); return parts(l);
}
const MOVES = `float k9 = cos(how.y * 0.62), s9 = -sin(how.y * 0.62);
    if (part > 14.5 && part < 16.0) { float f = fract(part + uClock * 1.35); transformed = how.x > 0.5 ? transformed * vec3(1.0, 1.7, 1.0) + vec3(0.03 * sin(part * 90.0), 1.12 - 0.06 * f - 0.66 * f * f, 0.93 + 0.27 * f) : vec3(0.0, 0.9, 0.46); }
    if (part > 11.5 && part < 12.5 && how.z > 0.5 || part > 12.5 && part < 13.5 && how.z < 0.5) transformed = vec3(0.0, 0.9, 0.0);
    if (part > 8.5 && part < 9.5) transformed = vec3(0.0, 1.505, 0.146) + (transformed - vec3(0.0, 1.505, 0.146)) * vec3(1.0 - 0.25 * how.w, 0.45 + 1.5 * how.w, 1.0);
    if (part > 8.5 && part < 9.5 || part > 10.5 && part < 11.5 || part > 13.5 && part < 14.5) { vec3 h9 = transformed - vec3(0.0, 1.42, 0.0); transformed = vec3(h9.x, 1.42 + h9.y * k9 - h9.z * s9, h9.y * s9 + h9.z * k9); }`, HAIR = "if (part > 13.5 && part < 14.5) dye = how.z < 0.33 ? vec3(0.07, 0.03, 0.02) : how.z < 0.5 ? vec3(0.50, 0.20, 0.06) : how.z < 0.8 ? vec3(0.22, 0.10, 0.05) : vec3(0.72, 0.70, 0.68);";
/** a slim front, the door in it, one step, and a tub of flowers two meters off */
function front(low) {
    const b = new Bag(), c = new Bag(), leaf = new Bag(); c.box(1.16, 2.75, 0.55, W1, 0, 1.375, -0.30); b.box(1.32, 0.16, 0.74, "#f0dcc0", 0, 2.80, -0.28).box(0.86, 0.14, 0.42, "#e0d0c0", 0, 0.07, 0.20).box(0.86, 1.86, 0.05, "#efe0cc", 0, 1.06, -0.015).box(0.68, 1.68, 0.05, "#ffd58a", 0, 0.98, 0.0).box(0.30, 0.10, 0.30, "#ffe9b8", 0, 2.12, 0.10); for (const x of [-1, 1]) b.box(0.05, 0.86, 0.36, "#efe0cc", x * 0.580, 1.62, -0.30).box(0.05, 0.70, 0.24, "#ffcf7a", x * 0.590, 1.62, -0.30);
    leaf.box(0.68, 1.66, 0.05, "#8a4a3a", 0.0, 0.97, 0.05).ball(0.035, 0.035, 0.035, "#f2cc70", 0.24, 0.95, 0.09, 6);
    b.cyl(0.21, 0.16, 0.30, "#b9684a", 0, 0.15, 2.15, 0, 0, 0, 9).ball(0.20, 0.06, 0.20, "#5a4034", 0, 0.29, 2.15, 8); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = i ? 0.13 : 0, h = 0.44 + 0.05 * (i % 3); b.rod([Math.cos(a) * q * 0.6, 0.28, 2.15 + Math.sin(a) * q * 0.6], [Math.cos(a) * q, h, 2.15 + Math.sin(a) * q], 0.012, "#5f8f4a", 4).ball(0.058, 0.045, 0.058, ["#f0705c", "#ffd860", "#f4a0c0"][i % 3], Math.cos(a) * q, h + 0.02, 2.15 + Math.sin(a) * q, low ? 5 : 7); } return parts({ 0: b, 1: c, 6: leaf });
}
const DOOR = "if (part > 5.5 && part < 6.5) { float a = -how.x * 1.9, x9 = transformed.x + 0.34, z9 = transformed.z - 0.03; transformed.x = -0.34 + x9 * cos(a) + z9 * sin(a); transformed.z = 0.03 - x9 * sin(a) + z9 * cos(a); }";
export function bowFolk(W, { low = false } = {}) {
    const n = WHO4.length, U = { uClock: W.clock, uUp: { value: 1 } }, tint = new THREE.Color(), make = (geo, name, more, moves) => { const m = W.mine(litBy(W.mat.color, U, more, moves)), I = W.mine(new THREE.InstancedMesh(W.mine(geo), m, n)); I.name = name; I.frustumCulled = false; I.castShadow = I.receiveShadow = false; I.how = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); I.geometry.setAttribute("how", I.how); I.visible = false; W.obj.add(I); return I; }, P = make(figure(low), "Watering", HAIR, MOVES), H = make(front(low), "Stoops", "", DOOR); WHO4.forEach((w, i) => { P.setColorAt(i, tint.set(w.c)); H.setColorAt(i, tint.set(w.f)); });
    const o = { p: new V3(), t: new V3(), n: new V3(), w: new V3() }, up = new V3(), fw = new V3(), sd = new V3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), sc = new V3(), mids = WHO4.map(() => new V3()); let t = -1, who = -1, look = 0, lk = 0, time = 0; const mouth = new Float32Array(n);
    /** d meters (theirs) from the front of number i, turned by `turn` */
    const stand = (I, i, d, turn = 0, k = 1, hop = 0, v = WHO4[i].v) => {
        const w = WHO4[i], j = cl(w.i, 0, N - 1.01), a = W.F[Math.floor(j)].p, b = W.F[Math.floor(j) + 1].p, s = (w.i + w.d * d * M / Math.max(0.05, a.distanceTo(b))) / (N - 1); W.spot(s, v, w.in, o); up.copy(o.n).multiplyScalar(0.55); up.y += w.in ? -1 : 1; up.normalize(); fw.copy(o.t).multiplyScalar(w.d); fw.addScaledVector(up, -fw.dot(up)).normalize(); sd.crossVectors(up, fw); m4.makeBasis(sd, up, fw); q.setFromRotationMatrix(m4); if (turn) q.multiply(qy.setFromAxisAngle(Y1, turn)); o.p.addScaledVector(up, hop * M); I.setMatrixAt(i, m4.compose(o.p, q, sc.setScalar(M * k))); return o.p;
    };
    const Y = { P, H, M, get t() { return t; }, ups: i => (WHO4[i].in ? -1 : 1), play(s) { t = s; return Y; }, says(i) { who = i; return Y; }, eyes(k) { look = k; return Y; }, at(i, to) { return to.copy(mids[i]); },
        update(dt) {
            time += dt; const on = t >= 0; P.visible = H.visible = on; if (!on) return; t += dt; lk += (look - lk) * (1 - Math.exp(-dt * 5));
            WHO4.forEach((w, i) => {
                const e = t - OUT[i], g = ease((e - 0.35) / 1.1), grows = ease(t / 0.6), bob = g > 0 && g < 1 ? Math.abs(Math.sin((e - 0.35) * 11)) * 0.05 : 0; stand(H, i, 0, 0, Math.max(0.001, grows), 0, w.h); H.how.setX(i, ease(e / 0.35));
                // (whoever looks at whom: toward the glass a little, so that one sees a face)
                const face = w.d * (0.14 + 0.22 * lk) * g, p = stand(P, i, 0.15 + 0.82 * g, face, e > 0.3 ? 1 : 0.001, bob); mids[i].copy(p).addScaledVector(up, 0.85 * M); mouth[i] += ((who === i ? 0.5 + 0.5 * Math.sin(time * 17 + Math.sin(time * 7) * 2) : 0) - mouth[i]) * (1 - Math.exp(-dt * 22)); P.how.setXYZW(i, e > 1.75 ? 1 : 0, lk - 0.35 * (1 - lk) + (who === i ? 0.10 * Math.sin(time * 6) : 0), w.z, mouth[i]);
            }); P.instanceMatrix.needsUpdate = H.instanceMatrix.needsUpdate = P.how.needsUpdate = H.how.needsUpdate = true;
        } };
    return Y;
}
