// features/space/moon/far-ship.js: 🛸 the Kneidel as it stands on the moon: her own hull and paint (the ship's shapes, not copied), four legs that fold out, one bell, a ladder that rolls down and a doormat. And the little Shlepper:
// the second booster, strapped to the side of the first one. It hangs on the ship of the site only while she flies to the moon; nothing of the site's own is changed, and it goes when the ride goes.
//  Everything of the lander is in the room's own metres: 0,0,0 = the middle of the cabin, the hatch looks to +x, its feet stand at y = -HIGH.
import * as THREE from "three";
import { PAINT } from "../data.js";
import { Parts } from "../site/parts.js";
import { newLight, paint, roomMat } from "../orbit/room.js";
import { HATCH, R, WINDOWS } from "../orbit/cabin.js";

/** How high the middle of the cabin is over the ground when it stands on its legs. */
export const HIGH = 5.0;
/** The ladder, in the room's metres: from the doormat to the ground [x, y]. */
export const RUNGS = { top: [3.52, -1.80], foot: [4.72, -4.96], n: 9 };
const HINGE = [0, -2.35, 2.35], sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** Holes in the hull while one looks in or out: every window (front and back, the left one, the four small ones: without a hole one sees the painted back of their panes), the doorway. */
const CUT = (() => {
    const F1 = q => q.toFixed(5), hole = (i, d) => { const w = WINDOWS[i], n = w.n; return `dot(${d}, vec3(${F1(Math.abs(n.x))}, ${F1(n.y)}, ${F1(Math.abs(n.z))})) > ${F1(Math.cos(Math.asin((w.r - 0.02) / R)))}`; };
    return `if (uCut > 0.5) { vec3 d0 = normalize(vCut), d1 = vec3(abs(d0.x), d0.y, abs(d0.z)); if (${hole(0, "d1")} || ${hole(3, "d1")} || ${hole(1, "vec3(-d0.x, d0.y, d1.z)")}) discard; if (vCut.x > 2.0) { vec2 q = abs(vec2(vCut.z, vCut.y - ${HATCH.y.toFixed(4)})) / vec2(${(HATCH.w / 2 + 0.03).toFixed(4)}, ${(HATCH.h / 2 + 0.03).toFixed(4)}); if (pow(q.x, 3.2) + pow(q.y, 3.2) < 1.0) discard; } }`; })();
function cutOut(m, u) {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, g) => { was.call(m, s, g); s.uniforms.uCut = u; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut = position;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut; uniform float uCut;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n" + CUT); };
    m.customProgramCacheKey = () => key + "|mooncut"; return m;
}

/** The same shape without its smallest pieces, at most so many triangles: a second index over the same corners (site/parts.js tells how big each piece is) */
export function fewer(g, most) {
    const P = g.userData.parts, I = g.index; if (!P || !I || I.count / 3 <= most) return g; const keep = new Set(); let n = 0; for (const p of P.slice().sort((a, b) => b[2] - a[2])) { if (n + p[1] / 3 > most) continue; n += p[1] / 3; keep.add(p); }
    const A = new Uint32Array(n * 3); let i = 0; for (const p of P) if (keep.has(p)) { A.set(I.array.subarray(p[0], p[0] + p[1]), i); i += p[1]; } const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(A, 1)); o.boundingSphere = g.boundingSphere; return o;
}

/** → a generator (orbit/steps.js › slow) → { obj, L (its light: roomLight in the ground's metres), open(on) one can look in, legs(k), ladder(k), hatch(k), flame(k, t), rung(u, out), dispose() } */
export function* landerSteps(ship, tier = "medium") {
    const own = [], keep = x => (own.push(x), x), L = newLight(), uCut = { value: 0 }, g = new THREE.Group(), lite = tier === "low"; g.name = "Moon_kneidel"; L.uROpen.value = 1;
    const mat = keep(paint(L, { mat: { side: THREE.DoubleSide }, id: "pod" })), hull = keep(cutOut(paint(L, { mat: { side: THREE.DoubleSide }, id: "pod" }), uCut)), M = new Map(); yield;
    const C = ship.capsule.clone(true); C.position.set(0, 0, 0); C.quaternion.identity(); C.visible = true; let hinge = null; C.traverse(o => { if (o.name === "Kneidel_hatch") hinge = o.parent; }); const h0 = HATCH.a /* (shut, as site/rocket.js has it. Not how it stands right now: it is made while she climbs in, and then the door is open) */, door = new Set(); if (hinge) hinge.traverse(o => door.add(o)); yield;
    C.traverse(o => { if (!o.isMesh) return; if (lite) { const q = fewer(o.geometry, door.has(o) ? 520 : 2100); if (q !== o.geometry) o.geometry = keep(q); } o.castShadow = o.receiveShadow = false; o.frustumCulled = false; const m = o.material; if (m && m.map) { if (!M.has(m)) M.set(m, keep(roomMat(new THREE.MeshLambertMaterial({ map: m.map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }), L, { id: "podsign" }))); o.material = M.get(m); o.renderOrder = 3; } else o.material = door.has(o) ? mat : hull; }); g.add(C); yield;
    // a leg: a strut with a sleeve, two braces, a saucer to stand on
    const B = new Parts(), n = lite ? 7 : 12, f = [0, -2.52, 2.55], at = k => [0, f[1] * k, f[2] * k]; B.beam(at(0), at(0.62), 0.42, PAINT.cream, { round: n, gloss: 0.7 }); B.beam(at(0.5), at(0.97), 0.27, PAINT.steel || "#B9C1C6", { round: n, gloss: 0.9 }); B.beam(at(0.42), at(0.60), 0.52, PAINT.teal, { round: n, gloss: 0.8 }); for (const s of [-1, 1]) B.beam([s * 0.95, 0.10, -0.25], [s * 0.10, f[1] * 0.55, f[2] * 0.55], 0.13, PAINT.mustard, { round: lite ? 4 : 6, gloss: 0.7 });
    B.add(new THREE.SphereGeometry(0.27, n, lite ? 5 : 8), PAINT.mustard, { gloss: 0.9 }); B.round([[-0.13, 0.44], [-0.11, 0.70], [0.02, 0.80], [0.05, 0.76], [-0.02, 0.62], [0.05, 0.16], [0.16, 0.13]], lite ? 12 : 20, (i, j) => (i < 3 ? PAINT.tomato : i < 4 ? PAINT.mustard : PAINT.cream), { m: new THREE.Matrix4().makeTranslation(0, f[1] + 0.0, f[2]), gloss: 0.8 }); yield;
    const legs = new THREE.InstancedMesh(keep(B.build()), mat, 4); legs.name = "Moon_legs"; legs.frustumCulled = false; own.push(legs); g.add(legs); yield;
    const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), fold = k => { for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI * 2; _m.makeRotationY(a).multiply(_n.makeTranslation(...HINGE)).multiply(_n.makeRotationX(-(1 - k) * 1.86)); legs.setMatrixAt(i, _m); } legs.instanceMatrix.needsUpdate = true; };
    // the bell under it, and the doormat
    const P = new Parts(); P.round([[-4.50, 1.02], [-4.42, 1.04], [-4.15, 0.84], [-3.85, 0.58], [-3.70, 0.52]], lite ? 12 : 20, (i, j, y) => (y < -4.3 ? "#D9A441" : "#6B5A54"), { gloss: 0.6 }); P.round([[-3.72, 0.46], [-3.9, 0.55], [-4.44, 0.98]], lite ? 12 : 20, "#3A2A24", { gloss: 0.1 }); P.slab(3.50, -1.79, 0, 0.56, 0.05, 0.86, PAINT.tomato, { gloss: 0 }); for (const s of [-1, 1]) P.slab(3.50, -1.775, s * 0.34, 0.56, 0.05, 0.06, PAINT.cream, { gloss: 0 }); const low = new THREE.Mesh(keep(P.build()), mat); low.name = "Moon_bell"; low.frustumCulled = false; g.add(low); yield;
    const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot, D = new Parts(); for (const s of [-1, 1]) D.beam([0, 0.12, s * 0.27], [x1 - x0, y1 - y0, s * 0.27], 0.07, PAINT.mustard, { round: lite ? 4 : 7, gloss: 0.7 }); for (let i = 0; i < RUNGS.n; i++) { const u = (i + 0.35) / RUNGS.n; D.beam([(x1 - x0) * u, (y1 - y0) * u, -0.27], [(x1 - x0) * u, (y1 - y0) * u, 0.27], 0.055, i % 2 ? PAINT.cream : PAINT.tomato, { round: lite ? 4 : 6, gloss: 0.5 }); }
    const lad = new THREE.Mesh(keep(D.build()), mat); lad.name = "Moon_ladder"; lad.position.set(x0, y0, 0); lad.frustumCulled = false; lad.visible = false; g.add(lad); yield;
    // when it stands: legs, bell, ladder in one draw
    const one = (() => { fold(1); const S = new Parts(), m4 = new THREE.Matrix4(); for (let i = 0; i < 4; i++) { legs.getMatrixAt(i, m4); S.l.push(legs.geometry.clone().applyMatrix4(m4)); } S.l.push(low.geometry.clone(), lad.geometry.clone().translate(x0, y0, 0)); const m = new THREE.Mesh(keep(S.build()), mat); m.name = "Moon_stand"; m.frustumCulled = false; m.visible = false; g.add(m); return m; })(); yield;
    const jet = new THREE.Mesh(keep(new THREE.ConeGeometry(1, 1, lite ? 10 : 18, 1, true).rotateX(Math.PI).translate(0, -0.5, 0)), keep(new THREE.ShaderMaterial({ name: "moonjet", transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: "varying float vY; varying vec3 vN, vP; void main() { vY = -position.y; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * vec3(normal.x, 0.0, normal.z); vP = p.xyz; gl_Position = projectionMatrix * p; }", fragmentShader: "uniform float uK; varying float vY; varying vec3 vN, vP; void main() { float f = abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(mix(vec3(0.62, 0.70, 1.0), vec3(1.0, 0.55, 0.26), vY) * f * f * (1.0 - vY) * (1.0 - vY) * uK, 1.0);\n#include <colorspace_fragment>\n}" }))); jet.name = "Moon_jet"; jet.position.y = -4.40; jet.visible = false; jet.frustumCulled = false; jet.renderOrder = 4; g.add(jet);
    // what the bell blows off the ground: a flat skirt of dust, all lines straight outward, no air to curl it (it belongs to the ground: far.js puts it there)
    const A = lite ? 28 : 48, P0 = [], ix = []; for (let j = 0; j < 4; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, q = [0.7, 2.6, 6.5, 13][j]; P0.push(Math.sin(a) * q, [0.06, 0.16, 0.42, 1.05][j], Math.cos(a) * q); if (j < 3 && i < A) { const b = j * (A + 1) + i; ix.push(b, b + 1, b + A + 1, b + A + 1, b + 1, b + A + 2); } } const sg = keep(new THREE.BufferGeometry()); sg.setAttribute("position", new THREE.Float32BufferAttribute(P0, 3)); sg.setIndex(ix);
    const skirt = new THREE.Mesh(sg, keep(new THREE.ShaderMaterial({ name: "moonskirt", transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uT: { value: 0 } }, vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uK, uT; varying vec3 vP; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p, float w) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 a = vec2(mod(i.x, w), i.y), b = vec2(mod(i.x + 1.0, w), i.y); return mix(mix(h(a), h(b), f.x), mix(h(a + vec2(0.0, 1.0)), h(b + vec2(0.0, 1.0)), f.x), f.y); }\nvoid main() { float r = length(vP.xz), a = atan(vP.x, vP.z) / 6.28319 + 0.5, s = n(vec2(a * 90.0, r * 0.35 - uT * 5.0), 90.0) * 0.65 + n(vec2(a * 34.0, r * 0.22 - uT * 3.6 + 7.0), 34.0) * 0.6; float k = smoothstep(0.38, 1.05, s) * smoothstep(0.7, 1.6, r) * pow(max(0.0, 1.0 - r / 13.0), 1.35); gl_FragColor = vec4(vec3(0.60, 0.585, 0.56), min(0.85, k * uK * 1.5));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }))); skirt.name = "Moon_skirt"; skirt.frustumCulled = false; skirt.visible = false; skirt.renderOrder = 4; yield;
    fold(0); g.visible = false; const api = {
        obj: g, L, h0, skirt, blow(k, t, x = 0, z = 0) { skirt.visible = k > 0.01; skirt.material.uniforms.uK.value = k; skirt.material.uniforms.uT.value = t; skirt.position.set(x, 0, z); }, get isOpen() { return uCut.value > 0.5; }, open(on) { uCut.value = on ? 1 : 0; }, whole(on) { one.visible = on; legs.visible = low.visible = !on; if (on) lad.visible = false; }, legs: k => fold(k), hatch(k) { if (hinge) hinge.rotation.y = h0 - 1.95 * k; },
        ladder(k) { lad.visible = k > 0.01 && !one.visible; const e = Math.max(0.02, k); lad.scale.set(1, e, 1); lad.rotation.z = (1 - sm(k)) * 0.35; }, flame(k, t) { jet.visible = k > 0.01; jet.material.uniforms.uK.value = 0.55 * k * (0.9 + 0.1 * Math.sin(t * 47)); const w = 0.98 + 0.25 * k; jet.scale.set(w, 2.2 + 3.6 * k * (0.93 + 0.07 * Math.sin(t * 39)), w); },
        /** Where her feet are on the ladder, u = 0 on the doormat … 1 on the ground (the room's metres) */
        rung(u, out) { return out.set(x0 + (x1 - x0) * u + 0.16, y0 + (y1 - y0) * u, 0); },
        dispose() { g.removeFromParent(); skirt.removeFromParent(); own.forEach(x => x.dispose()); },
    }; return api;
}

/** The Kneidel as somebody else's: → one BufferGeometry (position, normal, color, aFx), about 500 triangles, colors in its corners, to be drawn with one material (orbit/room.js › paint(G.L)), any number of times.
 *  0,0,0 is on the ground under its middle (y up), the ladder toward +z: as the real one stands, whose own middle is HIGH over the ground. hull = her paint (site/parts colors; none: cream) */
export function lightShip(hull = PAINT.cream, dome = PAINT.tomato) {
    const q = Parts.q; Parts.q = 1; try {
        const B = new Parts(), n = 12; B.round([[-3.55, 1.0], [-2.9, 2.0], [-1.95, 2.72], [-1.0, 3.12], [0.35, 3.18], [1.75, 2.62], [2.45, 1.95], [3.05, 0.9], [3.25, 0.001]], n, i => (i < 1 ? "#6B5A54" : i < 2 ? PAINT.cream : i < 3 ? PAINT.teal : i < 5 ? hull : dome), { gloss: 0.6 }); B.add(new THREE.OctahedronGeometry(0.42), PAINT.mustard, { y: 3.75, gloss: 0.9 }); B.round([[-4.5, 1.02], [-3.5, 0.5]], 8, "#6B5A54");
        for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), at = (r, y) => [s * r, y, c * r]; B.beam(at(2.35, -2.35), at(4.85, -4.82), 0.34, PAINT.cream, { round: 5, gloss: 0.7 }); B.add(new THREE.ConeGeometry(0.80, 0.22, 7), PAINT.tomato, { x: s * 4.9, y: -4.86, z: c * 4.9 }); }
        for (const z of [-1, 1]) { B.add(new THREE.CircleGeometry(1.0, 10), PAINT.mustard, { y: 0.30, z: z * 3.22, ry: z < 0 ? Math.PI : 0 }); B.add(new THREE.CircleGeometry(0.80, 10), "#5F8FB4", { y: 0.30, z: z * 3.25, ry: z < 0 ? Math.PI : 0, gloss: 1 }); } B.slab(3.13, -0.75, 0, 0.12, 2.1, 1.3, "#5A3B2A");
        const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot; for (const s of [-1, 1]) B.beam([x0, y0 + 0.12, s * 0.27], [x1, y1, s * 0.27], 0.09, PAINT.mustard, { round: 3 }); for (let i = 0; i < 5; i++) { const u = (i + 0.4) / 5; B.beam([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, -0.27], [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.27], 0.07, PAINT.cream, { round: 3 }); }
        return B.build().rotateY(-Math.PI / 2).translate(0, HIGH, 0);
    } finally { Parts.q = q; }
}

// ── the little Shlepper ──
const SIDE = { k: 0.72, x: -6.2, z: 6.2 };
/** Straps the second booster to the ship on the pad. → { obj, step() every frame (it burns when the big one burns), loose(scene) → a copy to let go of in space, dispose() } */
export function second(ship) {
    const G = new THREE.Group(), pairs = []; let of = null, B = null; G.name = "Little_shlepper"; const strap = new Parts(); for (const y of [7.2, 16.4]) strap.beam([-2.9, y, 2.9], [-4.0, y, 4.0], 0.5, PAINT.mustard, { round: 8, gloss: 0.8 }); const own = [strap.build()], sm1 = paint(newLight(), { id: "pod" }); own.push(sm1); const st = new THREE.Mesh(own[0], ship.mat || sm1); st.frustumCulled = false; G.add(st);
    const drop = q => { q.removeFromParent(); q.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }, hang = s => { if (B) drop(B); pairs.length = 0; of = s; B = s.booster.clone(true); B.name = "Shlepper_little"; B.scale.setScalar(SIDE.k); B.position.set(SIDE.x, 0, SIDE.z); const a = [], b = []; s.booster.traverse(o => a.push(o)); B.traverse(o => b.push(o)); a.forEach((o, i) => { if (i && b[i]) pairs.push([o, b[i]]); }); G.add(B); if (s.mat) st.material = s.mat; s.obj.add(G); }; hang(ship);
    return {
        obj: G, step(s) { if (s && s !== of) hang(s); G.visible = !of.isFar; for (const [a, b] of pairs) { b.visible = a.visible; if (a.scale.y !== b.scale.y || a.scale.x !== b.scale.x) b.scale.copy(a.scale); if (a.position.y !== b.position.y) b.position.copy(a.position); } },
        loose() { const q = of.booster.clone(true); q.name = "Shlepper_gone"; q.scale.setScalar(SIDE.k); q.traverse(m => { if (m.isMesh) { m.visible = !m.material.transparent; m.frustumCulled = false; m.castShadow = false; } }); return q; },
        drop, dispose() { if (B) drop(B); G.removeFromParent(); own.forEach(x => x.dispose()); },
    };
}
