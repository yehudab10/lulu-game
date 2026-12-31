// features/fivemin/backseat.js — LULU ASLEEP ACROSS THE BACK SEAT OF PLATZ'S CAR (season 2, 4.5, the first six seconds): under the checked blanket, the plant in her arm. A finger pokes her shoulder, three times. One eye, then both, then her head comes up a little, and she looks at whose finger it is.
//     await needBackseat();  const W = wakesUp(car, { lulu, platz, T })     all three may be left out: then it makes its own Lulu and its own Platz. T: what settle(car) gave back (the kettle goes down on the floor meanwhile, the folded blanket and the belt are away)
//     W.update(dt) once a picture, instead of theirs · W.wakes() from the first poke on; W.done after W.secs · W.on = (what, i) => "poke" (i 0 … 2) | "stirs" | "one" | "both" | "up" · W.free(): everything where it was, and what's its own is gone
//     W.cams.up / .wide = [x, y, z, to x, y, z, fov] in the car's own metres; W.lens(wide) → the same, in the world. The lens is inside: nobody nearer than 0.6 m, and of Platz one sees the arm. The car's glass and its mirror are out of the way there. Her eyes are shut until the third poke. (guard.js: that camera isn't one for faces(cam): whoever's nearer than 0.95 would be drawn thin there. unwatch(cam) takes it back)
// Platz stands in the street beside the car and reaches in through the rear window on the driver's side. (She's all there: a lens outside sees her, too. The two front seats are free.)
import * as THREE from "three";
import * as PP from "./people.js";
import { platz, readyPlatz, thing } from "./platz.js";
import { platzDoes } from "./platzacts.js";
import { readyCar } from "./platzcar.js";
import { folkMaterial } from "./acting.js";
const V = THREE.Vector3, { sin, max, min, hypot } = Math, PI = Math.PI, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, K = 0.94;
export const needBackseat = () => Promise.all([readyCar(), readyPlatz("plant"), PP.ready("lulu")]);
/** seconds, from wakes() on */
export const AT = { poke: 0.6, each: 0.62, stirs: 1.30, one: 2.25, both: 3.05, up: 3.35, secs: 5.0 };
const CAMS = { up: [0.10, 1.31, 0.14, -0.10, 0.86, -0.75, 68], wide: [0.07, 1.34, 0.10, 0.03, 0.90, -0.75, 45] };
/** Platz: in the street, by the rear window. Till the finger comes she's a step back, out of the picture (half a face at its edge is nobody's) */
const STANDS = [0.81, -0.03, -0.57];
/** her pose, in metres of the bench (0 = the middle of its top) */
const LIES = {
    lie: true, stiff: true, sit: true, hips: [0.42, 0.13 / K - 0.8, 0], fL: [0.44, -0.02, 0.36, 0.3, 0], fR: [0.30, -0.12, 0.40, 0.3, 0], knee: [0.3, 0.5, 1], bag: [0, -3, 0], turn: [-0.45, 0.15, 1.02], spine: [0.08, 0, 0.10], chest: [0.08, -0.60, 0.16], neck: [0.05, 0.60, -0.04],          /* (the shoulder forward, the face up: otherwise it stands up behind her hair like a cut-off tube) */
     head: [0.08, 0.10, 0],
    L: { h: [0.045, 0.215, 0.29], e: [1, 0.1, 0.45], f: [0.80, -0.45, 0.25], p: [0.25, -0.1, -0.95], g: 0.30 }, R: { h: [-0.005, 0.10, 0.27], e: [-1, -0.6, 0.1], f: [0.8, 0.1, 0.5], p: [0, 0.6, -0.8], g: 0.35 },
    // (one breath in 4.6 seconds · up: 0 … 1 her head comes up, the rest of her thinks about it · in: how far the shoulder gives, metres)
    live(S, t, l) { const w = l.bs_, u = w.up, a = w.air; S.chest[0] -= 0.022 * a; S.head[0] += 0.016 * a; S.L.h[1] += 0.005 * a; S.turn[2] -= 0.10 * u; S.spine[2] -= 0.06 * u; S.chest[2] -= 0.12 * u; S.neck[2] -= 0.16 * u; S.head[2] -= 0.34 * u - 0.05 * w.stir; S.head[0] -= 0.14 * u; S.head[1] += 0.16 * u; const d = w.in * 5; S.chest[1] -= d * 0.35; S.chest[2] += d * 0.55; S.head[2] += d * 0.30; S.L.h[0] -= w.in * 0.3; },
};
const MOOD = {
    out: { blink: 1.10, open: 0.10, sad: 0.10, still: 1 }, stirs: { blink: 1.10, press: 0.55, browL: 0.10, browR: 0.10, mad: 0.30, still: 1 },
    one: { wink: 1.10, heavy: 0.80, sad: 0.35, press: 0.25, browL: 0.55, still: 1, eyes: [0.10, 0.10] }, both: { heavy: 0.62, sad: 0.42, open: 0.10, browL: 0.30, browR: 0.20, blinks: 1, eyes: [0.24, 0.12] }, knows: { heavy: 0.24, sad: 0.35, open: 0.06, browL: 0.55, browR: 0.45, eyes: [0.30, 0.20] },
};
/** one eye by itself (her right one stays shut): the blink's own shape, only on that side. In a copy of her face */
function winks(l) {
    const f = l.faceMesh, was = f.geometry, D = was.morphTargetDictionary || f.morphTargetDictionary, g = was.clone(), P = was.attributes.position, i = D.blink; if ("wink" in D) return () => {};
    for (const n in g.morphAttributes) { const a = g.morphAttributes[n][i].clone(); for (let q = 0; q < P.count; q++) if (P.getX(q) > 0) a.setXYZ(q, 0, 0, 0); g.morphAttributes[n].push(a); } g.userData = {}; f.geometry = g; f.morphTargetDictionary = { ...D, wink: g.morphAttributes.position.length - 1 }; f.morphTargetInfluences.push(0); l.face_.D = f.morphTargetDictionary; l.face_.W = f.morphTargetInfluences;
    return () => { f.geometry = was; f.morphTargetDictionary = D; f.morphTargetInfluences.pop(); l.face_.D = D; g.dispose(); };
}
/** how high whatever's there reaches, on a grid over the bench: only her body, not her arms (they lie on the blanket) */
const C = 0.02, X0 = -0.40, Z0 = -0.24, NX = 54, NZ = 56;
function field(l, to) {
    const H = new Float32Array(NX * NZ).fill(-0.42), SHOULDER = 0.075, inv = new THREE.Matrix4(), v = new V(); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) if (Z0 + z * C < 0.21) H[z * NX + x] = 0.004; to.updateWorldMatrix(true, true); l.obj.updateMatrixWorld(true); inv.copy(to.matrixWorld).invert();
    for (const m of [l.bodyMesh, l.clothMesh]) { if (!m || !m.visible || !m.geometry.index) continue; const g = m.geometry, ix = g.index.array, W = g.attributes.skinWeight, J = g.attributes.skinIndex, B = m.skeleton.bones, arm = B.map(b => /^(arm|fore|hand|th|ix|fg|prop|head|hair|h[LRBT]|neck|Hang|ForeArm)/.test(b.name) && !/^thigh/i.test(b.name)), M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), at = new Map(); m.skeleton.update();
        const p = i => { let q = at.get(i); if (q !== undefined) return q; let w = 0; for (let k = 0; k < 4; k++) if (arm[J.getComponent(i, k)]) w += W.getComponent(i, k); if (w > 0.25) q = null; else { m.getVertexPosition(i, v); v.applyMatrix4(M); q = [v.x, v.y, v.z]; } at.set(i, q); return q; };
        for (let i = 0; i < ix.length; i += 3) { const a = p(ix[i]), b = p(ix[i + 1]), c = p(ix[i + 2]); if (!a || !b || !c) continue; const n = min(16, Math.ceil(max(hypot(a[0] - b[0], a[2] - b[2]), hypot(a[0] - c[0], a[2] - c[2]), hypot(c[0] - b[0], c[2] - b[2])) / C * 1.5) + 1); for (let j = 0; j <= n; j++) for (let k = 0; k <= n - j; k++) { const u = j / n, q = k / n, r = 1 - u - q, x = Math.round((a[0] * u + b[0] * q + c[0] * r - X0) / C), z = Math.round((a[2] * u + b[2] * q + c[2] * r - Z0) / C); if (x >= 0 && x < NX && z >= 0 && z < NZ && X0 + x * C > SHOULDER) H[z * NX + x] = max(H[z * NX + x], a[1] * u + b[1] * q + c[1] * r); } } }
    return (x, z) => { const a = cl((x - X0) / C, 0, NX - 1.01), b = cl((z - Z0) / C, 0, NZ - 1.01), i = Math.floor(a), j = Math.floor(b), u = a - i, q = b - j; return (H[j * NX + i] * (1 - u) + H[j * NX + i + 1] * u) * (1 - q) + (H[(j + 1) * NX + i] * (1 - u) + H[(j + 1) * NX + i + 1] * u) * q; };
}
/** a blanket falls on her: a net of threads that settles on whatever's under it. from: where it lay already */
const BL = { x: 0.62, w: 0.60, z: -0.13, d: 0.92, nx: 26, nz: 38 };
function falls(h, from = null) {
    const { nx, nz } = BL, n = (nx + 1) * (nz + 1), p = from ? from.slice() : new Float32Array(n * 3), o = new Float32Array(n * 3), dx = BL.w / nx, dz = BL.d / nz, id = (i, j) => j * (nx + 1) + i; if (!from) for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const q = id(i, j) * 3, x = BL.x - BL.w + i * dx; p[q] = x; p[q + 1] = 0.46 + 0.12 * (1 - i / nx); p[q + 2] = BL.z + j * dz; } o.set(p);
    const L = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { if (i < nx) L.push([id(i, j), id(i + 1, j), dx, 1]); if (j < nz) L.push([id(i, j), id(i, j + 1), dz, 1]); if (i < nx && j < nz) { const e = hypot(dx, dz); L.push([id(i, j), id(i + 1, j + 1), e, 0.35], [id(i + 1, j), id(i, j + 1), e, 0.35]); } if (i < nx - 1) L.push([id(i, j), id(i + 2, j), 2 * dx, 0.25]); if (j < nz - 1) L.push([id(i, j), id(i, j + 2), 2 * dz, 0.25]); }
    for (let s = 0; s < (from ? 40 : 150); s++) {
        for (let i = 0; i < n * 3; i++) { const v = (p[i] - o[i]) * 0.90; o[i] = p[i]; p[i] += v - (i % 3 === 1 ? 0.0026 : 0); }
        for (let r = 0; r < 5; r++) { for (const [a, b, l, k] of L) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = hypot(x, y, z) || 1, f = (d - l) / d * 0.5 * k; p[A] += x * f; p[A + 1] += y * f; p[A + 2] += z * f; p[B] -= x * f; p[B + 1] -= y * f; p[B + 2] -= z * f; } 
            for (let i = 0; i < n; i++) { const q = i * 3, g = max(h(p[q], p[q + 2]), h(p[q] + 0.012, p[q + 2]), h(p[q] - 0.012, p[q + 2]), h(p[q], p[q + 2] - 0.012)) + 0.014; if (p[q + 1] < g) { const up = g - p[q + 1]; if (up < 0.10) { p[q + 1] = g; o[q] = mix(o[q], p[q], 0.6); o[q + 1] = g; o[q + 2] = mix(o[q + 2], p[q + 2], 0.6); } else p[q + 2] += 0.012; } if (p[q + 2] < -0.21) p[q + 2] = -0.21; if (p[q] > 0.63) p[q] = 0.63; } }          // (a wall is no hill: it hangs down in front of one)
    }
    return p;
}
let cloth_ = null; const cloth = () => { if (!cloth_) { const m = folkMaterial({ a: "#7fa0c6", b: "#54749c" }); cloth_ = m.clone(); cloth_.onBeforeCompile = m.onBeforeCompile; cloth_.customProgramCacheKey = m.customProgramCacheKey; cloth_.side = THREE.DoubleSide; } return cloth_; };
function blanket(a, b) {
    const { nx, nz } = BL, g = new THREE.BufferGeometry(), uv = [], id = [], d = new Float32Array(a.length); for (let i = 0; i < a.length; i++) d[i] = b[i] - a[i]; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) uv.push(1 + i / nx * BL.w * 1.6, 14.56 + j / nz * BL.d * 0.62); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; id.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("stuff", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(a.length).fill(0.62), 3)); g.setIndex(id); /* (its upper end goes along a little when she sits up, and slides down for the rest) */ for (let i = 0; i < d.length; i += 3) { const q = min(1, 0.035 / (hypot(d[i], d[i + 1], d[i + 2]) || 1)); d[i] *= q; d[i + 1] *= q; d[i + 2] *= q; } g.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; g.morphTargetsRelative = true; g.computeVertexNormals(); const m = new THREE.Mesh(g, cloth()); m.name = "Blanket"; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
export async function wakesUp(car, o = {}) {
    await needBackseat(); const B = car.back, l = o.lulu || PP.lulu({}), p = o.platz || platz(), T = o.T || {}, plant = T.plant || thing("plant"), S = l.bs_ = { up: 0, air: 0, in: 0, stir: 0 }, back = [], put = (m, x, y, z, ry) => { const w = [m.position.clone(), m.rotation.clone(), m.parent, m.visible]; back.push(() => { m.position.copy(w[0]); m.rotation.copy(w[1]); m.visible = w[3]; if (w[2]) w[2].add(m); else m.removeFromParent(); }); m.position.set(x, y, z); m.rotation.set(0, ry, 0); B.add(m); };
    // what else is on the bench
    put(plant, 0.175, 0.004, 0.175, 2.2); if (T.kettle) put(T.kettle, -0.42, -0.24, 0.34, 0.5); for (const n of ["blanket", "belt"]) if (T[n]) { const m = T[n], v = m.visible; m.visible = false; back.push(() => { m.visible = v; }); }
    // her
    const at = { on: { ...l.on }, still: l.still_, scale: l.obj.scale.x, hair: l.B.hair ? l.B.hair.scale.x : 1, from: l.obj.parent, p: l.obj.position.clone(), r: l.obj.rotation.clone(), pose: l.cur && l.cur.name }, D = l.def.poses; D.backseat = LIES; const unwink = winks(l); l.still_ = true; l.obj.position.set(0, 0, 0); l.obj.rotation.set(0, 0, 0); l.obj.scale.setScalar(K); if (l.B.hair) l.B.hair.scale.setScalar(0.88); B.add(l.obj); l.look(null); l.pose("backseat", 0); l.feel(MOOD.out);
    for (let i = 0; i < 80 && l.clothMesh && !l.clothMesh.visible; i++) await new Promise(r => setTimeout(r, 40)); l.wear({ shades: false }); const still = n => { for (let i = 0; i < n; i++) l.update(1 / 30, { sit: true }); };
    // the blanket: as she lies there, and as it lies when her head's up
    still(30); const lay = falls(field(l, B)); S.up = 1; still(12); const after = falls(field(l, B), lay); S.up = 0; still(12); const over = blanket(lay, after); B.add(over);
    // Platz
    const mine = !o.platz, Q = { from: p.obj.parent, p: p.obj.position.clone(), r: p.obj.rotation.clone() }; car.obj.add(p.obj); p.obj.position.set(...STANDS); p.obj.rotation.set(0.19, -PI / 2, 0, "YXZ"); p.pose("sides", 0); p.update(0, {}); const H = platzDoes(p), hit = new THREE.Object3D(); hit.position.set(0, 0, 0); l.obj.add(hit); const sh = new V();
    let t = 0, w = -1, step = 0; const say = (n, i) => { if (W.on) W.on(n, i); }, once = (k, f) => { if (step < k) { step = k; f(); } };
    H.on = (n, i) => { if (n === "poke") say("poke", i); };
    const W = { lulu: l, platz: p, D: H, plant, blanket: over, secs: AT.secs, done: false, on: null, cams: CAMS, get t() { return w; }, lens(wide) { const c = CAMS[wide ? "wide" : "up"], a = new V(c[0], c[1], c[2]), b = new V(c[3], c[4], c[5]); car.obj.updateWorldMatrix(true, false); car.obj.localToWorld(a); car.obj.localToWorld(b); return [...a.toArray(), ...b.toArray(), c[6]]; },
        wakes() { if (w < 0) { w = 0; H.does("pokes", { at: hit, n: 3, by: 0.030, look: l.B.head }); } return W; },
        update(dt) {
            dt = min(dt, 0.1); t += dt; const u = t % 4.6, br = u < 1.7 ? ease(u / 1.7) : u < 3.9 ? 1 - ease((u - 1.7) / 2.2) : 0; if (w >= 0) { w += dt; if (w >= AT.stirs) once(1, () => { l.feel(MOOD.stirs); say("stirs"); }); if (w >= AT.one) once(2, () => { l.feel(MOOD.one); say("one"); }); if (w >= AT.both) once(3, () => { l.feel(MOOD.both); say("both"); }); if (w >= AT.up) once(4, () => say("up")); if (w >= AT.up + 0.75) once(5, () => l.feel(MOOD.knows)); if (w >= AT.secs) W.done = true; }
            p.obj.position.x = STANDS[0] + 0.45 * (1 - ease(w / 0.50)); S.air = br * 2 - 1; S.stir = w < 0 ? 0 : ease((w - AT.stirs) / 0.4) * (1 - ease((w - AT.one) / 0.5)); S.up = w < 0 ? 0 : ease((w - AT.up) / 0.95); S.in = H.push || 0; l.update(dt, { sit: true }); over.morphTargetInfluences[0] = S.up; over.position.y = 0.003 * S.air;
            const q = l.world(); sh.set(0.030, -0.045, 0.030).applyQuaternion(q.chest.q).add(q.armL.p); hit.position.copy(sh); H.update(dt, {}); return W; },
        free() { H.stop(); hit.removeFromParent(); over.removeFromParent(); over.geometry.dispose(); unwink(); delete D.backseat; l.bs_ = null; for (const f of back) f();
            if (o.lulu) { l.still_ = at.still; l.obj.position.copy(at.p); l.obj.rotation.copy(at.r); l.obj.scale.setScalar(at.scale); if (l.B.hair) l.B.hair.scale.setScalar(at.hair); if (at.from) at.from.add(l.obj); else l.obj.removeFromParent(); l.wear(at.on); l.feel("calm"); l.pose(D[at.pose] ? at.pose : l.def.still, 0); } else { l.free(); l.obj.removeFromParent(); }
            p.obj.position.copy(Q.p); p.obj.rotation.copy(Q.r); if (Q.from && !mine) Q.from.add(p.obj); else p.obj.removeFromParent(); } };
    return W.update(0);
}
